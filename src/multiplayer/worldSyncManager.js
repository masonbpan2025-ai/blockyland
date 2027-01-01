// The game's side of sharing a world: the dialogs, the link, and keeping the shared world in step.
//
// All of the networking is in `ShareSession`. This connects it to the game: it serialises the world for a joining guest,
// applies other players' block edits and movement, shows who is here, and turns failures into sentences a person can act on.
import { soundsAt } from '../soundRange.js';
import { ShareSession } from './shareSession.js';
import { parseIceServers, ICE_STORAGE_KEY } from './peerLink.js';
import { RemotePlayerManager } from './remotePlayerManager.js';
import { shareableSkin } from './skinShare.js';
import { skinManager } from '../skinManager.js';
import { ShareError } from './signaling.js';
import { serializeWorld, deserializeWorldAsync } from '../mapManager.js';
import * as THREE from 'three';
import { BLOCKS, BLOCK_DEFS } from '../blocks.js';
import { buildShareUrl, isLocalOnlyAddress, parseJoinCode, normalizeRoomCode, isValidRoomCode } from './shareCode.js';
import { escapeHtml, sanitizeName, MAX_PLAYERS } from './shareProtocol.js';
import { hitParticles } from '../pvpCombat.js';
import { igniteActor } from '../heat.js';
import { fireAspectSeconds } from '../enchantmentEffects.js';
import { RemoteShots } from './remoteShots.js';
import { lookOf } from './playerLook.js';
import { knockbackDirection } from '../../packages/blockyland-mcp/knockback.js';
import { pushPlayer, blastProtectionResistance } from '../windCharge.js';

const NAME_KEY = 'mc-player-name';
/** The host's last choice about PvP, kept between sessions: 'on' or 'off'. */
export const PVP_KEY = 'mc-share-pvp';

/** Whether a host's next shared world lets players hurt each other: their last choice, or on, as Minecraft's servers default. */
export function savedPvpChoice() {
  try { return globalThis.localStorage?.getItem(PVP_KEY) !== 'off'; } catch { return true; }
}

/** The player's own STUN/TURN servers, from `window.MC_ICE_SERVERS` or local storage, when they have set any. */
export function configuredIceServers() {
  let stored = null;
  try { stored = globalThis.localStorage?.getItem(ICE_STORAGE_KEY); } catch { /* storage blocked */ }
  return parseIceServers(globalThis.window?.MC_ICE_SERVERS) ?? parseIceServers(stored) ?? undefined;
}

/** What a failure means for the person, and what they can do about it. */
export function describeShareError(error) {
  const code = error instanceof ShareError ? error.code : null;
  switch (code) {
    case 'room_not_found': return 'No world is being shared with that code. Check the four digits with your friend, and that they are still in their world.';
    case 'bad_code': return 'A join code is four digits. Ask your friend for the code shown on their sharing screen.';
    case 'too_many_codes': return 'Too many wrong codes. Wait a minute, then try again.';
    case 'room_full': return `That world is full (${MAX_PLAYERS} players). Try again when someone leaves.`;
    case 'room_busy': return 'Too many people are joining at once. Try again in a moment.';
    case 'version_mismatch': return 'Your friend is on a different version of the game. Ask them to share a fresh link.';
    case 'signalling_unreachable': return 'Could not reach the sharing service. Check your connection, and that this page was opened from the same place as the link.';
    case 'connect_timeout': return 'Could not make a direct connection to the host. Some networks (offices, schools, some mobile networks) block peer-to-peer connections. Try a different network.';
    case 'connect_failed': return error.message || 'The connection to the host could not be made.';
    default: return error?.message || 'Something went wrong while joining.';
  }
}

export class WorldSyncManager {
  /**
   * @param {object} game
   * @param {object} [options] seams for tests: a ready-made session, and the functions that save and load a world
   */
  constructor(game, options = {}) {
    this.game = game;
    this.client = options.session ?? new ShareSession({
      isBlockId: (id) => Number.isInteger(id) && (id === BLOCKS.AIR || Boolean(BLOCK_DEFS[id])),
      iceServers: configuredIceServers(),
    });
    this.serialize = options.serialize ?? serializeWorld;
    this.deserialize = options.deserialize ?? deserializeWorldAsync;
    this.remotePlayers = new RemotePlayerManager(game);
    /** Other players' throws, drawn here (remoteShots.js). */
    this.remoteShots = new RemoteShots(game);
    this.isHosting = false;
    this.isJoined = false;
    this.roomId = null;
    this.shareUrl = null;
    this.broadcastTimer = 0;

    const $ = (id) => document.getElementById(id);
    this.hostModal = $('host-world-modal');
    this.hostRoomIdBadge = $('host-room-id-badge');
    this.hostShareLinkInput = $('host-share-link-input');
    this.btnCopyShareLink = $('btn-copy-share-link');
    this.btnCloseHostWorld = $('btn-close-host-world');
    this.btnDismissHostModal = $('btn-dismiss-host-modal');
    this.btnStopSharing = $('btn-stop-sharing');
    this.hostConnectedList = $('host-connected-players-list');
    this.hostLocalWarning = $('host-local-warning');
    this.hostLanLinks = $('host-lan-links');
    this.hostNotice = $('host-status-notice');
    this.hostNoticeText = $('host-status-text');
    this.hostError = $('host-error');
    this.hostLinkSection = $('host-link-section');
    this.hostPvpToggle = $('host-pvp-toggle');

    this.joinOverlay = $('join-connecting-overlay');
    this.joinOverlayTitle = $('join-overlay-title');
    this.joinProgressFill = $('join-progress-fill');
    this.joinStatusText = $('join-status-text');
    this.joinStatusSubtext = $('join-status-subtext');
    this.btnJoinCancel = $('btn-join-cancel');

    this.hudBadge = $('hud-multiplayer-badge');
    this.hudText = $('hud-multiplayer-text');

    this.btnHostWorldPause = $('btn-host-world');
    // Join, on the start screen: a friend's world by its four-digit code. Sharing your own is only offered in a world
    // (the pause menu's Share This World), so there is no way to share from the start screen.
    this.btnStartJoin = $('btn-start-join');
    this.joinCodeModal = $('join-code-modal');
    this.joinCodeInput = $('join-code-input');
    this.joinCodeError = $('join-code-error');
    this.btnJoinCodeConfirm = $('btn-join-code-confirm');
    this.btnJoinCodeCancel = $('btn-join-code-cancel');

    this.wireClientEvents();
    this.wireUIEvents();
  }

  // --- who the player is ----------------------------------------------------------------------

  /** The name this player goes by: remembered between sessions, or a friendly default. */
  playerName() {
    let stored = null;
    try { stored = globalThis.localStorage?.getItem(NAME_KEY); } catch { /* storage blocked */ }
    if (stored) return sanitizeName(stored);
    const generated = `Player-${Math.floor(1000 + Math.random() * 9000)}`;
    try { globalThis.localStorage?.setItem(NAME_KEY, generated); } catch { /* storage blocked */ }
    return generated;
  }

  // --- the network's events -------------------------------------------------------------------

  chat(html) {
    this.game.ui?.addChatMessage?.(html);
  }

  wireClientEvents() {
    this.client.on('request_snapshot', ({ targetPeerId, peerName }) => {
      // The world is serialised on the host's machine and sent to the one guest that asked, in compressed pieces.
      setTimeout(async () => {
        try {
          const t0 = performance.now();
          const mapData = this.serialize(this.game, 'Shared World', { contents: false });
          const serializeMs = Math.round(performance.now() - t0);
          const p = this.game.player;
          /** How long the host was busy for a joining friend: the part that blocks the game is `serializeMs`. */
          this.snapshotTimings = { serializeMs };
          await this.client.sendWorldSnapshot(targetPeerId, {
            mapData,
            hostPos: { x: Number(p.position.x.toFixed(3)), y: Number(p.position.y.toFixed(3)), z: Number(p.position.z.toFixed(3)) },
            hostYaw: Number(p.yaw.toFixed(3)),
            worldTime: typeof this.game.worldTime === 'number' ? Math.round(this.game.worldTime) : 6000,
          });
          for (const chest of this.game.chestManager?.chests?.values?.() ?? []) {
            if (Array.isArray(chest?.items) && chest.items.some(Boolean)) {
              this.client.sendContainer?.(chest.x, chest.y, chest.z, chest.items);
            }
          }
          this.snapshotTimings.totalMs = Math.round(performance.now() - t0);
          console.info(`[Sharing] sent the world to ${peerName}`, this.snapshotTimings);
        } catch (error) {
          console.error(`[Sharing] could not send the world to ${peerName}:`, error);
        }
      }, 0);
    });

    this.client.on('peer_joined', ({ peerId, peerName, isHost }) => {
      this.remotePlayers.addPeer(peerId, peerName, isHost);
      this.chat(`<span style="color:#38bdf8;font-weight:bold;">✦ ${escapeHtml(peerName)} joined the world!</span>`);
      this.refreshPeople();
    });

    this.client.on('peer_left', ({ peerId, peerName }) => {
      this.remotePlayers.removePeer(peerId);
      this.remotePlayers.skins.delete(peerId);
      this.chat(`<span style="color:#ef4444;">✦ ${escapeHtml(peerName)} left the world.</span>`);
      this.refreshPeople();
    });

    this.client.on('player_state', ({ peerId, state }) => {
      this.remotePlayers.updatePeerState(peerId, state);
    });

    // A dead player's drops, for everyone; the host gives each to the first who walks over it.
    this.sharedDrops = new Map(); // id -> dropped-item entry
    this.client.on('drops', ({ drops }) => this.spawnSharedDrops(drops));
    this.client.on('taken', (taken) => this.dropTaken(taken));

    // Skins: everyone else's, as they arrive; this player's own, sent again whenever it is changed.
    this.client.on('skin', ({ peerId, png, model }) => this.remotePlayers.setSkin(peerId, { png, model }));
    this.offSkinChange = skinManager.onChange?.(() => { if (this.isHosting || this.isJoined) void this.shareMySkin(); });

    this.client.on('block_update', ({ x, y, z, blockId }) => this.applyRemoteBlock(x, y, z, blockId));

    this.client.on('chat', ({ peerId, sender, text }) => {
      if (peerId === this.client.clientId) return;
      this.chat(`<span style="color:#38bdf8;font-weight:bold;">&lt;${escapeHtml(sender)}&gt;</span> ${escapeHtml(text)}`);
    });

    this.client.on('host_disconnected', ({ message }) => {
      this.remotePlayers.clear();
      this.remoteShots.clear();
      this.isJoined = false;
      this.refreshPeople();
      this.showEnded(message);
    });

    this.client.on('signalling_lost', () => {
      this.setHostNotice('Reconnecting to the sharing service. Friends already here are not affected, but nobody new can join until it is back.', '#f59e0b');
    });
    this.client.on('signalling_restored', () => {
      this.setHostNotice('Your world is live. Anyone opening the link will join it.', '#10b981');
    });

    this.client.on('error', ({ message }) => {
      this.chat(`<span style="color:#f59e0b;">⚠ ${escapeHtml(message)}</span>`);
    });

    this.client.on('hurt', (hit) => this.takeHit(hit));
    // Another player's arrow or snowball, drawn flying (it hurts no one here: the shooter's game and the host decide).
    this.client.on('shot', (shot) => this.showShot(shot));
    // Chest contents another player changed.
    this.client.on('container', ({ x, y, z, items }) => {
      if (!this.game.chestManager?.setChestItems) return;
      this.game.chestManager.setChestItems(x, y, z, items, { silent: true });
    });
    // This player's chest changes, for everyone else.
    if (this.game.chestManager) {
      this.game.chestManager.onContentsChanged = (chest) => {
        if (this.client.connected) this.client.sendContainer(chest.x, chest.y, chest.z, chest.items);
      };
    }
    // Someone else was hit: their avatar flashes red, with crit stars and damage hearts (pvpCombat.js), as Java shows a
    // hit between two other players. The hurt sound comes from the player who was hit.
    this.client.on('peer_hurt', ({ peerId, isCritical, damage }) => {
      this.remotePlayers.triggerHurt(peerId);
      const peer = this.remotePlayers.remotePlayers?.get(peerId);
      if (!peer) return;
      soundsAt(this.game.sounds, peer.currentPos)?.playHurt?.();
      const at = peer.currentPos;
      this.game.entities?.combatParticles?.spawnHit({ x: at.x, y: at.y, z: at.z }, hitParticles({ critical: isCritical, damage }));
    });
    this.client.on('time_sync', ({ worldTime }) => {
      if (typeof worldTime === 'number') {
        this.game.worldTime = worldTime;
        this.game.sky?.setTime?.(worldTime);
      }
    });
    this.client.on('settings', ({ pvp }) => {
      if (this.hostPvpToggle) this.hostPvpToggle.checked = pvp;
      this.chat(pvp
        ? '<span style="color:#f59e0b;font-weight:bold;">⚔ PvP is on: players can attack each other.</span>'
        : '<span style="color:#10b981;font-weight:bold;">🛡 PvP is off: players cannot hurt each other.</span>');
    });
  }

  // --- players attacking players ------------------------------------------------------------

  /** The other player under the crosshair, within reach, when this world is shared. */
  pickRemotePlayer(origin, direction, reach) {
    if (!this.client.connected) return null;
    return this.remotePlayers.pickPlayer(origin, direction, reach);
  }

  /**
   * Hit another player. The host judges it (shareSession.js deliverAttack); with PvP off it is refused, and the player
   * is told why, once every few seconds rather than on every swing.
   * @returns {boolean} whether the hit was sent
   */
  attackRemotePlayer(peerId, damage, options = {}) {
    const refused = this.client.attackPlayer(peerId, damage, options);
    if (refused === 'pvp_off') {
      const now = Date.now();
      if (!this.pvpOffNoticeAt || now - this.pvpOffNoticeAt > 4000) {
        this.pvpOffNoticeAt = now;
        this.chat('<span style="color:#94a3b8;">🛡 PvP is off in this world: players cannot hurt each other.</span>');
      }
    }
    return refused === null;
  }

  /**
   * Another player hit this one. Taken as a melee hit from where the attacker stood, so armour, a raised shield, the
   * hit-invulnerability window, Creative mode and the knockback all apply as they do to a mob's hit.
   */
  takeHit({ attackerName, damage, from, weapon, isSprint, isCritical, knockbackLevel = 0, fireAspect = 0, projectile = null, flame = false, direction = null, push = null, floorY = null, piercing = false }) {
    const player = this.game.player;
    if (!player || player.isDead) return;
    if (projectile === 'wind_charge') return this.takeWindCharge({ attackerName, damage, push, floorY });
    const flight = projectile && knockbackDirection(direction);
    const source = flight ? { x: player.position.x - flight.x, y: player.position.y, z: player.position.z - flight.z }
      : from ? { x: from.x, y: from.y, z: from.z } : null;
    const before = player.health;
    // An arrow is a projectile hit -- a raised shield and Projectile Protection answer it; a snowball or an egg deals
    // nothing and only knocks back. Either way the push is a player's (fromPlayer), not a mob's.
    const damageType = projectile === 'arrow' ? 'arrow' : 'player';
    player.takeDamage(damage, source, damageType, null, {
      weapon, isSprint, isCritical, fromYaw: flight ? Math.atan2(-flight.x, -flight.z) : from?.yaw,
      knockbackLevel: knockbackLevel || (isSprint ? 1 : 0), fromPlayer: true, piercing,
    });
    // Fire Aspect sets the player alight when the hit got through: 4 seconds a level; a Flame arrow for 5 (Flame).
    if (fireAspect > 0 && player.health < before) igniteActor(player, fireAspectSeconds(fireAspect));
    if (flame && player.health < before) igniteActor(player, 5);
    this.game.ui?.updateStats?.();
    // Minecraft's death messages for a player killed by another: "was slain by", "was shot by".
    if (player.isDead || player.health <= 0) {
      const verb = projectile === 'arrow' ? 'was shot by' : projectile ? 'was pummeled by' : 'was slain by';
      this.chat(`<span style="color:#ef4444;">${escapeHtml(this.client.playerName)} ${verb} ${escapeHtml(attackerName)}</span>`);
    }
  }

  /**
   * Another player's wind charge reached this player (the host judged it): a direct hit's 1 damage, and its burst's
   * push -- less this player's Blast Protection (15% a level) -- as a burst here would push (windCharge.js). A player's
   * charge leaves fall damage counted only below the burst's height (Wind Charge). A flying Creative player is not
   * pushed (Explosion).
   */
  takeWindCharge({ attackerName, damage = 0, push = null, floorY = null }) {
    const player = this.game.player;
    if (damage > 0) player.takeDamage(damage, null, 'wind_charge', null, { fromPlayer: true, projectile: true,
      from: push ? { x: player.position.x - push.x, z: player.position.z - push.z } : null });
    if (push && !(player.isFlying && player.gamemode === 'creative')) {
      const keep = 1 - blastProtectionResistance(this.game.inventory?.armor);
      const impulse = { x: push.x * keep, y: push.y * keep, z: push.z * keep };
      if (Math.hypot(impulse.x, impulse.y, impulse.z) > 0) pushPlayer(player, impulse, Number.isFinite(floorY) ? floorY : null);
    }
    this.game.ui?.updateStats?.();
    if (player.isDead || player.health <= 0) this.chat(`<span style="color:#ef4444;">${escapeHtml(this.client.playerName)} was pummeled by ${escapeHtml(attackerName)}</span>`);
  }

  /** The other players, where this game draws them, for a wind charge this player threw (windCharge.js bodies). */
  remoteBodies() {
    if (!this.client.connected) return [];
    const out = [];
    for (const [peerId, peer] of this.remotePlayers.remotePlayers ?? []) {
      if (peer?.dead || peer?.avatar?.mesh?.visible === false || !peer?.currentPos) continue;
      out.push({ peerId, feet: { x: peer.currentPos.x, y: peer.currentPos.y, z: peer.currentPos.z } });
    }
    return out;
  }

  /**
   * This player's wind charge reached another player: `damage` (a direct hit's 1, else 0) and its burst's `push`
   * ({x, y, z} blocks a tick), for the host to judge and the target's game to apply.
   * @returns {string|null} why it was refused, or null when it went
   */
  windChargeHit(peerId, damage, push, { floorY = null } = {}) {
    if (!this.client.connected) return 'not_connected';
    const refused = this.client.attackPlayer(peerId, damage, { projectile: 'wind_charge', push, ...(Number.isFinite(floorY) ? { floorY } : {}) });
    if (refused === null && damage > 0) this.remotePlayers.triggerHurt?.(peerId);
    return refused;
  }

  /**
   * A projectile this player fired moved from `from` to `to` this step: if it passed through another player, that is a
   * hit, judged by the host as a melee hit is (with a longer range). Arrows, snowballs and eggs call this.
   * @param {{kind:'arrow'|'snowball'|'egg', damage?:number, flame?:boolean, piercing?:boolean}} shot
   * @returns {boolean} whether it hit someone, so the projectile stops there
   */
  projectileHit(from, to, { kind, damage = 0, flame = false, punch = 0, piercing = false } = {}) {
    if (!this.client.connected || !from || !to) return false;
    const dir = new THREE.Vector3(to.x - from.x, to.y - from.y, to.z - from.z);
    const length = dir.length();
    if (!(length > 1e-6)) return false;
    dir.divideScalar(length);
    // A projectile is not a point: an arrow's box is half a block (Arrow), a snowball's a quarter.
    const pad = kind === 'arrow' ? 0.25 : 0.125;
    const hit = this.remotePlayers.pickPlayer(from, dir, length, { pad });
    if (!hit) return false;
    const peer = this.remotePlayers.remotePlayers.get(hit.peerId);
    if (peer?.dead || peer?.avatar?.mesh?.visible === false) return false;
    // Punch: a bow's knockback enchantment (wiki, Punch), carried as a hit's knockback level.
    const flight = knockbackDirection(dir);
    const refused = this.client.attackPlayer(hit.peerId, damage, { projectile: kind, ...(flight ? { direction: flight } : {}), ...(flame ? { flame: true } : {}), ...(piercing ? { piercing: true } : {}), ...(punch > 0 ? { knockbackLevel: punch } : {}) });
    // With PvP off the shot passes on, as it does in Java with pvp=false.
    if (refused === 'pvp_off') return false;
    if (refused === null) {
      if (kind === 'arrow') this.game.sounds?.playArrowHit?.() ?? this.game.sounds?.playHit?.();
      if (damage > 0) this.remotePlayers.triggerHurt?.(hit.peerId);
      const at = peer?.currentPos;
      if (at && damage > 0) this.game.entities?.combatParticles?.spawnHit?.({ x: at.x, y: at.y, z: at.z }, hitParticles({ damage }), {});
    }
    return true;
  }

  /**
   * This player threw or fired something: everyone else sees it (remoteShots.js). Another player's arrow used to be
   * invisible -- it hurt, and nothing was seen -- and so was every other throw. `velocity` for what flies; `extra` is
   * a firework's burst height (`top`), a potion's item (`item`), an arrow's `flaming` and `spectral`.
   */
  shareShot(kind, origin, velocity = null, extra = {}) {
    if (!this.client.connected || !origin) return false;
    const shot = { kind, x: origin.x, y: origin.y, z: origin.z };
    if (velocity) Object.assign(shot, { vx: velocity.x, vy: velocity.y, vz: velocity.z });
    for (const [key, value] of Object.entries(extra)) if (value !== undefined && value !== false && value !== null) shot[key] = value;
    return this.client.sendShot(shot);
  }

  /** Another player's shot: the same thing, for show only. */
  showShot({ peerId = null, ...shot }) {
    return this.remoteShots.show(shot, peerId);
  }

  /** Whether a projectile moving from `from` to `to` passed through another player (it stops there, drawn only). */
  projectileTouches(from, to, { pad = 0.25, except = null } = {}) {
    if (!this.client.connected || !from || !to) return false;
    const dir = new THREE.Vector3(to.x - from.x, to.y - from.y, to.z - from.z);
    const length = dir.length();
    if (!(length > 1e-6)) return false;
    return Boolean(this.remotePlayers.pickPlayer(from, dir.divideScalar(length), length, { pad, except }));
  }

  // --- a dead player's drops -------------------------------------------------------------------

  /**
   * This player died in a shared world: what it carried drops for everyone, as in Java, not only in this world.
   * `stacks` are deathAndRespawn.js collectDeathDrops stacks.
   * @returns {boolean} whether the drops were shared (then the caller drops nothing itself)
   */
  shareDeathDrops(origin, stacks) {
    if (!this.client.connected || !stacks?.length || !origin) return false;
    const items = stacks.map((s) => {
      const stack = s.item ?? s;
      return { id: stack.id, count: stack.count, isBlock: Boolean(stack.isBlock),
        ...(Array.isArray(stack.enchantments) ? { enchantments: stack.enchantments } : {}),
        ...(Number.isFinite(stack.durability) ? { durability: stack.durability } : {}) };
    });
    return this.client.dropItems(origin.x, origin.y, origin.z, items);
  }

  /** Drops the host announced: shown here, and claimed through the host when this player walks over one. */
  spawnSharedDrops(drops) {
    const entities = this.game.entities;
    if (!entities?.spawnDroppedItem) return;
    for (const drop of drops) {
      if (this.sharedDrops.has(drop.id)) continue;
      const scatter = new THREE.Vector3((Math.random() - 0.5) * 2, 2 + Math.random(), (Math.random() - 0.5) * 2);
      const entry = entities.spawnDroppedItem(new THREE.Vector3(drop.x, drop.y + 0.5, drop.z), drop.item.id, drop.item.isBlock, drop.item.count, {
        velocity: scatter,
        ...(drop.item.enchantments ? { enchantments: drop.item.enchantments } : {}),
        ...(Number.isFinite(drop.item.durability) ? { durability: drop.item.durability } : {}),
      });
      if (!entry) continue;
      entry.claim = () => this.client.claimDrop(drop.id);
      entry.sharedDropId = drop.id;
      this.sharedDrops.set(drop.id, entry);
    }
  }

  /** A drop was picked up: gone for everyone, and in the inventory of whoever got it. */
  dropTaken({ id, by, item }) {
    const entry = this.sharedDrops.get(id);
    if (entry) {
      const entities = this.game.entities;
      const index = entities?.droppedItems?.indexOf(entry) ?? -1;
      if (index >= 0) entities.droppedItems.splice(index, 1);
      entities?.itemVisuals?.release?.(entry.group);
      this.sharedDrops.delete(id);
    }
    const me = this.client.isHost ? 'host' : this.client.clientId;
    if (by !== me || !item) return;
    const added = this.game.inventory?.addItem?.(item.id, item.isBlock, item.count, item.enchantments ?? null);
    if (added === false) {
      // A full inventory: it lands at this player's feet, as this player's own.
      const p = this.game.player?.position;
      if (p) this.game.entities?.spawnDroppedItem?.(p.clone(), item.id, item.isBlock, item.count);
    }
    this.game.sounds?.playPop?.() ?? this.game.sounds?.playClick?.();
    this.game.ui?.updateHotbar?.();
  }

  /** Host: the PvP switch on the sharing screen. Remembered, and sent to everyone already here. */
  setPvp(on) {
    try { globalThis.localStorage?.setItem(PVP_KEY, on ? 'on' : 'off'); } catch { /* storage blocked: this session only */ }
    if (this.isHosting) this.client.setPvp(on);
  }

  /** Apply another player's block edit to this world, and redraw what it touches. */
  applyRemoteBlock(x, y, z, blockId) {
    const world = this.game.world;
    world.setVoxel(x, y, z, blockId);
    const cx = Math.floor(x / 16);
    const cz = Math.floor(z / 16);
    const rebuild = (chunkX, chunkZ) => {
      const chunk = world.getChunk(chunkX, chunkZ);
      if (chunk) this.game.rebuildChunkMesh(chunk);
    };
    rebuild(cx, cz);
    // An edit on a chunk's edge changes the face its neighbour draws.
    const lx = x & 15;
    const lz = z & 15;
    if (lx === 0) rebuild(cx - 1, cz); else if (lx === 15) rebuild(cx + 1, cz);
    if (lz === 0) rebuild(cx, cz - 1); else if (lz === 15) rebuild(cx, cz + 1);
  }

  // --- the dialogs ----------------------------------------------------------------------------

  wireUIEvents() {
    if (this.btnHostWorldPause) {
      this.btnHostWorldPause.onclick = () => {
        this.game.ui?.closeAllModals?.();
        this.hostWorld();
      };
    }

    if (this.btnStartJoin) this.btnStartJoin.onclick = () => this.openJoinCode();
    if (this.btnJoinCodeCancel) this.btnJoinCodeCancel.onclick = () => this.joinCodeModal?.classList.add('hidden');
    if (this.btnJoinCodeConfirm) this.btnJoinCodeConfirm.onclick = () => this.joinTypedCode();
    if (this.joinCodeInput) {
      this.joinCodeInput.addEventListener('input', () => {
        // Digits only, as they are typed.
        const digits = this.joinCodeInput.value.replace(/\D+/g, '').slice(0, 4);
        if (digits !== this.joinCodeInput.value) this.joinCodeInput.value = digits;
        this.joinCodeError?.classList.add('hidden');
      });
      this.joinCodeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); this.joinTypedCode(); }
        if (e.key === 'Escape') this.joinCodeModal?.classList.add('hidden');
      });
    }

    if (this.btnCopyShareLink && this.hostShareLinkInput) {
      this.btnCopyShareLink.onclick = () => this.copy(this.hostShareLinkInput.value, this.btnCopyShareLink);
    }

    const closeHostModal = () => { if (this.hostModal) this.hostModal.classList.add('hidden'); };
    if (this.btnCloseHostWorld) this.btnCloseHostWorld.onclick = closeHostModal;
    if (this.btnDismissHostModal) this.btnDismissHostModal.onclick = closeHostModal;
    if (this.btnStopSharing) this.btnStopSharing.onclick = () => { this.leave(); closeHostModal(); };
    if (this.hudBadge) this.hudBadge.onclick = () => { if (this.isHosting) this.showHostModal(); };
    if (this.hostPvpToggle) {
      this.hostPvpToggle.checked = savedPvpChoice();
      this.hostPvpToggle.onchange = () => this.setPvp(this.hostPvpToggle.checked);
    }

    if (typeof window !== 'undefined') {
      // Closing the tab should tell everyone, rather than leaving them to notice the silence.
      window.addEventListener('pagehide', () => this.client.disconnect(true));
    }
  }

  async copy(text, button) {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const field = document.createElement('textarea');
        field.value = text;
        document.body.appendChild(field);
        field.select();
        document.execCommand('copy');
        field.remove();
      }
      const original = button.textContent;
      button.textContent = '✔ Copied!';
      setTimeout(() => { button.textContent = original; }, 2000);
    } catch (error) {
      console.warn('[Sharing] could not copy the link:', error);
    }
  }

  setHostNotice(text, color = '#10b981') {
    if (this.hostNoticeText) this.hostNoticeText.textContent = text;
    if (this.hostNotice) this.hostNotice.style.color = color;
  }

  showHostModal() {
    if (this.hostModal) this.hostModal.classList.remove('hidden');
    this.refreshPeople();
  }

  // --- hosting --------------------------------------------------------------------------------

  /**
   * Start sharing this world, or show the link again when it is already shared. A world's own game (a mod's lobby)
   * passes `{ quiet: true }` to share without the sharing window, and shows the code itself.
   * @returns {Promise<{roomId: string, shareUrl: string}|null>}
   */
  async hostWorld({ quiet = false, pvp: forcePvp } = {}) {
    if (!this.game.worldGenerated) {
      await this.game.generateNewWorld();
      const startOverlay = document.getElementById('start-overlay');
      if (startOverlay) startOverlay.style.display = 'none';
    }
    if (this.isHosting) { if (!quiet) this.showHostModal(); return { roomId: this.roomId, shareUrl: this.shareUrl }; }

    if (this.hostError) this.hostError.classList.add('hidden');
    try {
      const pvp = typeof forcePvp === 'boolean' ? forcePvp : this.hostPvpToggle ? this.hostPvpToggle.checked : savedPvpChoice();
      const data = await this.client.hostRoom(this.playerName(), { seed: this.game.world.seed, worldTime: this.game.worldTime, settings: { pvp } });
      this.isHosting = true;
      void this.shareMySkin();
      this.roomId = data.roomId;
      this.shareUrl = data.shareUrl;
      this.presentLink(data);
      if (!quiet) this.showHostModal();
      this.refreshPeople();
      if (this.game.player) {
        const p = this.game.player;
        this.client.sendPlayerState(this.myState({ swinging: false }));
      }
      if (!quiet) this.chat('<span style="color:#10b981;font-weight:bold;">🌐 Your world is shared. Send the link to friends; keep this tab open while they play.</span>');
      return data;
    } catch (error) {
      console.error('[Sharing] could not start sharing:', error);
      if (quiet) throw error;
      this.showHostError(describeShareError(error));
      return null;
    }
  }

  showHostError(message) {
    if (this.hostLinkSection) this.hostLinkSection.classList.add('hidden');
    if (this.hostError) {
      this.hostError.textContent = message;
      this.hostError.classList.remove('hidden');
    }
    if (this.hostModal) this.hostModal.classList.remove('hidden');
  }

  presentLink({ roomId, shareUrl }) {
    if (this.hostLinkSection) this.hostLinkSection.classList.remove('hidden');
    if (this.hostRoomIdBadge) this.hostRoomIdBadge.textContent = roomId;
    if (this.hostShareLinkInput) this.hostShareLinkInput.value = shareUrl;
    this.setHostNotice('Your world is live. Anyone opening the link will join it.');
    // Only this computer can open a localhost address, so say so, and offer the addresses that a friend could use.
    const local = isLocalOnlyAddress(shareUrl);
    if (this.hostLocalWarning) this.hostLocalWarning.classList.toggle('hidden', !local);
    void this.loadNetworkLinks(roomId, shareUrl, local);
  }

  /** The addresses other computers on this network can reach the game at, each as a ready link. */
  async loadNetworkLinks(roomId, shareUrl, local) {
    if (!this.hostLanLinks) return;
    this.hostLanLinks.replaceChildren();
    let info;
    try {
      const response = await fetch('/api/share/info');
      if (!response.ok) return;
      info = await response.json();
    } catch {
      return;
    }
    const signal = new URL(shareUrl).searchParams.get('signal');
    // On a public address the link already works for everyone; on localhost, the network links are the useful ones.
    if (!local || !info?.lan?.length) return;
    const heading = document.createElement('div');
    heading.textContent = 'For friends on the same Wi-Fi or network:';
    heading.style.cssText = 'font-size:12px;color:#94a3b8;margin:4px 0;';
    this.hostLanLinks.appendChild(heading);
    for (const lan of info.lan) {
      const link = buildShareUrl(lan.url, roomId, signal ? { signal } : {});
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:6px;align-items:center;margin-bottom:6px;';
      const text = document.createElement('input');
      text.type = 'text';
      text.readOnly = true;
      text.value = link;
      text.className = 'mc-input-text';
      text.style.cssText = 'flex:1;font-family:monospace;font-size:12px;background:#090d16;padding:6px 8px;';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mc-btn';
      button.textContent = '📋';
      button.title = 'Copy this link';
      button.onclick = () => this.copy(link, button);
      row.append(text, button);
      this.hostLanLinks.appendChild(row);
    }
  }

  // --- joining --------------------------------------------------------------------------------

  /** The start screen's Join: ask for the code. */
  openJoinCode() {
    if (!this.joinCodeModal) return;
    this.joinCodeModal.classList.remove('hidden');
    this.joinCodeError?.classList.add('hidden');
    if (this.joinCodeInput) { this.joinCodeInput.value = ''; this.joinCodeInput.focus?.(); }
  }

  /**
   * Join the world whose code was typed. A code that is not four digits is answered in the box; one that names no
   * shared world is answered by the join screen, as a link's is.
   * @returns {Promise<void>|null} the join, or null when the code was refused in the box
   */
  joinTypedCode() {
    const code = normalizeRoomCode(this.joinCodeInput?.value ?? '');
    if (!isValidRoomCode(code)) {
      if (this.joinCodeError) {
        this.joinCodeError.textContent = 'A join code is four digits.';
        this.joinCodeError.classList.remove('hidden');
      }
      return null;
    }
    this.joinCodeModal?.classList.add('hidden');
    return this.joinWorld(code);
  }

  setJoinStatus(title, percent, text, subtext = '') {
    if (this.joinOverlay) this.joinOverlay.classList.remove('hidden');
    if (this.joinOverlayTitle) this.joinOverlayTitle.textContent = title;
    if (this.joinProgressFill) {
      this.joinProgressFill.style.width = `${percent}%`;
      this.joinProgressFill.style.background = '';
    }
    if (this.joinStatusText) this.joinStatusText.textContent = text;
    if (this.joinStatusSubtext) this.joinStatusSubtext.textContent = subtext;
    if (this.btnJoinCancel) this.btnJoinCancel.classList.add('hidden');
  }

  /** A join that cannot continue: say why, and offer the way back. */
  showJoinFailure(message) {
    this.setJoinStatus('🌐 Could not join', 100, message);
    if (this.joinProgressFill) this.joinProgressFill.style.background = '#ef4444';
    this.offerWayBack();
  }

  /** The host has gone: a world you joined does not outlive its host. */
  showEnded(message) {
    this.setJoinStatus('🌐 The world was closed', 100, message, 'Your own worlds are untouched.');
    if (this.joinProgressFill) this.joinProgressFill.style.background = '#f59e0b';
    this.offerWayBack();
  }

  offerWayBack() {
    if (!this.btnJoinCancel) return;
    this.btnJoinCancel.textContent = 'Back to Main';
    this.btnJoinCancel.classList.remove('hidden');
    this.btnJoinCancel.onclick = () => {
      this.leave();
      this.joinOverlay?.classList.add('hidden');
      document.getElementById('btn-title-screen')?.click();
      // Back to Main is only wired once the pause menu exists; if it is not there yet, show the start screen.
      const start = document.getElementById('start-overlay');
      if (start) start.style.display = 'flex';
      // A link's code is spent once the player chooses to leave, so a reload does not try to join again.
      try { history.replaceState(null, '', location.pathname); } catch { /* not allowed here */ }
    };
  }

  /**
   * Join the world a page's address names. A link with no usable code says so rather than doing nothing.
   * @param {string} search `location.search`
   */
  joinFromLink(search) {
    const code = parseJoinCode(search);
    if (!code) {
      this.showJoinFailure(describeShareError(new ShareError('bad_code', 'bad code')));
      return Promise.resolve();
    }
    return this.joinWorld(code);
  }

  /**
   * Join the world a link names.
   * Everything the player sees is on the join overlay: finding the host, connecting, receiving the world.
   */
  async joinWorld(roomId, playerName = this.playerName()) {
    const started = performance.now();
    /** How long each stage of a join took, in milliseconds, kept for diagnosis and for the tests. */
    this.joinTimings = {};
    const mark = (stage) => { this.joinTimings[stage] = Math.round(performance.now() - started); };
    this.setJoinStatus('🌐 Joining a shared world', 15, 'Finding the host…', 'Connecting through the sharing service.');
    const startOverlay = document.getElementById('start-overlay');
    if (startOverlay) startOverlay.style.display = 'none';

    // The host sends the world the moment this player says hello, so listen for it before joining.
    let offSnapshot = () => {};
    let timer;
    const snapshot = new Promise((resolve, reject) => {
      const settle = (fn) => (value) => { clearTimeout(timer); fn(value); };
      offSnapshot = this.client.on('world_snapshot', settle(resolve));
      const offError = this.client.on('error', ({ message }) => { offError(); settle(reject)(new Error(message)); });
      const offGone = this.client.on('host_disconnected', ({ message }) => { offGone(); settle(reject)(new ShareError('host_left', message)); });
      timer = setTimeout(() => reject(new ShareError('connect_timeout', 'The host did not send the world in time.')), 90_000);
      timer.unref?.();
    });
    snapshot.catch(() => {}); // handled where it is awaited

    try {
      const joined = await this.client.joinRoom(roomId, playerName);
      mark('connected');
      this.roomId = joined.roomId;
      this.isJoined = true;
      void this.shareMySkin();
      this.setJoinStatus('🌐 Joining a shared world', 45, 'Connected to the host. Receiving the world…', 'This can take a few seconds for a large world.');

      const { snapshot: data, bytes } = await snapshot;
      mark('received');
      this.joinTimings.snapshotBytes = bytes;
      this.setJoinStatus('🌐 Joining a shared world', 70, 'Building the world…');
      await this.deserialize(this.game, data.mapData, {
        progress: (percent, stage) => this.setJoinStatus('🌐 Joining a shared world', Math.max(70, Math.min(99, percent)), 'Building the world…', stage),
      });

      if (data.hostPos) {
        this.game.player.position.set(data.hostPos.x + 1.2, data.hostPos.y, data.hostPos.z + 1.2);
        this.game.player.yaw = data.hostYaw || 0;
      }
      if (typeof data.worldTime === 'number') {
        this.game.worldTime = data.worldTime;
        this.game.sky?.setTime?.(data.worldTime);
      } else if (typeof this.client.worldInfo?.worldTime === 'number') {
        this.game.worldTime = this.client.worldInfo.worldTime;
        this.game.sky?.setTime?.(this.client.worldInfo.worldTime);
      }
      this.game.worldGenerated = true;
      this.game.worldReady = true;
      this.game.worldType = 'shared';
      if (this.game.player) {
        const p = this.game.player;
        this.client.sendPlayerState(this.myState({ swinging: false }));
      }
      mark('built');
      console.info('[Sharing] joined in', this.joinTimings);

      // Everyone already here, not only the host.
      for (const peer of this.client.peers.values()) {
        if (peer.id !== this.client.clientId) this.remotePlayers.addPeer(peer.id, peer.name, peer.isHost);
      }
      if (this.joinOverlay) this.joinOverlay.classList.add('hidden');
      this.refreshPeople();
      this.chat(`<span style="color:#10b981;font-weight:bold;">🌐 You joined ${escapeHtml(this.client.peers.get('host')?.name ?? 'a')}'s world. Welcome!</span>`);
    } catch (error) {
      console.error('[Sharing] could not join:', error);
      this.client.disconnect(true);
      this.isJoined = false;
      this.showJoinFailure(describeShareError(error));
    } finally {
      offSnapshot();
    }
  }

  /** Send this player's skin to the others (skinShare.js); a skin that cannot be read is simply not shared. */
  async shareMySkin() {
    try {
      const skin = await shareableSkin(skinManager.getEquippedSkin());
      if (skin) this.client.sendSkin(skin);
    } catch (error) {
      console.warn('[Sharing] could not share the skin:', error?.message ?? error);
    }
  }

  // --- leaving --------------------------------------------------------------------------------

  /** Stop sharing, or leave the world you joined, and forget everyone. */
  leave() {
    this.client.disconnect(true);
    this.remotePlayers.clear();
    this.remoteShots.clear();
    this.isHosting = false;
    this.isJoined = false;
    this.roomId = null;
    this.shareUrl = null;
    this.hostModal?.classList.add('hidden');
    this.refreshPeople();
  }

  // --- what is on screen ----------------------------------------------------------------------

  refreshPeople() {
    this.updateConnectedPlayersUI();
    this.updateHudBadge();
  }

  updateConnectedPlayersUI() {
    if (!this.hostConnectedList) return;
    this.hostConnectedList.replaceChildren();
    const row = (label, tag, color, background) => {
      const el = document.createElement('div');
      el.style.cssText = `font-size:12px;color:#f1f5f9;display:flex;align-items:center;justify-content:space-between;background:${background};padding:5px 8px;border-radius:4px;`;
      const name = document.createElement('span');
      name.textContent = label; // text, never markup: a name comes from another player
      const state = document.createElement('span');
      state.textContent = tag;
      state.style.cssText = `color:${color};font-size:11px;font-weight:bold;`;
      el.append(name, state);
      this.hostConnectedList.appendChild(el);
    };
    row(`★ ${this.isHosting ? 'You (Host)' : (this.client.peers.get('host')?.name ?? 'Host')}`, 'HOST', '#38bdf8', 'rgba(0,0,0,0.3)');
    for (const peer of this.client.peers.values()) {
      if (peer.isHost) continue;
      row(`👤 ${peer.id === this.client.clientId ? `${peer.name} (you)` : peer.name}`, 'CONNECTED', '#10b981', 'rgba(0,0,0,0.25)');
    }
  }

  updateHudBadge() {
    if (!this.hudBadge) return;
    const count = this.client.peers.size || 1;
    if (this.client.connected) {
      this.hudBadge.classList.remove('hidden');
      this.hudBadge.style.cursor = this.isHosting ? 'pointer' : 'default';
      if (this.hudText) this.hudText.textContent = `${this.isHosting ? 'Sharing' : 'Joined'}: ${count} player${count > 1 ? 's' : ''}`;
    } else {
      this.hudBadge.classList.add('hidden');
    }
  }

  // --- what the game tells us -----------------------------------------------------------------

  onBlockPlaced(x, y, z, blockId) {
    if (this.client.connected) this.client.sendBlockUpdate(x, y, z, blockId);
  }

  onBlockBroken(x, y, z) {
    if (this.client.connected) this.client.sendBlockUpdate(x, y, z, BLOCKS.AIR);
  }

  onChatSent(text) {
    if (this.client.connected) this.client.sendChat(text);
  }

  update(dt) {
    this.remotePlayers.update(dt);
    this.remoteShots.update(dt);
    // Periodically sync world time from host to guests
    if (this.isHosting && this.client.peers.size > 1 && typeof this.game.worldTime === 'number') {
      this.timeSyncTimer = (this.timeSyncTimer || 0) + dt;
      const currentTime = Math.round(this.game.worldTime);
      const jumped = Math.abs(currentTime - (this.lastSyncedTime ?? currentTime)) > 200;
      if (this.timeSyncTimer >= 1.5 || jumped) {
        this.timeSyncTimer = 0;
        this.lastSyncedTime = currentTime;
        this.client.sendTimeSync(currentTime);
      }
    }
    // With nobody else here there is nobody to tell.
    if (!this.client.connected || !this.game.player || this.client.peers.size < 2) return;
    this.broadcastTimer += dt;
    if (this.broadcastTimer < 0.04) return; // 25 updates a second
    this.broadcastTimer = 0;
    this.client.sendPlayerState(this.myState({ swinging: Boolean(this.game.isMouseDown) }));
  }

  /**
   * What the others see of this player: where it is and how it moves, what it holds, and its look -- armour, off hand,
   * a raised shield, a drawn bow, flames, invisibility, a fishing line (playerLook.js).
   */
  myState({ swinging = false } = {}) {
    const p = this.game.player;
    return {
      x: Number(p.position.x.toFixed(3)),
      y: Number(p.position.y.toFixed(3)),
      z: Number(p.position.z.toFixed(3)),
      yaw: Number(p.yaw.toFixed(3)),
      pitch: Number(p.pitch.toFixed(3)),
      isSneaking: Boolean(p.isSneaking),
      isSprinting: Boolean(p.isSprinting),
      isSwinging: swinging,
      activeItem: this.game.inventory?.getActiveItem?.()?.id || null,
      dead: Boolean(p.isDead || p.health <= 0),
      ...lookOf(this.game),
    };
  }
}

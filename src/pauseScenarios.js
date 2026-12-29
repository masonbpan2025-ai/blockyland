// The Player Inspector's "Pausing" cases: the game's own pause (gamePause.js) and sounds (audio.js), with a zombie hunting,
// an arrow in flight and a player falling, each moved by the game's own code, frame by frame.
import * as THREE from 'three';
import { savedMapSession } from './savedMapScenarios.js';
import { GamePause } from './gamePause.js';
import { SoundEngine } from './audio.js';
import { createMobDebugSession } from './mobDebugSession.js';

const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });

/** Something that is shown or hidden, as the page's windows are. */
function menu() {
  const w = { hidden: true };
  w.classList = { contains: (name) => name === 'hidden' && w.hidden };
  return w;
}
/** An audio context that says what it was told; Web Audio's own is not in Node. */
function audioContext() {
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} });
  const node = (kind) => ({ kind, gain: param(), frequency: param(), Q: param(), detune: param(), start() {}, stop() {}, to: null, connect(to) { this.to = to; return to; } });
  return { state: 'running', currentTime: 0, sampleRate: 8000, made: [], destination: node('speakers'),
    createGain() { const n = node('gain'); this.made.push(n); return n; }, createOscillator() { const n = node('oscillator'); this.made.push(n); return n; },
    createBiquadFilter: () => node('filter'), createBufferSource: () => node('buffer'), createBuffer: (c, length) => ({ getChannelData: () => new Float32Array(length) }),
    suspend() { this.state = 'suspended'; return Promise.resolve(); }, resume() { this.state = 'running'; return Promise.resolve(); } };
}

/** A small running game with its pause menu and a window that can be opened from it. */
export function pausableSession() {
  const { game, player } = savedMapSession();
  const pauseModal = menu(), mapModal = menu();
  game.ui = { pauseModal, isModalOpen: () => !pauseModal.hidden || !mapModal.hidden, addChatMessage() {} };
  const sounds = game.sounds = new SoundEngine();
  const ctx = sounds.ctx = audioContext();
  sounds.masterGain = ctx.createGain();
  sounds.masterGain.connect(ctx.destination);
  game.savedMaps = null;
  game.pause = new GamePause(game);
  // The hunt: a zombie after a target, and an arrow over their heads.
  const hunt = createMobDebugSession(new THREE.Scene());
  const zombie = hunt.reset('zombie');
  hunt.player.gamemode = 'survival';
  hunt.manager.spawnArrow(new THREE.Vector3(0, 6, 0), new THREE.Vector3(1, 1, 0), zombie, { speed: 8 });
  const arrow = hunt.manager.arrows[0];
  player.position.set(8.5, 60, 8.5); // in the air, falling
  let played = 0;
  /** One frame, as Game.animate runs it: paused, nothing after the first line is reached. */
  const frame = (dt = 0.05) => {
    if (game.pause.update()) return;
    played += dt;
    hunt.tick(dt);
    player.update(dt);
  };
  const at = (p) => p.toArray().map((n) => n.toFixed(3)).join(', ');
  return { game, player, ctx, sounds, pauseModal, mapModal,
    where: () => ({ zombie: at(zombie.mesh.position), arrow: at(arrow.mesh.position), player: at(player.position), time: played.toFixed(2) }),
    run(seconds) { for (let t = 0; t < seconds - 1e-6; t += 0.05) frame(); } };
}

const still = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]);

export function pauseScenarios() {
  const group = 'Pausing', view = {};
  return [
    { id: 'pause-world', group, title: 'Paused: mobs, arrows and the player stand still', view,
      rule: 'While the game is paused everything in it is paused: no entity moves and no time passes.',
      run() {
        const s = pausableSession();
        const start = s.where(); s.run(0.3); const before = s.where();
        s.pauseModal.hidden = false; s.run(5); const paused = s.where();
        s.pauseModal.hidden = true; s.run(0.3); const after = s.where();
        return verdict([[still(start, before).length === 4, 'playing: the zombie, the arrow and the player all move'], [still(before, paused).length === 0, `paused for 5 s: nothing moved (the zombie at ${paused.zombie})`],
          [still(paused, after).length === 4, 'back in the game: they all go on from there']]);
      } },
    { id: 'pause-sounds', group, title: 'Paused: every sound stops, and goes on afterwards', view,
      rule: 'While the game is paused its sounds and music are paused too, and go on from the same place afterwards.',
      run() {
        const s = pausableSession();
        s.run(0.05); const playing = s.ctx.state;
        s.pauseModal.hidden = false; s.run(0.1); const paused = s.ctx.state;
        const count = s.ctx.made.length;
        s.sounds.playBreak('wood'); // something still asks for a sound
        const reaches = s.ctx.made.slice(count).filter((n) => n.kind === 'gain' && n.to === s.sounds.outputGain).length, stays = s.ctx.state;
        s.pauseModal.hidden = true; s.run(0.05); const after = s.ctx.state;
        s.sounds.playBreak('wood');
        const heard = s.ctx.made.some((n) => n.kind === 'gain' && n.to === s.sounds.outputGain);
        return verdict([[playing === 'running', 'playing: sounds play'], [paused === 'suspended', 'paused: they stop where they are'], [reaches === 0 && stays === 'suspended', 'a new sound is not heard, and does not start them again'],
          [after === 'running' && heard, 'back in the game: they go on, and new ones are heard']]);
      } },
    { id: 'pause-windows', group, title: 'A window opened from the pause menu keeps the game paused', view,
      rule: 'Saving the map or choosing packs from the pause menu does not let the game run on behind the window.',
      run() {
        const s = pausableSession();
        s.pauseModal.hidden = false; s.run(0.05);
        const before = s.where();
        s.pauseModal.hidden = true; s.mapModal.hidden = false; s.run(1);
        const during = still(before, s.where()).length;
        s.mapModal.hidden = true; s.run(0.1);
        const closed = !s.game.pause.paused;
        s.mapModal.hidden = false; s.run(0.1);
        return verdict([[during === 0, 'the save window, from the pause menu: still paused'], [closed, 'closed: the game goes on'], [!s.game.pause.paused, 'a window opened while playing (a chest) does not pause it']]);
      } },
    { id: 'pause-shared', group, title: 'A world shared with others goes on', view,
      rule: 'In a world shared with other players the pause menu does not stop the world, which is theirs too, as on a Minecraft server.',
      run() {
        const s = pausableSession();
        s.game.worldSync = { isHosting: true };
        s.pauseModal.hidden = false;
        const before = s.where(); s.run(0.3);
        return verdict([[still(before, s.where()).length === 4 && s.ctx.state === 'running', 'the world and its sounds go on']]);
      } },
  ];
}

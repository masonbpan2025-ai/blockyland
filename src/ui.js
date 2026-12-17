import { RecipeBookPanel } from './recipeBookUi.js';
import { compassTarget, needleAngle } from './compass.js';
import { renderHorseInventory } from './horseInventory.js';
import { packsModal } from './packsModal.js';
import { syncAgentTerminalControls } from './agentTerminalControls.js';
import { AgentControlBridge } from './agentControl/bridge.js';
import { runGameTool } from './agentControl/gameTools.js';
import { forgetOldAgentKeys } from './agentControl/forgetOldKeys.js';
import { RequestTracker } from './agentControl/requestTracker.js';

// Offline Mode off: the Agent Terminal's requests go to the player's own AI app (src/agentControl/).
const AGENT_CONTROL_STORAGE = 'mc_agent_control';
// The small terminal (docked in a corner over a clear view of the world).
const TERMINAL_COMPACT_STORAGE = 'mc_agent_terminal_compact';
import { allowsAgentTerminal } from './sessionSettings.js';
import { BLOCKS, BLOCK_DEFS, ITEMS, stackLimitFor } from './blocks.js';
import { canMergeStacks } from './inventory.js';
import { durabilityFraction, maxDurabilityFor } from './durability.js';
import { getBiomeDef, BIOMES } from './biomes.js';
import { VILLAGER_TRADES } from './crafting.js';
import { PROFESSIONS, VILLAGER_LEVELS, calculateTradeCost, executeTrade, DEFAULT_PLAYER_KEY } from './villagerEconomy.js';
import { isWanderingTrader } from './wanderingTraderBehavior.js';
import { CREATIVE_TABS, ALL_CREATIVE_ITEMS, getCreativeItemsByTab, searchCreativeItems, refreshCreativeCatalog } from './creativeCatalog.js';
import { getSmeltingRecipe, getFuelBurnTime } from './furnace.js';
import { generationPresetList } from './dataPackPresets.js';
import { bindDataPackPanel } from './dataPackPanel.js';
import { installBundledPack, BUNDLED_PACK_NAME } from './dataPackBundle.js';
import { setPackEnabled, removePack } from './dataPackStore.js';
import {
  getDefaultPathInfo,
  fetchSavedMaps,
  fetchDesignedWorlds,
  loadDesignedWorld,
  saveMapToDefault,
  loadMapFromDefault,
  deleteSavedMap,
  saveMapToCustomFile,
  loadMapFromCustomFile
} from './mapManager.js';
import { exportMapToMcWorld } from './io/mcworldExporter.js';
import { galleryTiles, tileMatches } from './modsGallery.js';
import {
  isEnchantableItem,
  calculateBookshelfCount,
  generateEnchantmentOffers,
  applyEnchantment
} from './enchanting.js';
import { getExpProgress, consumePlayerLevels, addPlayerExperience } from './experience.js';
import { renderPlayerDoll } from './playerDoll.js';
import { BrewingManager, getBrewingResult, POTION_DATA } from './brewing.js';
import { calculateAnvilResult, getAnvilDegradation } from './anvil.js';
import { calculateGrindstoneResult } from './grindstone.js';
import { advancementEvent } from './advancements.js';
import { calculateSmithingResult } from './smithing.js';
import { teardownWorld } from './worldTeardown.js';
import { escapeHtml } from './multiplayer/shareProtocol.js';
import { decorateTrimIcon } from './trimIcon.js';
import { trimTooltipLine } from './trimVisuals.js';
import { applyBlockIcon } from './blockIcons.js';
import { calculateBeaconPyramid, applyBeaconBuffs, calculateConduitFrame, applyConduitPower } from './beaconConduit.js';
import { showDifficultyDialog } from './dialogUtils.js';

/**
 * Resolve an item icon path, falling back to a generated tile when the asset is missing.
 *
 * Generated content references icon paths that may not exist. Rather than let that render as a
 * broken image, a missing icon becomes a small coloured square carrying the item name's initial,
 * which stays legible and tells the player which item they are looking at.
 */
export function resolveItemIcon(icon, name = '') {
  if (icon) return icon;
  return placeholderItemIcon(name);
}

const placeholderIconCache = new Map();

/** Draw a placeholder icon for a named item. Cached, because the hotbar re-renders every frame. */
export function placeholderItemIcon(name = '') {
  const label = (name || '?').trim();
  const key = label || '?';
  if (placeholderIconCache.has(key)) return placeholderIconCache.get(key);
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  // Deterministic colour per name, so the same item always looks the same.
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  const hue = hash % 360;
  ctx.fillStyle = `hsl(${hue}, 38%, 34%)`;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = `hsl(${hue}, 38%, 22%)`;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((label[0] || '?').toUpperCase(), size / 2, size / 2 + 1);
  const url = canvas.toDataURL();
  placeholderIconCache.set(key, url);
  return url;
}

/**
 * The debug screen's "Targeted" line: the block under the crosshair, by name.
 *
 * While the pointer is locked the crosshair sits wherever the mouse is, so the raycast target the game
 * already tracks (`Game.targetBlock`) is the block being hovered. The line is written from updateDebug,
 * which returns early unless F3 has turned the debug screen on, so it only appears in debug mode.
 */
export function targetedBlockLabel(target) {
  if (!target) return 'Targeted: -';
  const def = BLOCK_DEFS[target.blockId];
  const name = def?.name || `block ${target.blockId}`;
  return `Targeted: ${name} (${target.x} ${target.y} ${target.z})`;
}

/**
 * How a worn tool's remaining life should look, or null when there is nothing to draw.
 *
 * Vanilla hides the bar while a tool is pristine, so a new pickaxe looks like any other item until it has
 * taken damage, and the colour runs green -> yellow -> red as it empties. `durabilityFraction` already
 * answers "how much is left", for stacks that record `maxDurability` as well as for a bare item id.
 */
export function durabilityBarSpec(stack) {
  const fraction = durabilityFraction(stack);
  if (fraction === null || fraction >= 1) return null;
  if (fraction > 0.5) return { fraction, tier: 'high' };
  if (fraction > 0.25) return { fraction, tier: 'mid' };
  return { fraction, tier: 'low' };
}

/** The tooltip line for a worn tool ("Durability 41 / 59"), or null when it never wears or is untouched. */
export function durabilityLabel(stack) {
  if (!durabilityBarSpec(stack)) return null;
  const max = typeof stack.maxDurability === 'number' ? stack.maxDurability : maxDurabilityFor(stack.id);
  const left = typeof stack.durability === 'number' ? stack.durability : max;
  return `Durability ${left} / ${max}`;
}

/**
 * F3+H: the tooltip lines vanilla adds once advanced tooltips are on, which name the item and give its exact
 * durability. A stack of 64 dirt gets nothing, because there is nothing extra to say about it.
 */
export function advancedTooltipLines(item) {
  if (!item) return [];
  const lines = [];
  if (typeof item.id === 'string') {
    lines.push(`minecraft:${item.id}`);
  } else if (item.id !== undefined && BLOCK_DEFS[item.id]) {
    lines.push(`minecraft:${String(BLOCK_DEFS[item.id].name || item.id).toLowerCase().replace(/\s+/g, '_')}`);
  }
  const max = typeof item.maxDurability === 'number' ? item.maxDurability : maxDurabilityFor(item.id);
  if (max) lines.push(`Durability ${typeof item.durability === 'number' ? item.durability : max} / ${max}`);
  return lines;
}

/**
 * The compass direction the camera looks along, for the debug screen. The camera looks down -Z at yaw 0, which is
 * north, and turning left (yaw increasing) goes west. Yaw 0 was labelled "south (+Z)" and yaw π "north": the
 * player starts every world looking north (wiki, Your first 10 minutes: "you are always facing north at the start
 * of the game") and the debug screen said south.
 */
export function facingLabel(yaw = 0) {
  const a = ((yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  if (a >= Math.PI * 0.25 && a < Math.PI * 0.75) return 'west (-X)';
  if (a >= Math.PI * 0.75 && a < Math.PI * 1.25) return 'south (+Z)';
  if (a >= Math.PI * 1.25 && a < Math.PI * 1.75) return 'east (+X)';
  return 'north (-Z)';
}

/**
 * Suppress browser context menu during gameplay so right-clicking to interact with blocks
 * (crafting tables, chests, furnaces, etc.) or clicking in inventory/modals never opens
 * the native "Save image as..." / "Copy image" menu.
 * Allows the native context menu only inside editable form fields (input, textarea, select, contenteditable).
 */
export function preventGameContextMenu(e) {
  const target = e.target;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
    return;
  }
  e.preventDefault();
}

export class UIManager {
  constructor(inventory, player, world, mobs, sounds, game = null) {
    this.inv = inventory;
    // The recipe book beside the crafting grids (recipeBookUi.js).
    this.recipeBook = new RecipeBookPanel(this);
    this.player = player;
    this.world = world;
    this.mobs = mobs;
    this.sounds = sounds;
    this.game = game;

    // Elements
    this.hotbarEl = document.getElementById('hotbar-wrapper');
    this.healthBarEl = document.getElementById('health-bar');
    this.armorBarEl = document.getElementById('armor-bar');
    this.hungerBarEl = document.getElementById('hunger-bar');
    this.airBarEl = document.getElementById('air-bar');
    this.offhandHudEl = document.getElementById('offhand-hud-slot');
    this.expBarEl = document.getElementById('exp-bar');
    this.expLevelEl = document.getElementById('exp-level');

    this.debugScreen = document.getElementById('debug-screen');
    this.debugScreenRight = document.getElementById('debug-screen-right');
    this.showDebug = false;

    // Modals
    this.invModal = document.getElementById('inventory-modal');
    this.craftModal = document.getElementById('crafting-modal');
    this.furnaceModal = document.getElementById('furnace-modal');
    this.closeFurnaceBtn = document.getElementById('close-furnace');
    this.furnaceInputSlot = document.getElementById('furnace-input-slot');
    this.furnaceFuelSlot = document.getElementById('furnace-fuel-slot');
    this.furnaceOutputSlot = document.getElementById('furnace-output-slot');
    this.furnaceFlameActive = document.getElementById('furnace-flame-active');
    this.furnaceArrowFill = document.getElementById('furnace-arrow-fill');
    this.currentFurnacePos = null;

    this.chestModal = document.getElementById('chest-modal');
    this.closeChestBtn = document.getElementById('close-chest');
    this.chestTitle = document.getElementById('chest-title');
    this.chestSlotsGrid = document.getElementById('chest-slots-grid');
    this.currentChestPos = null;

    this.enchantingModal = document.getElementById('enchanting-modal');
    this.closeEnchantingBtn = document.getElementById('close-enchanting');
    this.enchantItemSlot = document.getElementById('enchant-item-slot');
    this.enchantLapisSlot = document.getElementById('enchant-lapis-slot');
    this.enchantBookshelvesNum = document.getElementById('enchant-bookshelves-num');
    this.currentEnchantingPos = null;
    this.enchantSlottedItem = null;
    this.enchantSlottedLapis = null;
    this.currentOffers = [];

    this.villagerModal = document.getElementById('villager-modal');

    // Brewing Stand. The stands themselves live in `brewingManager`, one per block position, because a
    // stand's contents belong to the block and not to the open window: a single stand held here meant
    // opening a second stand discarded the first one's bottles, and a stand left to brew forgot
    // everything the moment the player walked away.
    this.brewingModal = document.getElementById('brewing-modal');
    this.closeBrewingBtn = document.getElementById('close-brewing');
    this.brewingManager = new BrewingManager();
    this.brewingStand = null; // the stand of the open window, or null when the window is closed
    this.currentBrewingPos = null;

    // Anvil
    this.anvilModal = document.getElementById('anvil-modal');
    this.closeAnvilBtn = document.getElementById('close-anvil');
    this.anvilLeftItem = null;
    this.anvilRightItem = null;
    this.anvilCustomName = '';
    this.currentAnvilPos = null;

    // Smithing Table
    this.smithingModal = document.getElementById('smithing-modal');
    this.closeSmithingBtn = document.getElementById('close-smithing');
    this.smithingTemplateItem = null;
    this.smithingBaseItem = null;
    this.smithingAdditionItem = null;
    this.currentSmithingPos = null;

    // Grindstone
    this.grindstoneModal = document.getElementById('grindstone-modal');
    this.closeGrindstoneBtn = document.getElementById('close-grindstone');
    this.grindstoneTopItem = null;
    this.grindstoneBottomItem = null;
    this.currentGrindstonePos = null;

    // Beacon
    this.beaconModal = document.getElementById('beacon-modal');
    this.closeBeaconBtn = document.getElementById('close-beacon');
    this.beaconPos = null;
    this.beaconState = null;
    this.beaconPaymentItem = null;
    this.beaconSelectedPrimary = null;
    this.beaconSelectedSecondary = null;

    this.pauseModal = document.getElementById('pause-menu');
    this.mobDebugButton = document.getElementById('btn-mob-debug');
    this.mobDebugEnabled = false;
    this.startOverlay = document.getElementById('start-overlay');
    this.geminiModal = document.getElementById('gemini-modal');

    // AI Agent Terminal Elements
    this.geminiLogFeed = document.getElementById('gemini-log-feed');
    this.geminiForm = document.getElementById('gemini-form');
    this.geminiPromptInput = document.getElementById('gemini-prompt-input');
    this.geminiExecBtn = document.getElementById('gemini-exec-btn');
    this.geminiStatusPill = document.getElementById('gemini-status-pill');
    this.geminiStatusText = document.getElementById('gemini-status-text');
    this.geminiProgressWrapper = document.getElementById('gemini-progress-wrapper');
    this.geminiProgressBar = document.getElementById('gemini-progress-bar');
    this.geminiProgressLabel = document.getElementById('gemini-progress-label');
    this.geminiOfflineBtn = document.getElementById('gemini-offline-btn');
    this.geminiOfflineState = document.getElementById('gemini-offline-state');
    this.geminiCloseBtn = document.getElementById('gemini-close-btn');
    this.geminiViewToggle = document.getElementById('gemini-view-toggle');
    // Connect AI: the player's own AI app, through Agent Control (src/agentControl/)
    this.agentConnectBtn = document.getElementById('agent-connect-btn');
    this.agentDisconnectBtn = document.getElementById('agent-disconnect-btn');
    this.agentConnectDrawer = document.getElementById('agent-connect-drawer');
    this.agentConnectStatus = document.getElementById('agent-connect-status');
    this.agentConnectCode = document.getElementById('agent-connect-code');
    this.agentConnectSetup = document.getElementById('agent-connect-setup');
    this.agentConnectPrompt = document.getElementById('agent-connect-prompt');
    this.agentConnectCopySetup = document.getElementById('agent-connect-copy-setup');
    this.agentConnectCopyPrompt = document.getElementById('agent-connect-copy-prompt');
    this.agentConnectNewCode = document.getElementById('agent-connect-new-code');
    this.agentConnectCollapse = document.getElementById('agent-connect-collapse');
    this.agentConnectDetails = document.getElementById('agent-connect-details');
    this.agentActivity = document.getElementById('agent-activity');
    this.agentActivityIcon = document.getElementById('agent-activity-icon');
    this.agentActivityText = document.getElementById('agent-activity-text');
    this.agentActivityTime = document.getElementById('agent-activity-time');
    this.geminiCompactBtn = document.getElementById('gemini-compact-btn');
    this.agentControl = null;

    // Attached-image (vision) elements
    this.geminiImagePreviewContainer = document.getElementById('gemini-image-preview-container');
    this.geminiImagePreview = document.getElementById('gemini-image-preview');
    this.geminiImageBadge = document.getElementById('gemini-image-badge');
    this.geminiImageRemoveBtn = document.getElementById('gemini-image-remove-btn');
    this.geminiAttachBtn = document.getElementById('gemini-attach-btn');
    this.geminiFileInput = document.getElementById('gemini-file-input');
    this.geminiTerminalCard = document.querySelector('.gemini-terminal-card');
    this.currentAttachedImage = null;

    this.geminiAgent = null;

    // Floating item cursor
    this.floatingItem = document.getElementById('floating-cursor-item');

    // Creative Mode Inventory Elements
    this.creativeModal = document.getElementById('creative-modal');
    this.creativeTabsTop = document.getElementById('creative-tabs-top');
    this.creativeTabsBottom = document.getElementById('creative-tabs-bottom');
    this.creativeSlotsScroll = document.getElementById('creative-slots-scroll');
    this.creativeSurvivalView = document.getElementById('creative-survival-view');
    this.creativeStorageGrid = document.getElementById('creative-storage-grid');
    this.creativePlayerPreview = document.getElementById('creative-player-preview');
    this.creativeSearchWrapper = document.getElementById('creative-search-wrapper');
    this.creativeItemGrid = document.getElementById('creative-item-grid');
    this.creativeHotbarGrid = document.getElementById('creative-hotbar-grid');
    this.creativeSearchInput = document.getElementById('creative-search-input');
    this.creativeClearSearchBtn = document.getElementById('creative-clear-search-btn');
    this.creativeTabTitle = document.getElementById('creative-tab-title');
    this.creativeItemCount = document.getElementById('creative-item-count');
    this.creativeDestroySlot = document.getElementById('creative-destroy-slot');
    this.btnClearHotbar = document.getElementById('btn-clear-hotbar');
    this.closeCreative = document.getElementById('close-creative');
    this.playerPreviewBox = document.getElementById('player-preview-box');
    this.mcTooltip = document.getElementById('mc-tooltip');
    this.mcTooltipTitle = document.getElementById('mc-tooltip-title');
    this.mcTooltipSub = document.getElementById('mc-tooltip-sub');
    this.activeCreativeTab = 'building_blocks';
    this.creativeSearchQuery = '';

    // Chat
    this.chatContainer = document.getElementById('chat-container');
    this.chatMessages = document.getElementById('chat-messages');
    this.chatInputWrapper = document.getElementById('chat-input-wrapper');
    this.chatInput = document.getElementById('chat-input');
    this.isChatOpen = false;

    // Dedicated Designed Worlds Modal Elements
    this.designedWorldsModal = document.getElementById('designed-worlds-modal');
    this.mapDesignedList = document.getElementById('map-designed-list');
    this.mapDesignedCount = document.getElementById('map-designed-count');
    this.mapDesignedFeedback = document.getElementById('map-designed-feedback');
    this.btnCloseDesignedModal = document.getElementById('btn-close-designed-modal');
    this.modsSearchInput = document.getElementById('mods-search');

    // Map Manager Modal Elements (Saved Worlds)
    this.mapModal = document.getElementById('map-modal');
    this.mapDefaultPathDisplay = document.getElementById('map-default-path-display');
    this.tabSaveMap = document.getElementById('tab-save-map');
    this.tabLoadMap = document.getElementById('tab-load-map');
    this.mapTabSaveContent = document.getElementById('map-tab-save-content');
    this.mapTabLoadContent = document.getElementById('map-tab-load-content');
    this.mapSaveNameInput = document.getElementById('map-save-name-input');
    this.btnSaveDefault = document.getElementById('btn-save-default');
    this.btnSaveCustom = document.getElementById('btn-save-custom');
    this.mapSaveFeedback = document.getElementById('map-save-feedback');
    this.btnOpenCustomFile = document.getElementById('btn-open-custom-file');
    this.btnRefreshSaves = document.getElementById('btn-refresh-saves');
    this.mapFileUploadInput = document.getElementById('map-file-upload-input');
    this.mapSavesList = document.getElementById('map-saves-list');
    this.mapSavesCount = document.getElementById('map-saves-count');
    this.mapLoadFeedback = document.getElementById('map-load-feedback');
    this.btnCloseMapModal = document.getElementById('btn-close-map-modal');
    this.btnSaveMap = document.getElementById('btn-save-map');
    // The pause menu's "Load / Manage Maps" button became the Cheats toggle. The map loader is still reached
    // with `/maps`, which is deliberately not cheats-gated, so nothing lost its only route.

    // Biome Selection Modal Elements
    this.biomeModal = document.getElementById('world-biome-modal');
    this.worldBiomeSelect = document.getElementById('world-biome-select');
    this.worldDataPackSelect = document.getElementById('world-datapack-select');
    this.worldDataPackHint = document.getElementById('world-datapack-hint');
    this.worldSeedInput = document.getElementById('world-seed-input');
    this.worldBonusChest = document.getElementById('world-bonus-chest');
    this.btnRandomizeSeed = document.getElementById('btn-randomize-seed');
    this.btnCreateWorldConfirm = document.getElementById('btn-create-world-confirm');
    this.btnCloseBiomeModal = document.getElementById('btn-close-biome-modal');
    this.biomeInfoCard = document.getElementById('biome-info-card');
    this.biomeInfoIcon = document.getElementById('biome-info-icon');
    this.biomeInfoName = document.getElementById('biome-info-name');
    this.biomeInfoDimension = document.getElementById('biome-info-dimension');
    this.biomeInfoDesc = document.getElementById('biome-info-desc');
    this.biomeTagCategory = document.getElementById('biome-tag-category');
    this.biomeTagBlocks = document.getElementById('biome-tag-blocks');
    this.biomeTagMobs = document.getElementById('biome-tag-mobs');

    // Callbacks
    this.onCommand = null;

    this.setupUI();
  }

  setupUI() {
    this.initHotbarDOM();
    this.initStatusBarsDOM();
    this.bindInventoryEvents();
    this.bindCreativeEvents();
    this.bindVillagerTradeEvents();
    this.bindPauseEvents();
    this.bindMapModalEvents();
    this.bindBiomeModalEvents();
    this.bindWorldModeControls();
    this.bindDataPackPresetSelect();

    this.bindDataPackPanel();
    this.bindChatEvents();
    this.bindFloatingCursor();

    const leaveBedBtn = document.getElementById('leave-bed-btn');
    if (leaveBedBtn) {
      leaveBedBtn.onclick = () => {
        if (this.game?.bedManager?.isSleeping) {
          this.game.bedManager.leaveBed();
        }
      };
    }

    if (this.closeFurnaceBtn) {
      this.closeFurnaceBtn.onclick = () => this.closeFurnaceModal();
    }
    if (this.closeChestBtn) {
      this.closeChestBtn.onclick = () => this.closeChestModal();
    }
    if (this.closeEnchantingBtn) {
      this.closeEnchantingBtn.onclick = () => this.closeEnchantingModal();
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('contextmenu', preventGameContextMenu, true);
    }

    window.addEventListener('keydown', (e) => {
      // Toggle F3 Debug
      if (e.code === 'F3') {
        e.preventDefault();
        this.showDebug = !this.showDebug;
        this.debugScreen.style.display = this.showDebug ? 'block' : 'none';
        this.debugScreenRight.style.display = this.showDebug ? 'block' : 'none';
      }

      // Hotbar selection 1-9, or the second half of a Creative toolbar activator (C + 1-9 saves the row,
      // X + 1-9 restores one).
      // Playing beside the Agent Terminal: Enter or T goes back to typing in it, rather than opening chat.
      if ((e.code === 'Enter' || e.code === 'KeyT') && !e.repeat && !this.isChatOpen && this.isPlayingBesideTerminal()) {
        e.preventDefault();
        this.focusTerminalPrompt();
        return;
      }

      if (e.code >= 'Digit1' && e.code <= 'Digit9' && !this.isChatOpen && !this.isTerminalBlocking() && !this.isModalOpen()) {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          const index = parseInt(e.code.replace('Digit', '')) - 1;
          const armed = this.toolbarActivator && performance.now() - (this.toolbarActivatorAt ?? 0) < 1000;
          if (armed) {
            const action = this.toolbarActivator;
            this.toolbarActivator = null;
            this.toolbarActivatorConsumed = true;
            if (action === 'save') this.saveCreativeToolbar(index);
            else this.loadCreativeToolbar(index);
          } else {
            this.inv.activeSlot = index;
            this.updateHotbar();
          }
        }
      }

      // E: Open/close inventory or close current open modal
      if (e.code === 'KeyE' && !this.isChatOpen && !this.isGeminiOpen()) {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          e.preventDefault();
          if (this.isModalOpen()) {
            this.closeAllModals();
          } else {
            this.toggleInventory();
          }
        }
      }

      // C: Open/close the AI Agent Terminal
      //
      // Cheats only. The terminal can hand out items, summon mobs and move the clock, so in an ordinary
      // Survival world it is a cheat console and this key does nothing -- which is what "key C should not
      // work in survival mode" asks for. Creative worlds have cheats on by default, so it still opens there.
      //
      // In Creative, C is also vanilla's save-toolbar activator. Both cannot act on the key press, so the
      // terminal waits for the release: press a digit first and the row is saved, otherwise the release
      // opens the terminal, which is where the player was heading anyway.
      if (e.code === 'KeyC') {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        const allowed = this.game?.allowsAgentTerminal?.() ?? false;
        if (allowed && activeTag !== 'INPUT' && activeTag !== 'TEXTAREA' && !this.isChatOpen) {
          if (this.game?.player?.gamemode === 'creative') {
            // Vanilla's save-toolbar activator shares this key, so the terminal waits for the release: a
            // digit pressed while C is held saves a row, otherwise the release opens the terminal.
            e.preventDefault();
            this.toolbarActivator = 'save';
            this.toolbarActivatorAt = performance.now();
            this.pendingTerminalToggle = true;
          } else {
            e.preventDefault();
            this.toggleGeminiTerminal();
          }
        }
      }

      // X: vanilla's load-toolbar activator, which has no other meaning in this build.
      if (e.code === 'KeyX' && this.game?.player?.gamemode === 'creative' && !this.isChatOpen) {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          this.toolbarActivator = 'load';
          this.toolbarActivatorAt = performance.now();
        }
      }

      // T or /: Open chat
      if ((e.code === 'KeyT' || e.code === 'Slash') && !this.isModalOpen() && !this.isChatOpen && !this.isGeminiOpen()) {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          e.preventDefault();
          this.openChat(e.code === 'Slash' ? '/' : '');
        }
      }

      // ESC: Close open modals or toggle pause menu
      if (e.code === 'Escape') {
        if (this.game?.bedManager?.isSleeping) {
          this.game.bedManager.leaveBed();
          return;
        } else if (this.isChatOpen) {
          this.closeChat();
        } else if (this.isGeminiOpen()) {
          // Escape closes only the terminal, never also the pause menu. Playing beside it, the browser drops the
          // pointer lock on the same key (some browsers deliver the key too, some only the lock loss): noted here so
          // that loss is not read as "pause".
          if (this.isPlayingBesideTerminal()) this.terminalClosedByKeyAt = performance.now();
          this.closeGeminiTerminal({ relock: !this.isPlayingBesideTerminal() });
        } else if (this.isModalOpen()) {
          this.closeAllModals();
        } else if (document.pointerLockElement) {
          // Mouse attached: release pointer lock and show pause menu
          document.exitPointerLock();
          this.togglePauseMenu();
        } else {
          this.togglePauseMenu();
        }
      }
    });

    // The Creative toolbar activator keys finish on release: a consumed activator has already done its
    // work, while an unconsumed C still owes the player the Agent Terminal.
    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyC') {
        const consumed = this.toolbarActivatorConsumed;
        this.toolbarActivator = null;
        this.toolbarActivatorConsumed = false;
        if (!consumed && this.pendingTerminalToggle) this.toggleGeminiTerminal();
        this.pendingTerminalToggle = false;
      } else if (e.code === 'KeyX') {
        this.toolbarActivator = null;
        this.toolbarActivatorConsumed = false;
      }
    });

    // Mouse scroll wheel cycles hotbar slots
    window.addEventListener('wheel', (e) => {
      if (this.isModalOpen() || this.isChatOpen || this.isTerminalBlocking()) return;
      if (e.deltaY > 0) {
        this.inv.activeSlot = (this.inv.activeSlot + 1) % 9;
      } else if (e.deltaY < 0) {
        this.inv.activeSlot = (this.inv.activeSlot + 8) % 9;
      }
      this.updateHotbar();
    });
  }

  /**
   * Creative mode, C + 1-9: remember the current hotbar row under that number.
   *
   * The rows are kept in memory for the session, which is the part of vanilla's saved toolbars that matters
   * while building. Items are copied, so later edits to the hotbar do not rewrite the saved row.
   */
  saveCreativeToolbar(index) {
    this.savedToolbars ??= {};
    this.savedToolbars[index] = this.inv.hotbar.map((item) => (item ? { ...item } : null));
    this.addChatMessage(`Saved toolbar ${index + 1}`, 'system');
    return this.savedToolbars[index];
  }

  /** Creative mode, X + 1-9: put a row saved with C + the same number back on the hotbar. */
  loadCreativeToolbar(index) {
    const saved = this.savedToolbars?.[index];
    if (!saved) {
      this.addChatMessage(`No saved toolbar ${index + 1}`, 'error');
      return null;
    }
    for (let i = 0; i < 9; i++) this.inv.hotbar[i] = saved[i] ? { ...saved[i] } : null;
    this.updateHotbar();
    this.addChatMessage(`Loaded toolbar ${index + 1}`, 'system');
    return saved;
  }

  isModalOpen() {
    if (this.game?.modRuntime?.exclusiveSimulation || this.game?.modRuntime?.isModalOpen?.()) return true;
    const defeatOverlay = typeof document !== 'undefined' ? document.getElementById('defeat-overlay') : null;

    const isDefeatOpen = defeatOverlay && !defeatOverlay.classList.contains('hidden') && defeatOverlay.classList.contains('visible');
    const deathOverlay = typeof document !== 'undefined' ? document.getElementById('death-overlay') : null;
    if (deathOverlay && !deathOverlay.classList.contains('hidden')) return true;

    if (typeof document !== 'undefined') {
      // The Agent Terminal counts only while it has the mouse (isTerminalBlocking, below): beside it the world plays.
      const anyGameModal = document.querySelector('.game-modal:not(.hidden):not(#gemini-modal)');
      if (anyGameModal) return true;
    }

    return (!this.invModal.classList.contains('hidden')) ||
           (this.creativeModal && !this.creativeModal.classList.contains('hidden')) ||
           (!this.craftModal.classList.contains('hidden')) ||
           (this.furnaceModal && !this.furnaceModal.classList.contains('hidden')) ||
           (this.chestModal && !this.chestModal.classList.contains('hidden')) ||
           (this.enchantingModal && !this.enchantingModal.classList.contains('hidden')) ||
           (!this.villagerModal.classList.contains('hidden')) ||
           (!this.pauseModal.classList.contains('hidden')) ||
           (this.designedWorldsModal && !this.designedWorldsModal.classList.contains('hidden')) ||
           (this.mapModal && !this.mapModal.classList.contains('hidden')) ||
           (this.biomeModal && !this.biomeModal.classList.contains('hidden')) ||
           Boolean(isDefeatOpen) ||
           Boolean(this.game?.modRuntime?.isModalOpen?.()) ||
           this.isTerminalBlocking();
  }

  closeAllModals() {
    // The brewing window is closed by its own method rather than by hiding the element: it owns the
    // "open stand" reference, and leaving it set would keep repainting a window that is no longer shown.
    if (this.brewingModal && !this.brewingModal.classList.contains('hidden')) {
      this.closeBrewingModal();
    }
    this.invModal.classList.add('hidden');
    if (this.inv) this.inv.recipeGhost = null;
    if (this.villagerModal) this.villagerModal.classList.add('hidden');
    if (this.activeVillager) this.activeVillager.tradingWith = false;
    this.activeVillager = null;
    if (this.game) this.game.tradingOpen = false;
    if (this.creativeModal) this.creativeModal.classList.add('hidden');
    this.craftModal.classList.add('hidden');
    if (this.furnaceModal) this.furnaceModal.classList.add('hidden');
    if (this.game?.furnaceManager) this.game.furnaceManager.closeOpenFurnace();
    this.currentFurnacePos = null;
    if (this.chestModal) this.chestModal.classList.add('hidden');
    if (this.game?.chestManager) this.game.chestManager.closeChest();
    this.currentChestPos = null;
    if (this.enchantingModal && !this.enchantingModal.classList.contains('hidden')) {
      this.closeEnchantingModal();
    }
    if (this.anvilModal && !this.anvilModal.classList.contains('hidden')) {
      this.closeAnvilModal();
    }
    if (this.grindstoneModal && !this.grindstoneModal.classList.contains('hidden')) {
      this.closeGrindstoneModal();
    }
    if (this.smithingModal && !this.smithingModal.classList.contains('hidden')) {
      this.closeSmithingModal();
    }
    if (this.beaconModal && !this.beaconModal.classList.contains('hidden')) {
      this.closeBeaconModal();
    }
    this.villagerModal.classList.add('hidden');
    this.pauseModal.classList.add('hidden');
    if (this.designedWorldsModal) this.designedWorldsModal.classList.add('hidden');
    if (this.mapModal) this.mapModal.classList.add('hidden');
    if (this.biomeModal) this.biomeModal.classList.add('hidden');
    if (this.geminiModal) this.geminiModal.classList.add('hidden');
    if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
      const allModals = document.querySelectorAll('.game-modal');
      allModals.forEach(m => m.classList.add('hidden'));
      if (document.activeElement?.blur) {
        document.activeElement.blur();
      }
    }
    if (this.player) {
      this.player.keys = {};
      this.player.controlsDisabled = Boolean(this.game?.modRuntime?.exclusiveSimulation);
      this.player.isSleeping = false;
    }
    this.hideTooltip();

    // Return any cursor item to inventory
    if (this.inv.cursorItem) {
      this.inv.addItem(this.inv.cursorItem.id, this.inv.cursorItem.isBlock, this.inv.cursorItem.count);
      this.inv.cursorItem = null;
    }
    // Always sync the ghost icon, whether or not an item was held: this is the
    // single place every close path funnels through, so it cannot be left visible.
    this.updateFloatingCursor();
  }

  requestGamePointerLock() {
    if (this.game?.modRuntime?.exclusiveSimulation) return;
    const el = this.game?.renderer?.domElement || (typeof document !== 'undefined' ? document.getElementById('canvas-container') : null);
    if (el && typeof el.requestPointerLock === 'function') {
      try {
        const res = el.requestPointerLock();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch (err) {}
    }
  }

  playPopSound() {
    if (this.sounds && typeof this.sounds.playPop === 'function') {
      this.sounds.playPop();
    } else if (this.sounds && typeof this.sounds.playClick === 'function') {
      this.sounds.playClick();
    }
  }

  initHotbarDOM() {
    this.hotbarEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const slot = document.createElement('div');
      slot.className = 'hotbar-slot' + (i === this.inv.activeSlot ? ' active' : '');
      slot.dataset.slot = i;

      slot.addEventListener('click', () => {
        this.inv.activeSlot = i;
        this.updateHotbar();
      });

      this.hotbarEl.appendChild(slot);
    }
    this.updateHotbar();
  }

  /** Turn each hotbar compass's needle toward its target, or spin it where there is none. */
  updateCompassNeedles(game) {
    if (!this.hotbarEl || !game?.player) return;
    const needles = this.hotbarEl.querySelectorAll('.compass-needle');
    if (!needles.length) return;
    const now = performance.now() / 1000;
    for (const needle of needles) {
      const item = this.inv.hotbar[Number(needle.dataset.slot)];
      const target = compassTarget(game, item);
      const angle = target ? needleAngle(game.player.position, game.player.yaw, target) : (now * 7 + Number(needle.dataset.slot)) % (Math.PI * 2);
      needle.style.transform = `translate(-50%, -100%) rotate(${angle}rad)`;
      needle.dataset.angle = angle.toFixed(3);
      needle.dataset.spinning = target ? '0' : '1';
    }
  }

  /** Show the held map's drawing in a corner of the screen (maps.js), with the player's marker. */
  renderHeldMap(map, player) {
    if (typeof document === 'undefined') return;
    let canvas = this.heldMapCanvas;
    if (!map) { if (canvas) canvas.style.display = 'none'; return; }
    if (!canvas) {
      canvas = this.heldMapCanvas = document.createElement('canvas');
      canvas.width = canvas.height = 128; canvas.id = 'held-map';
      Object.assign(canvas.style, { position: 'fixed', right: '16px', bottom: '84px', width: '256px', height: '256px', imageRendering: 'pixelated', background: '#d8c9a3', border: '3px solid #6b5a3a', zIndex: 20, pointerEvents: 'none' });
      document.body.appendChild(canvas);
    }
    canvas.style.display = 'block';
    const ctx = canvas.getContext('2d');
    if (canvas.dataset.version !== String(map.version) || canvas.dataset.map !== `${map.centerX},${map.centerZ},${map.scale}`) {
      const img = ctx.createImageData(128, 128);
      for (let i = 0; i < 128 * 128; i++) { const c = map.colors[i]; if (!c) { img.data[i * 4 + 3] = 0; continue; } img.data[i * 4] = (c >> 16) & 255; img.data[i * 4 + 1] = (c >> 8) & 255; img.data[i * 4 + 2] = c & 255; img.data[i * 4 + 3] = 255; }
      this.heldMapImage = img;
      canvas.dataset.version = String(map.version); canvas.dataset.map = `${map.centerX},${map.centerZ},${map.scale}`;
    }
    if (this.heldMapImage) ctx.putImageData(this.heldMapImage, 0, 0);
    const step = 1 << map.scale, px = (player.position.x - map.centerX) / step + 64, pz = (player.position.z - map.centerZ) / step + 64;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000';
    ctx.beginPath(); ctx.arc(Math.max(1, Math.min(127, px)), Math.max(1, Math.min(127, pz)), 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  /** The cooldown overlay of every hotbar slot holding `id`: `fraction` (0 to 1) of the slot still covered. */
  updateItemCooldowns(id, fraction) {
    this.itemCooldowns ??= {};
    this.itemCooldowns[id] = fraction;
    for (const shade of this.hotbarEl?.querySelectorAll?.(`.item-cooldown[data-cooldown="${id}"]`) ?? []) {
      shade.style.height = `${Math.round(fraction * 100)}%`;
    }
  }

  updateHotbar() {
    // Anything new in the inventory unlocks the recipes it goes into (recipeBook.js).
    this.recipeBook?.learn();
    if (!this.hotbarEl) return;
    const slots = this.hotbarEl.children;
    for (let i = 0; i < 9; i++) {
      const slot = slots[i];
      if (!slot) continue;
      slot.className = 'hotbar-slot' + (i === this.inv.activeSlot ? ' active' : '');
      slot.innerHTML = '';

      const item = this.inv.hotbar[i];
      if (item) {
        const meta = this.inv.getItemMeta(item);
        if (meta) {
          const img = document.createElement('img');
          img.className = 'slot-icon';
          img.src = resolveItemIcon(meta.icon, meta.name);
          // Generated icon paths may not exist as an asset; fall back rather than showing a broken image.
          img.onerror = () => { img.onerror = null; img.src = placeholderItemIcon(meta.name); };
          decorateTrimIcon(img, item);
          applyBlockIcon(img, meta);
          slot.appendChild(img);

          if (meta.count > 1) {
            const count = document.createElement('span');
            count.className = 'slot-count';
            count.textContent = meta.count;
            slot.appendChild(count);
          }

          // The hotbar is where a tool is watched while mining, so it gets the bar too.
          this.addDurabilityBar(slot, item);
          // A compass shows where it points (compass.js), turned every frame by updateCompassNeedles.
          // An item on cooldown (the wind charge) wears a white overlay that shrinks as it recharges.
          if (item.id === 'wind_charge') {
            const shade = document.createElement('div');
            shade.className = 'item-cooldown';
            shade.dataset.cooldown = item.id;
            shade.style.height = `${Math.round((this.itemCooldowns?.[item.id] ?? 0) * 100)}%`;
            slot.appendChild(shade);
          }
          if (item.id === 'compass') {
            const needle = document.createElement('div');
            needle.className = 'compass-needle' + (item.lodestone ? ' lodestone' : '');
            needle.dataset.slot = String(i);
            slot.appendChild(needle);
          }
        }
      }
    }

    // Off-hand HUD slot update
    const offhandSlot = document.getElementById('offhand-hud-slot') || this.offhandHudEl;
    if (offhandSlot) {
      offhandSlot.innerHTML = '';
      const offhandItem = this.inv.getOffhandItem ? this.inv.getOffhandItem() : this.inv.offhand;
      if (offhandItem) {
        offhandSlot.style.display = 'flex';
        const meta = this.inv.getItemMeta(offhandItem);
        if (meta) {
          const img = document.createElement('img');
          img.className = 'slot-icon';
          img.src = resolveItemIcon(meta.icon, meta.name);
          // Generated icon paths may not exist as an asset; fall back rather than showing a broken image.
          img.onerror = () => { img.onerror = null; img.src = placeholderItemIcon(meta.name); };
          applyBlockIcon(img, meta);
          offhandSlot.appendChild(img);

          if (meta.count > 1) {
            const count = document.createElement('span');
            count.className = 'slot-count';
            count.textContent = meta.count;
            offhandSlot.appendChild(count);
          }

          this.addDurabilityBar(offhandSlot, offhandItem);
        }
      } else {
        offhandSlot.style.display = 'none';
      }
    }
  }

  initStatusBarsDOM() {
    this.statsSignature = null; // freshly built bars are drawn on the next updateStats
    const maxHearts = Math.max(10, Math.ceil((this.player?.maxHealth || 20) / 2));

    // Armor shields (10 shields = up to 20 armor points)
    if (this.armorBarEl) {
      this.armorBarEl.innerHTML = '';
      for (let i = 0; i < 10; i++) {
        const shield = document.createElement('div');
        shield.className = 'stat-icon armor-icon';
        this.armorBarEl.appendChild(shield);
      }
    }

    // Heart count follows the player's current maximum health.
    if (this.healthBarEl) {
      this.healthBarEl.innerHTML = '';
      for (let i = 0; i < maxHearts; i++) {
        const heart = document.createElement('div');
        heart.className = 'stat-icon';
        heart.style.backgroundImage = 'radial-gradient(circle, #ff2222 60%, #880000 90%)';
        heart.style.borderRadius = '3px';
        this.healthBarEl.appendChild(heart);
      }
    }

    // 10 Drumsticks
    if (this.hungerBarEl) {
      this.hungerBarEl.innerHTML = '';
      for (let i = 0; i < 10; i++) {
        const drum = document.createElement('div');
        drum.className = 'stat-icon';
        drum.style.backgroundImage = 'radial-gradient(circle, #c87834 60%, #5a2e0a 90%)';
        drum.style.borderRadius = '3px';
        this.hungerBarEl.appendChild(drum);
      }
    }

    // 10 Breathing Bubbles
    if (this.airBarEl) {
      this.airBarEl.innerHTML = '';
      for (let i = 0; i < 10; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'stat-icon bubble-icon';
        this.airBarEl.appendChild(bubble);
      }
    }
  }

  updateStats() {
    const isCreative = this.player.gamemode === 'creative';
    const respiration = this.player?.armourEnchantmentLevel ? this.player.armourEnchantmentLevel('respiration') : 0;
    const capacity = 15 + respiration * 15;
    const submerged = Boolean(this.player?.headInWater || (typeof this.player?.isEyeInWater === 'function' && this.player.isEyeInWater()) || this.player?.inWater || this.game?.isUnderwater);
    const currentBreath = (this.player?.breath !== undefined) ? this.player.breath : capacity;
    const showAir = !isCreative && (submerged || currentBreath < capacity);
    const bubbleCount = Math.max(0, Math.min(10, Math.ceil((currentBreath / capacity) * 10)));

    // Called every frame, and it rewrites some forty inline styles (gradients among them) each time. Skipped when
    // nothing it draws has changed; the bars' own child counts are part of the key, so a rebuilt bar is redrawn.
    const signature = isCreative ? 'creative' : [
      this.player.maxHealth, Math.ceil(this.player.health), !!this.player.hasStatusEffect?.('wither'), Math.ceil(this.player.hunger),
      this.inv?.getTotalArmorPoints ? this.inv.getTotalArmorPoints() : 0, this.player.level, getExpProgress(this.player),
      this.healthBarEl?.children.length, this.hungerBarEl?.children.length, this.armorBarEl?.children.length,
      showAir, bubbleCount, this.airBarEl?.children.length
    ].join('|');
    if (signature === this.statsSignature) return;
    this.statsSignature = signature;
    const statusBars = document.getElementById('status-bars');
    const expContainer = document.getElementById('exp-container');
    if (statusBars) statusBars.style.display = isCreative ? 'none' : 'flex';
    if (expContainer) expContainer.style.display = isCreative ? 'none' : 'block';
    if (isCreative) return;

    const expectedHearts = Math.max(10, Math.ceil((this.player?.maxHealth || 20) / 2));

    if (this.healthBarEl && this.healthBarEl.children.length !== expectedHearts) {
      this.initStatusBarsDOM();
    }
    if (this.airBarEl && this.airBarEl.children.length !== 10) {
      this.initStatusBarsDOM();
    }


    // Armor Bar calculation
    const armorPoints = this.inv?.getTotalArmorPoints ? this.inv.getTotalArmorPoints() : 0;
    if (this.armorBarEl) {
      if (armorPoints <= 0) {
        this.armorBarEl.style.display = 'none';
      } else {
        this.armorBarEl.style.display = 'flex';
        const shields = this.armorBarEl.children;
        for (let i = 0; i < shields.length; i++) {
          const val = (i + 1) * 2;
          if (armorPoints >= val) {
            shields[i].style.opacity = '1';
            shields[i].style.background = 'radial-gradient(circle, #f1f5f9 60%, #94a3b8 90%)';
            shields[i].style.border = '1px solid #475569';
          } else if (armorPoints >= val - 1) {
            shields[i].style.opacity = '1';
            shields[i].style.background = 'linear-gradient(to right, #f1f5f9 50%, rgba(30, 41, 59, 0.4) 50%)';
            shields[i].style.border = '1px solid #475569';
          } else {
            shields[i].style.opacity = '0.25';
            shields[i].style.background = '#1e293b';
            shields[i].style.border = '1px solid #0f172a';
          }
        }
      }
    }

    // Health hearts
    const hearts = this.healthBarEl.children;
    const hp = Math.ceil(this.player.health);
    const withered = this.player.hasStatusEffect?.('wither');
    for (let i = 0; i < hearts.length; i++) {
      const heartVal = (i + 1) * 2;
      if (hp >= heartVal) {
        hearts[i].style.opacity = '1';
        hearts[i].style.background = withered ? 'radial-gradient(circle, #292929 60%, #080808 90%)' : 'radial-gradient(circle, #ff2222 60%, #880000 90%)';
      } else if (hp >= heartVal - 1) {
        hearts[i].style.opacity = '1';
        hearts[i].style.background = withered ? 'linear-gradient(to right, #292929 50%, #444444 50%)' : 'linear-gradient(to right, #ff2222 50%, #444444 50%)';
      } else {
        hearts[i].style.opacity = '0.35';
        hearts[i].style.background = '#222';
      }
    }

    // Hunger drumsticks
    const drumsticks = this.hungerBarEl.children;
    const hunger = Math.ceil(this.player.hunger);
    for (let i = 0; i < drumsticks.length; i++) {
      const val = (i + 1) * 2;
      drumsticks[i].style.opacity = (hunger >= val) ? '1' : '0.35';
    }

    // Breathing bubbles
    if (this.airBarEl) {
      this.airBarEl.style.display = showAir ? 'flex' : 'none';
      if (showAir) {
        const bubbles = this.airBarEl.children;
        for (let i = 0; i < bubbles.length; i++) {
          if (i < bubbleCount) {
            bubbles[i].style.opacity = '1';
            bubbles[i].style.visibility = 'visible';
          } else {
            bubbles[i].style.opacity = '0';
            bubbles[i].style.visibility = 'hidden';
          }
        }
      }
    }

    // Experience
    if (this.expLevelEl) {
      this.expLevelEl.textContent = this.player.level > 0 ? this.player.level : '';
    }
    if (this.expBarEl) {
      const progress = getExpProgress(this.player);
      this.expBarEl.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
    }
  }

  updateDebug(fps, rendererInfo) {
    if (!this.showDebug) return;

    const pos = this.player.position;
    document.getElementById('dbg-fps').textContent = `${Math.round(fps)} fps`;
    document.getElementById('dbg-pos').textContent = `XYZ: ${pos.x.toFixed(2)} / ${pos.y.toFixed(2)} / ${pos.z.toFixed(2)}`;
    document.getElementById('dbg-block').textContent = `Block: ${Math.floor(pos.x)} ${Math.floor(pos.y)} ${Math.floor(pos.z)}`;
    // The block the crosshair is on, by name, which is what the mouse is hovering while locked.
    // Optional-chained on purpose: a tab still holding an older index.html has no #dbg-target, and a
    // missing line must not take the rest of the debug screen down with it.
    const targetLine = document.getElementById('dbg-target');
    if (targetLine) targetLine.textContent = targetedBlockLabel(this.game?.targetBlock);

    const cx = Math.floor(pos.x / 16);
    const cz = Math.floor(pos.z / 16);
    document.getElementById('dbg-chunk').textContent = `Chunk: ${cx}, ${cz}`;

    document.getElementById('dbg-facing').textContent = `Facing: ${facingLabel(this.player.yaw)}`;

    const biome = this.world.getBiome(Math.floor(pos.x), Math.floor(pos.z));
    document.getElementById('dbg-biome').textContent = `Biome: ${biome.charAt(0).toUpperCase() + biome.slice(1)}`;

    document.getElementById('dbg-mem').textContent = `Draw Calls: ${rendererInfo ? rendererInfo.render.calls : 2} | Chunks: ${this.world.chunks.size}`;
    document.getElementById('dbg-entities').textContent = `Entities: ${this.mobs.mobs.length + this.mobs.arrows.length}`;
    document.getElementById('dbg-mode').textContent = `Mode: ${this.player.gamemode.toUpperCase()}`;
  }

  setBossBar(id, title, progress, color = '#a855f7') {
    if (typeof document === 'undefined') return;
    let container = document.getElementById('boss-bars-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'boss-bars-container';
      container.style.position = 'fixed';
      container.style.top = '12px';
      container.style.left = '50%';
      container.style.transform = 'translateX(-50%)';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = '8px';
      container.style.alignItems = 'center';
      container.style.zIndex = '9999';
      container.style.pointerEvents = 'none';
      document.body.appendChild(container);
    }

    let barEl = document.getElementById(`boss-bar-${id}`);
    if (!barEl) {
      barEl = document.createElement('div');
      barEl.id = `boss-bar-${id}`;
      barEl.style.width = '360px';
      barEl.style.display = 'flex';
      barEl.style.flexDirection = 'column';
      barEl.style.alignItems = 'center';
      barEl.innerHTML = `
        <div class="boss-bar-title" style="color:#ffffff;font-size:13px;font-weight:bold;text-shadow:1px 1px 2px #000;margin-bottom:3px;font-family:sans-serif;">${title}</div>
        <div class="boss-bar-track" style="width:100%;height:10px;background:#18181b;border:2px solid #27272a;box-shadow:0 0 6px rgba(0,0,0,0.8);border-radius:2px;overflow:hidden;">
          <div class="boss-bar-fill" style="width:${Math.round(progress * 100)}%;height:100%;background:${color};transition:width 0.15s ease-out;"></div>
        </div>
      `;
      container.appendChild(barEl);
    } else {
      const titleEl = barEl.querySelector('.boss-bar-title');
      const fillEl = barEl.querySelector('.boss-bar-fill');
      if (titleEl) titleEl.textContent = title;
      if (fillEl) {
        fillEl.style.width = `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%`;
        if (color) fillEl.style.background = color;
      }
    }
  }

  removeBossBar(id) {
    if (typeof document === 'undefined') return;
    const barEl = document.getElementById(`boss-bar-${id}`);
    if (barEl) barEl.remove();
  }

  setHorseJumpMeter(charge) {
    if (typeof document === 'undefined') return;
    let meter = document.getElementById('horse-jump-meter');
    if (charge <= 0) {
      if (meter) meter.style.display = 'none';
      return;
    }
    if (!meter) {
      meter = document.createElement('div');
      meter.id = 'horse-jump-meter';
      meter.style.position = 'fixed';
      meter.style.bottom = '85px';
      meter.style.left = '50%';
      meter.style.transform = 'translateX(-50%)';
      meter.style.width = '240px';
      meter.style.height = '8px';
      meter.style.background = '#1e293b';
      meter.style.border = '2px solid #475569';
      meter.style.borderRadius = '3px';
      meter.style.zIndex = '9999';
      meter.style.overflow = 'hidden';
      meter.innerHTML = `<div class="jump-fill" style="width:0%;height:100%;background:#38bdf8;"></div>`;
      document.body.appendChild(meter);
    }
    meter.style.display = 'block';
    const fill = meter.querySelector('.jump-fill');
    if (fill) fill.style.width = `${Math.round(charge * 100)}%`;
  }

  // Inventory Modal Management
  openHorseInventory(mount) {
    if(!mount?.isTamed || mount.isBaby)return;
    document.exitPointerLock();this.closeAllModals();this.invModal.classList.remove('hidden');this.renderInventoryGrids();renderHorseInventory(this,mount);
  }

  toggleInventory() {
    const mount=this.player.ridingMob;
    if(mount && ['horse','donkey','mule'].includes(mount.type)){
      if(!mount.isTamed)return;
      if(document.getElementById('horse-equipment')&&!this.invModal.classList.contains('hidden')){this.closeAllModals();return;}
      this.openHorseInventory(mount);return;
    }
    document.getElementById('horse-equipment')?.remove();
    if (this.player.gamemode === 'creative') {
      if (this.creativeModal && !this.creativeModal.classList.contains('hidden')) {
        this.closeAllModals();
      } else {
        this.openCreativeInventory();
      }
      return;
    }

    if (this.invModal.classList.contains('hidden')) {
      document.exitPointerLock();
      this.closeAllModals();
      this.invModal.classList.remove('hidden');
      this.renderInventoryGrids();
    } else {
      this.closeAllModals();
    }
  }

  openCreativeInventory() {
    document.exitPointerLock();
    this.closeAllModals();
    if (!this.creativeModal) return;
    refreshCreativeCatalog();
    this.creativeModal.classList.remove('hidden');
    this.renderCreativeTabs();
    this.renderCreativeItems();
    this.renderCreativeHotbar();
  }

  bindCreativeEvents() {
    if (this.closeCreative) {
      this.closeCreative.onclick = () => this.closeAllModals();
    }

    if (this.creativeSearchInput) {
      this.creativeSearchInput.addEventListener('input', (e) => {
        this.creativeSearchQuery = e.target.value.trim();
        if (this.creativeSearchQuery && this.activeCreativeTab !== 'all_items') {
          this.activeCreativeTab = 'all_items';
          this.renderCreativeTabs();
        }
        this.renderCreativeItems();
      });
    }

    if (this.creativeClearSearchBtn) {
      this.creativeClearSearchBtn.onclick = () => {
        if (this.creativeSearchInput) this.creativeSearchInput.value = '';
        this.creativeSearchQuery = '';
        this.renderCreativeItems();
      };
    }

    if (this.btnClearHotbar) {
      this.btnClearHotbar.onclick = () => {
        this.inv.hotbar.fill(null);
        this.playPopSound();
        this.renderCreativeHotbar();
        if (this.activeCreativeTab === 'survival_inventory') {
          this.renderCreativeSurvivalView();
        }
        this.updateHotbar();
      };
    }

    if (this.creativeDestroySlot) {
      this.creativeDestroySlot.onclick = (e) => {
        if (e.shiftKey) {
          this.inv.hotbar.fill(null);
          this.playPopSound();
          this.renderCreativeHotbar();
          if (this.activeCreativeTab === 'survival_inventory') {
            this.renderCreativeSurvivalView();
          }
          this.updateHotbar();
        } else if (this.inv.cursorItem) {
          this.inv.cursorItem = null;
          this.updateFloatingCursor();
          this.playPopSound();
        }
      };


      this.creativeDestroySlot.onmouseenter = (e) => {
        this.showTooltip(e.clientX, e.clientY, 'Destroy Item', 'Click with held item, or Shift+Click to clear hotbar');
      };
      this.creativeDestroySlot.onmouseleave = () => this.hideTooltip();
    }
  }

  renderCreativeTabs() {
    if (!this.creativeTabsTop || !this.creativeTabsBottom) return;

    // Top Tabs: building, colored, natural, functional, redstone, building, search/all
    const topTabIds = ['building_blocks', 'colored_blocks', 'natural_blocks', 'functional_blocks', 'redstone_blocks', 'building', 'all_items'];
    // Bottom Tabs: tools_utilities, combat, food_drinks, ingredients, spawn_eggs, survival_inventory
    const bottomTabIds = ['tools_utilities', 'combat', 'food_drinks', 'ingredients', 'spawn_eggs', 'survival_inventory'];

    const renderTabRow = (container, ids) => {
      container.innerHTML = '';
      ids.forEach(id => {
        const tabDef = CREATIVE_TABS.find(t => t.id === id) || (id === 'survival_inventory' ? {
          id: 'survival_inventory',
          name: 'Survival Inventory',
          icon: '/assets/items/chest.png'
        } : null);
        if (!tabDef) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'creative-tab-btn' + (this.activeCreativeTab === id ? ' active' : '');
        btn.title = tabDef.name;
        btn.innerHTML = `<img class="tab-icon" src="${tabDef.icon}" alt="${tabDef.name}">`;

        btn.onclick = () => {
          this.sounds.playClick();
          this.activeCreativeTab = id;
          if (id !== 'all_items') {
            this.creativeSearchQuery = '';
            if (this.creativeSearchInput) this.creativeSearchInput.value = '';
          }
          this.renderCreativeTabs();
          this.renderCreativeItems();
        };

        btn.onmouseenter = (e) => {
          this.showTooltip(e.clientX, e.clientY, tabDef.name, `Switch to ${tabDef.name}`);
        };
        btn.onmouseleave = () => this.hideTooltip();

        container.appendChild(btn);
      });
    };

    renderTabRow(this.creativeTabsTop, topTabIds);
    renderTabRow(this.creativeTabsBottom, bottomTabIds);
  }

  renderCreativeItems() {
    if (this.activeCreativeTab === 'survival_inventory') {
      if (this.creativeSlotsScroll) this.creativeSlotsScroll.classList.add('hidden');
      if (this.creativeSurvivalView) this.creativeSurvivalView.classList.remove('hidden');
      if (this.creativeSearchWrapper) this.creativeSearchWrapper.style.visibility = 'hidden';
      if (this.creativeTabTitle) this.creativeTabTitle.textContent = 'Survival Inventory';
      if (this.creativeItemCount) this.creativeItemCount.textContent = '';
      if (this.creativeDestroySlot) {
        this.creativeDestroySlot.innerHTML = '<span class="destroy-x-icon">✕</span>';
      }

      this.renderCreativeSurvivalView();
      return;
    }

    if (this.creativeSlotsScroll) this.creativeSlotsScroll.classList.remove('hidden');
    if (this.creativeSurvivalView) this.creativeSurvivalView.classList.add('hidden');
    if (this.creativeSearchWrapper) this.creativeSearchWrapper.style.visibility = 'visible';
    if (this.creativeDestroySlot) {
      this.creativeDestroySlot.innerHTML = '<img src="/assets/items/lava_bucket.png" alt="Destroy" class="slot-icon">';
    }

    if (!this.creativeItemGrid) return;
    this.creativeItemGrid.innerHTML = '';

    const items = searchCreativeItems(this.creativeSearchQuery, this.activeCreativeTab);
    const tabDef = CREATIVE_TABS.find(t => t.id === this.activeCreativeTab);
    const tabName = this.creativeSearchQuery ? `Search: "${this.creativeSearchQuery}"` : (tabDef ? tabDef.name : 'Items');

    if (this.creativeTabTitle) this.creativeTabTitle.textContent = tabName;
    if (this.creativeItemCount) this.creativeItemCount.textContent = `(${items.length} items)`;

    items.forEach(item => {
      const slot = document.createElement('div');
      slot.className = 'inv-slot creative-slot';

      const img = document.createElement('img');
      img.className = 'slot-icon';
      img.src = resolveItemIcon(item.icon, item.name);
      // Generated icon paths may not exist as an asset; fall back rather than showing a broken image.
      img.onerror = () => { img.onerror = null; img.src = placeholderItemIcon(item.name); };
      img.alt = item.name;
      applyBlockIcon(img, item);
      slot.appendChild(img);

      if (item.count > 1) {
        const countSpan = document.createElement('span');
        countSpan.className = 'slot-count';
        countSpan.textContent = item.count;
        slot.appendChild(countSpan);
      }

      slot.onclick = (e) => {
        const itemObj = {
          id: item.id,
          isBlock: item.isBlock,
          count: item.count,
          isBuilding: item.isBuilding,
          buildingId: item.buildingId,
          icon: item.icon
        };
        if (e.shiftKey) {
          // Transfer directly into first empty hotbar slot
          for (let i = 0; i < 9; i++) {
            if (!this.inv.hotbar[i]) {
              this.inv.hotbar[i] = itemObj;
              this.sounds.playClick();
              this.renderCreativeHotbar();
              this.updateHotbar();
              return;
            }
          }
          // If hotbar full, replace active slot
          this.inv.hotbar[this.inv.activeSlot] = itemObj;
          this.sounds.playClick();
          this.renderCreativeHotbar();
          this.updateHotbar();
        } else {
          // Left click: pickup full stack to cursor
          this.inv.cursorItem = itemObj;
          this.sounds.playClick();
          this.updateFloatingCursor();
        }
      };

      slot.oncontextmenu = (e) => {
        e.preventDefault();
        // Right click: pickup single item to cursor
        this.inv.cursorItem = {
          id: item.id,
          isBlock: item.isBlock,
          count: 1,
          isBuilding: item.isBuilding,
          buildingId: item.buildingId,
          icon: item.icon
        };
        this.sounds.playClick();
        this.updateFloatingCursor();
      };

      slot.onmouseenter = (e) => {
        const sub = item.isBuilding ? 'Building' : (item.isBlock || typeof item.id !== 'string' ? 'Block' : item.id.replace(/_/g, ' '));
        this.showTooltip(e.clientX, e.clientY, item.name, sub);
      };
      slot.onmousemove = (e) => {
        this.positionTooltip(e.clientX, e.clientY);
      };
      slot.onmouseleave = () => this.hideTooltip();

      this.creativeItemGrid.appendChild(slot);
    });
  }

  renderCreativeSurvivalView() {
    // 1. Render Armor Slots
    const slotKeys = ['head', 'chest', 'legs', 'feet'];
    const slotNames = { head: 'Helmet', chest: 'Chestplate', legs: 'Leggings', feet: 'Boots' };

    slotKeys.forEach(slotKey => {
      const slot = document.getElementById(`creative-armor-slot-${slotKey}`);
      if (!slot) return;
      const item = this.inv.armor ? this.inv.armor[slotKey] : null;
      this.renderSlotContent(slot, item);
      slot.classList.toggle('has-item', Boolean(item));

      slot.onclick = (e) => {
        this.inv.handleArmorSlotClick?.(slotKey, e.button === 2, e.shiftKey);
        this.renderCreativeSurvivalView();
        this.renderCreativeHotbar();
        this.updateHotbar();
        this.updateStats();
      };
      slot.oncontextmenu = (e) => {
        e.preventDefault();
        this.inv.handleArmorSlotClick?.(slotKey, true, e.shiftKey);
        this.renderCreativeSurvivalView();
        this.renderCreativeHotbar();
        this.updateHotbar();
        this.updateStats();
      };

      if (item) {
        const meta = this.inv.getItemMeta(item);
        slot.onmouseenter = (e) => {
          let desc = `Armor: +${meta.armor || 0}`;
          if (meta.toughness) desc += ` | Toughness: +${meta.toughness}`;
          const trimLine = trimTooltipLine(item);
          if (trimLine) desc += ` · ${trimLine}`;
          this.showTooltip(e.clientX, e.clientY, meta.name, desc);
        };
        slot.onmousemove = (e) => this.positionTooltip(e.clientX, e.clientY);
        slot.onmouseleave = () => this.hideTooltip();
      } else {
        slot.onmouseenter = (e) => {
          this.showTooltip(e.clientX, e.clientY, `${slotNames[slotKey]} Slot`, 'Click with armor or shift-click from inventory to equip');
        };
        slot.onmousemove = (e) => this.positionTooltip(e.clientX, e.clientY);
        slot.onmouseleave = () => this.hideTooltip();
      }
    });

    // 2. Render Player Character Doll with equipped armor
    const dollContainer = document.getElementById('creative-player-preview');
    if (dollContainer) {
      renderPlayerDoll(dollContainer, this.inv.armor);
    }

    // 3. Render 27 Storage Slots
    const storageGrid = document.getElementById('creative-storage-grid');
    if (storageGrid) {
      storageGrid.innerHTML = '';
      this.inv.storage.forEach((item, idx) => {
        const slot = document.createElement('div');
        slot.className = 'inv-slot';
        this.renderSlotContent(slot, item);

        slot.onclick = (e) => {
          this.inv.handleSlotClick(this.inv.storage, idx, e.button === 2, e.shiftKey);
          this.renderCreativeSurvivalView();
          this.renderCreativeHotbar();
          this.updateHotbar();
          this.updateStats();
        };
        slot.oncontextmenu = (e) => {
          e.preventDefault();
          this.inv.handleSlotClick(this.inv.storage, idx, true, e.shiftKey);
          this.renderCreativeSurvivalView();
          this.renderCreativeHotbar();
          this.updateHotbar();
          this.updateStats();
        };
        if (item) {
          const meta = this.inv.getItemMeta(item);
          slot.onmouseenter = (e) => {
            const wear = durabilityLabel(item);
            const advanced = this.advancedTooltipSuffix(item);
            const parts = [`Count: ${item.count}`, wear, advanced].filter(Boolean);
            this.showTooltip(e.clientX, e.clientY, meta.name, parts.join(' · '));
          };
          slot.onmousemove = (e) => this.positionTooltip(e.clientX, e.clientY);
          slot.onmouseleave = () => this.hideTooltip();
        }
        storageGrid.appendChild(slot);
      });
    }

    this.updateFloatingCursor();
  }

  renderCreativeHotbar() {
    if (!this.creativeHotbarGrid) return;
    this.creativeHotbarGrid.innerHTML = '';

    for (let i = 0; i < 9; i++) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot' + (i === this.inv.activeSlot ? ' active' : '');
      const item = this.inv.hotbar[i];
      this.renderSlotContent(slot, item);

      slot.onclick = (e) => {
        this.inv.handleSlotClick(this.inv.hotbar, i, e.button === 2, e.shiftKey);
        this.renderCreativeHotbar();
        if (this.activeCreativeTab === 'survival_inventory') {
          this.renderCreativeSurvivalView();
        }
        this.updateHotbar();
        this.updateStats();
      };

      slot.oncontextmenu = (e) => {
        e.preventDefault();
        this.inv.handleSlotClick(this.inv.hotbar, i, true, e.shiftKey);
        this.renderCreativeHotbar();
        if (this.activeCreativeTab === 'survival_inventory') {
          this.renderCreativeSurvivalView();
        }
        this.updateHotbar();
        this.updateStats();
      };

      if (item) {
        const meta = this.inv.getItemMeta(item);
        slot.onmouseenter = (e) => {
          const count = item.count > 1 ? `Count: ${item.count}` : '';
          const lines = [count, durabilityLabel(item), this.advancedTooltipSuffix(item)].filter(Boolean);
          this.showTooltip(e.clientX, e.clientY, meta.name, lines.join(' · '));
        };
        slot.onmousemove = (e) => this.positionTooltip(e.clientX, e.clientY);
        slot.onmouseleave = () => this.hideTooltip();
      }

      this.creativeHotbarGrid.appendChild(slot);
    }
  }

  showTooltip(x, y, title, subtitle = '', enchantments = []) {
    if (!this.mcTooltip) return;
    if (this.mcTooltipTitle) this.mcTooltipTitle.textContent = title;
    if (this.mcTooltipSub) {
      let content = subtitle ? `<div>${subtitle}</div>` : '';
      if (Array.isArray(enchantments) && enchantments.length > 0) {
        for (const e of enchantments) {
          content += `<div class="mc-tooltip-ench">${e.name || e.id}</div>`;
        }
      }
      this.mcTooltipSub.innerHTML = content;
      this.mcTooltipSub.style.display = content ? 'block' : 'none';
    }
    this.mcTooltip.classList.remove('hidden');
    this.positionTooltip(x, y);
  }

  positionTooltip(x, y) {
    if (!this.mcTooltip) return;
    const pad = 14;
    let left = x + pad;
    let top = y + pad;
    if (left + 180 > window.innerWidth) left = x - 180 - pad;
    if (top + 60 > window.innerHeight) top = y - 60 - pad;
    this.mcTooltip.style.left = `${Math.max(4, left)}px`;
    this.mcTooltip.style.top = `${Math.max(4, top)}px`;
  }

  hideTooltip() {
    if (this.mcTooltip) this.mcTooltip.classList.add('hidden');
  }


  openCraftingTable() {
    document.exitPointerLock();
    this.closeAllModals();
    this.craftModal.classList.remove('hidden');
    this.renderCraftingGrids();
  }

  openVillagerTrade(villagerMob) {
    document.exitPointerLock();
    this.closeAllModals();
    this.villagerModal.classList.remove('hidden');
    this.renderVillagerTrades(villagerMob);
    // Wiki: "Interacting with an employed villager or wandering trader opens the menu for trading with them,
    // pauses their pathfinding, and makes them face the trading player", and "ticks spent with the trading UI
    // open are not counted" toward a wandering trader's despawn.
    if (villagerMob) villagerMob.tradingWith = true;
    if (this.game) this.game.tradingOpen = true;
  }

  togglePauseMenu() {
    if (this.pauseModal.classList.contains('hidden')) {
      document.exitPointerLock();
      this.closeAllModals();
      this.pauseModal.classList.remove('hidden');
      // Refresh the toggles whose label is a READOUT of game state rather than of a click. Cheats can be
      // changed from the Agent Terminal too, and the game mode from `/gamemode`, so a label painted only on
      // click goes stale the moment anything else changes them.
      this.refreshPauseMenuLabels();
    } else {
      this.closeAllModals();
    }
  }

  /** Paint the pause menu's state readouts from the game, not from the last click. */
  refreshPauseMenuLabels() {
    const cheatsOn = this.game?.settings?.cheats === true;
    const dataPacks=document.getElementById('pause-datapacks');
    if(dataPacks?.classList?.toggle){
      const allowed=allowsAgentTerminal(this.game?.settings);
      dataPacks.classList.toggle('hidden',!allowed);
      if(!allowed)dataPacks.open=false;
    }
    const btnCheats = document.getElementById('btn-cheats');
    if (btnCheats) {
      btnCheats.textContent = `Cheats: ${cheatsOn ? 'ON' : 'OFF'}`;
      btnCheats.setAttribute?.('aria-pressed', String(cheatsOn));
    }
    const mode = this.player?.gamemode ?? this.game?.settings?.gameMode;
    const btnGamemode = document.getElementById('btn-gamemode');
    if (btnGamemode && mode) {
      btnGamemode.textContent = `Game Mode: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`;
    }
    const btnDifficulty = document.getElementById('btn-difficulty');
    if (btnDifficulty) {
      const diff = this.game?.difficulty || this.player?.difficulty || 'normal';
      btnDifficulty.textContent = `Difficulty: ${diff.charAt(0).toUpperCase() + diff.slice(1)}`;
    }
  }

  bindInventoryEvents() {
    document.getElementById('close-inv').onclick = () => this.closeAllModals();
    document.getElementById('close-crafting').onclick = () => this.closeAllModals();
    if (this.closeFurnaceBtn) this.closeFurnaceBtn.onclick = () => this.closeAllModals();
    document.getElementById('close-villager').onclick = () => this.closeAllModals();
    document.getElementById('close-brewing')?.addEventListener('click', () => this.closeAllModals());
    document.getElementById('close-anvil')?.addEventListener('click', () => this.closeAllModals());
    document.getElementById('close-grindstone')?.addEventListener('click', () => this.closeAllModals())
    document.getElementById('close-smithing')?.addEventListener('click', () => this.closeAllModals());
    document.getElementById('close-beacon')?.addEventListener('click', () => this.closeAllModals());

    // 2x2 Craft Result
    const res2 = document.getElementById('craft2x2-result');
    if (res2) {
      res2.onclick = () => {
        this.inv.takeCraftResult(false);
        this.renderInventoryGrids();
        this.updateHotbar();
      };
      res2.oncontextmenu = (e) => {
        e.preventDefault();
        this.inv.takeCraftResult(false);
        this.renderInventoryGrids();
        this.updateHotbar();
      };
    }

    // 3x3 Craft Result
    const res3 = document.getElementById('craft3x3-result');
    if (res3) {
      res3.onclick = () => {
        this.inv.takeCraftResult(true);
        this.renderCraftingGrids();
        this.updateHotbar();
      };
      res3.oncontextmenu = (e) => {
        e.preventDefault();
        this.inv.takeCraftResult(true);
        this.renderCraftingGrids();
        this.updateHotbar();
      };
    }
  }

  renderInventoryGrids() {
    this.renderSlotGrid('inv-storage-grid', this.inv.storage, (idx, right, shift) => {
      this.inv.handleSlotClick(this.inv.storage, idx, right, shift);
      this.renderInventoryGrids();
      this.updateHotbar();
    });

    this.renderSlotGrid('inv-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      this.inv.handleSlotClick(this.inv.hotbar, idx, right, shift);
      this.renderInventoryGrids();
      this.updateHotbar();
    });

    // 2x2 Craft slots
    const craftSlots = document.querySelectorAll('[data-craft]');
    craftSlots.forEach((slot, i) => {
      this.renderSlotContent(slot, this.inv.craft2x2[i]);
      slot.onclick = (e) => {
        this.inv.handleSlotClick(this.inv.craft2x2, i, e.button === 2, e.shiftKey);
        this.renderInventoryGrids();
        this.updateHotbar();
      };
      slot.oncontextmenu = (e) => {
        e.preventDefault();
        this.inv.handleSlotClick(this.inv.craft2x2, i, true, e.shiftKey);
        this.renderInventoryGrids();
        this.updateHotbar();
      };
    });

    // 2x2 Result slot
    const resSlot = document.getElementById('craft2x2-result');
    this.renderSlotContent(resSlot, this.inv.craft2x2Result);

    // Armor equipment slots
    const slotNames = { head: 'Helmet', chest: 'Chestplate', legs: 'Leggings', feet: 'Boots' };
    ['head', 'chest', 'legs', 'feet'].forEach(slotKey => {
      const slot = document.getElementById(`armor-slot-${slotKey}`);
      if (slot) {
        const item = this.inv.armor ? this.inv.armor[slotKey] : null;
        this.renderSlotContent(slot, item);
        slot.classList.toggle('has-item', Boolean(item));

        slot.onclick = (e) => {
          this.inv.handleArmorSlotClick?.(slotKey, e.button === 2, e.shiftKey);
          this.renderInventoryGrids();
          this.updateHotbar();
          this.updateStats();
        };
        slot.oncontextmenu = (e) => {
          e.preventDefault();
          this.inv.handleArmorSlotClick?.(slotKey, true, e.shiftKey);
          this.renderInventoryGrids();
          this.updateHotbar();
          this.updateStats();
        };

        if (item) {
          const meta = this.inv.getItemMeta(item);
          slot.onmouseenter = (e) => {
            let desc = `Armor: +${meta.armor || 0}`;
            if (meta.toughness) desc += ` | Toughness: +${meta.toughness}`;
            const trimLine = trimTooltipLine(item);
            if (trimLine) desc += ` · ${trimLine}`;
            this.showTooltip(e.clientX, e.clientY, meta.name, desc);
          };
          slot.onmousemove = (e) => this.positionTooltip(e.clientX, e.clientY);
          slot.onmouseleave = () => this.hideTooltip();
        } else {
          slot.onmouseenter = (e) => {
            this.showTooltip(e.clientX, e.clientY, `${slotNames[slotKey]} Slot`, 'Click with armor or shift-click from inventory to equip');
          };
          slot.onmousemove = (e) => this.positionTooltip(e.clientX, e.clientY);
          slot.onmouseleave = () => this.hideTooltip();
        }
      }
    });

    // Player character preview doll in survival modal
    if (this.playerPreviewBox) {
      renderPlayerDoll(this.playerPreviewBox, this.inv.armor);
    }
    this.recipeBook?.render('inventory');

    // Off-hand equipment slot
    const offhandSlot = document.getElementById('inv-offhand-slot');
    if (offhandSlot) {
      const item = this.inv.offhand;
      this.renderSlotContent(offhandSlot, item);
      offhandSlot.classList.toggle('has-item', Boolean(item));
      offhandSlot.onclick = (e) => {
        this.inv.handleOffhandSlotClick?.(e.button === 2, e.shiftKey);
        this.renderInventoryGrids();
        this.updateHotbar();
        this.updateStats();
      };
      offhandSlot.oncontextmenu = (e) => {
        e.preventDefault();
        this.inv.handleOffhandSlotClick?.(true, e.shiftKey);
        this.renderInventoryGrids();
        this.updateHotbar();
        this.updateStats();
      };
    }

    this.updateFloatingCursor();
  }

  renderCraftingGrids() {
    this.renderSlotGrid('craft-storage-grid', this.inv.storage, (idx, right, shift) => {
      this.inv.handleSlotClick(this.inv.storage, idx, right, shift);
      this.renderCraftingGrids();
      this.updateHotbar();
    });

    this.renderSlotGrid('craft-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      this.inv.handleSlotClick(this.inv.hotbar, idx, right, shift);
      this.renderCraftingGrids();
      this.updateHotbar();
    });

    // 3x3 Craft slots
    const craftSlots = document.querySelectorAll('[data-craft3]');
    craftSlots.forEach((slot, i) => {
      this.renderSlotContent(slot, this.inv.craft3x3[i]);
      slot.onclick = (e) => {
        this.inv.handleSlotClick(this.inv.craft3x3, i, e.button === 2, e.shiftKey);
        this.renderCraftingGrids();
        this.updateHotbar();
      };
      slot.oncontextmenu = (e) => {
        e.preventDefault();
        this.inv.handleSlotClick(this.inv.craft3x3, i, true, e.shiftKey);
        this.renderCraftingGrids();
        this.updateHotbar();
      };
    });

    const resSlot = document.getElementById('craft3x3-result');
    if (resSlot) {
      this.renderSlotContent(resSlot, this.inv.craft3x3Result);
      resSlot.oncontextmenu = (e) => {
        e.preventDefault();
        this.inv.takeCraftResult(true);
        this.renderCraftingGrids();
        this.updateHotbar();
      };
    }
    this.recipeBook?.render('crafting');
    this.updateFloatingCursor();
  }

  openFurnace(x, y, z) {
    document.exitPointerLock();
    this.closeAllModals();
    if (!this.furnaceModal) return;
    this.currentFurnacePos = { x, y, z };
    const opened = this.game?.furnaceManager ? this.game.furnaceManager.openFurnaceAt(x, y, z) : null;
    // One screen serves the furnace, the blast furnace and the smoker; the title says which.
    const title = document.getElementById('furnace-title');
    if (title) title.textContent = { blast_furnace: 'Blast Furnace', smoker: 'Smoker' }[opened?.kind] ?? 'Furnace';
    this.furnaceModal.classList.remove('hidden');
    this.renderFurnaceGrids();
  }

  closeFurnaceModal() {
    if (this.furnaceModal) this.furnaceModal.classList.add('hidden');
    this.currentFurnacePos = null;
    if (this.game?.furnaceManager) this.game.furnaceManager.closeOpenFurnace();
  }

  renderFurnaceGrids() {
    const furnace = this.game?.furnaceManager?.getOpenFurnace();
    if (!furnace) return;

    // 1. Input Slot
    if (this.furnaceInputSlot) {
      this.renderSlotContent(this.furnaceInputSlot, furnace.input);
      this.furnaceInputSlot.onclick = (e) => {
        this.handleFurnaceSlotClick(furnace, 'input', e.button === 2, e.shiftKey);
      };
      this.furnaceInputSlot.oncontextmenu = (e) => {
        e.preventDefault();
        this.handleFurnaceSlotClick(furnace, 'input', true, e.shiftKey);
      };
    }

    // 2. Fuel Slot
    if (this.furnaceFuelSlot) {
      this.renderSlotContent(this.furnaceFuelSlot, furnace.fuel);
      this.furnaceFuelSlot.onclick = (e) => {
        this.handleFurnaceSlotClick(furnace, 'fuel', e.button === 2, e.shiftKey);
      };
      this.furnaceFuelSlot.oncontextmenu = (e) => {
        e.preventDefault();
        this.handleFurnaceSlotClick(furnace, 'fuel', true, e.shiftKey);
      };
    }

    // 3. Output Slot
    if (this.furnaceOutputSlot) {
      this.renderSlotContent(this.furnaceOutputSlot, furnace.output);
      this.furnaceOutputSlot.onclick = (e) => {
        this.handleFurnaceOutputClick(furnace, e.button === 2, e.shiftKey);
      };
      this.furnaceOutputSlot.oncontextmenu = (e) => {
        e.preventDefault();
        this.handleFurnaceOutputClick(furnace, true, e.shiftKey);
      };
    }

    // 4. Storage Grid
    this.renderSlotGrid('furnace-storage-grid', this.inv.storage, (idx, right, shift) => {
      if (shift) {
        this.quickMoveToFurnace(this.inv.storage, idx, furnace);
      } else {
        this.inv.handleSlotClick(this.inv.storage, idx, right, false);
      }
      this.renderFurnaceGrids();
      this.updateHotbar();
    });

    // 5. Hotbar Grid
    this.renderSlotGrid('furnace-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      if (shift) {
        this.quickMoveToFurnace(this.inv.hotbar, idx, furnace);
      } else {
        this.inv.handleSlotClick(this.inv.hotbar, idx, right, false);
      }
      this.renderFurnaceGrids();
      this.updateHotbar();
    });

    this.updateFurnaceProgress(furnace);
    this.updateFloatingCursor();
  }

  handleFurnaceSlotClick(furnace, slotKey, isRightClick, isShiftClick) {
    const target = furnace[slotKey];
    this.sounds.playClick();

    // Shift-click moves item into player inventory
    if (isShiftClick && target) {
      this.inv.addItem(target.id, target.isBlock, target.count);
      furnace[slotKey] = null;
      this.renderFurnaceGrids();
      this.updateHotbar();
      return;
    }

    if (!this.inv.cursorItem) {
      if (!target) return;
      if (isRightClick) {
        const half = Math.ceil(target.count / 2);
        this.inv.cursorItem = { ...target, count: half };
        target.count -= half;
        if (target.count <= 0) furnace[slotKey] = null;
      } else {
        this.inv.cursorItem = target;
        furnace[slotKey] = null;
      }
    } else {
      if (!target) {
        if (isRightClick) {
          furnace[slotKey] = { ...this.inv.cursorItem, count: 1 };
          this.inv.cursorItem.count--;
          if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
        } else {
          furnace[slotKey] = this.inv.cursorItem;
          this.inv.cursorItem = null;
        }
      } else if (canMergeStacks(target, this.inv.cursorItem)) {
        const slotLimit = stackLimitFor(target.id);
        if (isRightClick) {
          if (target.count < slotLimit) {
            target.count++;
            this.inv.cursorItem.count--;
            if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
          }
        } else {
          const space = slotLimit - target.count;
          if (space <= 0) {
            const tmp = furnace[slotKey];
            furnace[slotKey] = this.inv.cursorItem;
            this.inv.cursorItem = tmp;
          } else {
            const transfer = Math.min(space, this.inv.cursorItem.count);
            target.count += transfer;
            this.inv.cursorItem.count -= transfer;
            if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
          }
        }
      } else {
        const tmp = furnace[slotKey];
        furnace[slotKey] = this.inv.cursorItem;
        this.inv.cursorItem = tmp;
      }
    }

    this.renderFurnaceGrids();
    this.updateHotbar();
  }

  handleFurnaceOutputClick(furnace, isRightClick, isShiftClick) {
    const target = furnace.output;
    if (!target) return;
    this.sounds.playClick();
    // Taking smelted items by hand awards the experience their smelting banked (furnaceExperience.js).
    const inSlot = target.count;
    const award = () => {
      const taken = inSlot - (furnace.output?.count ?? 0);
      if (taken > 0) this.game?.furnaceManager?.awardOutputExperience?.(furnace, taken, inSlot);
    };

    if (isShiftClick) {
      this.inv.addItem(target.id, target.isBlock, target.count);
      furnace.output = null;
      award();
      this.renderFurnaceGrids();
      this.updateHotbar();
      return;
    }

    if (!this.inv.cursorItem) {
      if (isRightClick) {
        const half = Math.ceil(target.count / 2);
        this.inv.cursorItem = { ...target, count: half };
        target.count -= half;
        if (target.count <= 0) furnace.output = null;
      } else {
        this.inv.cursorItem = target;
        furnace.output = null;
      }
    } else if (canMergeStacks(this.inv.cursorItem, target)) {
      const space = stackLimitFor(this.inv.cursorItem.id) - this.inv.cursorItem.count;
      const transfer = Math.min(space, target.count);
      this.inv.cursorItem.count += transfer;
      target.count -= transfer;
      if (target.count <= 0) furnace.output = null;
    }
    award();

    this.renderFurnaceGrids();
    this.updateHotbar();
  }

  quickMoveToFurnace(list, idx, furnace) {
    const item = list[idx];
    if (!item) return;

    const burnTime = getFuelBurnTime(item);
    const recipe = getSmeltingRecipe(item);

    // If item is fuel and fuel slot can take it
    if (burnTime > 0 && (!furnace.fuel || (furnace.fuel.id === item.id && furnace.fuel.isBlock === item.isBlock && furnace.fuel.count < stackLimitFor(furnace.fuel.id)))) {
      this.transferToFurnaceSlot(list, idx, furnace, 'fuel');
      this.sounds.playClick();
      return;
    }

    // If item is cookable and input slot can take it
    if (recipe && (!furnace.input || (furnace.input.id === item.id && furnace.input.isBlock === item.isBlock && furnace.input.count < stackLimitFor(furnace.input.id)))) {
      this.transferToFurnaceSlot(list, idx, furnace, 'input');
      this.sounds.playClick();
      return;
    }

    // Default hotbar <-> storage shift
    this.inv.handleSlotClick(list, idx, false, true);
  }

  transferToFurnaceSlot(fromList, fromIdx, furnace, slotKey) {
    const item = fromList[fromIdx];
    if (!item) return;
    const dest = furnace[slotKey];
    if (!dest) {
      furnace[slotKey] = { ...item };
      fromList[fromIdx] = null;
    } else if (dest.id === item.id && dest.isBlock === item.isBlock) {
      const space = stackLimitFor(dest.id) - dest.count;
      const transfer = Math.min(space, item.count);
      dest.count += transfer;
      item.count -= transfer;
      if (item.count <= 0) fromList[fromIdx] = null;
    }
  }

  updateFurnaceProgress(furnace) {
    if (!furnace || !this.furnaceModal || this.furnaceModal.classList.contains('hidden')) return;

    // 1. Flame progress (drains downwards)
    if (this.furnaceFlameActive) {
      const flamePct = furnace.maxBurnTime > 0 ? (furnace.burnTime / furnace.maxBurnTime) * 100 : 0;
      this.furnaceFlameActive.style.clipPath = `inset(${Math.max(0, 100 - flamePct)}% 0 0 0)`;
      this.furnaceFlameActive.style.opacity = flamePct > 0 ? '1' : '0';
    }

    // 2. Arrow progress (fills left to right)
    if (this.furnaceArrowFill) {
      const cookPct = (furnace.cookTime / furnace.cookDuration) * 100;
      this.furnaceArrowFill.style.clipPath = `inset(0 ${Math.max(0, 100 - cookPct)}% 0 0)`;
      this.furnaceArrowFill.style.opacity = cookPct > 0 ? '1' : '0.2';
    }

    // 3. Keep slot visuals in sync if counts updated during live cooking
    if (this.furnaceInputSlot) {
      this.renderSlotContent(this.furnaceInputSlot, furnace.input);
    }
    if (this.furnaceFuelSlot) {
      this.renderSlotContent(this.furnaceFuelSlot, furnace.fuel);
    }
    if (this.furnaceOutputSlot) {
      this.renderSlotContent(this.furnaceOutputSlot, furnace.output);
    }
  }

  // --- Chest GUI (Single & Double Chest) -----------------------------------
  openChest(x, y, z) {
    if (document.exitPointerLock) document.exitPointerLock();
    this.closeAllModals();
    if (!this.chestModal) return;
    this.currentChestPos = { x, y, z };
    const chest = this.game?.chestManager?.getChest(x, y, z);
    if (chest?.lootGenerated || chest?.fromStructure) advancementEvent('open_loot_chest', { x, y, z });
    if (this.chestTitle) {
      this.chestTitle.textContent = chest?.isDouble ? 'Large Chest' : 'Chest';
    }
    this.chestModal.classList.remove('hidden');
    this.renderChestGrids();
  }

  closeChestModal() {
    if (this.chestModal) this.chestModal.classList.add('hidden');
    if (this.game?.chestManager) this.game.chestManager.closeChest();
    this.currentChestPos = null;
    this.currentVehicle = null;
    if (this.inv.cursorItem) {
      this.inv.addItem(this.inv.cursorItem.id, this.inv.cursorItem.isBlock, this.inv.cursorItem.count);
      this.inv.cursorItem = null;
    }
    this.updateFloatingCursor();
    this.updateHotbar();
  }

  openVehicleChestModal(vehicle) {
    if (document.exitPointerLock) document.exitPointerLock();
    this.closeAllModals();
    if (!this.chestModal) return;
    this.currentVehicle = vehicle;
    this.currentChestPos = null;
    if (this.chestTitle) {
      this.chestTitle.textContent = vehicle.kind === 'boat' ? 'Boat with Chest' : 'Minecart with Chest';
    }
    this.chestModal.classList.remove('hidden');
    this.renderVehicleChestGrids();
  }

  renderVehicleChestGrids() {
    if (!this.currentVehicle) return;
    const items = this.currentVehicle.chestItems || this.currentVehicle.items;
    if (!items) return;
    const totalSlots = items.length;

    if (this.chestSlotsGrid) {
      this.chestSlotsGrid.innerHTML = '';
      for (let i = 0; i < totalSlots; i++) {
        const slotEl = document.createElement('div');
        slotEl.className = 'inv-slot';
        slotEl.dataset.chestSlot = i;
        const item = items[i];
        this.renderSlotContent(slotEl, item);

        slotEl.onclick = (e) => {
          this.inv.handleSlotClick(items, i, e.button === 2, false);
          this.renderVehicleChestGrids();
        };
        slotEl.oncontextmenu = (e) => {
          e.preventDefault();
          this.inv.handleSlotClick(items, i, true, false);
          this.renderVehicleChestGrids();
        };
        this.chestSlotsGrid.appendChild(slotEl);
      }
    }

    this.renderSlotGrid('chest-storage-grid', this.inv.storage, (idx, right) => {
      this.inv.handleSlotClick(this.inv.storage, idx, right, false);
      this.renderVehicleChestGrids();
      this.updateHotbar();
    });

    this.renderSlotGrid('chest-hotbar-grid', this.inv.hotbar, (idx, right) => {
      this.inv.handleSlotClick(this.inv.hotbar, idx, right, false);
      this.renderVehicleChestGrids();
      this.updateHotbar();
    });
  }

  renderChestGrids() {
    if (!this.currentChestPos || !this.game?.chestManager) return;
    const { x, y, z } = this.currentChestPos;
    const chest = this.game.chestManager.getChest(x, y, z);
    if (!chest) return;

    const items = this.game.chestManager.getCombinedItems(x, y, z);
    const totalSlots = items.length;

    // 1. Chest slots grid (27 slots for single, 54 slots for double)
    if (this.chestSlotsGrid) {
      this.chestSlotsGrid.innerHTML = '';
      for (let i = 0; i < totalSlots; i++) {
        const slotEl = document.createElement('div');
        slotEl.className = 'inv-slot';
        slotEl.dataset.chestSlot = i;
        const item = items[i];
        this.renderSlotContent(slotEl, item);

        slotEl.onclick = (e) => {
          this.handleChestSlotClick(x, y, z, i, e.button === 2, e.shiftKey);
        };
        slotEl.oncontextmenu = (e) => {
          e.preventDefault();
          this.handleChestSlotClick(x, y, z, i, true, e.shiftKey);
        };
        this.chestSlotsGrid.appendChild(slotEl);
      }
    }

    // 2. Player storage grid
    this.renderSlotGrid('chest-storage-grid', this.inv.storage, (idx, right, shift) => {
      if (shift) {
        this.quickMoveToChest(this.inv.storage, idx, x, y, z);
      } else {
        this.inv.handleSlotClick(this.inv.storage, idx, right, false);
      }
      this.renderChestGrids();
      this.updateHotbar();
    });

    // 3. Player hotbar grid
    this.renderSlotGrid('chest-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      if (shift) {
        this.quickMoveToChest(this.inv.hotbar, idx, x, y, z);
      } else {
        this.inv.handleSlotClick(this.inv.hotbar, idx, right, false);
      }
      this.renderChestGrids();
      this.updateHotbar();
    });

    this.updateFloatingCursor();
  }

  handleChestSlotClick(x, y, z, slotIdx, isRightClick, isShiftClick) {
    this.sounds.playClick();
    const target = this.game.chestManager.getCombinedSlot(x, y, z, slotIdx);

    // Shift-click: move from chest to player inventory
    if (isShiftClick && target) {
      this.quickMoveChestToPlayer(x, y, z, slotIdx);
      this.renderChestGrids();
      this.updateHotbar();
      return;
    }

    if (!this.inv.cursorItem) {
      if (!target) return;
      if (isRightClick) {
        const half = Math.ceil(target.count / 2);
        this.inv.cursorItem = { ...target, count: half };
        target.count -= half;
        if (target.count <= 0) {
          this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, null);
        } else {
          this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, target);
        }
      } else {
        this.inv.cursorItem = target;
        this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, null);
      }
    } else {
      if (!target) {
        if (isRightClick) {
          this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, { ...this.inv.cursorItem, count: 1 });
          this.inv.cursorItem.count--;
          if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
        } else {
          this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, this.inv.cursorItem);
          this.inv.cursorItem = null;
        }
      } else if (canMergeStacks(target, this.inv.cursorItem)) {
        const slotLimit = stackLimitFor(target.id);
        if (isRightClick) {
          if (target.count < slotLimit) {
            target.count++;
            this.inv.cursorItem.count--;
            if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
            this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, target);
          }
        } else {
          const space = slotLimit - target.count;
          if (space <= 0) {
            const tmp = target;
            this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, this.inv.cursorItem);
            this.inv.cursorItem = tmp;
          } else {
            const transfer = Math.min(space, this.inv.cursorItem.count);
            target.count += transfer;
            this.inv.cursorItem.count -= transfer;
            if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
            this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, target);
          }
        }
      } else {
        const tmp = target;
        this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, this.inv.cursorItem);
        this.inv.cursorItem = tmp;
      }
    }

    this.renderChestGrids();
    this.updateHotbar();
  }

  quickMoveChestToPlayer(x, y, z, slotIdx) {
    const item = this.game.chestManager.getCombinedSlot(x, y, z, slotIdx);
    if (!item || item.count <= 0) return;

    // 1. Try stacking into player hotbar
    for (let i = 0; i < 9; i++) {
      const slot = this.inv.hotbar[i];
      if (slot && slot.id === item.id && slot.isBlock === item.isBlock && slot.count < stackLimitFor(slot.id)) {
        const space = stackLimitFor(slot.id) - slot.count;
        const add = Math.min(space, item.count);
        slot.count += add;
        item.count -= add;
        if (item.count <= 0) {
          this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, null);
          return;
        }
      }
    }

    // 2. Try stacking into player storage
    for (let i = 0; i < 27; i++) {
      const slot = this.inv.storage[i];
      if (slot && slot.id === item.id && slot.isBlock === item.isBlock && slot.count < stackLimitFor(slot.id)) {
        const space = stackLimitFor(slot.id) - slot.count;
        const add = Math.min(space, item.count);
        slot.count += add;
        item.count -= add;
        if (item.count <= 0) {
          this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, null);
          return;
        }
      }
    }

    // 3. Put into empty hotbar slot
    for (let i = 0; i < 9; i++) {
      if (!this.inv.hotbar[i]) {
        this.inv.hotbar[i] = { ...item };
        this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, null);
        return;
      }
    }

    // 4. Put into empty storage slot
    for (let i = 0; i < 27; i++) {
      if (!this.inv.storage[i]) {
        this.inv.storage[i] = { ...item };
        this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, null);
        return;
      }
    }

    // Update remaining count if partially moved
    this.game.chestManager.setCombinedSlot(x, y, z, slotIdx, item);
  }

  quickMoveToChest(list, slotIdx, x, y, z) {
    const item = list[slotIdx];
    if (!item || item.count <= 0) return;

    const items = this.game.chestManager.getCombinedItems(x, y, z);
    const totalSlots = items.length;

    // 1. Try stacking into existing matching chest slots
    for (let i = 0; i < totalSlots; i++) {
      const slot = items[i];
      if (slot && slot.id === item.id && slot.isBlock === item.isBlock && slot.count < stackLimitFor(slot.id)) {
        const space = stackLimitFor(slot.id) - slot.count;
        const add = Math.min(space, item.count);
        slot.count += add;
        item.count -= add;
        this.game.chestManager.setCombinedSlot(x, y, z, i, slot);
        if (item.count <= 0) {
          list[slotIdx] = null;
          return;
        }
      }
    }

    // 2. Put into first empty chest slot
    for (let i = 0; i < totalSlots; i++) {
      if (!items[i]) {
        this.game.chestManager.setCombinedSlot(x, y, z, i, { ...item });
        list[slotIdx] = null;
        return;
      }
    }
  }

  // --- Enchanting Table GUI ------------------------------------------------
  openEnchantingTable(x, y, z) {
    if (document.exitPointerLock) document.exitPointerLock();
    this.closeAllModals();
    if (!this.enchantingModal) return;

    this.currentEnchantingPos = { x, y, z };
    this.enchantingModal.classList.remove('hidden');

    const bookshelfCount = this.game?.enchantingManager
      ? this.game.enchantingManager.getBookshelvesAround(x, y, z)
      : calculateBookshelfCount(this.world, x, y, z);

    if (this.enchantBookshelvesNum) {
      this.enchantBookshelvesNum.textContent = bookshelfCount;
    }

    if (this.enchantSlottedItem) {
      this.currentOffers = generateEnchantmentOffers(this.enchantSlottedItem, bookshelfCount);
    } else {
      this.currentOffers = [];
    }

    this.renderEnchantingGUI();
  }

  closeEnchantingModal() {
    if (this.enchantingModal) this.enchantingModal.classList.add('hidden');
    this.currentEnchantingPos = null;

    if (this.enchantSlottedItem) {
      this.inv.addItem(this.enchantSlottedItem.id, this.enchantSlottedItem.isBlock, this.enchantSlottedItem.count, this.enchantSlottedItem.enchantments);
      this.enchantSlottedItem = null;
    }
    if (this.enchantSlottedLapis) {
      this.inv.addItem(this.enchantSlottedLapis.id, this.enchantSlottedLapis.isBlock, this.enchantSlottedLapis.count);
      this.enchantSlottedLapis = null;
    }
    if (this.inv.cursorItem) {
      this.inv.addItem(this.inv.cursorItem.id, this.inv.cursorItem.isBlock, this.inv.cursorItem.count, this.inv.cursorItem.enchantments);
      this.inv.cursorItem = null;
    }
    this.currentOffers = [];
    this.updateFloatingCursor();
    this.updateHotbar();
  }

  renderEnchantingGUI() {
    if (!this.enchantingModal || this.enchantingModal.classList.contains('hidden')) return;

    const bookshelfCount = this.currentEnchantingPos
      ? (this.game?.enchantingManager
          ? this.game.enchantingManager.getBookshelvesAround(this.currentEnchantingPos.x, this.currentEnchantingPos.y, this.currentEnchantingPos.z)
          : calculateBookshelfCount(this.world, this.currentEnchantingPos.x, this.currentEnchantingPos.y, this.currentEnchantingPos.z))
      : 0;

    if (this.enchantBookshelvesNum) {
      this.enchantBookshelvesNum.textContent = bookshelfCount;
    }

    // 1. Item Slot
    if (this.enchantItemSlot) {
      this.renderSlotContent(this.enchantItemSlot, this.enchantSlottedItem);
      this.enchantItemSlot.onclick = (e) => {
        this.handleEnchantSlotClick('item', e.button === 2, e.shiftKey);
      };
      this.enchantItemSlot.oncontextmenu = (e) => {
        e.preventDefault();
        this.handleEnchantSlotClick('item', true, e.shiftKey);
      };
    }

    // 2. Lapis Slot
    if (this.enchantLapisSlot) {
      this.renderSlotContent(this.enchantLapisSlot, this.enchantSlottedLapis);
      this.enchantLapisSlot.onclick = (e) => {
        this.handleEnchantSlotClick('lapis', e.button === 2, e.shiftKey);
      };
      this.enchantLapisSlot.oncontextmenu = (e) => {
        e.preventDefault();
        this.handleEnchantSlotClick('lapis', true, e.shiftKey);
      };
    }

    // 3. Offers
    for (let slotIdx = 0; slotIdx < 3; slotIdx++) {
      const offerEl = document.getElementById(`enchant-offer-${slotIdx}`);
      const runesEl = document.getElementById(`enchant-runes-${slotIdx}`);
      const hintEl = document.getElementById(`enchant-hint-${slotIdx}`);
      const reqEl = document.getElementById(`enchant-req-${slotIdx}`);
      const offer = this.currentOffers[slotIdx];

      if (!offer || !this.enchantSlottedItem) {
        if (offerEl) {
          offerEl.className = 'enchant-offer disabled';
          offerEl.onclick = null;
        }
        if (hintEl) hintEl.textContent = 'Insert item & lapis...';
        if (reqEl) reqEl.textContent = 'Cost: — Lvl + — Lapis';
      } else {
        const isCreative = this.player?.gamemode === 'creative';
        const hasLevel = isCreative || (this.player?.level || 0) >= offer.levelRequirement;
        const hasLapis = isCreative || (this.enchantSlottedLapis?.count || 0) >= offer.lapisCost;
        const canAfford = hasLevel && hasLapis;

        if (offerEl) {
          offerEl.className = `enchant-offer ${canAfford ? '' : 'disabled'}`;
          offerEl.onclick = canAfford ? () => this.selectEnchantOffer(slotIdx) : null;
        }
        if (runesEl) runesEl.textContent = offer.runes;
        if (hintEl) hintEl.textContent = offer.hint;
        if (reqEl) {
          // Vanilla shows one number: the levels the slot costs, which is also the level the player must
          // have. The lapis requirement is the slot's 1/2/3 and is shown beside it because this panel has
          // room; the old label showed a requirement of 30 next to a cost of 3, which was two numbers for
          // one price and neither of them what the game charges.
          reqEl.textContent = `Cost: ${offer.levelCost} Lvl + ${offer.lapisCost} Lapis`;
        }
      }
    }

    // 4. Storage & Hotbar Grids
    this.renderSlotGrid('enchant-storage-grid', this.inv.storage, (idx, right, shift) => {
      if (shift) {
        this.quickMoveToEnchanting(this.inv.storage, idx);
      } else {
        this.inv.handleSlotClick(this.inv.storage, idx, right, false);
      }
      this.renderEnchantingGUI();
      this.updateHotbar();
    });

    this.renderSlotGrid('enchant-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      if (shift) {
        this.quickMoveToEnchanting(this.inv.hotbar, idx);
      } else {
        this.inv.handleSlotClick(this.inv.hotbar, idx, right, false);
      }
      this.renderEnchantingGUI();
      this.updateHotbar();
    });

    this.updateFloatingCursor();
  }

  handleEnchantSlotClick(slotType, isRightClick = false, isShiftClick = false) {
    this.sounds.playClick?.();
    const bookshelfCount = this.currentEnchantingPos
      ? (this.game?.enchantingManager
          ? this.game.enchantingManager.getBookshelvesAround(this.currentEnchantingPos.x, this.currentEnchantingPos.y, this.currentEnchantingPos.z)
          : calculateBookshelfCount(this.world, this.currentEnchantingPos.x, this.currentEnchantingPos.y, this.currentEnchantingPos.z))
      : 0;

    if (slotType === 'item') {
      if (!this.inv.cursorItem) {
        if (this.enchantSlottedItem) {
          this.inv.cursorItem = this.enchantSlottedItem;
          this.enchantSlottedItem = null;
          this.currentOffers = [];
        }
      } else {
        if (isEnchantableItem(this.inv.cursorItem)) {
          const temp = this.enchantSlottedItem;
          this.enchantSlottedItem = this.inv.cursorItem;
          this.inv.cursorItem = temp;
          this.currentOffers = generateEnchantmentOffers(this.enchantSlottedItem, bookshelfCount);
        }
      }
    } else if (slotType === 'lapis') {
      const isLapis = (item) => item && (item.id === 'lapis_lazuli' || item.id === BLOCKS.LAPIS_LAZULI);
      if (!this.inv.cursorItem) {
        if (this.enchantSlottedLapis) {
          if (isRightClick) {
            const half = Math.ceil(this.enchantSlottedLapis.count / 2);
            this.inv.cursorItem = { ...this.enchantSlottedLapis, count: half };
            this.enchantSlottedLapis.count -= half;
            if (this.enchantSlottedLapis.count <= 0) this.enchantSlottedLapis = null;
          } else {
            this.inv.cursorItem = this.enchantSlottedLapis;
            this.enchantSlottedLapis = null;
          }
        }
      } else if (isLapis(this.inv.cursorItem)) {
        if (!this.enchantSlottedLapis) {
          if (isRightClick) {
            this.enchantSlottedLapis = { ...this.inv.cursorItem, count: 1 };
            this.inv.cursorItem.count--;
            if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
          } else {
            this.enchantSlottedLapis = this.inv.cursorItem;
            this.inv.cursorItem = null;
          }
        } else {
          const space = stackLimitFor('lapis_lazuli') - this.enchantSlottedLapis.count;
          if (isRightClick) {
            if (space > 0) {
              this.enchantSlottedLapis.count++;
              this.inv.cursorItem.count--;
              if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
            }
          } else {
            const transfer = Math.min(space, this.inv.cursorItem.count);
            this.enchantSlottedLapis.count += transfer;
            this.inv.cursorItem.count -= transfer;
            if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
          }
        }
      }
    }

    this.renderEnchantingGUI();
    this.updateHotbar();
  }

  selectEnchantOffer(offerIndex) {
    if (!this.enchantSlottedItem || !this.currentOffers[offerIndex]) return;
    const offer = this.currentOffers[offerIndex];

    const isCreative = this.player?.gamemode === 'creative';
    if (!isCreative) {
      if ((this.player?.level || 0) < offer.levelRequirement) return;
      if (!this.enchantSlottedLapis || this.enchantSlottedLapis.count < offer.lapisCost) return;

      // Deduct lapis lazuli
      this.enchantSlottedLapis.count -= offer.lapisCost;
      if (this.enchantSlottedLapis.count <= 0) {
        this.enchantSlottedLapis = null;
      }
    }

    // Apply enchantment
    applyEnchantment(this.enchantSlottedItem, offer, this.player, this, this.sounds);

    // After enchant, offers for this item become empty (cannot re-enchant on table)
    this.currentOffers = [];

    this.renderEnchantingGUI();
    this.updateHotbar();
    this.updateStats();
  }

  quickMoveToEnchanting(list, idx) {
    const item = list[idx];
    if (!item) return;

    const isLapis = item.id === 'lapis_lazuli' || item.id === BLOCKS.LAPIS_LAZULI;
    if (isLapis) {
      if (!this.enchantSlottedLapis) {
        this.enchantSlottedLapis = item;
        list[idx] = null;
        this.sounds.playClick?.();
        return;
      } else if (this.enchantSlottedLapis.count < stackLimitFor('lapis_lazuli')) {
        const space = stackLimitFor('lapis_lazuli') - this.enchantSlottedLapis.count;
        const add = Math.min(space, item.count);
        this.enchantSlottedLapis.count += add;
        item.count -= add;
        if (item.count <= 0) list[idx] = null;
        this.sounds.playClick?.();
        return;
      }
    }

    if (isEnchantableItem(item) && !this.enchantSlottedItem) {
      this.enchantSlottedItem = item;
      list[idx] = null;
      const bookshelfCount = this.currentEnchantingPos
        ? (this.game?.enchantingManager
            ? this.game.enchantingManager.getBookshelvesAround(this.currentEnchantingPos.x, this.currentEnchantingPos.y, this.currentEnchantingPos.z)
            : calculateBookshelfCount(this.world, this.currentEnchantingPos.x, this.currentEnchantingPos.y, this.currentEnchantingPos.z))
        : 0;
      this.currentOffers = generateEnchantmentOffers(this.enchantSlottedItem, bookshelfCount);
      this.sounds.playClick?.();
      return;
    }

    // Regular hotbar <-> storage shift transfer
    this.inv.handleSlotClick(list, idx, false, true);
  }

  // --- Brewing Stand GUI ----------------------------------------------------
  openBrewingStand(x, y, z) {
    if (document.exitPointerLock) document.exitPointerLock();
    this.closeAllModals();
    if (!this.brewingModal) return;

    this.currentBrewingPos = { x, y, z };
    // The block's own stand, created on first use. Nothing moves into the player's inventory when a
    // different stand is opened, because the previous stand keeps its contents where they are.
    this.brewingStand = this.brewingManager.getOrCreateStand(x, y, z);
    this.brewingModal.classList.remove('hidden');
    this.renderBrewingGUI();
  }

  closeBrewingModal() {
    if (this.brewingModal) this.brewingModal.classList.add('hidden');
    this.currentBrewingPos = null;
    // Vanilla keeps a brewing stand's bottles, ingredient and fuel in the block: closing the window
    // does not empty it and the brew keeps running. Only what is on the cursor is the player's, so
    // only that is handed back -- the three bottle slots, the ingredient slot and the fuel slot stay.
    this.brewingStand = null;

    if (this.inv.cursorItem) {
      this.inv.addItem(this.inv.cursorItem.id, this.inv.cursorItem.isBlock, this.inv.cursorItem.count);
      this.inv.cursorItem = null;
    }
    this.updateFloatingCursor();
    this.updateHotbar();
  }

  /**
   * Advance every brewing stand by `dt` seconds and repaint the window when it is showing one.
   *
   * Called from the game loop. Before this nothing ever ticked a stand, so `getProgress()` was always
   * zero and `canBrew()` was true forever without the potion ever changing: the brew had no duration at
   * all, and the progress bar in the GUI was decorative.
   */
  tickBrewing(dt) {
    const completed = this.brewingManager.update(dt);
    // Repaint while the window is open, so the bar moves and the potion appears when the stage lands.
    // `false` skips the two inventory grids: they only change when the player moves something, and
    // rebuilding 36 slot elements every frame would be work for nothing.
    if (this.brewingStand && this.brewingModal && !this.brewingModal.classList.contains('hidden')) {
      this.renderBrewingGUI({ grids: false });
      if (completed > 0) this.sounds?.playPop?.();
    }
    return completed;
  }

  /**
   * Paint the brewing window.
   *
   * @param {{grids?: boolean}} [options] `grids: false` leaves the storage and hotbar grids alone, which
   *   is what the per-frame tick wants.
   */
  renderBrewingGUI(options = {}) {
    const withGrids = options.grids !== false;
    if (!this.brewingModal || this.brewingModal.classList.contains('hidden')) return;
    const stand = this.brewingStand;
    if (!stand) return;

    // Fuel slot & fuel bar
    const fuelSlot = document.getElementById('brewing-fuel-slot');
    const fuelBar = document.getElementById('brewing-fuel-bar');
    if (fuelSlot) {
      // The slot shows the charges the piece of blaze powder has left, which is how the vanilla GUI
      // draws it: one powder is 20 stages, and the bar behind it is those charges.
      const fuelItem = stand.fuel > 0 ? { id: 'blaze_powder', count: stand.fuel } : null;
      this.renderSlotContent(fuelSlot, fuelItem);
      fuelSlot.onclick = () => this.handleBrewingSlotClick('fuel');
    }
    if (fuelBar) {
      const fuelPct = Math.round((stand.fuel / stand.maxFuel) * 100);
      fuelBar.style.width = `${fuelPct}%`;
    }

    // Ingredient slot
    const ingSlot = document.getElementById('brewing-ingredient-slot');
    if (ingSlot) {
      this.renderSlotContent(ingSlot, stand.ingredient);
      ingSlot.onclick = (e) => this.handleBrewingSlotClick('ingredient', e.button === 2, e.shiftKey);
      ingSlot.oncontextmenu = (e) => { e.preventDefault(); this.handleBrewingSlotClick('ingredient', true, e.shiftKey); };
    }

    // Progress bar & text
    const progBar = document.getElementById('brewing-progress-bar');
    const statusText = document.getElementById('brewing-status-text');
    if (progBar) {
      const prog = Math.round(stand.getProgress() * 100);
      progBar.style.width = `${prog}%`;
    }
    if (statusText) {
      statusText.textContent = stand.isBrewing ? 'Brewing...' : (stand.canBrew() ? 'Ready' : 'Idle');
    }

    // 3 Bottle slots
    for (let i = 0; i < 3; i++) {
      const bottleSlot = document.getElementById(`brewing-bottle-${i}`);
      if (bottleSlot) {
        this.renderSlotContent(bottleSlot, stand.bottles[i]);
        bottleSlot.onclick = (e) => this.handleBrewingSlotClick(`bottle-${i}`, e.button === 2, e.shiftKey);
        bottleSlot.oncontextmenu = (e) => { e.preventDefault(); this.handleBrewingSlotClick(`bottle-${i}`, true, e.shiftKey); };
      }
    }

    // Inventory grids. The per-frame tick skips these entirely.
    if (!withGrids) return;

    this.renderSlotGrid('brewing-storage-grid', this.inv.storage, (idx, right, shift) => {
      if (shift) this.quickMoveToBrewing(this.inv.storage, idx);
      else this.inv.handleSlotClick(this.inv.storage, idx, right, shift);
      this.renderBrewingGUI();
      this.updateHotbar();
    });

    this.renderSlotGrid('brewing-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      if (shift) this.quickMoveToBrewing(this.inv.hotbar, idx);
      else this.inv.handleSlotClick(this.inv.hotbar, idx, right, shift);
      this.renderBrewingGUI();
      this.updateHotbar();
    });
  }

  handleBrewingSlotClick(slotKey, rightClick = false, shiftClick = false) {
    const stand = this.brewingStand;
    if (!stand) return;
    if (slotKey === 'fuel') {
      if (this.inv.cursorItem && this.inv.cursorItem.id === 'blaze_powder') {
        if (stand.addFuel(this.inv.cursorItem)) {
          this.inv.cursorItem.count -= 1;
          if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
          this.sounds.playClick?.();
        }
      }
    } else if (slotKey === 'ingredient') {
      if (!this.inv.cursorItem) {
        if (stand.ingredient) {
          this.inv.cursorItem = stand.ingredient;
          stand.ingredient = null;
          this.sounds.playClick?.();
        }
      } else {
        if (!stand.ingredient) {
          stand.ingredient = this.inv.cursorItem;
          this.inv.cursorItem = null;
          this.sounds.playClick?.();
        } else if (canMergeStacks(stand.ingredient, this.inv.cursorItem)) {
          const space = stackLimitFor(stand.ingredient.id) - stand.ingredient.count;
          if (space <= 0) {
            const tmp = stand.ingredient;
            stand.ingredient = this.inv.cursorItem;
            this.inv.cursorItem = tmp;
            this.sounds.playClick?.();
          } else {
            const add = Math.min(space, this.inv.cursorItem.count);
            stand.ingredient.count += add;
            this.inv.cursorItem.count -= add;
            if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
            this.sounds.playClick?.();
          }
        } else {
          const tmp = stand.ingredient;
          stand.ingredient = this.inv.cursorItem;
          this.inv.cursorItem = tmp;
          this.sounds.playClick?.();
        }
      }
    } else if (slotKey.startsWith('bottle-')) {
      const idx = parseInt(slotKey.split('-')[1], 10);
      const currentBottle = stand.bottles[idx];
      if (!this.inv.cursorItem) {
        if (currentBottle) {
          this.inv.cursorItem = currentBottle;
          stand.bottles[idx] = null;
          this.sounds.playClick?.();
        }
      } else {
        if (!currentBottle) {
          stand.bottles[idx] = this.inv.cursorItem;
          this.inv.cursorItem = null;
          this.sounds.playClick?.();
        } else {
          const tmp = currentBottle;
          stand.bottles[idx] = this.inv.cursorItem;
          this.inv.cursorItem = tmp;
          this.sounds.playClick?.();
        }
      }
    }

    this.updateFloatingCursor();
    this.renderBrewingGUI();
  }

  quickMoveToBrewing(list, idx) {
    const stand = this.brewingStand;
    if (!stand) return;
    const item = list[idx];
    if (!item) return;

    if (item.id === 'blaze_powder') {
      if (stand.fuel < stand.maxFuel) {
        stand.addFuel(item);
        item.count -= 1;
        if (item.count <= 0) list[idx] = null;
        this.sounds.playClick?.();
        return;
      }
    }

    if (item.id === 'glass_bottle' || item.id === 'water_bottle' || (typeof item.id === 'string' && item.id.includes('potion'))) {
      for (let i = 0; i < 3; i++) {
        if (!stand.bottles[i]) {
          stand.bottles[i] = item;
          list[idx] = null;
          this.sounds.playClick?.();
          return;
        }
      }
    }

    if (!stand.ingredient) {
      stand.ingredient = item;
      list[idx] = null;
      this.sounds.playClick?.();
      return;
    }

    this.inv.handleSlotClick(list, idx, false, true);
  }

  // --- Anvil GUI ------------------------------------------------------------
  openAnvil(x, y, z) {
    if (document.exitPointerLock) document.exitPointerLock();
    this.closeAllModals();
    if (!this.anvilModal) return;

    this.currentAnvilPos = { x, y, z };
    this.anvilLeftItem = null;
    this.anvilRightItem = null;
    this.anvilCustomName = '';
    const nameInput = document.getElementById('anvil-name-input');
    if (nameInput) {
      nameInput.value = '';
      nameInput.oninput = (e) => {
        this.anvilCustomName = e.target.value;
        this.renderAnvilGUI();
      };
    }
    this.anvilModal.classList.remove('hidden');
    this.renderAnvilGUI();
  }

  closeAnvilModal() {
    if (this.anvilModal) this.anvilModal.classList.add('hidden');
    this.currentAnvilPos = null;

    if (this.anvilLeftItem) {
      this.inv.addItem(this.anvilLeftItem.id, this.anvilLeftItem.isBlock, this.anvilLeftItem.count, this.anvilLeftItem.enchantments);
      this.anvilLeftItem = null;
    }
    if (this.anvilRightItem) {
      this.inv.addItem(this.anvilRightItem.id, this.anvilRightItem.isBlock, this.anvilRightItem.count, this.anvilRightItem.enchantments);
      this.anvilRightItem = null;
    }
    if (this.inv.cursorItem) {
      this.inv.addItem(this.inv.cursorItem.id, this.inv.cursorItem.isBlock, this.inv.cursorItem.count, this.inv.cursorItem.enchantments);
      this.inv.cursorItem = null;
    }
    this.updateFloatingCursor();
    this.updateHotbar();
  }

  renderAnvilGUI() {
    if (!this.anvilModal || this.anvilModal.classList.contains('hidden')) return;

    const leftSlot = document.getElementById('anvil-left-slot');
    const rightSlot = document.getElementById('anvil-right-slot');
    const outputSlot = document.getElementById('anvil-output-slot');
    const costLabel = document.getElementById('anvil-cost-label');

    if (leftSlot) {
      this.renderSlotContent(leftSlot, this.anvilLeftItem);
      leftSlot.onclick = () => this.handleAnvilSlotClick('left');
    }
    if (rightSlot) {
      this.renderSlotContent(rightSlot, this.anvilRightItem);
      rightSlot.onclick = () => this.handleAnvilSlotClick('right');
    }

    const calculation = calculateAnvilResult(
      this.anvilLeftItem,
      this.anvilRightItem,
      this.anvilCustomName,
      this.player?.gamemode
    );

    if (outputSlot) {
      this.renderSlotContent(outputSlot, calculation.valid ? calculation.result : null);
      outputSlot.onclick = () => {
        if (calculation.valid) {
          this.takeAnvilOutput(calculation);
        }
      };
      outputSlot.oncontextmenu = (e) => {
        e.preventDefault();
        if (calculation.valid) {
          this.takeAnvilOutput(calculation);
        }
      };
    }

    if (costLabel) {
      if (!this.anvilLeftItem && !this.anvilRightItem) {
        costLabel.textContent = '';
      } else if (calculation.tooExpensive) {
        costLabel.textContent = 'Too Expensive!';
        costLabel.style.color = '#ef4444';
      } else if (calculation.valid) {
        const canAfford = (this.player?.gamemode === 'creative') || (this.player?.level >= calculation.levelCost);
        costLabel.textContent = `Enchantment Cost: ${calculation.levelCost}`;
        costLabel.style.color = canAfford ? '#10b981' : '#ef4444';
      } else {
        costLabel.textContent = '';
      }
    }

    this.renderSlotGrid('anvil-storage-grid', this.inv.storage, (idx, right, shift) => {
      if (shift) this.quickMoveToAnvil(this.inv.storage, idx);
      else this.inv.handleSlotClick(this.inv.storage, idx, right, shift);
      this.renderAnvilGUI();
      this.updateHotbar();
    });

    this.renderSlotGrid('anvil-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      if (shift) this.quickMoveToAnvil(this.inv.hotbar, idx);
      else this.inv.handleSlotClick(this.inv.hotbar, idx, right, shift);
      this.renderAnvilGUI();
      this.updateHotbar();
    });
  }

  handleAnvilSlotClick(slotType) {
    if (slotType === 'left') {
      const tmp = this.anvilLeftItem;
      this.anvilLeftItem = this.inv.cursorItem;
      this.inv.cursorItem = tmp;
      if (this.anvilLeftItem && (!this.anvilCustomName || this.anvilCustomName === '')) {
        const nameInput = document.getElementById('anvil-name-input');
        if (nameInput) nameInput.value = this.anvilLeftItem.customName || ITEMS[this.anvilLeftItem.id]?.name || this.anvilLeftItem.id;
      }
    } else if (slotType === 'right') {
      const tmp = this.anvilRightItem;
      this.anvilRightItem = this.inv.cursorItem;
      this.inv.cursorItem = tmp;
    }

    this.updateFloatingCursor();
    this.renderAnvilGUI();
  }

  takeAnvilOutput(calculation) {
    if (!calculation.valid || !calculation.result) return;
    if (this.player.gamemode !== 'creative' && this.player.level < calculation.levelCost) {
      this.sounds.playHurt?.();
      return;
    }

    if (this.player.gamemode !== 'creative' && calculation.levelCost > 0) {
      consumePlayerLevels(this.player, calculation.levelCost);
    }

    this.inv.cursorItem = calculation.result;
    this.anvilLeftItem = null;

    if (this.anvilRightItem) {
      const consumed = calculation.materialUnitsConsumed || 1;
      this.anvilRightItem.count -= consumed;
      if (this.anvilRightItem.count <= 0) this.anvilRightItem = null;
    }

    this.sounds.playAnvil?.();

    if (this.currentAnvilPos && this.world) {
      const curBlock = this.world.getVoxel(this.currentAnvilPos.x, this.currentAnvilPos.y, this.currentAnvilPos.z);
      const nextBlock = getAnvilDegradation(curBlock);
      if (nextBlock !== curBlock) {
        this.world.setVoxel(this.currentAnvilPos.x, this.currentAnvilPos.y, this.currentAnvilPos.z, nextBlock);
        if (nextBlock === BLOCKS.AIR) {
          this.closeAnvilModal();
          return;
        }
      }
    }

    this.updateFloatingCursor();
    this.renderAnvilGUI();
    this.updateHotbar();
    this.updateStats();
  }

  quickMoveToAnvil(list, idx) {
    const item = list[idx];
    if (!item) return;

    if (!this.anvilLeftItem) {
      this.anvilLeftItem = item;
      list[idx] = null;
      this.sounds.playClick?.();
      return;
    }
    if (!this.anvilRightItem) {
      this.anvilRightItem = item;
      list[idx] = null;
      this.sounds.playClick?.();
      return;
    }

    this.inv.handleSlotClick(list, idx, false, true);
  }

  // --- Grindstone GUI -------------------------------------------------------
  openGrindstone(x, y, z) {
    if (document.exitPointerLock) document.exitPointerLock();
    this.closeAllModals();
    if (!this.grindstoneModal) return;

    this.currentGrindstonePos = { x, y, z };
    this.grindstoneTopItem = null;
    this.grindstoneBottomItem = null;
    this.grindstoneModal.classList.remove('hidden');
    this.renderGrindstoneGUI();
  }

  closeGrindstoneModal() {
    if (this.grindstoneModal) this.grindstoneModal.classList.add('hidden');
    this.currentGrindstonePos = null;

    if (this.grindstoneTopItem) {
      this.inv.addItem(this.grindstoneTopItem.id, this.grindstoneTopItem.isBlock, this.grindstoneTopItem.count, this.grindstoneTopItem.enchantments);
      this.grindstoneTopItem = null;
    }
    if (this.grindstoneBottomItem) {
      this.inv.addItem(this.grindstoneBottomItem.id, this.grindstoneBottomItem.isBlock, this.grindstoneBottomItem.count, this.grindstoneBottomItem.enchantments);
      this.grindstoneBottomItem = null;
    }
    if (this.inv.cursorItem) {
      this.inv.addItem(this.inv.cursorItem.id, this.inv.cursorItem.isBlock, this.inv.cursorItem.count, this.inv.cursorItem.enchantments);
      this.inv.cursorItem = null;
    }
    this.updateFloatingCursor();
    this.updateHotbar();
  }

  renderGrindstoneGUI() {
    if (!this.grindstoneModal || this.grindstoneModal.classList.contains('hidden')) return;

    const topSlot = document.getElementById('grindstone-top-slot');
    const bottomSlot = document.getElementById('grindstone-bottom-slot');
    const outputSlot = document.getElementById('grindstone-output-slot');
    const xpLabel = document.getElementById('grindstone-xp-label');

    if (topSlot) {
      this.renderSlotContent(topSlot, this.grindstoneTopItem);
      topSlot.onclick = () => this.handleGrindstoneSlotClick('top');
    }
    if (bottomSlot) {
      this.renderSlotContent(bottomSlot, this.grindstoneBottomItem);
      bottomSlot.onclick = () => this.handleGrindstoneSlotClick('bottom');
    }

    const calculation = calculateGrindstoneResult(this.grindstoneTopItem, this.grindstoneBottomItem);

    if (outputSlot) {
      this.renderSlotContent(outputSlot, calculation.valid ? calculation.result : null);
      outputSlot.onclick = () => {
        if (calculation.valid) {
          this.takeGrindstoneOutput(calculation);
        }
      };
      outputSlot.oncontextmenu = (e) => {
        e.preventDefault();
        if (calculation.valid) {
          this.takeGrindstoneOutput(calculation);
        }
      };
    }

    if (xpLabel) {
      if (calculation.valid && calculation.xpDrop > 0) {
        xpLabel.textContent = `+${calculation.xpDrop} Experience Points`;
      } else {
        xpLabel.textContent = '';
      }
    }

    this.renderSlotGrid('grindstone-storage-grid', this.inv.storage, (idx, right, shift) => {
      if (shift) this.quickMoveToGrindstone(this.inv.storage, idx);
      else this.inv.handleSlotClick(this.inv.storage, idx, right, shift);
      this.renderGrindstoneGUI();
      this.updateHotbar();
    });

    this.renderSlotGrid('grindstone-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      if (shift) this.quickMoveToGrindstone(this.inv.hotbar, idx);
      else this.inv.handleSlotClick(this.inv.hotbar, idx, right, shift);
      this.renderGrindstoneGUI();
      this.updateHotbar();
    });
  }

  handleGrindstoneSlotClick(slotType) {
    if (slotType === 'top') {
      const tmp = this.grindstoneTopItem;
      this.grindstoneTopItem = this.inv.cursorItem;
      this.inv.cursorItem = tmp;
    } else if (slotType === 'bottom') {
      const tmp = this.grindstoneBottomItem;
      this.grindstoneBottomItem = this.inv.cursorItem;
      this.inv.cursorItem = tmp;
    }

    this.updateFloatingCursor();
    this.renderGrindstoneGUI();
  }

  takeGrindstoneOutput(calculation) {
    if (!calculation.valid || !calculation.result) return;

    this.inv.cursorItem = calculation.result;
    if (calculation.consumedBoth) {
      this.grindstoneTopItem = null;
      this.grindstoneBottomItem = null;
    } else {
      if (this.grindstoneTopItem) this.grindstoneTopItem = null;
      else if (this.grindstoneBottomItem) this.grindstoneBottomItem = null;
    }

    if (calculation.xpDrop > 0) {
      addPlayerExperience(this.player, calculation.xpDrop, this.sounds, this);
    }

    this.sounds.playClick?.();
    this.updateFloatingCursor();
    this.renderGrindstoneGUI();
    this.updateHotbar();
    this.updateStats();
  }

  quickMoveToGrindstone(list, idx) {
    const item = list[idx];
    if (!item) return;

    if (!this.grindstoneTopItem) {
      this.grindstoneTopItem = item;
      list[idx] = null;
      this.sounds.playClick?.();
      return;
    }
    if (!this.grindstoneBottomItem) {
      this.grindstoneBottomItem = item;
      list[idx] = null;
      this.sounds.playClick?.();
      return;
    }

    this.inv.handleSlotClick(list, idx, false, true);
  }

  // --- Smithing Table GUI ---------------------------------------------------
  //
  // Mirrors the grindstone: three input slots held by the modal, one output, and the inventory below.
  openSmithing(x, y, z) {
    if (document.exitPointerLock) document.exitPointerLock();
    this.closeAllModals();
    if (!this.smithingModal) return;

    this.currentSmithingPos = { x, y, z };
    this.smithingTemplateItem = null;
    this.smithingBaseItem = null;
    this.smithingAdditionItem = null;
    this.smithingModal.classList.remove('hidden');
    this.renderSmithingGUI();
  }

  closeSmithingModal() {
    if (this.smithingModal) this.smithingModal.classList.add('hidden');
    this.currentSmithingPos = null;

    for (const slot of ['smithingTemplateItem', 'smithingBaseItem', 'smithingAdditionItem']) {
      const item = this[slot];
      if (item) {
        this.inv.addItem(item.id, item.isBlock, item.count, item.enchantments);
        this[slot] = null;
      }
    }
    if (this.inv.cursorItem) {
      this.inv.addItem(this.inv.cursorItem.id, this.inv.cursorItem.isBlock, this.inv.cursorItem.count, this.inv.cursorItem.enchantments);
      this.inv.cursorItem = null;
    }
    this.updateFloatingCursor();
    this.updateHotbar();
  }

  renderSmithingGUI() {
    if (!this.smithingModal || this.smithingModal.classList.contains('hidden')) return;

    const templateSlot = document.getElementById('smithing-template-slot');
    const baseSlot = document.getElementById('smithing-base-slot');
    const additionSlot = document.getElementById('smithing-addition-slot');
    const outputSlot = document.getElementById('smithing-output-slot');
    const hintLabel = document.getElementById('smithing-hint-label');

    const inputs = [
      [templateSlot, 'smithingTemplateItem', 'template'],
      [baseSlot, 'smithingBaseItem', 'base'],
      [additionSlot, 'smithingAdditionItem', 'addition'],
    ];
    for (const [element, field, kind] of inputs) {
      if (!element) continue;
      this.renderSlotContent(element, this[field]);
      element.onclick = () => this.handleSmithingSlotClick(kind);
    }

    const calculation = calculateSmithingResult(this.smithingTemplateItem, this.smithingBaseItem, this.smithingAdditionItem);

    if (outputSlot) {
      this.renderSlotContent(outputSlot, calculation.valid ? calculation.result : null);
      outputSlot.onclick = () => {
        if (calculation.valid) this.takeSmithingOutput(calculation);
      };
      outputSlot.oncontextmenu = (e) => {
        e.preventDefault();
        if (calculation.valid) this.takeSmithingOutput(calculation);
      };
    }

    if (hintLabel) {
      // The reason, not just "invalid": an armour trim explains itself, and so does the wrong ingot.
      const empty = !this.smithingTemplateItem && !this.smithingBaseItem && !this.smithingAdditionItem;
      hintLabel.textContent = calculation.valid || empty ? '' : calculation.reason;
      hintLabel.style.color = calculation.valid ? '#10b981' : '#94a3b8';
    }

    this.renderSlotGrid('smithing-storage-grid', this.inv.storage, (idx, right, shift) => {
      if (shift) this.quickMoveToSmithing(this.inv.storage, idx);
      else this.inv.handleSlotClick(this.inv.storage, idx, right, shift);
      this.renderSmithingGUI();
      this.updateHotbar();
    });

    this.renderSlotGrid('smithing-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      if (shift) this.quickMoveToSmithing(this.inv.hotbar, idx);
      else this.inv.handleSlotClick(this.inv.hotbar, idx, right, shift);
      this.renderSmithingGUI();
      this.updateHotbar();
    });
  }

  handleSmithingSlotClick(kind) {
    const field = kind === 'template' ? 'smithingTemplateItem' : kind === 'base' ? 'smithingBaseItem' : 'smithingAdditionItem';
    const tmp = this[field];
    this[field] = this.inv.cursorItem;
    this.inv.cursorItem = tmp;

    this.updateFloatingCursor();
    this.renderSmithingGUI();
  }

  takeSmithingOutput(calculation) {
    if (!calculation.valid || !calculation.result) return;
    // One result at a time, and only with an empty cursor, so a stack cannot be duplicated.
    if (this.inv.cursorItem) return;

    this.inv.cursorItem = calculation.result;
    // The gear and the material are always consumed. The template is not -- but only for an UPGRADE:
    // "the template is not consumed" for a netherite upgrade, and "The template is consumed in the
    // process" for a trim. Keeping it unconditionally was right for the one operation that existed and
    // would have let a player trim unlimited armour from one template.
    this.smithingBaseItem = null;
    this.smithingAdditionItem = null;
    if (calculation.templateSurvives === false) this.smithingTemplateItem = null;

    this.sounds.playAnvil?.() ?? this.sounds.playClick?.();
    this.updateFloatingCursor();
    this.renderSmithingGUI();
    this.updateHotbar();
    this.updateStats();
  }

  quickMoveToSmithing(list, idx) {
    const item = list[idx];
    if (!item) return;

    // Shift-click fills the slots in the order a player would: the template first, then the gear, then the
    // material. Falls through to the ordinary move when all three are taken.
    for (const field of ['smithingTemplateItem', 'smithingBaseItem', 'smithingAdditionItem']) {
      if (!this[field]) {
        this[field] = item;
        list[idx] = null;
        this.sounds.playClick?.();
        return;
      }
    }
    this.inv.handleSlotClick(list, idx, false, true);
  }

  // --- Beacon GUI -----------------------------------------------------------
  openBeacon(x, y, z) {
    if (document.exitPointerLock) document.exitPointerLock();
    this.closeAllModals();
    if (!this.beaconModal) return;

    this.beaconPos = { x, y, z };
    this.beaconState = calculateBeaconPyramid(this.world, x, y, z);
    this.beaconPaymentItem = null;
    // Show what this beacon was already given, rather than forgetting it every time the panel opens. The
    // panel used to reset both to null, so the choice never survived being closed.
    const stored = this.game?.beaconManager?.powerAt(x, y, z);
    this.beaconSelectedPrimary = stored?.primary ?? null;
    this.beaconSelectedSecondary = stored?.secondary ?? null;
    this.beaconModal.classList.remove('hidden');
    this.renderBeaconGUI();
  }

  closeBeaconModal() {
    if (this.beaconModal) this.beaconModal.classList.add('hidden');
    this.beaconPos = null;

    if (this.beaconPaymentItem) {
      this.inv.addItem(this.beaconPaymentItem.id, false, this.beaconPaymentItem.count);
      this.beaconPaymentItem = null;
    }
    if (this.inv.cursorItem) {
      this.inv.addItem(this.inv.cursorItem.id, this.inv.cursorItem.isBlock, this.inv.cursorItem.count);
      this.inv.cursorItem = null;
    }
    this.updateFloatingCursor();
    this.updateHotbar();
  }

  renderBeaconGUI() {
    if (!this.beaconModal || this.beaconModal.classList.contains('hidden')) return;

    const tierLabel = document.getElementById('beacon-tier-label');
    const rangeLabel = document.getElementById('beacon-range-label');
    if (tierLabel) {
      tierLabel.textContent = `Pyramid Tier: ${this.beaconState?.tier || 0} (${this.beaconState?.active ? 'Active' : 'Inactive'})`;
      tierLabel.style.color = this.beaconState?.active ? '#10b981' : '#ef4444';
    }
    if (rangeLabel) {
      rangeLabel.textContent = `Range: ${this.beaconState?.range || 0}m`;
    }

    const primaries = ['speed', 'haste', 'resistance', 'jump_boost', 'strength'];
    for (const p of primaries) {
      const btn = document.getElementById(`beacon-btn-${p}`);
      if (btn) {
        const isAvailable = this.beaconState?.availablePrimaries?.includes(p);
        btn.disabled = !isAvailable;
        btn.style.opacity = isAvailable ? '1.0' : '0.4';
        btn.style.borderColor = (this.beaconSelectedPrimary === p) ? '#10b981' : '';
        btn.onclick = () => {
          if (isAvailable) {
            this.beaconSelectedPrimary = p;
            // Choosing a power is what activates a beacon, and vanilla charges a payment for it. The slot
            // has already checked the item is one of the five that work, so the payment is consumed here
            // and the choice is handed to the manager, which is what makes the beacon grant anything.
            if (this.beaconPaymentItem && this.beaconPos) {
              this.beaconPaymentItem = null;
              this.game?.beaconManager?.setPower(this.beaconPos.x, this.beaconPos.y, this.beaconPos.z, {
                primary: this.beaconSelectedPrimary,
                secondary: this.beaconSelectedSecondary,
              });
              this.addChatMessage?.(`Beacon set to ${p.replace(/_/g, ' ')}`, 'system');
            }
            this.renderBeaconGUI();
          }
        };
      }
    }

    const secondaries = ['regeneration', 'level2'];
    for (const s of secondaries) {
      const btn = document.getElementById(`beacon-btn-${s}`);
      if (btn) {
        const isAvailable = Boolean(this.beaconState?.hasSecondary);
        btn.disabled = !isAvailable;
        btn.style.opacity = isAvailable ? '1.0' : '0.4';
        btn.style.borderColor = (this.beaconSelectedSecondary === s) ? '#10b981' : '';
        btn.onclick = () => {
          if (isAvailable) {
            this.beaconSelectedSecondary = s;
            // The secondary costs nothing extra: the beacon is already activated by its primary, and a
            // four-tier pyramid is what makes this available at all.
            if (this.beaconPos && this.game?.beaconManager?.isActiveBeacon(this.beaconPos.x, this.beaconPos.y, this.beaconPos.z)) {
              this.game.beaconManager.setPower(this.beaconPos.x, this.beaconPos.y, this.beaconPos.z, {
                primary: this.beaconSelectedPrimary,
                secondary: this.beaconSelectedSecondary,
              });
            }
            this.renderBeaconGUI();
          }
        };
      }
    }

    const paySlot = document.getElementById('beacon-payment-slot');
    if (paySlot) {
      this.renderSlotContent(paySlot, this.beaconPaymentItem);
      paySlot.onclick = () => {
        const allowed = ['iron_ingot', 'gold_ingot', 'emerald', 'diamond', 'netherite_ingot'];
        if (this.inv.cursorItem && allowed.includes(this.inv.cursorItem.id)) {
          if (!this.beaconPaymentItem) {
            this.beaconPaymentItem = { ...this.inv.cursorItem, count: 1 };
            this.inv.cursorItem.count -= 1;
            if (this.inv.cursorItem.count <= 0) this.inv.cursorItem = null;
          }
        } else if (!this.inv.cursorItem && this.beaconPaymentItem) {
          this.inv.cursorItem = this.beaconPaymentItem;
          this.beaconPaymentItem = null;
        }
        this.updateFloatingCursor();
        this.renderBeaconGUI();
      };
    }

    const actBtn = document.getElementById('beacon-activate-btn');
    if (actBtn) {
      actBtn.onclick = () => {
        if (!this.beaconPaymentItem || !this.beaconSelectedPrimary) {
          this.sounds.playHurt?.();
          return;
        }
        this.beaconPaymentItem = null;
        this.sounds.playLevelUp?.();
        if (this.beaconPos) {
          this.activeBeaconEffects = this.activeBeaconEffects || {};
          const key = `${this.beaconPos.x},${this.beaconPos.y},${this.beaconPos.z}`;
          this.activeBeaconEffects[key] = {
            ...this.beaconState,
            primary: this.beaconSelectedPrimary,
            secondary: this.beaconSelectedSecondary,
            pos: this.beaconPos
          };
        }
        this.closeBeaconModal();
      };
    }

    this.renderSlotGrid('beacon-storage-grid', this.inv.storage, (idx, right, shift) => {
      this.inv.handleSlotClick(this.inv.storage, idx, right, shift);
      this.renderBeaconGUI();
      this.updateHotbar();
    });

    this.renderSlotGrid('beacon-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      this.inv.handleSlotClick(this.inv.hotbar, idx, right, shift);
      this.renderBeaconGUI();
      this.updateHotbar();
    });
  }

  renderSlotGrid(containerId, list, onClickCallback) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';

    list.forEach((item, i) => {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      this.renderSlotContent(slot, item);

      if (item) {
        const meta = this.inv.getItemMeta(item);
        slot.onmouseenter = (e) => {
          const count = item.count > 1 ? `Count: ${item.count}` : '';
          const lines = [count, durabilityLabel(item), this.advancedTooltipSuffix(item)].filter(Boolean);
          this.showTooltip(e.clientX, e.clientY, meta?.name || item.id, lines.join(' · '), item.enchantments || []);
        };
        slot.onmousemove = (e) => this.positionTooltip(e.clientX, e.clientY);
        slot.onmouseleave = () => this.hideTooltip();
      }

      slot.addEventListener('click', (e) => {
        onClickCallback(i, false, e.shiftKey);
      });
      slot.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        onClickCallback(i, true, e.shiftKey);
      });

      el.appendChild(slot);
    });
  }

  /**
   * Draw the vanilla durability bar along the bottom of a slot.
   *
   * Every place that draws an item icon calls this, because tools wear out silently otherwise: mining
   * spends the point, unbreaking saves some, and nothing showed it. A tool whose remaining life is
   * invisible is one the player cannot plan around.
   *
   * @param {HTMLElement} slot
   * @param {{id?:string, durability?:number, maxDurability?:number}} stack
   */
  addDurabilityBar(slot, stack) {
    const spec = durabilityBarSpec(stack);
    if (!spec || !slot) return null;
    const bar = document.createElement('div');
    bar.className = `durability-bar durability-${spec.tier}`;
    const fill = document.createElement('div');
    fill.className = 'durability-fill';
    fill.style.width = `${Math.round(spec.fraction * 100)}%`;
    bar.appendChild(fill);
    const label = durabilityLabel(stack);
    if (label) bar.title = label;
    slot.appendChild(bar);
    return bar;
  }

  renderSlotContent(slotEl, item) {
    slotEl.innerHTML = '';
    if (!item) return;

    const meta = this.inv.getItemMeta(item);
    if (!meta) return;

    const img = document.createElement('img');
    img.className = 'slot-icon';
    if (item.enchantments && item.enchantments.length > 0) {
      img.classList.add('enchanted-item');
    }
    img.src = resolveItemIcon(meta.icon, meta.name);
    // Generated icon paths may not exist as an asset; fall back rather than showing a broken image.
    img.onerror = () => { img.onerror = null; img.src = placeholderItemIcon(meta.name); };
    // A trimmed armour piece shows its trim on the icon, wherever the piece is drawn.
    decorateTrimIcon(img, item);
    // A block shows as a little cube (blockIcons.js).
    applyBlockIcon(img, meta);
    slotEl.appendChild(img);

    if (meta.count > 1) {
      const count = document.createElement('span');
      count.className = 'slot-count';
      count.textContent = meta.count;
      slotEl.appendChild(count);
    }

    // This renderer backs the inventory, crafting, furnace, anvil, enchanting, brewing and chest grids.
    this.addDurabilityBar(slotEl, item);
  }

  bindFloatingCursor() {
    window.addEventListener('mousemove', (e) => {
      // Remember the pointer position: without it the ghost icon would keep the
      // coordinates of the last mousemove even after the modal that owned it closed.
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      if (this.inv.cursorItem) {
        this.floatingItem.style.left = `${e.clientX}px`;
        this.floatingItem.style.top = `${e.clientY}px`;
      }
    });
  }

  updateFloatingCursor() {
    if (!this.floatingItem) return;

    const meta = this.inv.cursorItem ? this.inv.getItemMeta(this.inv.cursorItem) : null;

    // Hide whenever there is no usable item. Clearing src matters: a stale icon
    // with a live src rendered a leftover item image (a "ghost") pinned to the
    // last known cursor position, which is what got stuck on screen before.
    if (!meta) {
      this.floatingItem.classList.add('hidden');
      const icon = this.floatingItem.querySelector('.slot-icon');
      if (icon) {
        icon.removeAttribute('src');
        icon.alt = '';
      }
      const count = this.floatingItem.querySelector('.slot-count');
      if (count) count.textContent = '';
      return;
    }

    const icon = this.floatingItem.querySelector('.slot-icon');
    const count = this.floatingItem.querySelector('.slot-count');
    // Only reveal once the icon is valid, so a broken image can never be shown.
    if (icon) {
      icon.src = meta.icon || '';
      icon.alt = meta.name || '';
      delete icon.dataset.trimKey;
      if (icon.src) decorateTrimIcon(icon, this.inv.cursorItem);
      applyBlockIcon(icon, meta);
      if (!icon.src) {
        this.floatingItem.classList.add('hidden');
        return;
      }
    }
    if (count) count.textContent = meta.count > 1 ? meta.count : '';

    // Keep the ghost under the pointer, even if no mousemove arrives after this.
    if (Number.isFinite(this.lastPointerX) && Number.isFinite(this.lastPointerY)) {
      this.floatingItem.style.left = `${this.lastPointerX}px`;
      this.floatingItem.style.top = `${this.lastPointerY}px`;
    }
    this.floatingItem.classList.remove('hidden');
  }

  // Villager Trades
  bindVillagerTradeEvents() {
    this.renderVillagerTrades();
  }

  /**
   * The player key a price is quoted against.
   *
   * Reputation is tracked per player by each villager, so the key has to be stable. A multiplayer session
   * names the local player; single player uses the shared default.
   */
  get tradePlayerKey() {
    return this.player?.username || this.player?.name || DEFAULT_PLAYER_KEY;
  }

  /** The Hero of the Village level the player is under, which the price formula scales in steps of 6.25%. */
  get heroOfTheVillageLevel() {
    const effect = this.player?.statusEffects?.get?.('hero_of_the_village');
    return Math.max(0, Math.floor(effect?.level ?? (this.player?.hasStatusEffect?.('hero_of_the_village') ? 1 : 0)));
  }

  /**
   * Render the trading window for a villager or a wandering trader.
   *
   * The two merchants share this window because the wiki's mechanic is one mechanic: "Interacting with an
   * employed villager or wandering trader opens the menu for trading with them." What differs is what backs
   * the offer list -- a villager's levelled `trades`, or a wandering trader's rolled `offers` -- and whether
   * the header shows a career level at all, since "the trader does not have experience levels to gain".
   */
  renderVillagerTrades(villagerMob) {
    const list = document.getElementById('villager-trades');
    if (!list) return;
    list.innerHTML = '';

    const mob = villagerMob || this.activeVillager;
    if (mob) this.activeVillager = mob;

    const trader = isWanderingTrader(mob);
    const profId = mob?.profession || 'farmer';
    const profDef = PROFESSIONS[profId] || { name: 'Farmer', workstationName: 'Composter' };
    const levelNum = mob?.level || 1;
    const levelDef = VILLAGER_LEVELS.find(l => l.level === levelNum) || VILLAGER_LEVELS[0];

    // Update Header and Badges
    const titleEl = document.getElementById('villager-title');
    if (titleEl) titleEl.textContent = trader ? 'Wandering Trader' : `${levelDef.title} ${profDef.name}`;

    const descEl = document.getElementById('villager-profession-desc');
    if (descEl) descEl.textContent = trader ? '(wanders, then leaves)' : `(${profDef.workstationName})`;

    const badgeEl = document.getElementById('villager-badge');
    if (badgeEl) {
      badgeEl.textContent = trader ? 'No career levels' : `${levelDef.title} (${levelDef.badge})`;
      badgeEl.style.background = trader ? '#2b3f8c' : levelDef.badgeColor;
    }

    // Update XP Bar
    const xpTextEl = document.getElementById('villager-xp-text');
    const xpFillEl = document.getElementById('villager-xp-fill');
    const currentXp = mob?.xp || 0;
    const nextLevel = VILLAGER_LEVELS.find(l => l.level === levelNum + 1);

    if (trader) {
      // Wiki: a wandering trader has no experience levels, so an XP bar would be a lie.
      if (xpTextEl) xpTextEl.textContent = `${(mob?.offers || []).filter(o => (o.uses || 0) < o.maxUses).length} of ${(mob?.offers || []).length} offers left`;
      if (xpFillEl) xpFillEl.style.width = '0%';
    } else if (nextLevel) {
      const prevXp = levelDef.xpRequired;
      const progress = Math.min(100, Math.max(0, ((currentXp - prevXp) / (nextLevel.xpRequired - prevXp)) * 100));
      if (xpTextEl) xpTextEl.textContent = `${currentXp} / ${nextLevel.xpRequired} XP`;
      if (xpFillEl) xpFillEl.style.width = `${progress}%`;
    } else {
      if (xpTextEl) xpTextEl.textContent = `${currentXp} XP (Master Tier)`;
      if (xpFillEl) xpFillEl.style.width = `100%`;
    }

    // Trades. A wandering trader's offers are always shown, including a locked one, because the wiki's
    // lock is permanent: "unlike villagers, never unlocks the trade."
    const trades = trader
      ? (mob?.offers || [])
      : ((mob && mob.trades && mob.trades.length > 0) ? mob.trades : VILLAGER_TRADES);

    const playerStatus = {
      playerKey: this.tradePlayerKey,
      // Wiki: Hero of the Village "reduces the price of all villagers"; a wandering trader is not a villager.
      heroOfTheVillageLevel: trader ? 0 : this.heroOfTheVillageLevel
    };

    trades.forEach((trade) => {
      const row = document.createElement('div');
      const isOutOfStock = (trade.uses !== undefined && trade.maxUses !== undefined && trade.uses >= trade.maxUses) || trade.disabled;
      row.className = `trade-row ${isOutOfStock ? 'out-of-stock' : ''}`;

      const price = calculateTradeCost(trade, mob, playerStatus);
      const { effectiveCount, originalCount, discounted, markup } = price;

      const costDisplay = discounted
        ? `<span class="trade-price-orig">${originalCount}</span><span style="color:#10b981; font-weight:bold;">${effectiveCount}</span><span class="trade-discount-badge">SALE</span>`
        : markup
          ? `<span style="color:#ef4444; font-weight:bold;">${effectiveCount}</span><span class="trade-demand-badge">HIGH</span>`
          : `<span>${effectiveCount}</span>`;

      const secondaryCostHtml = trade.cost2 ? `
        <span style="color:#94a3b8; font-size:12px;">+</span>
        <div style="display: flex; align-items: center; gap: 4px;">
          <img class="slot-icon" src="${trade.cost2.icon}">
          <span>${trade.cost2.count}</span>
        </div>
      ` : '';

      const usesTagHtml = trade.maxUses !== undefined ? `
        <span class="trade-uses-tag">${isOutOfStock ? '❌ Sold Out' : `${trade.maxUses - (trade.uses || 0)}/${trade.maxUses}`}</span>
      ` : '';

      row.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
          <img class="slot-icon" src="${trade.cost.icon}">
          <div style="display:flex; align-items:center; gap: 4px;">
            ${costDisplay}
            <span style="margin-left: 2px;">${trade.cost.name}</span>
          </div>
          ${secondaryCostHtml}
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="trade-arrow">➔</span>
          <div style="display: flex; align-items: center; gap: 6px;">
            <img class="slot-icon" src="${trade.reward.icon}">
            <span style="font-weight: 500;">${trade.reward.count > 1 ? `${trade.reward.count} ` : ''}${trade.reward.name}</span>
          </div>
          ${usesTagHtml}
        </div>
      `;
      if (trade.note || (price.reputationAdjustment < 0 || price.heroDiscount > 0)) {
        const why = [];
        if (price.heroDiscount > 0) why.push(`Hero of the Village ${price.heroLevel} (-${price.heroDiscount})`);
        if (price.reputationAdjustment < 0) why.push(`reputation ${price.reputation} (-${-price.reputationAdjustment})`);
        if (price.reputationAdjustment > 0) why.push(`reputation ${price.reputation} (+${price.reputationAdjustment})`);
        if (trade.note) why.push(trade.note);
        const note = document.createElement('div');
        note.className = 'trade-note';
        note.style.cssText = 'flex-basis:100%;font-size:11px;color:#94a3b8;padding:0 6px 4px 6px;';
        note.textContent = why.join(' · ');
        row.appendChild(note);
      }

      row.onclick = () => {
        if (isOutOfStock) {
          this.sounds?.playHurt?.();
          return;
        }

        const result = executeTrade(trade, mob, this.inv, this.sounds, {
          player: this.player,
          ui: this,
          playerStatus,
          playerKey: this.tradePlayerKey,
          kind: trader ? 'wandering_trader' : 'villager'
        });
        if (result.success) {
          this.renderVillagerTrades(mob);
          this.updateHotbar();
          if (result.leveledUp) {
            this.addChatMessage?.(`${mob?.name || 'Villager'} reached ${VILLAGER_LEVELS.find(l => l.level === result.newLevel)?.title || 'a new level'}!`, 'system');
          }
        }
      };

      list.appendChild(row);
    });

    this.renderSlotGrid('villager-storage-grid', this.inv.storage, (idx, right, shift) => {
      this.inv.handleSlotClick(this.inv.storage, idx, right, shift);
      this.renderVillagerTrades(mob);
      this.updateHotbar();
    });

    this.renderSlotGrid('villager-hotbar-grid', this.inv.hotbar, (idx, right, shift) => {
      this.inv.handleSlotClick(this.inv.hotbar, idx, right, shift);
      this.renderVillagerTrades(mob);
      this.updateHotbar();
    });
  }

  consumePlayerItem(id, isBlock, count) {
    let available = 0;
    const allSlots = [...this.inv.hotbar, ...this.inv.storage];
    for (const slot of allSlots) {
      if (slot && slot.id === id && slot.isBlock === isBlock) {
        available += slot.count;
      }
    }

    if (available < count) return false;

    let remaining = count;
    for (const slot of allSlots) {
      if (slot && slot.id === id && slot.isBlock === isBlock) {
        const take = Math.min(slot.count, remaining);
        slot.count -= take;
        remaining -= take;
        if (slot.count <= 0) {
          const hotIdx = this.inv.hotbar.indexOf(slot);
          if (hotIdx !== -1) this.inv.hotbar[hotIdx] = null;
          const storIdx = this.inv.storage.indexOf(slot);
          if (storIdx !== -1) this.inv.storage[storIdx] = null;
        }
        if (remaining <= 0) break;
      }
    }
    return true;
  }

  // Pause Menu Buttons
  bindPauseEvents() {
    document.getElementById('btn-resume').onclick = () => {
      this.closeAllModals();
      this.requestGamePointerLock();
    };

    const btnPausePacks = document.getElementById('btn-pause-packs');
    if (btnPausePacks) {
      btnPausePacks.onclick = () => {
        packsModal.open();
      };
    }

    const btnGamemode = document.getElementById('btn-gamemode');
    if (btnGamemode) {
      btnGamemode.textContent = `Game Mode: ${this.player.gamemode.charAt(0).toUpperCase() + this.player.gamemode.slice(1)}`;
      btnGamemode.onclick = () => {
        if (this.game.modRuntime?.canChangeGameMode?.() === false) return;
        if (this.player.gamemode === 'creative') {
          showDifficultyDialog({
            title: '⚔️ Switch to Survival Mode',
            currentDifficulty: this.game?.difficulty || this.player?.difficulty || 'normal',
            onSelect: (chosenDiff) => {
              if (this.game?.setDifficulty) {
                this.game.setDifficulty(chosenDiff);
              }
              this.game.setGameMode('survival');
              btnGamemode.textContent = `Game Mode: ${this.player.gamemode.charAt(0).toUpperCase() + this.player.gamemode.slice(1)}`;
              this.refreshPauseMenuLabels();
              this.addChatMessage(`Set game mode to survival mode (${chosenDiff})`, 'system');
            }
          });
        } else {
          this.game.setGameMode('creative');
          btnGamemode.textContent = `Game Mode: ${this.player.gamemode.charAt(0).toUpperCase() + this.player.gamemode.slice(1)}`;
          this.refreshPauseMenuLabels();
          this.addChatMessage(`Set game mode to creative mode`, 'system');
          this.closeAllModals();
          this.openCreativeInventory();
        }
      };
    }

    const btnDifficulty = document.getElementById('btn-difficulty');
    if (btnDifficulty) {
      const currentDiff = this.game?.difficulty || this.player?.difficulty || 'normal';
      btnDifficulty.textContent = `Difficulty: ${currentDiff.charAt(0).toUpperCase() + currentDiff.slice(1)}`;
      btnDifficulty.onclick = () => {
        showDifficultyDialog({
          title: '⚙️ Change Difficulty',
          currentDifficulty: this.game?.difficulty || this.player?.difficulty || 'normal',
          onSelect: (diff) => {
            if (this.game?.setDifficulty) {
              this.game.setDifficulty(diff);
            }
            this.refreshPauseMenuLabels();
            this.addChatMessage(`Difficulty set to ${diff}`, 'system');
          }
        });
      };
    }

    // Mob inspection is intentionally opt-in: it adds scene sprites and is
    // useful for diagnosing skins, hit points and raid entities while paused.
    const btnMobDebug = this.mobDebugButton || document.getElementById('btn-mob-debug');
    if (btnMobDebug) {
      const updateMobDebugButton = (enabled) => {
        this.mobDebugEnabled = Boolean(enabled);
        btnMobDebug.textContent = `Mob Debug Labels: ${this.mobDebugEnabled ? 'ON' : 'OFF'}`;
        btnMobDebug.setAttribute('aria-pressed', String(this.mobDebugEnabled));
        this.mobs?.setDebugLabelsEnabled?.(this.mobDebugEnabled);
      };
      updateMobDebugButton(false);
      btnMobDebug.onclick = () => {
        updateMobDebugButton(!this.mobDebugEnabled);
        this.playPopSound();
      };
      this.setMobDebugLabels = updateMobDebugButton;
    }

    document.getElementById('btn-reset').onclick = () => {
      window.location.reload();
    };

    // The death screen's buttons, as in vanilla: Respawn returns to play, Title Screen leaves the world.
    const btnDeathRespawn = document.getElementById('btn-death-respawn');
    if (btnDeathRespawn) {
      btnDeathRespawn.onclick = () => {
        this.playPopSound();
        this.player.respawn();
        this.requestGamePointerLock();
      };
    }
    const btnDeathTitle = document.getElementById('btn-death-title');
    if (btnDeathTitle) {
      btnDeathTitle.onclick = () => {
        document.getElementById('death-overlay')?.classList.add('hidden');
        document.getElementById('btn-title-screen')?.click();
      };
    }

    const btnTitle = document.getElementById('btn-title-screen');
    if (btnTitle) {
      btnTitle.onclick = () => {
        document.exitPointerLock();
        this.closeAllModals();
        this.playPopSound();
        // One place releases everything the world owns, so the next world starts from nothing (worldTeardown.js).
        if (this.game) teardownWorld(this.game);
        if (this.startOverlay) this.startOverlay.style.display = 'flex';
      };
    }

    if (this.btnSaveMap) {
      this.btnSaveMap.onclick = () => this.openMapModal('save');
    }

    // The Cheats toggle, which replaced "Load / Manage Maps" here.
    //
    // Maps are still reachable with `/maps`, and that command is deliberately NOT cheats-gated, so this is not
    // the only route to the loader. What it gives the game is the control it never had: `cheats` gated the
    // Agent Terminal and every cheat command, and the only way to set it was to create a Creative world.
    const btnCheats = document.getElementById('btn-cheats');
    if (btnCheats) {
      btnCheats.onclick = () => {
        const on = this.game?.settings?.cheats === true;
        const next = !on;
        // Through `applyWorldSettings`, so the setting, the terminal and every command read one value.
        this.game.applyWorldSettings?.({ cheats: next });
        this.refreshPauseMenuLabels();
        if (btnCheats) {
          btnCheats.textContent = `Cheats: ${next ? 'ON' : 'OFF'}`;
          btnCheats.setAttribute?.('aria-pressed', String(next));
        }
        // Say what it means, and warn when turning it ON in Survival -- that is the case where it changes
        // what the world is, and vanilla warns for the same reason.
        if (next && this.game?.settings?.gameMode === 'survival') {
          this.addChatMessage(
            'Cheats ON. The Agent Terminal now opens with [C] and commands like /give work in Survival. '
            + 'This world is no longer a vanilla Survival world.', 'system');
        } else {
          this.addChatMessage(`Cheats ${next ? 'ON' : 'OFF'}.`, 'system');
        }
      };
      // Paint the current setting at bind time, so a Creative world -- where cheats default to ON -- does not
      // open the pause menu reading "Cheats: OFF".
      this.refreshPauseMenuLabels();
    }
  }

  /**
   * The setup screen's mode and difficulty pickers.
   *
   * Survival is the default, and its difficulty is only offered when Survival is chosen: a Creative world has
   * no use for one. The choice is recorded here and applied by the Create World handler, before generation.
   */
  /**
   * The World Generation Pack dropdown.
   *
   * Populated from `generationPresetList`, so the menu cannot drift from the presets that actually exist --
   * a hard-coded list of ten options is a list that goes stale the first time one is renamed.
   *
   * The first entry is "Vanilla (default)", which selects NO preset: the bundled vanilla pack still applies,
   * and a world with no preset generates exactly what it did before this existed.
   */
  bindDataPackPresetSelect() {
    const select = this.worldDataPackSelect;
    if (!select) return null;
    const doc = select.ownerDocument ?? document;
    const hint = this.worldDataPackHint;
    this.selectedDataPackPreset = this.selectedDataPackPreset ?? null;

    const rebuild = () => {
      const entries = generationPresetList(this.worldBiomeSelect?.value || 'all');
      if (!entries.some(entry => entry.id === this.selectedDataPackPreset)) this.selectedDataPackPreset = null;
      select.replaceChildren();
      const add = (value, label) => {
        const option = doc.createElement('option');
        option.value = value;
        option.textContent = label;
        select.appendChild(option);
      };
      add('', '🌍 Vanilla (default) — the standard world, no generation pack');
      for (const entry of entries) {
        add(entry.id, `${entry.emoji} ${entry.name} — ${entry.property}`);
      }
    };

    const paint = () => {
      const chosen = generationPresetList(this.worldBiomeSelect?.value || 'all').find(entry => entry.id === this.selectedDataPackPreset);
      select.value = chosen ? chosen.id : '';
      if (hint) {
        hint.textContent = chosen
          ? `${chosen.blurb} (${chosen.structureCount} structure types)`
          : 'The standard overworld: vanilla terrain, mobs and structures.';
      }
    };

    select.addEventListener('change', () => {
      this.selectedDataPackPreset = select.value || null;
      paint();
    });
    this.worldBiomeSelect?.addEventListener('change', () => { rebuild(); paint(); });

    this.refreshDataPackPresetSelect = () => {
      // Reflect a preset restored from a save, so the menu shows the world it is about to describe.
      this.selectedDataPackPreset = this.game?.settings?.dataPackPreset ?? this.selectedDataPackPreset ?? null;
      rebuild();
      paint();
    };
    rebuild();
    paint();
    return { refresh: this.refreshDataPackPresetSelect };
  }

  bindWorldModeControls() {
    const modes = ['survival', 'creative', 'hardcore'];
    const difficulties = ['peaceful', 'easy', 'normal', 'hard'];
    const modeButtons = modes.map(m => document.getElementById(`world-mode-${m}`));
    const diffButtons = difficulties.map(d => document.getElementById(`world-difficulty-${d}`));
    const diffSection = document.getElementById('world-difficulty-section');
    const hint = document.getElementById('world-mode-hint');

    this.selectedWorldMode = this.selectedWorldMode ?? 'survival';
    this.selectedWorldDifficulty = this.selectedWorldDifficulty ?? 'normal';

    const paint = () => {
      // `?.` on `classList` too, not only on the element.
      //
      // The first version was `b?.classList.toggle(...)`, which guards a missing element but not an element
      // that is present without a `classList` -- and a minimal DOM stub in the tests returns exactly that, so
      // constructing `UIManager` threw and took eight unrelated UI tests with it.
      const setActive = (el, on) => { if (el?.classList?.toggle) el.classList.toggle('active', on); };
      modeButtons.forEach((b, i) => setActive(b, modes[i] === this.selectedWorldMode));
      diffButtons.forEach((b, i) => setActive(b, difficulties[i] === this.selectedWorldDifficulty));
      // Creative has no difficulty to choose.
      // Creative has no difficulty, and Hardcore's is locked to Hard.
      if (diffSection?.style) diffSection.style.display = this.selectedWorldMode === 'survival' ? '' : 'none';
      if (hint) {
        hint.textContent = this.selectedWorldMode === 'creative'
          ? 'Fly, break anything instantly, and build from the full catalogue.'
          : this.selectedWorldMode === 'hardcore'
            ? 'Survival on Hard, and one life: if you die, you can only spectate the world.'
            : 'Start with nothing: gather, craft, eat, and survive the night.';
      }
    };

    modeButtons.forEach((btn, i) => btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectedWorldMode = modes[i];
      paint();
    }));
    diffButtons.forEach((btn, i) => btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectedWorldDifficulty = difficulties[i];
      paint();
    }));
    paint();
  }

  /**
   * The Data Packs panel.
   *
   * This is the only place the loader meets a player. The hooks below are the whole interface between the UI
   * and the pack machinery: the panel asks for the store, and asks the game to apply or revert. It never
   * touches a registry itself, which is what keeps "apply" in one place.
   */
  bindDataPackPanel() {
    if (!this.game) return null;
    const panel=bindDataPackPanel(this, {
      getStore: () => this.game.dataPacks,
      installBundled: async () => {
        const result = await installBundledPack(this.game.dataPacks, { name: BUNDLED_PACK_NAME });
        if (result.ok) this.game.markDataPacksDirty?.();
        return result;
      },
      onToggle: (name, enabled) => {
        setPackEnabled(this.game.dataPacks, name, enabled);
        this.game.markDataPacksDirty?.();
      },
      onRemove: (name) => {
        // Take it out of the world first, or the registry keeps content from a pack the list no longer shows.
        this.game.removeDataPack?.(name);
        removePack(this.game.dataPacks, name);
      },
      apply: () => this.game.applyDataPacks?.(),
      revert: () => this.game.revertDataPacks?.(),
      uploadName: () => 'Uploaded pack',
      notify: (message) => console.log('[DataPacks]', message),
    });
    document.getElementById('pause-datapacks')?.addEventListener('toggle',event=>{
      if(event.currentTarget.open)panel?.refresh();
    });
    return panel;
  }

  // Biome Selection Modal Management
  bindBiomeModalEvents() {
    if (this.worldBiomeSelect) {
      this.worldBiomeSelect.addEventListener('change', () => {
        this.updateBiomeInfoCard();
      });
    }

    if (this.btnRandomizeSeed) {
      this.btnRandomizeSeed.addEventListener('click', () => {
        this.playPopSound();
        if (this.worldSeedInput) {
          const randSeed = Math.floor(Math.random() * 2147483647) + 1;
          this.worldSeedInput.value = String(randSeed);
        }
      });
    }

    if (this.btnCloseBiomeModal) {
      this.btnCloseBiomeModal.addEventListener('click', () => {
        this.playPopSound();
        this.closeBiomeModal();
      });
    }

    if (this.btnCreateWorldConfirm) {
      this.btnCreateWorldConfirm.addEventListener('click', async (e) => {
        e.stopPropagation();
        this.playPopSound();
        if (!this.game) return;
        if (this.game._worldStartInFlight) return;

        this.game._worldStartInFlight = true;
        this.sounds?.init();
        this.btnCreateWorldConfirm.disabled = true;

        try {
          const biomeId = this.worldBiomeSelect ? this.worldBiomeSelect.value : 'all';
          const seedVal = this.worldSeedInput ? this.worldSeedInput.value.trim() : '';
          let seedNum;
          if (!seedVal) {
            // Generate a fresh random seed so every generation is substantially different!
            seedNum = Math.floor(Math.random() * 2147483647) + 1;
          } else if (/^-?\d+$/.test(seedVal)) {
            seedNum = parseInt(seedVal, 10);
          } else {
            let h = 0;
            for (let i = 0; i < seedVal.length; i++) {
              h = ((h << 5) - h + seedVal.charCodeAt(i)) | 0;
            }
            seedNum = Math.abs(h) || 1337;
          }

          // Apply the chosen mode and difficulty BEFORE the world is reseeded or generated.
          //
          // This is the whole point of the setup screen: the plan requires settings to be selected before
          // terrain generation and ticking, rather than a Creative player being built and then toggled.
          const hardcore = this.selectedWorldMode === 'hardcore';
          const chosenMode = hardcore ? 'survival' : (this.selectedWorldMode ?? 'survival');
          const chosenDifficulty = hardcore ? 'hard' : (this.selectedWorldDifficulty ?? 'normal');
          this.game.applyWorldSettings?.({
            gameMode: chosenMode,
            difficulty: chosenDifficulty,
            // A new world starts with cheats ON in Creative and OFF in Survival, whatever the last world had.
            cheats: chosenMode === 'creative',
            preset: 'ordinary',
            biome: biomeId,
            seed: seedNum,
            // The generation pack, applied by `applyWorldSettings` BEFORE the reseed below, so the terrain,
            // spawners and structures are in place when the world reads them.
            dataPackPreset: this.selectedDataPackPreset ?? null,
            bonusChest: Boolean(this.worldBonusChest?.checked),
            hardcore,
          });
          this.game.player?.setGameMode?.(chosenMode);

          // Reseed world with chosen/random seed and biome
          this.game.world.reseed(seedNum, biomeId);

          this.closeBiomeModal();

          await this.game.generateNewWorld();
          // Only while the world is still up: the load finishes a little after it is ready, and a player who has
          // already gone Back to Main was left on a blank screen with the title screen hidden under it.
          if (this.startOverlay && this.game.worldReady) this.startOverlay.style.display = 'none';
        } catch (err) {
          console.error('[World] Failed to generate world with biome:', err);
          this.game.failWorldStart?.(err);
        } finally {
          this.btnCreateWorldConfirm.disabled = false;
          this.game._worldStartInFlight = false;
          if (this.game.worldReady) this.game.overlay?.hide();
        }
      });
    }
  }

  openBiomeModal() {
    document.exitPointerLock();
    this.closeAllModals();
    if (this.startOverlay) this.startOverlay.style.display = 'none';
    if (!this.biomeModal) return;

    this.biomeModal.classList.remove('hidden');
    if (this.worldSeedInput) {
      this.worldSeedInput.value = '';
    }
    // The Biome Inspector's "Play this biome" opens the game with ?biome= (and ?seed=): the new world is set up with them.
    const query = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
    const wanted = query?.get('biome');
    if (wanted && this.worldBiomeSelect && [...(this.worldBiomeSelect.options ?? [])].some((o) => o.value === wanted)) this.worldBiomeSelect.value = wanted;
    if (query?.get('seed') && this.worldSeedInput) this.worldSeedInput.value = query.get('seed');
    this.updateBiomeInfoCard();
  }

  closeBiomeModal() {
    if (this.biomeModal) this.biomeModal.classList.add('hidden');
    if (this.game && !this.game.worldGenerated && this.startOverlay) {
      this.startOverlay.style.display = 'flex';
    }
  }

  updateBiomeInfoCard() {
    if (!this.worldBiomeSelect) return;
    const biomeId = this.worldBiomeSelect.value || 'all';
    const def = getBiomeDef(biomeId);

    const icons = {
      all: '🌍',
      offshore: '🌊',
      highland: '🏔️',
      woodland: '🌲',
      wetland: '🌿',
      flatland: '🌾',
      arid: '🏜️',
      cave: '🕳️',
      nether: '🔥',
      end: '🌌'
    };

    if (this.biomeInfoIcon) {
      this.biomeInfoIcon.textContent = icons[def.category] || '🗺️';
    }
    if (this.biomeInfoName) {
      this.biomeInfoName.textContent = def.name;
    }
    if (this.biomeInfoDimension) {
      const dim = def.dimension ? def.dimension.toUpperCase() : 'OVERWORLD';
      this.biomeInfoDimension.textContent = dim;
      if (def.isNether) {
        this.biomeInfoDimension.style.background = '#dc2626';
      } else if (def.isEnd) {
        this.biomeInfoDimension.style.background = '#7c3aed';
      } else {
        this.biomeInfoDimension.style.background = '#2563eb';
      }
    }
    if (this.biomeInfoDesc) {
      this.biomeInfoDesc.textContent = def.description || 'Authentic Minecraft biome with native terrain generation, blocks, and wildlife.';
    }
    if (this.biomeTagCategory) {
      this.biomeTagCategory.textContent = `Category: ${def.category ? def.category.charAt(0).toUpperCase() + def.category.slice(1) : 'Overworld'}`;
    }
    if (this.biomeTagBlocks) {
      const blocksText = def.surfaceBlock ? `Surface: ${BLOCK_DEFS[def.surfaceBlock]?.name || 'Natural'}` : 'Varied';
      this.biomeTagBlocks.textContent = `Blocks: ${blocksText}`;
    }
    if (this.biomeTagMobs) {
      const mobsList = (def.mobs && def.mobs.length > 0) ? def.mobs.slice(0, 3).join(', ') : 'Natural wildlife';
      this.biomeTagMobs.textContent = `Native Mobs: ${mobsList}`;
    }
  }

  // Dedicated Designed Worlds Modal Management
  openDesignedWorldsModal() {
    document.exitPointerLock();
    this.closeAllModals();
    if (this.startOverlay) this.startOverlay.style.display = 'none';
    if (!this.designedWorldsModal) return;

    this.designedWorldsModal.classList.remove('hidden');
    if (this.modsSearchInput) this.modsSearchInput.value = '';
    this.refreshDesignedWorldsList();
  }

  closeDesignedWorldsModal() {
    if (this.designedWorldsModal) this.designedWorldsModal.classList.add('hidden');
    if (this.mapDesignedFeedback) this.mapDesignedFeedback.classList.add('hidden');
    if (this.game && !this.game.worldGenerated && this.startOverlay) {
      this.startOverlay.style.display = 'flex';
    }
  }

  // Map Manager Modal Management (Saved Worlds)
  openMapModal(initialTab = 'load') {
    document.exitPointerLock();
    this.closeAllModals();
    if (this.startOverlay) this.startOverlay.style.display = 'none';
    if (!this.mapModal) return;

    this.mapModal.classList.remove('hidden');
    this.updateDefaultPathDisplay();

    if (this.mapSaveNameInput && !this.mapSaveNameInput.value) {
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      this.mapSaveNameInput.value = `World_${dateStr}`;
    }

    this.switchMapTab(initialTab);
  }

  closeMapModal() {
    if (typeof document !== 'undefined' && document.activeElement?.blur) {
      document.activeElement.blur();
    }
    if (this.mapModal) this.mapModal.classList.add('hidden');
    if (this.mapSaveFeedback) this.mapSaveFeedback.classList.add('hidden');
    if (this.mapLoadFeedback) this.mapLoadFeedback.classList.add('hidden');
    if (this.game && !this.game.worldGenerated && this.startOverlay) {
      this.startOverlay.style.display = 'flex';
    }
  }

  switchMapTab(tab) {
    if (tab === 'save') {
      if (this.tabSaveMap) this.tabSaveMap.classList.add('active');
      if (this.tabLoadMap) this.tabLoadMap.classList.remove('active');
      if (this.mapTabSaveContent) this.mapTabSaveContent.classList.remove('hidden');
      if (this.mapTabLoadContent) this.mapTabLoadContent.classList.add('hidden');
      if (this.mapSaveNameInput) {
        setTimeout(() => this.mapSaveNameInput.focus(), 60);
      }
    } else {
      if (this.tabLoadMap) this.tabLoadMap.classList.add('active');
      if (this.tabSaveMap) this.tabSaveMap.classList.remove('active');
      if (this.mapTabLoadContent) this.mapTabLoadContent.classList.remove('hidden');
      if (this.mapTabSaveContent) this.mapTabSaveContent.classList.add('hidden');
      this.refreshSavedMapsList();
    }
  }

  async updateDefaultPathDisplay() {
    if (!this.mapDefaultPathDisplay) return;
    try {
      const path = await getDefaultPathInfo();
      this.mapDefaultPathDisplay.textContent = path;
    } catch (e) {
      this.mapDefaultPathDisplay.textContent = 'saves/ (Local Computer Folder)';
    }
  }

  showMapFeedback(tab, message, isError = false) {
    const el = tab === 'designed' ? this.mapDesignedFeedback : (tab === 'save' ? this.mapSaveFeedback : this.mapLoadFeedback);
    if (!el) return;
    el.textContent = message;
    el.className = `map-feedback ${isError ? 'error' : 'success'}`;
    el.classList.remove('hidden');
    setTimeout(() => {
      if (el) el.classList.add('hidden');
    }, 5500);
  }

  async refreshDesignedWorldsList() {
    if (!this.mapDesignedList) return;
    this.mapDesignedList.innerHTML = '<div class="map-saves-loading mods-arcade-empty">Loading mods...</div>';

    try {
      const { worlds } = await fetchDesignedWorlds();
      if (this.mapDesignedCount) {
        this.mapDesignedCount.textContent = `${worlds.length} mod${worlds.length === 1 ? '' : 's'}`;
      }

      if (!worlds || worlds.length === 0) {
        this.mapDesignedList.innerHTML = `
          <div class="map-saves-empty mods-arcade-empty">
            No mods available.<br>
            <span style="font-size:12px; opacity:0.8;">Check the mods folder.</span>
          </div>
        `;
        return;
      }

      // Each mod a tile: its picture, its name under it. The whole tile is the Play button.
      this.mapDesignedList.innerHTML = '';
      this.designedWorldTiles = [];
      this.modsNoMatch = null;
      for (const tile of galleryTiles(worlds)) {
        const item = document.createElement('div');
        item.className = `mod-tile${tile.big ? ' mod-tile-big' : ''}`;
        item.dataset.filename = tile.filename;

        const btnPlay = document.createElement('button');
        btnPlay.type = 'button';
        btnPlay.className = 'mod-tile-btn';
        if (tile.description) btnPlay.title = tile.description;

        const art = document.createElement('span');
        art.className = 'mod-tile-art';
        const img = document.createElement('img');
        img.src = tile.logoUrl;
        img.alt = '';
        img.draggable = false;
        img.decoding = 'async';
        art.appendChild(img);

        const label = document.createElement('span');
        label.className = 'mod-tile-name';
        const labelText = document.createElement('span');
        labelText.textContent = tile.name;
        label.appendChild(labelText);

        btnPlay.append(art, label);
        btnPlay.onclick = () => this.playDesignedWorldTile(tile, item, btnPlay, art);

        item.appendChild(btnPlay);
        this.mapDesignedList.appendChild(item);
        this.designedWorldTiles.push({ tile, item });
      }
      this.filterDesignedWorldTiles();
    } catch (err) {
      this.mapDesignedList.innerHTML = '';
      const failed = document.createElement('div');
      failed.className = 'map-saves-empty mods-arcade-empty';
      failed.style.color = '#c62828';
      failed.textContent = `Failed to load mods: ${err.message}`;
      this.mapDesignedList.appendChild(failed);
    }
  }

  /** Show only the tiles that match the search box; say so when none does. */
  filterDesignedWorldTiles() {
    if (!this.mapDesignedList || !this.designedWorldTiles) return;
    const query = this.modsSearchInput?.value ?? '';
    let shown = 0;
    for (const { tile, item } of this.designedWorldTiles) {
      const match = tileMatches(tile, query);
      item.hidden = !match;
      if (match) shown++;
    }
    if (!shown && query.trim()) {
      if (!this.modsNoMatch) {
        this.modsNoMatch = document.createElement('div');
        this.modsNoMatch.className = 'mods-arcade-empty';
      }
      this.modsNoMatch.textContent = `No mod matches "${query.trim()}"`;
      this.mapDesignedList.appendChild(this.modsNoMatch);
    } else if (this.modsNoMatch) {
      this.modsNoMatch.remove();
    }
  }

  /** Load the mod a tile stands for; the tile shows a spinner meanwhile and every tile waits. */
  async playDesignedWorldTile(tile, item, btnPlay, art) {
    if (!this.game) {
      this.showMapFeedback('designed', 'Game instance not ready', true);
      return;
    }
    if (this.mapDesignedList?.classList.contains('mods-arcade-busy')) return;
    this.mapDesignedList?.classList.add('mods-arcade-busy');
    item.classList.add('mod-tile-loading');
    btnPlay.disabled = true;
    const spinner = document.createElement('span');
    spinner.className = 'mod-tile-spinner';
    spinner.setAttribute('aria-label', 'Loading');
    art.appendChild(spinner);
    try {
      await this.runWorldLoad(
        progress => loadDesignedWorld(this.game, tile.filename, { progress }),
        'Loading Mod'
      );
      this.playPopSound();
      this.showMapFeedback('designed', `Mod "${tile.name}" loaded!`, false);
      this.closeAllModals();
      if (this.startOverlay) this.startOverlay.style.display = 'none';
      if (typeof document !== 'undefined' && document.activeElement?.blur) {
        document.activeElement.blur();
      }
      this.requestGamePointerLock();
    } catch (err) {
      this.showMapFeedback('designed', `Load failed: ${err.message}`, true);
    } finally {
      spinner.remove();
      item.classList.remove('mod-tile-loading');
      btnPlay.disabled = false;
      this.mapDesignedList?.classList.remove('mods-arcade-busy');
    }
  }

  /**
   * Play the mod a link names. The Mods page (mod.html, at /mod) opens the game with ?mod=<the mod's map file>, and
   * main.js calls this once the game is ready: the mod loads as a click on its tile in the Mods window loads it. One
   * that cannot be loaded opens the Mods window with the reason, so another can be picked.
   * @param {string} filename
   * @returns {Promise<boolean>} whether it loaded
   */
  async playModFromLink(filename) {
    if (!this.game || !filename) return false;
    try {
      await this.runWorldLoad(progress => loadDesignedWorld(this.game, filename, { progress }), 'Loading Mod');
    } catch (err) {
      this.openDesignedWorldsModal();
      this.showMapFeedback('designed', `Could not load the mod "${filename}": ${err.message}`, true);
      return false;
    }
    this.playPopSound();
    this.closeAllModals();
    if (this.startOverlay) this.startOverlay.style.display = 'none';
    this.requestGamePointerLock();
    return true;
  }

  async refreshSavedMapsList() {
    if (!this.mapSavesList) return;
    this.mapSavesList.innerHTML = '<div class="map-saves-loading">Scanning default saves directory on local computer...</div>';

    try {
      const { saves, defaultPath } = await fetchSavedMaps();
      if (this.mapDefaultPathDisplay && defaultPath) {
        this.mapDefaultPathDisplay.textContent = defaultPath;
      }

      if (this.mapSavesCount) {
        this.mapSavesCount.textContent = `${saves.length} map${saves.length === 1 ? '' : 's'}`;
      }

      if (!saves || saves.length === 0) {
        this.mapSavesList.innerHTML = `
          <div class="map-saves-empty">
            No saved maps found in default location yet.<br>
            <span style="font-size:11px; opacity:0.8;">Switch to the "Save Current Map" tab to save your world!</span>
          </div>
        `;
        return;
      }

      this.mapSavesList.innerHTML = '';
      for (const save of saves) {
        const card = document.createElement('div');
        card.className = 'map-save-card';

        const info = document.createElement('div');
        info.className = 'map-card-info';

        const title = document.createElement('div');
        title.className = 'map-card-title';
        title.textContent = save.name || save.filename;

        const meta = document.createElement('div');
        meta.className = 'map-card-meta';

        const dateStr = save.savedAt ? new Date(save.savedAt).toLocaleString() : 'Unknown Date';
        const kb = save.size ? Math.round(save.size / 1024) : 0;
        const sizeStr = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

        const modeBadge = document.createElement('span');
        modeBadge.className = 'map-card-badge';
        modeBadge.textContent = save.gamemode || 'creative';

        const dateSpan = document.createElement('span');
        dateSpan.textContent = dateStr;

        const sizeSpan = document.createElement('span');
        sizeSpan.textContent = sizeStr;

        meta.append(modeBadge, dateSpan, sizeSpan);

        if (save.seed !== undefined) {
          const seedSpan = document.createElement('span');
          seedSpan.textContent = `Seed: ${save.seed}`;
          meta.appendChild(seedSpan);
        }

        if (save.mechanism && save.mechanism !== 'default') {
          const mechBadge = document.createElement('span');
          mechBadge.className = 'map-card-mechanism';
          mechBadge.textContent = `⚡ ${save.mechanismName || save.mechanism}`;
          meta.appendChild(mechBadge);
        }

        info.append(title, meta);

        // Actions
        const actions = document.createElement('div');
        actions.className = 'map-card-actions';

        // Load Button
        const btnLoad = document.createElement('button');
        btnLoad.className = 'map-card-btn mc-btn-green';
        btnLoad.textContent = 'Load';
        btnLoad.onclick = async () => {
          if (!this.game) {
            this.showMapFeedback('load', 'Game instance not ready', true);
            return;
          }
          btnLoad.disabled = true;
          btnLoad.textContent = 'Loading...';
          try {
            await this.runWorldLoad(
              progress => loadMapFromDefault(this.game, save.filename, { progress }),
              'Loading Map'
            );
            this.playPopSound();
            this.showMapFeedback('load', `Map "${save.name}" loaded successfully!`, false);
            this.closeAllModals();
            if (this.startOverlay) this.startOverlay.style.display = 'none';
            if (typeof document !== 'undefined' && document.activeElement?.blur) {
              document.activeElement.blur();
            }
            this.requestGamePointerLock();
          } catch (err) {
            btnLoad.disabled = false;
            btnLoad.textContent = 'Load';
            this.showMapFeedback('load', `Load failed: ${err.message}`, true);
          }
        };

        // Export / Download Button (.mcworld for official Minecraft)
        const btnExport = document.createElement('button');
        btnExport.className = 'map-card-btn';
        btnExport.textContent = 'Export';
        btnExport.title = 'Export as .mcworld for official Minecraft';
        btnExport.onclick = async () => {
          btnExport.disabled = true;
          btnExport.textContent = 'Exporting...';
          try {
            let mapData = null;
            if (save.filename) {
              try {
                const res = await fetch(`/api/saves/${encodeURIComponent(save.filename)}`);
                if (res.ok) {
                  mapData = await res.json();
                }
              } catch (err) {}
            }

            if (!mapData) {
              const safeName = (save.filename || save.name || 'world').replace(/\.json$/, '');
              const localRaw = localStorage.getItem(`mc_map_save_${safeName}`);
              if (localRaw) {
                mapData = JSON.parse(localRaw);
              }
            }

            if (!mapData) {
              throw new Error(`Could not find save data for "${save.name || save.filename}"`);
            }

            const result = exportMapToMcWorld(mapData, save.name || save.filename);
            this.showMapFeedback('load', `Exported "${result.filename}" for Minecraft!`, false);
          } catch (e) {
            this.showMapFeedback('load', `Export failed: ${e.message}`, true);
          } finally {
            btnExport.disabled = false;
            btnExport.textContent = 'Export';
          }
        };

        // Delete Button
        const btnDelete = document.createElement('button');
        btnDelete.className = 'map-card-btn mc-btn-red';
        btnDelete.textContent = 'Delete';
        btnDelete.onclick = async () => {
          if (confirm(`Are you sure you want to delete map "${save.name}" from local storage?`)) {
            try {
              await deleteSavedMap(save.filename);
              this.playPopSound();
              this.refreshSavedMapsList();
              this.showMapFeedback('load', `Deleted "${save.name}".`, false);
            } catch (err) {
              this.showMapFeedback('load', `Delete failed: ${err.message}`, true);
            }
          }
        };

        actions.append(btnLoad, btnExport, btnDelete);
        card.append(info, actions);
        this.mapSavesList.appendChild(card);
      }
    } catch (err) {
      this.mapSavesList.innerHTML = `<div class="map-saves-empty" style="color:#ef5350;">Failed to scan saves: ${err.message}</div>`;
    }
  }

  bindMapModalEvents() {
    if (this.btnCloseDesignedModal) {
      this.btnCloseDesignedModal.onclick = () => {
        this.closeDesignedWorldsModal();
      };
    }
    if (this.modsSearchInput) {
      this.modsSearchInput.oninput = () => this.filterDesignedWorldTiles();
    }

    if (this.tabSaveMap) {
      this.tabSaveMap.onclick = () => this.switchMapTab('save');
    }
    if (this.tabLoadMap) {
      this.tabLoadMap.onclick = () => this.switchMapTab('load');
    }

    if (this.btnCloseMapModal) {
      this.btnCloseMapModal.onclick = () => {
        this.closeMapModal();
        if (this.game?.worldGenerated) {
          this.requestGamePointerLock();
        }
      };
    }

    if (this.btnRefreshSaves) {
      this.btnRefreshSaves.onclick = () => this.refreshSavedMapsList();
    }

    // Save to Default Location
    if (this.btnSaveDefault) {
      this.btnSaveDefault.onclick = async () => {
        if (!this.game) {
          this.showMapFeedback('save', 'Game instance not ready', true);
          return;
        }
        const name = (this.mapSaveNameInput?.value || '').trim() || 'World 1';
        this.btnSaveDefault.disabled = true;
        this.btnSaveDefault.textContent = 'Saving to disk...';

        try {
          const res = await saveMapToDefault(this.game, name);
          this.playPopSound();
          this.showMapFeedback('save', `Map saved successfully to: ${res.path}`, false);
          this.addChatMessage(`Saved map "${name}" to local path: ${res.path}`, 'system');
        } catch (err) {
          this.showMapFeedback('save', `Save failed: ${err.message}`, true);
        } finally {
          this.btnSaveDefault.disabled = false;
          this.btnSaveDefault.textContent = '💾 Save to Default Path (Recommended)';
        }
      };
    }

    // Save to Custom File (Pick Path)
    if (this.btnSaveCustom) {
      this.btnSaveCustom.onclick = async () => {
        if (!this.game) {
          this.showMapFeedback('save', 'Game instance not ready', true);
          return;
        }
        const name = (this.mapSaveNameInput?.value || '').trim() || 'World 1';
        this.btnSaveCustom.disabled = true;
        this.btnSaveCustom.textContent = 'Opening file dialog...';

        try {
          const res = await saveMapToCustomFile(this.game, name);
          if (res.cancelled) {
            // User cancelled file picker
          } else {
            this.playPopSound();
            this.showMapFeedback('save', `Map exported to custom file: ${res.name}`, false);
            this.addChatMessage(`Saved map to custom file "${res.name}"`, 'system');
          }
        } catch (err) {
          this.showMapFeedback('save', `Export failed: ${err.message}`, true);
        } finally {
          this.btnSaveCustom.disabled = false;
          this.btnSaveCustom.textContent = '📁 Save to Custom File / Pick Path...';
        }
      };
    }

    // Open Custom File from Computer
    if (this.btnOpenCustomFile && this.mapFileUploadInput) {
      this.btnOpenCustomFile.onclick = () => {
        this.mapFileUploadInput.value = '';
        this.mapFileUploadInput.click();
      };

      this.mapFileUploadInput.onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (!this.game) {
          this.showMapFeedback('load', 'Game instance not ready', true);
          return;
        }

        try {
          this.showMapFeedback('load', `Loading file "${file.name}"...`, false);
          await this.runWorldLoad(
            progress => loadMapFromCustomFile(this.game, file, { progress }),
            'Loading Map File'
          );
          this.playPopSound();
          this.showMapFeedback('load', `Map "${file.name}" loaded successfully!`, false);
          this.closeAllModals();
          if (this.startOverlay) this.startOverlay.style.display = 'none';
          if (typeof document !== 'undefined' && document.activeElement?.blur) {
            document.activeElement.blur();
          }
          this.requestGamePointerLock();
        } catch (err) {
          this.showMapFeedback('load', `Failed to load file: ${err.message}`, true);
        }
      };
    }
  }



  // Chat / Commands
  bindChatEvents() {
    this.chatInput.addEventListener('keydown', (e) => {
      if (e.code === 'Enter') {
        const val = this.chatInput.value.trim();
        if (val) {
          if (val.startsWith('/')) {
            if (this.onCommand) this.onCommand(val);
          } else {
            const myName = this.game?.worldSync?.client?.playerName || 'Player';
            // The name and the text are plain text: escaped, so what a player types can never be read as markup.
            this.addChatMessage(`<span style="color:#38bdf8;font-weight:bold;">&lt;${escapeHtml(myName)}&gt;</span> ${escapeHtml(val)}`);
            this.game?.worldSync?.onChatSent(val);
          }
        }
        this.closeChat();
      }
    });
  }

  openChat(initialText = '') {
    this.isChatOpen = true;
    document.exitPointerLock();
    this.chatInputWrapper.style.display = 'block';
    this.chatInput.value = initialText;
    this.chatInput.focus();
    if (this.player) {
      this.player.keys = {};
      this.player.velocity.x = 0;
      this.player.velocity.z = 0;
    }
  }

  closeChat() {
    this.isChatOpen = false;
    this.chatInputWrapper.style.display = 'none';
    this.chatInput.value = '';
    this.chatInput.blur();
    if (this.player) {
      this.player.keys = {};
    }
    if (!this.isModalOpen() && !this.isGeminiOpen()) {
      this.requestGamePointerLock();
    }
  }

  /** Control+B: the narrator. Chat is read aloud through the Web Speech API when it is on. */
  toggleNarrator() {
    this.narratorEnabled = !this.narratorEnabled;
    try {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    } catch { /* no speech synthesis in this browser */ }
    return this.narratorEnabled;
  }

  /** Speak a chat line, if the narrator is on. Tags are stripped so "<Player>" is not read as markup. */
  speak(text) {
    if (!this.narratorEnabled || !text || typeof speechSynthesis === 'undefined') return false;
    try {
      const utterance = new SpeechSynthesisUtterance(String(text).replace(/<[^>]*>/g, ''));
      speechSynthesis.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  /** F3+D: clear the chat. There is no separate history buffer, so the transcript is the whole record. */
  clearChat() {
    if (this.chatMessages) this.chatMessages.innerHTML = '';
    this.speaking = false;
    return true;
  }

  /** F3+H: advanced tooltips, which name the item id and its exact durability. */
  toggleAdvancedTooltips() {
    this.advancedTooltips = !this.advancedTooltips;
    return this.advancedTooltips;
  }

  /** The F3+H lines for a slot, empty unless advanced tooltips are on. */
  /**
   * The extra tooltip text for an item: its armour trim, then the advanced lines when they are switched on.
   * The trim is shown whether or not advanced tooltips are on, because it is part of what the piece is.
   */
  advancedTooltipSuffix(item) {
    const advanced = this.advancedTooltips ? advancedTooltipLines(item).join(' · ') : '';
    return [trimTooltipLine(item), advanced].filter(Boolean).join(' · ');
  }

  /**
   * The command HUD (advancedCommands.hudModel): custom boss bars across the top -- a bar's colour and its notches
   * (Commands/bossbar) -- and the scoreboard objective shown in the sidebar slot, at the right edge.
   */
  renderCommandHud({ bars = [], sidebar = null } = {}) {
    if (typeof document === 'undefined') return;
    const COLOURS = { blue: '#3b8eea', green: '#3bd16f', pink: '#ec5fb8', purple: '#9a5ae8', red: '#e5413e', white: '#f0f0f0', yellow: '#f0d23b' };
    let top = document.getElementById('command-bossbars');
    if (!top) {
      top = document.createElement('div'); top.id = 'command-bossbars';
      Object.assign(top.style, { position: 'fixed', top: '8px', left: '50%', transform: 'translateX(-50%)', zIndex: 40, pointerEvents: 'none', font: '13px monospace', color: '#fff', textAlign: 'center', textShadow: '1px 1px 0 #000' });
      document.body.append(top);
    }
    top.replaceChildren(...bars.map((b) => {
      const box = document.createElement('div'); box.style.margin = '0 0 6px';
      const label = document.createElement('div'); label.textContent = b.name;
      const track = document.createElement('div');
      Object.assign(track.style, { width: '182px', height: '5px', background: '#333', border: '1px solid #000', margin: '2px auto 0', position: 'relative' });
      const fill = document.createElement('div');
      Object.assign(fill.style, { width: `${Math.round(b.fraction * 100)}%`, height: '100%', background: COLOURS[b.color] ?? '#fff' });
      track.append(fill);
      const notches = { notched_6: 6, notched_10: 10, notched_12: 12, notched_20: 20 }[b.style];
      if (notches) track.style.backgroundImage = `repeating-linear-gradient(90deg, transparent 0 ${182 / notches - 1}px, #000 ${182 / notches - 1}px ${182 / notches}px)`;
      box.append(label, track);
      return box;
    }));
    let side = document.getElementById('command-sidebar');
    if (!side) {
      side = document.createElement('div'); side.id = 'command-sidebar';
      Object.assign(side.style, { position: 'fixed', right: '6px', top: '40%', zIndex: 40, pointerEvents: 'none', font: '13px monospace', color: '#fff', background: 'rgba(0,0,0,0.35)', padding: '2px 6px', minWidth: '90px' });
      document.body.append(side);
    }
    side.style.display = sidebar ? 'block' : 'none';
    if (sidebar) {
      const title = document.createElement('div'); title.textContent = sidebar.title; title.style.textAlign = 'center';
      side.replaceChildren(title, ...sidebar.rows.map((r) => {
        const row = document.createElement('div'); row.style.display = 'flex'; row.style.justifyContent = 'space-between'; row.style.gap = '12px';
        const n = document.createElement('span'); n.textContent = r.name; const v = document.createElement('span'); v.textContent = r.score; v.style.color = '#ff5555';
        row.append(n, v); return row;
      }));
    }
  }

  /** Offer a file to save (/jfr stop's profile). */
  offerDownload(name, text) {
    if (typeof document === 'undefined' || typeof Blob === 'undefined') return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name; a.click();
  }

  addChatMessage(msg, type = 'normal') {
    const el = document.createElement('div');
    el.className = `chat-msg ${type}`;
    if (typeof msg === 'string' && msg.includes('<') && msg.includes('>')) {
      el.innerHTML = msg;
    } else {
      el.textContent = msg;
    }
    this.chatMessages.appendChild(el);
    this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    // Control+B: read the line aloud when the narrator is on.
    if (this.narratorEnabled) this.speak(msg);

    // Fade out old messages
    setTimeout(() => {
      if (el.parentNode) el.style.opacity = '0.7';
    }, 8000);
  }

  // --- AI World Agent terminal management ---
  isGeminiOpen() {
    return this.geminiModal && !this.geminiModal.classList.contains('hidden');
  }

  /**
   * The terminal is on screen and the game holds the mouse: the player clicked back into the world and moves, looks
   * and mines with the terminal still showing.
   */
  isPlayingBesideTerminal() {
    if (!this.isGeminiOpen() || typeof document === 'undefined') return false;
    const locked = document.pointerLockElement;
    const canvas = this.game?.renderer?.domElement;
    return Boolean(locked && canvas && (locked === canvas || locked === this.game?.container || locked.contains?.(canvas)));
  }

  /** The terminal has the keyboard and mouse: open, and the player has not clicked back into the world. */
  isTerminalBlocking() {
    return Boolean(this.isGeminiOpen()) && !this.isPlayingBesideTerminal();
  }

  /** A click on the world around the terminal: take the mouse back and play, leaving the terminal open. */
  playBesideTerminal() {
    if (!this.isGeminiOpen() || this.isChatOpen) return;
    if (document.activeElement?.blur) document.activeElement.blur();
    if (this.player) this.player.keys = {};
    this.requestGamePointerLock();
    if (!this.playBesideHintShown) {
      this.playBesideHintShown = true;
      this.addGeminiLog?.('Playing with the terminal open. Press Enter to type here again, or Esc to close the terminal.', 'info');
    }
  }

  /** Back to typing in the terminal (Enter or T while playing beside it). */
  focusTerminalPrompt() {
    if (this.isPlayingBesideTerminal()) {
      this.terminalReleasingLock = true;
      document.exitPointerLock();
    }
    if (this.player) this.player.keys = {};
    this.geminiPromptInput?.focus();
  }

  /**
   * The game lost the mouse. Returns true when that belongs to the terminal and must not open the pause menu:
   * the terminal itself let go of it, or the player pressed Escape while playing beside it, which closes the terminal.
   */
  handleTerminalLockLoss() {
    if (this.terminalReleasingLock) {
      this.terminalReleasingLock = false;
      return true;
    }
    if (this.isGeminiOpen()) {
      this.closeGeminiTerminal({ relock: false });
      return true;
    }
    // Escape arrived as a key as well, and has already closed the terminal.
    return performance.now() - (this.terminalClosedByKeyAt ?? -Infinity) < 600;
  }

  toggleGeminiTerminal() {
    if (this.isGeminiOpen()) {
      this.closeGeminiTerminal();
    } else {
      this.openGeminiTerminal();
    }
  }

  openGeminiTerminal(options = {}) {
    // The lock goes because the terminal is opening, not because the player pressed Escape.
    if (document.pointerLockElement) this.terminalReleasingLock = true;
    document.exitPointerLock();
    this.closeAllModals();
    if (this.player) {
      this.player.keys = {};
      this.player.velocity.x = 0;
      this.player.velocity.z = 0;
    }
    if (this.geminiModal) {
      this.geminiModal.classList.remove('hidden');
      this.refreshAgentControls?.();
      const showConnect = options.showSettings && this.isAgentControlMode();
      if (showConnect) this.setConnectPanelOpen(true);
      this.setStudioPanelExpanded(showConnect || Boolean(this.agentConnectDrawer && !this.agentConnectDrawer.classList.contains('hidden')));
      setTimeout(() => this.geminiPromptInput?.focus(), 50);
    }
  }

  /**
   * Building Studio docks the Agent Terminal under the Save/Open buttons so the structure fills the screen.
   * Connect AI expands it to the big window; closing the panel docks it again.
   */
  setStudioPanelExpanded(expanded) {
    if (!this.geminiModal?.classList.contains('studio-mode')) return;
    // The small terminal stays small: Connect AI then opens inside it.
    this.geminiModal.classList.toggle('studio-settings-expanded', !!expanded && !this.isTerminalCompact());
  }

  /** Open the terminal on its Connect AI panel (the /offline command uses it). Locked while Offline Mode is on. */
  openAgentSettings() {
    this.openGeminiTerminal({ showSettings: true });
  }

  closeGeminiTerminal({ relock = true } = {}) {
    if (this.geminiModal) {
      this.geminiModal.classList.add('hidden');
    }
    this.setStudioPanelExpanded(false);
    if (this.player) {
      this.player.keys = {};
    }
    if (relock && !this.isModalOpen() && !this.isChatOpen) {
      this.requestGamePointerLock();
    }
  }

  /**
   * Whether the terminal hands requests to the player's own AI app (Offline Mode off). Off until the player turns it
   * on, so a player who never does never has the page reaching for 127.0.0.1.
   */
  isAgentControlMode() {
    if (typeof this.agentControlMode === 'boolean') return this.agentControlMode;
    try {
      this.agentControlMode = localStorage.getItem(AGENT_CONTROL_STORAGE) === '1';
    } catch {
      this.agentControlMode = false;
    }
    return this.agentControlMode;
  }

  setAgentControlMode(on) {
    this.agentControlMode = !!on;
    try {
      if (on) localStorage.setItem(AGENT_CONTROL_STORAGE, '1');
      else localStorage.removeItem(AGENT_CONTROL_STORAGE);
    } catch {
      // Storage unavailable; the mode just will not persist across reloads.
    }
    if (on) this.agentControl?.enable();
    else this.agentControl?.disable();
    this.refreshAgentControls?.();
    return this.agentControlMode;
  }

  setConnectPanelOpen(open) {
    if (!this.agentConnectDrawer) return;
    this.agentConnectDrawer.classList.toggle('hidden', !open);
    this.setStudioPanelExpanded(open);
    if (open) this.loadAgentSetupCommand();
    syncAgentTerminalControls(this, { aiMode: this.isAgentControlMode() });
  }

  /**
   * The command that adds Blockyland to Claude Code. Normally the npm package (blockyland-mcp), which needs nothing
   * but Node; on the dev server, this checkout's own script (server/agentControlVite.js), so unpublished changes to
   * the server are what runs.
   */
  async loadAgentSetupCommand() {
    if (this.agentSetupScript === undefined) {
      this.agentSetupScript = null;
      try {
        const res = await fetch('/__agent-control/setup');
        if (res.ok && (res.headers.get('content-type') || '').includes('json')) {
          this.agentSetupScript = (await res.json()).script || null;
        }
      } catch {
        // Not the dev server: keep the placeholder.
      }
    }
    if (this.agentConnectSetup) {
      // Claude Code on native Windows starts npx through cmd (its MCP docs).
      const windows = /win/i.test(navigator.userAgentData?.platform || navigator.platform || '');
      this.agentConnectSetup.textContent = this.agentSetupScript
        ? `claude mcp add blockyland -- node "${this.agentSetupScript.replace(/\\/g, '/')}"`
        : `claude mcp add blockyland -- ${windows ? 'cmd /c ' : ''}npx -y blockyland-mcp@latest`;
    }
  }

  /** An answer from the player's AI app: in the terminal, and in chat when the terminal is closed. */
  addAgentReply(text, label = 'Your AI app') {
    const entry = this.addGeminiLog(`${label}: ${text}`, 'ai-reply');
    if (!this.isGeminiOpen()) this.addChatMessage?.(`[${label}] ${text}`, 'system');
    return entry;
  }

  /** Fold the Connect AI steps away to one status line (they unfold again with the same button). */
  setConnectDetailsCollapsed(collapsed) {
    this.agentConnectDrawer?.classList.toggle('collapsed', !!collapsed);
    this.agentConnectDetails?.classList.toggle('hidden', !!collapsed);
    if (this.agentConnectCollapse) {
      this.agentConnectCollapse.textContent = collapsed ? '▾ Show steps' : '▴ Hide steps';
      this.agentConnectCollapse.setAttribute('aria-expanded', String(!collapsed));
    }
  }

  /**
   * The small terminal: docked in a corner over a clear view of the world, so the player can watch the agent build.
   * Remembered across visits.
   */
  isTerminalCompact() {
    if (typeof this.terminalCompact === 'boolean') return this.terminalCompact;
    try { this.terminalCompact = localStorage.getItem(TERMINAL_COMPACT_STORAGE) === '1'; } catch { this.terminalCompact = false; }
    return this.terminalCompact;
  }

  setTerminalCompact(compact) {
    this.terminalCompact = !!compact;
    try {
      if (compact) localStorage.setItem(TERMINAL_COMPACT_STORAGE, '1');
      else localStorage.removeItem(TERMINAL_COMPACT_STORAGE);
    } catch {
      // Storage unavailable; the choice just will not persist.
    }
    this.geminiModal?.classList.toggle('agent-compact', this.terminalCompact);
    // Building Studio widens the terminal while Connect AI is open; Small docks it again, steps folded.
    this.setStudioPanelExpanded(!this.terminalCompact && Boolean(this.agentConnectDrawer && !this.agentConnectDrawer.classList.contains('hidden')));
    if (this.geminiCompactBtn) {
      this.geminiCompactBtn.textContent = this.terminalCompact ? '⤢ Large' : '▁ Small';
      this.geminiCompactBtn.setAttribute('aria-pressed', String(this.terminalCompact));
      this.geminiCompactBtn.title = this.terminalCompact
        ? 'Make the terminal large again'
        : 'Make the terminal small, so you can watch the world while the agent works';
    }
    if (this.terminalCompact) this.setConnectDetailsCollapsed(true);
    if (this.geminiLogFeed) this.geminiLogFeed.scrollTop = this.geminiLogFeed.scrollHeight;
    return this.terminalCompact;
  }

  initGemini(geminiAgent) {
    this.geminiAgent = geminiAgent;
    // Requests go to the built-in presets or, with Offline Mode off, to the player's own AI app (Agent Control).
    // An API key an older version saved is wiped: the game no longer calls any AI vendor itself.
    forgetOldAgentKeys();

    const appName = () => control.aiApp || 'Your AI app';
    // ?agent-control-port=N matches a server started with BLOCKYLAND_MCP_PORT=N (and lets tests use a free port).
    let port;
    try {
      const asked = Number(new URLSearchParams(location.search).get('agent-control-port'));
      if (Number.isInteger(asked) && asked > 0 && asked < 65536) port = asked;
    } catch {
      // No location (tests): the default port.
    }
    const control = new AgentControlBridge({
      ...(port ? { port } : {}),
      runTool: (name, args, progressContext) => runGameTool(name, args, {
        game: geminiAgent.game,
        agent: geminiAgent,
        ui: this,
        clientLabel: appName,
        allowScreenshots: () => this.isViewCaptureEnabled(),
        onProgress: progressContext?.onProgress,
      }),
      onMessageReceived: () => {
        tracker.pickedUp();
        this.addGeminiLog(`${appName()} picked up your request and is working on it.`, 'info');
      },
      onToolCall: (tool, args) => {
        tracker.toolCall(tool, args);
        if (tracker.active && tool !== 'say') this.addGeminiLog(`${appName()}: ${tracker.step}.`, 'info');
      },
      onToolResult: (tool, ok) => tracker.toolResult(tool, ok),
      onActivity: (message, progress) => {
        tracker.reportProgress(progress, message);
        this.addGeminiLog(`${appName()}: ${message}`, 'info');
      },
      onAiWaiting: () => tracker.aiWaiting(),
      gameInfo: () => ({ title: 'Blockyland', mode: geminiAgent.game?.player?.gamemode || null }),
    });
    this.agentControl = control;

    // What the AI app is doing with the player's latest request: a status line above the input, the pill in the
    // header, and a clear "Done" when it finishes (src/agentControl/requestTracker.js).
    let doneShownUntil = 0;
    let ticker = null;
    const tracker = new RequestTracker({
      onChange: view => {
        if (this.agentActivity) {
          this.agentActivity.classList.toggle('hidden', view.state === 'idle');
          this.agentActivity.dataset.state = view.state;
          if (this.agentActivityIcon) this.agentActivityIcon.textContent = view.icon;
          if (this.agentActivityText) this.agentActivityText.textContent = view.state === 'working' ? `${appName()} — ${view.text}` : view.text;
          if (this.agentActivityTime) this.agentActivityTime.textContent = view.state === 'sent' || view.state === 'working' ? view.elapsed : '';
        }
        if (tracker.active && !ticker) ticker = setInterval(() => tracker.tick(), 1000);
        if (!tracker.active && ticker) { clearInterval(ticker); ticker = null; }
        if (view.state === 'done' || view.state === 'interrupted') {
          const asked = tracker.request.length > 60 ? `${tracker.request.slice(0, 57)}…` : tracker.request;
          if (view.state === 'done') {
            this.addGeminiLog(`✓ Done: ${appName()} finished “${asked}” in ${view.elapsed}. Type your next request when you are ready.`, 'done');
            this.game?.sounds?.playLevelUp?.();
            if (!this.isGeminiOpen()) this.addChatMessage?.(`✓ ${appName()} finished “${asked}”.`, 'system');
          } else {
            this.addGeminiLog(`✗ ${view.text}`, 'warning');
          }
          doneShownUntil = Date.now() + 6000;
          setTimeout(() => { if (Date.now() >= doneShownUntil) refreshAgentStatus(); }, 6100);
        }
        refreshAgentStatus();
        renderRequestProgress(view);
        renderConnectPanel();
      },
    });
    this.agentRequestTracker = tracker;

    const refreshAgentStatus = () => {
      if (!this.geminiStatusText) return;
      this.geminiStatusPill?.classList.toggle('busy', tracker.active || geminiAgent.isExecuting);
      if (tracker.active) {
        const { elapsed } = tracker.view();
        this.geminiStatusText.textContent = tracker.state === 'sent' ? `SENT ${elapsed}` : `WORKING ${elapsed}`;
        return;
      }
      if (geminiAgent.isExecuting) return;
      if (Date.now() < doneShownUntil) {
        this.geminiStatusText.textContent = tracker.state === 'done' ? 'DONE ✓' : 'STOPPED';
        return;
      }
      if (!this.isAgentControlMode()) {
        this.geminiStatusText.textContent = geminiAgent.lastError ? 'ERROR' : 'OFFLINE MODE';
      } else if (control.status === 'connected') {
        this.geminiStatusText.textContent = `${appName().toUpperCase()} CONNECTED`;
      } else if (control.status === 'waiting') {
        this.geminiStatusText.textContent = 'WAITING FOR CODE';
      } else if (control.status === 'off') {
        this.geminiStatusText.textContent = 'DISCONNECTED';
      } else {
        this.geminiStatusText.textContent = 'LOOKING FOR AI APP';
      }
    };

    // Unknown work sweeps; measured progress stays visible until the current tool finishes.
    const renderRequestProgress = view => {
      const wrapper = this.geminiProgressWrapper;
      if (!wrapper) return;
      if (view.state === 'sent' || view.state === 'working') {
        wrapper.classList.add('active');
        const building = Number.isFinite(view.progress);
        wrapper.classList.toggle('indeterminate', !building);
        wrapper.setAttribute('role', 'progressbar');
        wrapper.setAttribute('aria-label', view.text);
        if (building) {
          wrapper.setAttribute('aria-valuenow', String(view.progress));
          if (this.geminiProgressBar) this.geminiProgressBar.style.width = `${view.progress}%`;
        } else {
          wrapper.removeAttribute('aria-valuenow');
          if (this.geminiProgressBar) this.geminiProgressBar.style.width = '';
        }
        if (this.geminiProgressLabel) {
          this.geminiProgressLabel.textContent = `${view.text.replace(/^Working: /, '')}${building ? ` (${view.progress}%)` : ''} — ${view.elapsed}`;
        }
        return;
      }
      // Done, interrupted or idle: let the finished bar sit for a moment, then fold it away.
      wrapper.classList.remove('indeterminate');
      if (view.state === 'done') {
        wrapper.setAttribute('aria-valuenow', '100');
        if (this.geminiProgressBar) this.geminiProgressBar.style.width = '100%';
        if (this.geminiProgressLabel) this.geminiProgressLabel.textContent = view.text;
      }
      setTimeout(() => { if (!tracker.active) wrapper.classList.remove('active'); }, 1500);
    };
    this.renderRequestProgress = renderRequestProgress;

    const renderConnectPanel = () => {
      if (this.agentConnectCode) this.agentConnectCode.textContent = control.code || '------';
      this.agentConnectDrawer?.setAttribute('data-status', control.status);
      if (!this.agentConnectStatus) return;
      const found = control.aiApp && control.aiApp !== 'your AI app' ? control.aiApp : 'your AI app';
      const status = {
        connected: `✓ Connected to ${appName()} (code ${control.code}). ${control.listening
          ? 'Listening for your next request.'
          : tracker.active ? 'Working on your request.' : 'The AI app is not listening. Ask it to wait for your requests in Blockyland.'}`,
        waiting: `Found ${found}. Now tell it the code below.`,
        searching: 'Looking for your AI app… Do step 1 once, then start your AI app. Blockyland checks every few seconds.',
        off: this.isAgentControlMode()
          ? 'Disconnected. Click Connect AI to reconnect.'
          : 'Switch Offline Mode off to connect your AI app.',
      }[control.status] || '';
      const outdated = control.status === 'off' ? null : {
        server: ` ⚠ Your AI app runs an older Blockyland server (${control.serverVersion || 'unknown version'}) than this game expects: restart your AI app so npx fetches the newest (the command in step 1 ends in @latest).`,
        game: ' ⚠ Your AI app runs a newer Blockyland server than this game: reload the page to get the newest game.',
      }[control.outdated];
      this.agentConnectStatus.textContent = status + (outdated || '');
    };

    const refreshAgentControls = () => {
      syncAgentTerminalControls(this, { aiMode: this.isAgentControlMode() });
      renderConnectPanel();
      refreshAgentStatus();
    };
    this.refreshAgentControls = refreshAgentControls;

    let lastStatus = control.status;
    control.onStatus = ({ status }) => {
      refreshAgentControls();
      if (status === 'connected' && lastStatus !== 'connected') {
        this.addGeminiLog(`✓ ${appName()} is connected. Type a request here and it answers in this terminal.`, 'success');
        // Connected: the setup steps have done their job, so they fold away and the log gets the room.
        this.setConnectDetailsCollapsed(true);
      } else if (lastStatus === 'connected' && status !== 'connected') {
        tracker.disconnected();
        if (status !== 'off') {
          this.addGeminiLog('Your AI app disconnected. Blockyland reconnects by itself when the app comes back; otherwise give it the new code in 🔌 Connect AI.', 'warning');
          this.setConnectDetailsCollapsed(false);
        }
      }
      lastStatus = status;
    };

    // The small terminal and the foldable steps
    this.setTerminalCompact(this.isTerminalCompact());
    if (this.geminiCompactBtn) this.geminiCompactBtn.onclick = () => this.setTerminalCompact(!this.isTerminalCompact());
    // A click on the world around the terminal (not on its panels) takes the mouse back to play, terminal still open.
    this.geminiModal?.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target?.closest?.('.gemini-terminal-card, .building-parameter-panel')) return;
      e.preventDefault();
      this.playBesideTerminal();
    });
    if (this.agentConnectCollapse) {
      this.agentConnectCollapse.onclick = () => this.setConnectDetailsCollapsed(!this.agentConnectDrawer?.classList.contains('collapsed'));
    }

    refreshAgentControls();
    if (this.isAgentControlMode()) {
      control.enable();
      this.addGeminiLog('Offline Mode is OFF: your AI app answers your requests. Open 🔌 Connect AI to connect it.', 'info');
    }

    // Connect agent callbacks
    const stopPlayerBot = document.createElement('button');
    stopPlayerBot.type = 'button';
    stopPlayerBot.id = 'player-bot-stop';
    stopPlayerBot.className = 'gemini-exec-btn';
    stopPlayerBot.textContent = 'Stop bot';
    stopPlayerBot.title = 'Stop player automation and release its controls';
    stopPlayerBot.onclick = () => geminiAgent.playerBot.stop();
    this.geminiExecBtn?.after(stopPlayerBot);
    this.addGeminiLog('Player bot: try "mine some iron ore", "go to 10 64 10", "follow cow", or "test movement". Stop bot releases control.', 'info');
    geminiAgent.onLog = (msg, type) => {
      this.addGeminiLog(msg, type);
    };

    geminiAgent.onProgress = (pct, label) => {
      if (tracker.active) {
        tracker.reportProgress(pct, label);
        return;
      }
      this.geminiProgressWrapper?.classList.remove('indeterminate');
      if (this.geminiProgressWrapper) {
        this.geminiProgressWrapper.classList.add('active');
      }
      if (this.geminiProgressBar) {
        this.geminiProgressBar.style.width = `${pct}%`;
      }
      if (this.geminiProgressLabel) {
        this.geminiProgressLabel.textContent = `${label} (${pct}%)`;
      }
      if (this.geminiStatusPill) {
        this.geminiStatusPill.classList.add('busy');
        this.geminiStatusText.textContent = 'EXECUTING';
      }
      if (this.geminiExecBtn) {
        this.geminiExecBtn.disabled = true;
      }
    };

    geminiAgent.onComplete = () => {
      setTimeout(() => {
        if (this.geminiProgressWrapper && !tracker.active) {
          this.geminiProgressWrapper.classList.remove('active');
        }
      }, 1500);
      if (this.geminiStatusPill) {
        this.geminiStatusPill.classList.remove('busy');
      }
      refreshAgentStatus();
      if (this.geminiExecBtn) {
        this.geminiExecBtn.disabled = false;
      }
    };

    geminiAgent.onError = () => {
      if (this.geminiStatusPill) {
        this.geminiStatusPill.classList.remove('busy');
        this.geminiStatusText.textContent = 'ERROR';
      }
      if (this.geminiExecBtn) {
        this.geminiExecBtn.disabled = false;
      }
    };

    // Offline Mode: ON = built-in presets, OFF = the player's own AI app
    if (this.geminiOfflineBtn) {
      this.geminiOfflineBtn.onclick = () => {
        const aiMode = this.setAgentControlMode(!this.isAgentControlMode());
        if (aiMode) {
          this.addGeminiLog('Offline Mode OFF: your own AI app will answer. Follow the steps in 🔌 Connect AI.', 'success');
          this.setConnectPanelOpen(true);
        } else {
          this.addGeminiLog('Offline Mode ON: the built-in presets answer, and your AI app is disconnected.', 'info');
        }
      };
    }

    // The Connect AI panel
    if (this.agentConnectBtn) {
      this.agentConnectBtn.onclick = () => {
        if (!this.isAgentControlMode()) return;
        if (!control.enabled) {
          control.enable();
          this.setConnectDetailsCollapsed(false);
          this.setConnectPanelOpen(true);
          return;
        }
        this.setConnectPanelOpen(this.agentConnectDrawer?.classList.contains('hidden'));
      };
    }
    if (this.agentDisconnectBtn) {
      this.agentDisconnectBtn.onclick = () => {
        const label = appName();
        control.disable();
        this.addGeminiLog(`Disconnected from ${label}. Click Connect AI to reconnect.`, 'info');
      };
    }
    const copy = (text, what) => {
      const done = () => this.addGeminiLog(`Copied ${what}.`, 'info');
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => this.addGeminiLog(`Could not copy; select the ${what} and copy it by hand.`, 'warning'));
      else this.addGeminiLog(`Select the ${what} and copy it by hand.`, 'info');
    };
    if (this.agentConnectCopySetup) this.agentConnectCopySetup.onclick = () => copy(this.agentConnectSetup?.textContent || '', 'the setup command');
    if (this.agentConnectCopyPrompt) this.agentConnectCopyPrompt.onclick = () => copy(this.agentConnectPrompt?.textContent || '', 'the message for your AI app');
    if (this.agentConnectNewCode) {
      this.agentConnectNewCode.onclick = () => {
        control.newCode();
        this.addGeminiLog(`New code: ${control.code}. Any AI app that was connected must connect again with it.`, 'info');
      };
    }

    // Whether the AI app may see the player's view: with each request, and through its screenshot tool
    if (this.geminiViewToggle) {
      this.geminiViewToggle.checked = this.isViewCaptureEnabled();
      this.geminiViewToggle.onchange = () => {
        this.viewCaptureEnabled = this.geminiViewToggle.checked;
        try {
          localStorage.setItem('mc_agent_capture_view', this.viewCaptureEnabled ? '1' : '0');
        } catch {
          // Storage unavailable; the preference just will not persist.
        }
        this.addGeminiLog(
          this.viewCaptureEnabled
            ? 'Your AI app may see screenshots of your view.'
            : 'Screenshots off: your AI app sees the world only as text.',
          'info'
        );
      };
    }

    // Image paste (Ctrl+V) listener
    window.addEventListener('paste', (e) => {
      if (!this.geminiModal || this.geminiModal.classList.contains('hidden')) return;
      const items = (e.clipboardData || window.clipboardData)?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            this.handleAttachedImageFile(file);
            break;
          }
        }
      }
    });

    // Drag & Drop onto the terminal card
    if (this.geminiTerminalCard) {
      this.geminiTerminalCard.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.geminiTerminalCard.classList.add('drag-over');
      });
      this.geminiTerminalCard.addEventListener('dragleave', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.geminiTerminalCard.classList.remove('drag-over');
      });
      this.geminiTerminalCard.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.geminiTerminalCard.classList.remove('drag-over');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          const file = e.dataTransfer.files[0];
          if (file.type && file.type.startsWith('image/')) {
            this.handleAttachedImageFile(file);
          }
        }
      });
    }

    // Attach button click & hidden file input
    if (this.geminiAttachBtn && this.geminiFileInput) {
      this.geminiAttachBtn.onclick = () => {
        this.geminiFileInput.click();
      };
      this.geminiFileInput.onchange = () => {
        if (this.geminiFileInput.files && this.geminiFileInput.files[0]) {
          this.handleAttachedImageFile(this.geminiFileInput.files[0]);
          this.geminiFileInput.value = '';
        }
      };
    }

    // Remove image button
    if (this.geminiImageRemoveBtn) {
      this.geminiImageRemoveBtn.onclick = () => {
        this.clearAttachedImage();
      };
    }

    // Form submit: to the player's AI app when one is connected, otherwise to the offline presets
    if (this.geminiForm) {
      this.geminiForm.onsubmit = (e) => {
        e.preventDefault();
        const prompt = this.geminiPromptInput.value.trim();
        const image = this.currentAttachedImage;
        if (!prompt && !image) return;
        const effectivePrompt = prompt || (image ? 'Reconstruct this image in 3D Minecraft voxels' : '');

        if (this.isAgentControlMode()) {
          if (!control.connected) {
            this.addGeminiLog('Your AI app is not connected yet. Follow the steps in 🔌 Connect AI, or switch Offline Mode on to use the built-in presets.', 'warning');
            this.setConnectPanelOpen(true);
            return;
          }
          // The view is captured now, before the world moves on.
          const images = [];
          const view = this.captureCurrentView();
          if (view?.base64) images.push({ mimeType: view.mimeType || 'image/jpeg', data: view.base64 });
          if (image?.base64) images.push({ mimeType: image.mimeType || 'image/png', data: image.base64 });
          if (!control.sendPlayerMessage(effectivePrompt, images)) {
            this.addGeminiLog('Could not reach your AI app just now. Try again in a moment.', 'warning');
            return;
          }
          this.geminiPromptInput.value = '';
          this.clearAttachedImage();
          geminiAgent.conversationHistory?.push({ role: 'user', text: effectivePrompt, timestamp: Date.now() });
          this.addGeminiLog(`You → ${appName()}: ${effectivePrompt}${images.length ? ` (with ${images.length} image${images.length > 1 ? 's' : ''})` : ''}`, 'prompt');
          tracker.start(effectivePrompt);
          // The steps are not needed while a request runs; the log and the world get the room.
          this.setConnectDetailsCollapsed(true);
          return;
        }

        this.geminiPromptInput.value = '';
        this.clearAttachedImage();
        geminiAgent.executePrompt(effectivePrompt, image, {});
      };
    }

    if (this.geminiCloseBtn) {
      this.geminiCloseBtn.onclick = () => {
        this.closeGeminiTerminal();
      };
    }
  }

  /** Whether the AI app may see the player's view (the Connect AI checkbox). */
  isViewCaptureEnabled() {
    if (typeof this.viewCaptureEnabled === 'boolean') return this.viewCaptureEnabled;
    try {
      const stored = localStorage.getItem('mc_agent_capture_view');
      this.viewCaptureEnabled = stored === null ? true : stored === '1';
    } catch {
      this.viewCaptureEnabled = true;
    }
    return this.viewCaptureEnabled;
  }

  /** Ask the game for a framed screenshot; returns null when unavailable or not allowed. */
  captureCurrentView() {
    const agent = this.geminiAgent;
    if (!agent || !this.isViewCaptureEnabled()) return null;
    const provider = agent.viewCaptureProvider || this.viewCaptureProvider;
    if (typeof provider !== 'function') return null;
    try {
      return provider() || null;
    } catch (err) {
      console.warn('Current-view capture failed:', err);
      return null;
    }
  }

  handleAttachedImageFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const base64 = dataUrl.split(',')[1] || '';
      this.currentAttachedImage = {
        name: file.name || 'Pasted Image',
        mimeType: file.type || 'image/png',
        size: file.size,
        dataUrl,
        base64
      };

      if (this.geminiImagePreview) {
        this.geminiImagePreview.src = dataUrl;
      }
      if (this.geminiImageBadge) {
        const kb = Math.max(1, Math.round(file.size / 1024));
        this.geminiImageBadge.textContent = `${this.currentAttachedImage.name} (${kb} KB)`;
      }
      if (this.geminiImagePreviewContainer) {
        this.geminiImagePreviewContainer.classList.remove('hidden');
      }

      this.addGeminiLog(`📸 Attached image "${this.currentAttachedImage.name}". It will be sent with your next request.`, 'info');
      if (this.geminiPromptInput) {
        if (!this.geminiPromptInput.value.trim()) {
          this.geminiPromptInput.value = 'Reconstruct this in 3D Minecraft voxels';
        }
        this.geminiPromptInput.focus();
      }
    };
    reader.readAsDataURL(file);
  }

  clearAttachedImage() {
    this.currentAttachedImage = null;
    if (this.geminiImagePreviewContainer) {
      this.geminiImagePreviewContainer.classList.add('hidden');
    }
    if (this.geminiImagePreview) {
      this.geminiImagePreview.src = '';
    }
  }

  addGeminiLog(msg, type = 'info') {
    if (!this.geminiLogFeed) return null;
    const entry = document.createElement('div');
    entry.className = `gemini-log-entry ${type}`;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const timestamp = document.createElement('span');
    timestamp.style.cssText = 'opacity:0.4; font-size:11px; margin-right:6px;';
    timestamp.textContent = `[${time}]`;
    entry.append(timestamp, document.createTextNode(` ${msg}`));

    this.geminiLogFeed.appendChild(entry);
    this.geminiLogFeed.scrollTop = this.geminiLogFeed.scrollHeight;
    return entry;
  }

  /**
   * Run a world/map load through the game's progress overlay.
   *
   * Loading a map decompresses every chunk and re-meshes the whole world, which
   * blocks the main thread. The overlay is painted first and then updated between
   * load phases, so the button no longer looks frozen while that happens.
   */
  async runWorldLoad(work, title = 'Loading') {
    if (this.game?.loadMapWithProgress) {
      return this.game.loadMapWithProgress(work, { title });
    }
    return work();
  }
}

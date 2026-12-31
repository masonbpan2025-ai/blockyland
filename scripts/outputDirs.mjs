// Where generated things go: outputs/<theme>/<name>, grouped by what they belong to, so the folder stays readable as
// films, runs and tools pile up. Every script that writes under outputs/ takes its folder from outputDir(). Nothing
// under outputs/ is ever committed or deployed (docs/SHIPPING.md, "Commit, push and deploy").
//
//   outputs/iron-door/         Room 309: The Iron Door: renders, clips, comic, voices, key frames, fight probes
//   outputs/warring-states/    the Warring States series: renders, clips, checks, key frames
//   outputs/broken-blocks/     The Age of Broken Blocks series: one folder per episode (renders, comics, checks,
//                              voices; EPISODES below) and common/ for what every episode shares (cast designs)
//   outputs/agent-arena/       Agent Arena films and their renders, Bed Wars layouts
//   outputs/agent-expedition/  the replication films (Agent Expedition) and the Horizon runs and renders
//   outputs/civ/               1500 Players and the Weddings: renders, key frames, Edge audio
//   outputs/claude-films/      the early Claude films: We'll See, Claude; Stump Claude; Volume Layers
//   outputs/cinema-lab/        the test reel and other experiments of the cinematic renderer
//   outputs/skill-tests/       short films that test one film skill (the finished mp4 goes to film/guides/tests/<SKILL>)
//   outputs/building/          Blocky Builder, building portfolios
//   outputs/agent-control/     live Agent Control sessions, MCP listener captures, agent building plans
//   outputs/references/        study material from elsewhere (a reference fight, its frames and notes)
//   outputs/test-logs/         logs kept from test runs
//   outputs/misc/              anything not matched above (add a theme rather than leave things here)
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/** [theme, test on the name], first match wins (so civ-irondoor-keyframes is Iron Door's, not 1500 Players'). */
export const THEMES = Object.freeze([
  ['iron-door', /^(iron-?door|irondoor|civ-irondoor|fight-probe|fight-tools)/i],
  ['warring-states', /^(warring-states|war-)/i],
  ['broken-blocks', /^(broken-blocks)/i],
  ['references', /^(fight-reference|reference-)/i],
  ['agent-arena', /^(arena-|bedwars-)/i],
  ['agent-expedition', /^(agent-expedition|horizon-|dry\d+-renders)/i],
  ['civ', /^civ-/i],
  ['claude-films', /^(well-see-claude|stump-claude|volume-layers)/i],
  ['cinema-lab', /^(test-reel|mocap)/i],
  ['skill-tests', /^skilltest-/i],
  ['building', /^(blockybuilder|portfolio|ivy_)/i],
  ['agent-control', /^(agent-control|mcp-listener|cottage-stage|design-reference)/i],
  ['test-logs', /\.log$/i],
]);

/** The theme a generated thing belongs to, from its name ('misc' when nothing matches). */
export function themeOf(name) {
  return THEMES.find(([, re]) => re.test(name))?.[0] ?? 'misc';
}

/** A series with several episodes keeps each episode's output in its own folder inside the theme:
 *  outputs/<theme>/<episode folder>/<name>. Things every episode shares (the cast designs) go in <theme>/common by
 *  hand. [theme, test on the name, folder], first match wins. */
export const EPISODES = Object.freeze([
  // The Age of Broken Blocks: broken-blocks-1 (the first cut) and broken-blocks-gemini4 (the redesign) are episode 1
  ['broken-blocks', /^broken-blocks-(1|gemini4)(-|$)/i, 'episode 1 - Ashes of the Oath'],
  ['broken-blocks', /^broken-blocks-(2|ep2|hegemon|honor)(-|$)/i, 'episode 2 - Honor the Emperor'],
  // episode 3 was re-made as The First Hegemon (2026-12-14, pages broken-blocks-ep3-*); the discarded first cut's pages
  // (broken-blocks-3, -cracks) keep to its "(old)" folder, so nothing of the old film mixes with the new one
  ['broken-blocks', /^broken-blocks-ep3(-|$)/i, 'episode 3 - The First Hegemon'],
  ['broken-blocks', /^broken-blocks-ep4(-|$)/i, 'episode 4 - The Exiled Hegemon'],
  ['broken-blocks', /^broken-blocks-ep4a(-|$)/i, 'episode 4a - The Borrowed Road'],
  ['broken-blocks', /^broken-blocks-ep4b(-|$)/i, 'episode 4b - Nineteen Years in the Mud'],
  ['broken-blocks', /^broken-blocks-ep4c(-|$)/i, 'episode 4c - The Exiled Hegemon'],
  ['broken-blocks', /^broken-blocks-ep5(-|$)/i, 'episode 5 - The Western Hegemon'],
  ['broken-blocks', /^broken-blocks-ep6(-|$)/i, 'episode 6 - The Southern Hegemon'],
  ['broken-blocks', /^broken-blocks-ep7(-|$)/i, 'episode 7 - The Brittle Peace'],
  ['broken-blocks', /^broken-blocks-ep8(-|$)/i, 'episode 8 - The Art of War'],
  ['broken-blocks', /^broken-blocks-ep9(-|$)/i, 'episode 9 - The Last Hegemon'],
  ['broken-blocks', /^broken-blocks-ep10(-|$)/i, 'episode 10 - The Wandering Teacher'],
  ['broken-blocks', /^broken-blocks-ep11(-|$)/i, 'episode 11 - The Shattered Giant'],
  ['broken-blocks', /^broken-blocks-ep12(-|$)/i, 'episode 12 - The Wheel of War'],
  ['broken-blocks', /^broken-blocks-ep13(-|$)/i, 'episode 13 - The Iron Law'],
  ['broken-blocks', /^broken-blocks-ep14(-|$)/i, 'episode 14 - War of Tongues'],
  ['broken-blocks', /^broken-blocks-ep15(-|$)/i, 'episode 15 - The General and the Scholar'],
  ['broken-blocks', /^broken-blocks-ep16(-|$)/i, 'episode 16 - The Trap of Cairnfell'],
  ['broken-blocks', /^broken-blocks-ep17(-|$)/i, 'episode 17 - The Stolen Tally'],
  ['broken-blocks', /^broken-blocks-ep18(-|$)/i, 'episode 18 - The Last Shield'],
  ['broken-blocks', /^broken-blocks-ep19(-|$)/i, 'episode 19 - The First Emperor'],
  ['broken-blocks', /^broken-blocks-ep20(-|$)/i, "episode 20 - The Immortal's Shadow"],
  ['broken-blocks', /^broken-blocks-ep21(-|$)/i, 'episode 21 - The Fall of Qin'],
  ['broken-blocks', /^broken-blocks-(3|cracks)(-|$)/i, '(old) episode 3 - Cracks in the Gold'],
]);

/** The episode folder a generated thing belongs in, or '' when it belongs to no episode. */
export function episodeOf(name) {
  const theme = themeOf(name);
  return EPISODES.find(([t, re]) => t === theme && re.test(name))?.[2] ?? '';
}

/** The folder a generated thing goes in: outputs/<theme>/[<episode>/]<name> (absolute). */
export function outputDir(name) {
  return path.join(root, 'outputs', themeOf(name), episodeOf(name), name);
}

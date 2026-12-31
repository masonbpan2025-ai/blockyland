// How a clip's test pictures are drawn (the user, 2026-12-23: film/EPISODE_ORDER.md, "The quality of the test pictures").
//   check  1280x720, one drawing a picture: faces, positions, light, an arm through a body. The default, for speed clips.
//   full   as the export draws: 1920x1080 from 3840x2160, 16 lens samples. For clips made by the full order (battles, fast bodies).
// The episode's PLAN.md says which a clip is: the row "| 7 | ... | **battle** | ..." is full. --full and --check overrule it.
import { readFileSync } from 'node:fs';

/** 'battle', 'speed' or null: what the plan's table says of a clip. */
export function clipProcess(plan, clip) {
  for (const line of plan.split(/\r?\n/)) {
    const cells = line.split('|').map(c => c.trim().replace(/\*/g, '')); if (cells.length < 4 || cells[1] !== String(clip)) continue;
    const kind = cells.slice(2).map(c => /^(battle|speed)\b/.exec(c)?.[1]).find(Boolean); if (kind) return kind;
  }
  return null;
}

/**
 * What to add to the page's address (after `?export...`): '' for full quality.
 * @param {string} script  the calling script's import.meta.url (it stands in <episode>/clips/; the plan is <episode>/PLAN.md)
 * @param {string} page    the clip's page, e.g. broken-blocks-ep7-clip09.html
 */
export function checkQuery(script, page, argv = process.argv) {
  let full = argv.includes('--full');
  if (!full && !argv.includes('--check')) {
    const clip = /clip(\d+)/.exec(page)?.[1]; let plan = ''; try { plan = readFileSync(new URL('../PLAN.md', script), 'utf8'); } catch { /* no plan: a speed clip */ }
    const kind = clip === undefined ? null : clipProcess(plan, Number(clip)); full = kind === 'battle';
    if (plan && clip !== undefined && !kind) console.log(`[quality] PLAN.md does not say "speed" or "battle" for clip ${Number(clip)}: mark it (film/EPISODE_ORDER.md)`);
  }
  console.log(`[quality] ${full ? 'full (the export\'s own)' : 'check (1280x720, one drawing a picture; --full for the export\'s)'}`);
  return full ? '' : '&check&samples=1'; // (samples: a bundle built before `check` existed knows only that)
}

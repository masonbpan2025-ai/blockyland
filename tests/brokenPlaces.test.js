// Episode 2's place index (src/cinema/broken-blocks/episode-2/places.js) is where a builder looks for a place to cut away
// to (film/guides/SKILL_CALLS.md rule 0c). A row that names a builder, a clip, a light or a figure that does not exist
// sends the builder to the wrong place, so every name in it must be found in the file it names. Read from the files, no page.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLACE_INDEX, REALMS, EPISODE1_PLACES } from '../src/cinema/broken-blocks/episode-2/places.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), ep2 = join(root, 'src/cinema/broken-blocks/episode-2'), ep1 = join(root, 'src/cinema/broken-blocks/episode-1');
const read = p => readFileSync(p, 'utf8');
const ownerPath = f => (f.startsWith('episode-1 ') ? join(ep1, f.slice('episode-1 '.length)) : join(ep2, f));
// every light key a clip defines (each clip's sets.js) and episode 1's (its common.js SCENE_LIGHT)
const allLight = read(join(ep1, 'clips/common.js')) + readdirSync(join(ep2, 'clips')).filter(d => existsSync(join(ep2, 'clips', d, 'sets.js'))).map(d => read(join(ep2, 'clips', d, 'sets.js'))).join('\n');

describe('the place index', () => {
  it('names builders that sets.js exports', () => {
    const sets = read(join(ep2, 'sets.js'));
    // (exported as `export const buildGoldport = goldport;` or in a list: `export const buildLuvale = luvale, buildJura = jura`)
    const exported = new Set([...sets.matchAll(/^export (?:const|function) ([^;(]+)/gm)].flatMap(([, list]) => list.split(',').map(x => x.trim().split(/[\s=]/)[0])));
    for (const e of PLACE_INDEX) if (e.build[0] === 'sets.js') assert.ok(exported.has(e.build[1]), `${e.id}: sets.js exports no ${e.build[1]}`);
  });
  it('names owners whose sets.js exists and makes the place (makeSets)', () => {
    for (const e of PLACE_INDEX) { const p = ownerPath(e.owner[0]); assert.ok(existsSync(p), `${e.id}: no ${e.owner[0]}`); assert.ok(/export async function makeSets/.test(read(p)), `${e.id}: ${e.owner[0]} has no makeSets`); }
  });
  it('names light keys that a clip or episode 1 defines', () => {
    // (a key may carry a note after it: 'e2Hall (throne.js defines it)')
    for (const e of PLACE_INDEX) for (const k of e.light.map(l => l.split(/\s/)[0])) assert.ok(new RegExp(`\\b${k}\\b`).test(allLight), `${e.id}: no light ${k}`);
  });
  it('raises episode 1 places by name only, and episode 2 places by an edit', () => {
    for (const e of PLACE_INDEX) for (const p of e.raise?.places ?? []) assert.ok(EPISODE1_PLACES.includes(p), `${e.id}: ${p} is not an episode 1 place`);
  });
});

describe('the realms', () => {
  const cast1 = read(join(ep1, 'brokenCastIndexGemini4.js')), cast2 = read(join(ep2, 'castIndex.js')), flags = read(join(ep1, 'clips/common.js'));
  const has = ([ep, id]) => new RegExp(`[PR]\\('${id}'`).test(ep === 1 ? cast1 : cast2);
  it('names figures that are on the cast pages', () => {
    for (const [name, R] of Object.entries(REALMS)) for (const f of [R.ruler, ...R.aides, R.host?.cast].filter(Boolean)) assert.ok(has(f), `${name}: episode ${f[0]} has no cast entry ${f[1]}`);
  });
  it('flies flags episode 1 made (REALM_FLAGS), or a colour with a band', () => {
    const block = flags.slice(flags.indexOf('export const REALM_FLAGS'), flags.indexOf('};', flags.indexOf('export const REALM_FLAGS')));
    for (const [name, R] of Object.entries(REALMS)) if (typeof R.flag === 'string') assert.ok(new RegExp(`\\b${R.flag}:`).test(block), `${name}: no REALM_FLAGS.${R.flag}`); else if (R.flag) assert.match(R.flag.colour, /^#[0-9a-f]{6}$/);
  });
  it('seats a host only in an episode 1 place with its own land (LAND_PLAN)', () => {
    const plan = flags.slice(flags.indexOf('export const LAND_PLAN'));
    for (const [name, R] of Object.entries(REALMS)) if (R.seat) { assert.ok(EPISODE1_PLACES.includes(R.place), `${name}: ${R.place}`); assert.ok(new RegExp(`\\n  ${R.place}: \\{ biome`).test(plan), `${name}: no land for ${R.place}`); }
  });
});

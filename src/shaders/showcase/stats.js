// The benchmark's arithmetic and the names on the page. Pure: tests/shaderShowcase.test.js.
export const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n & 1 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
export const percentile = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };

/** The order of a round: turned by one each round, so nobody is always first or always follows the same neighbour. */
export const turned = (list, round) => list.map((_, i) => list[(i + round) % list.length]);

/**
 * Rounds of frame times, { entry: [[ms...] a round] }, as rows: the median of the rounds' medians, the slow frames (95 in 100
 * are faster), and the time against `against` worked out round by round, so a busy minute weighs on both alike.
 */
export function benchRows(times, against) {
  const base = (times[against] ?? []).map(median);
  return Object.entries(times).map(([entry, rounds]) => {
    const each = rounds.map(median), ratios = each.map((m, i) => m / base[i]).filter(Number.isFinite);
    return { entry, ms: median(each.filter(Number.isFinite)), slow: percentile(rounds.flat(), .95), ratio: median(ratios), low: Math.min(...ratios), high: Math.max(...ratios), frames: rounds.flat().length };
  });
}

export const SHADER_NAMES = { none: 'No shader', lightweight: 'Lightweight Shader', fable: 'Fable 5.2', opus: 'Opus 5.6' };
export const PACK_MAKERS = { fable: 'Fable 5.2 pack', opus: 'Opus 5.6 pack', 'optimum-realism': 'Optimum Realism' };
export const PACK_KEYS = ['fable-128', 'fable-256', 'fable-512', 'opus-128', 'opus-256', 'opus-512', 'optimum-realism-64'];
/** 'fable-256' as { tag, size }; 'game' as null. */
export function packOf(key) { const m = /^(.+)-(\d+)$/.exec(key); return m ? { tag: m[1], size: Number(m[2]) } : null; }
export function packName(key) { const p = packOf(key); return p ? `${PACK_MAKERS[p.tag] ?? p.tag} ${p.size}` : "The game's own textures"; }
export const hasQuality = tag => tag !== 'none' && tag !== 'lightweight';
export function sideName(side) { return `${SHADER_NAMES[side.shader] ?? side.shader}${hasQuality(side.shader) ? `, ${side.quality}` : ''} · ${packName(side.pack)}`; }
export function hourName(h) { const m = Math.round(h * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }

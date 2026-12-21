// node marchLens.mjs : clip 3's march, where the copies stand against the lens (local coordinates; the nearest heads' distance and their size on the frame)
const base = 'file:///C:/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser/src/cinema/broken-blocks/episode-4/clips/';
const RB = await import(base + 'redwater/battle.js'), { S, MARCH } = await import(base + 'clip03/timeline.js');
const [px, py, pz, lx, ly, lz, fov] = (process.argv[2] ?? '12.4,6.8,.7,-3.4,4.9,66,10').split(',').map(Number);
for (const t of [S.march, (S.march + S.zoltan0) / 2, S.zoltan0]) {
  const rw = MARCH.rw0 + MARCH.rate * (t - S.march), chu = RB.chuColumn(rw).concat(RB.chuTail(rw));
  const f = [lx - px, ly - py, lz - pz], fl = Math.hypot(...f); f.forEach((v, i) => f[i] = v / fl);
  const rows = chu.map(e => { const d = [e.x - px, (e.y ?? 4) + 1.6 - py, e.z - pz], ahead = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; return { e, ahead, px: .5 / (2 * ahead * Math.tan(fov * Math.PI / 360)) * 1080 }; }).filter(r => r.ahead > 0).sort((a, b) => a.ahead - b.ahead);
  const xs = chu.map(e => e.x), zs = chu.map(e => e.z);
  console.log(t.toFixed(2), 'n', chu.length, 'x', Math.min(...xs).toFixed(1), Math.max(...xs).toFixed(1), 'z', Math.min(...zs).toFixed(1), Math.max(...zs).toFixed(1), 'y', chu[0]?.y,
    '| nearest', rows.slice(0, 3).map(r => `${r.ahead.toFixed(1)} m (${r.e.x.toFixed(1)},${r.e.z.toFixed(1)}) head ${r.px.toFixed(0)} px`).join('; '), '| look dist', fl.toFixed(1));
}

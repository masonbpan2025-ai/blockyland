// node battleProbe.mjs : the Redwater battle (redwater/battle.js battle()) in numbers, for clip 5's plan: the fronts, the downs, the rout's mass
const base = 'file:///C:/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser/src/cinema/broken-blocks/episode-4/clips/';
const RB = await import(base + 'redwater/battle.js');
const t0 = Date.now(), B = RB.battle(); console.log('battle', ((Date.now() - t0) / 1000).toFixed(1), 's; PT', JSON.stringify(RB.PT), 'men', B.N, 'downs', B.downs.length);
const side = sd => B.men.filter(m => m.side === sd);
for (const s of [0, 2, 4, 5.8, 7, 9, 11, 13, 15, 16, 17, 19, 21, 24, 28]) {
  const row = sd => { const st = side(sd).map(m => B.state(m.idx, s)), up = st.filter(x => !(x.dead > 0)), zs = up.map(x => x.z), xs = up.map(x => x.x), sp = up.map(x => x.speed);
    const mean = a => a.reduce((p, q) => p + q, 0) / (a.length || 1);
    return `${sd} up ${up.length} z ${Math.min(...zs).toFixed(1)}..${Math.max(...zs).toFixed(1)} mean ${mean(zs).toFixed(1)} x ${mean(xs).toFixed(1)} spd ${mean(sp).toFixed(1)} atk ${up.filter(x => x.attack > 0).length}`; };
  console.log('s', s, '|', row('chu'), '|', row('sor'));
}
const d = B.downs; console.log('downs by side', JSON.stringify(d.reduce((o, x) => (o[x.side] = (o[x.side] ?? 0) + 1, o), {})), 'thrown', d.filter(x => x.thrown).length, 'first', d.slice(0, 5).map(x => `${x.id}@${x.t.toFixed(2)}`).join(' '));

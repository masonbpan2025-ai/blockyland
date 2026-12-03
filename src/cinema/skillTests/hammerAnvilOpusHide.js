// Who of the copies each shot of the Opus build leaves out, decided once for the whole shot (so nobody vanishes or comes
// back inside a shot): its own stand-ins (piece.hide); every copy that comes, on any frame of the shot sampled every two
// frames, within 3 m of the lens, into the lens's cone before the band and `behind` metres past it (a close shot), within
// the piece's `near` ring, or within a body's width of a full figure (or a horse's of a full horse) that the shot poses:
// a copy never runs through a full figure.
import * as T from 'three';

export function hideSets({ CUT, END_OF, pieces, B, WARP, cast, horses, fps = 30, step = 2 }) {
  const F = 1 / fps, D2R = Math.PI / 180, HIDE = {}, report = {};
  const live = (o) => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
  const P = new T.Vector3();
  for (const sh of CUT) {
    const pc = pieces[sh.id], set = new Set(pc.hide ?? []), end = END_OF[sh.id]; HIDE[sh.id] = set; let n0 = set.size;
    for (let t = sh.at; t < end - 1e-6; t += step * F) {
      const s = WARP(t);
      for (const a of cast) a.visible = false; for (const h of horses) h.visible = false;
      try { pc.pose(s, t); } catch { continue; }
      const figs = cast.filter(a => a.visible).map(a => { a.updateMatrixWorld(true); const h = a.hips.getWorldPosition(P.clone()); return [h.x, h.z]; });
      const hz = horses.filter(h => h.visible).map(h => { h.updateMatrixWorld(true); const p = h.getWorldPosition(P.clone()); return [p.x, p.z]; });
      let c = null; if (!pc.big) { try { c = pc.cam(t); } catch { c = null; } }
      const fwd = c ? (() => { const f = c.look.clone().sub(c.pos); f.y = 0; return f; })() : null, dBand = fwd ? fwd.length() : 0; if (fwd) fwd.normalize();
      const rgt = fwd ? new T.Vector3(-fwd.z, 0, fwd.x) : null, tanH = c ? Math.tan(c.fov * D2R / 2) * 16 / 9 : 0;
      const ring = pc.near ? (pc.near.fig ? (() => { pc.near.fig.updateMatrixWorld(true); const p = pc.near.fig.getWorldPosition(P.clone()); return [p.x, p.z, pc.near.r]; })() : pc.near.at ? [pc.near.at[0], pc.near.at[1], pc.near.r] : null) : null;
      for (const m of B.men) {
        if (set.has(m.id)) continue;
        const horse = m.kind === 'horse', w = horse ? B.horseOf(m.idx, s) : B.where(m.idx, s), st = B.state(m.idx, s);
        const pts = [[w.x, w.z]]; if (horse && !w.ridden) { const r = B.where(m.idx, s); pts.push([r.x, r.z]); }
        let out = false;
        for (const [x, z] of pts) {
          if (c) { const dx = x - c.pos.x, dz = z - c.pos.z, dep = dx * fwd.x + dz * fwd.z, lat = dx * rgt.x + dz * rgt.z; if (dx * dx + dz * dz < 9 || (dep > -.5 && dep < dBand + (pc.behind ?? 8) && Math.abs(lat) < dep * tanH + 1.2)) out = true; }
          if (ring && !pc.big && (x - ring[0]) ** 2 + (z - ring[1]) ** 2 < ring[2] * ring[2]) out = true;
          const body = horse ? 1.6 : .9; for (const [fx, fz] of figs) if ((x - fx) ** 2 + (z - fz) ** 2 < body * body) out = true;
          const hb = horse ? 2.4 : 1.4; for (const [fx, fz] of hz) if ((x - fx) ** 2 + (z - fz) ** 2 < hb * hb) out = true;
          if (st.dead > .5 && !out) continue;
        }
        if (out) set.add(m.id);
      }
    }
    report[sh.id] = { own: n0, all: set.size };
  }
  for (const a of cast) a.visible = false; for (const h of horses) h.visible = false;
  return { HIDE, report };
}

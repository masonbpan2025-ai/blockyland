// B3 crew-2: the closed sword-fight test's acts (swordFightMoves.js, createMoves) played for two named figures on a
// shot's field (R08-R10). The test solves its stands and contacts at its own origin; once it has, every pose and every
// lens is carried to this shot's place by one rotation th and a shift (ox, oz). The clocks: the test's time is s - off.
import { createMoves } from '../../swordFightMoves.js';

/**
 * SETUP ONLY. cfg: { q, r (cast names: Qi fighter, raider), th, ox, oz, off, scene ('duel' | 'shield' | 'down'),
 * act5Step, board (Balin keeps his board) }. Returns the pair's state: st.MV (the test's kit), st.on.
 */
export function setupPair(ctx, cfg) {
  const st = { cfg, on: false, c: Math.cos(cfg.th), s: Math.sin(cfg.th) };
  const Q = ctx.cast[cfg.q];
  const pose = (fig, w, t, k) => {
    const name = fig === Q ? cfg.q : cfg.r;
    if (st.on) { const [x, z] = st.toField(w.x, w.z); ctx.act(name, { ...w, x, z, yaw: (w.yaw ?? 0) + cfg.th }, t, k); }
    else ctx.act(name, w, t, k);
  };
  st.toField = (x, z) => [cfg.ox + x * st.c + z * st.s, cfg.oz - x * st.s + z * st.c];
  st.MV = createMoves({ balin: Q, raider: ctx.cast[cfg.r] }, { GY: ctx.GY, pose, act5Step: !!cfg.act5Step });
  st.on = true;
  return st;
}

/** A frame of the pair: its shield shown or not (Balin's board), then the test's scene at the test's time for battle time s. */
export function framePair(ctx, st, s) {
  const { cfg } = st;
  const board = ctx.cast[cfg.q].props.shield;
  if (board) board.visible = !!cfg.board;
  st.MV.direct[cfg.scene](st.MV.warp.film(s - cfg.off));
}

/** A camera of the test (plan time t in, test time through `cam`), carried to this shot's field, its own lens dropped. */
export function fieldCam(ctx, st, c) {
  const [px, pz] = st.toField(c.pos.x, c.pos.z), [lx, lz] = st.toField(c.look.x, c.look.z);
  const { lens, ...rest } = c;
  return { ...rest, pos: ctx.v(px, c.pos.y, pz), look: ctx.v(lx, c.look.y, lz) };
}

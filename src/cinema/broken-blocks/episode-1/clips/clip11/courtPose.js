import { MathUtils } from 'three';

export function chairRise(actor, t, { start, end, seat = .51 }) {
  const rise = MathUtils.smoothstep(t, start, end);
  const brace = MathUtils.smoothstep(t, start - .2, start + .15);
  const thigh = 1.5 * (1 - rise), knee = thigh + .23 * Math.sin(Math.PI * rise);
  const scale = actor.baseScale ?? actor.scale.x;
  const upper = actor.legLen * actor.legJoint * scale;
  const lower = actor.legLen * (1 - actor.legJoint) * scale;
  const standingHip = (actor.legLen + (actor.spec.hipLift ?? 0)) * scale;
  const reachAtSeat = upper * Math.cos(1.5) + lower;
  const reach = upper * Math.cos(thigh) + lower * Math.cos(thigh - knee);
  const hipY = MathUtils.lerp(seat, standingHip, (reach - reachAtSeat) / (upper + lower - reachAtSeat));
  const footZ = upper * Math.sin(thigh) + lower * Math.sin(thigh - knee);
  return {
    legL: thigh, legR: thigh, kneeL: knee, kneeR: knee,
    crouch: Math.max(0, standingHip - hipY),
    advance: upper * Math.sin(1.5) - footZ,
    lean: .31 * brace * (1 - MathUtils.smoothstep(t, start + .25, end + .02)),
  };
}

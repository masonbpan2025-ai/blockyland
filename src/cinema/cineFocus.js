// Which face the lens focuses on (the look rig's `shots`, cineLook.js).
//
// The rule (CAMERA_SHOTS, cinematic-look, B-36): the lens is focused on the eyes of the shot's subject, and one face shown is sharp.
// The subject's face can be HIDDEN: an over-the-shoulder single whose lens stands in line with the other figure puts that figure's head
// between the lens and the subject's, and the picture shows the NEAR face, big, while the lens is focused on the face behind it (episode 2,
// clip 4's `bors2`: Bors's face filled the frame, soft, Haldor's eyes behind it sharp and unseen: B-49, the user: "if you are just showing
// one face, this face should be in focus"). So the focus goes to the face the picture shows: the subject's eyes, unless another head
// covers them, and then the nearest head that does.
//
//   headCovering(cam, eyes, heads) -> the head (of { at: head centre, r: its radius } ) nearest the lens that covers the eyes, or null.
// A head covers the eyes when it is nearer the lens than the eyes by more than its own radius' half, and the line from the lens to the
// eyes passes within `cover` (0.8) of its radius of its centre. A head at the picture's edge (the line passes outside) does not.
export const COVER = .8;

/** cam, eyes: {x,y,z}. heads: [{ at: {x,y,z}, r, ref }]. Returns the covering head nearest the lens, or null. */
export function headCovering(cam, eyes, heads, cover = COVER) {
  const dx = eyes.x - cam.x, dy = eyes.y - cam.y, dz = eyes.z - cam.z, len = Math.hypot(dx, dy, dz) || 1;
  let best = null, bestT = Infinity;
  for (const h of heads) {
    const px = h.at.x - cam.x, py = h.at.y - cam.y, pz = h.at.z - cam.z;
    const t = (px * dx + py * dy + pz * dz) / len;                     // along the line, from the lens
    if (t <= 0 || t >= len - h.r * .5) continue;                       // behind the lens, or not nearer than the eyes
    const qx = px - dx / len * t, qy = py - dy / len * t, qz = pz - dz / len * t;
    if (Math.hypot(qx, qy, qz) <= h.r * cover && t < bestT) { best = h; bestT = t; }
  }
  return best;
}

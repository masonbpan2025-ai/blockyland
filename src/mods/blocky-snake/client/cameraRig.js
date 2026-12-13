// The three ways of watching the snake, and the steering that goes with each. Pure (no three.js), so the rules are
// unit-tested (tests/blockySnake.test.js) and the renderer only applies them.
//
//   top    -- straight down on the whole board; a key names a direction on the screen (the classic game).
//   third  -- a chase camera behind and above the head, turning with it.
//   first  -- from the head itself, looking where it goes.
//
// Behind or inside the head, "up" on the screen is wherever the snake is heading, so the keys steer RELATIVE to the
// heading: left and right turn a quarter, forward goes on (and starts a waiting snake), back does nothing.

export const VIEWS = Object.freeze(['top', 'third', 'first']);
export const VIEW_LABELS = Object.freeze({ top: 'Top', third: '3rd Person', first: '1st Person' });

export function nextView(view) {
  const i = VIEWS.indexOf(view);
  return VIEWS[(i + 1) % VIEWS.length];
}

// Seen from above with +z (board rows) running down the screen, clockwise is right -> down -> left -> up.
const LEFT_OF = Object.freeze({ right: 'up', up: 'left', left: 'down', down: 'right' });
const RIGHT_OF = Object.freeze({ right: 'down', down: 'left', left: 'up', up: 'right' });

/** Where the snake will be heading once its queued turns are made: the last queued turn, else its direction. */
export function headingOf(state) {
  return state?.queue?.length ? state.queue[state.queue.length - 1] : state?.dir ?? 'right';
}

/**
 * The board direction a steering key asks for, or null for none.
 * @param {'top'|'third'|'first'} view
 * @param {'up'|'down'|'left'|'right'} key the arrow (or WASD) pressed
 * @param {'up'|'down'|'left'|'right'} heading from `headingOf`
 */
export function steerFor(view, key, heading) {
  if (view !== 'third' && view !== 'first') return key;
  if (key === 'left') return LEFT_OF[heading] ?? null;
  if (key === 'right') return RIGHT_OF[heading] ?? null;
  if (key === 'up') return heading;
  return null;
}

/**
 * Where the camera stands and what it looks at, for a head at `head` (its base, in world units) heading `yaw`
 * (three.js yaw about +y: forward is (cos yaw, 0, -sin yaw)).
 */
export function viewPose(view, head, yaw) {
  const fx = Math.cos(yaw), fz = -Math.sin(yaw);
  if (view === 'first') {
    // Just above the eyes (the skull is 0.66 tall), looking ahead and a little down at the grass.
    return {
      eye: [head.x + fx * 0.3, head.y + 0.62, head.z + fz * 0.3],
      target: [head.x + fx * 6, head.y + 0.1, head.z + fz * 6],
      fov: 78,
    };
  }
  // Behind and above, high enough to clear the 2-block wall and see the apple over the snake's own body.
  return {
    eye: [head.x - fx * 4.4, head.y + 3.1, head.z - fz * 4.4],
    target: [head.x + fx * 2.6, head.y + 0.2, head.z + fz * 2.6],
    fov: 60,
  };
}

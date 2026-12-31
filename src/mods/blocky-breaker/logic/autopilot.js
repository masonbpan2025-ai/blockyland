// A player made of arithmetic: it plays behind the menu, and the tests use it to show each stage can be finished.

import { FIELD } from './stages.js';
import { BALL_RADIUS, PADDLE } from './world.js';

/** Where a ball coming down will be when it reaches the paddle, folded back at the side walls. Blocks are ignored. */
export function landingX(ball) {
  if (ball.vy >= 0) return null;
  const low = BALL_RADIUS, span = FIELD.width - 2 * BALL_RADIUS;
  const reach = ball.x + ball.vx * ((ball.y - PADDLE.y) / -ball.vy) - low;
  const folded = ((reach % (2 * span)) + 2 * span) % (2 * span);
  return low + (folded > span ? 2 * span - folded : folded);
}

/** Where to put the paddle now. It catches off centre, by a part that keeps changing, so the ball goes everywhere. */
export function autopilotTarget(state) {
  const coming = state.balls.filter(b => b.vy < 0).sort((a, b) => (a.y - PADDLE.y) / -a.vy - (b.y - PADDLE.y) / -b.vy)[0];
  if (!coming) return state.balls[0]?.x ?? FIELD.width / 2;
  return landingX(coming) + Math.sin(state.broken * 1.7 + coming.hits * 2.3) * state.paddle.width * 0.38;
}

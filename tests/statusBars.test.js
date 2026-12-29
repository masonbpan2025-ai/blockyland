// The health and hunger bars (statusBars.js): each Inspector case, the colours in the sheet itself, and the icons' places.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { inflateSync } from 'node:zlib';
import { HEARTS, FOOD, StatusBars, drawBar } from '../src/statusBars.js';
import { statusBarScenarios } from '../src/statusBarScenarios.js';

for (const s of statusBarScenarios()) test(`Player Inspector: ${s.title}`, () => { const r = s.run(); assert.ok(r.ok, r.detail); });

/** The sheet's pixels: an 8-bit RGBA PNG. */
function sheet() {
  const png = fs.readFileSync(new URL('../public/assets/gui/icons.png', import.meta.url)), data = [];
  for (let p = 8; p < png.length;) { const n = png.readUInt32BE(p); if (png.toString('latin1', p + 4, p + 8) === 'IDAT') data.push(png.subarray(p + 8, p + 8 + n)); p += 12 + n; }
  const raw = inflateSync(Buffer.concat(data)), row = 1024, out = Buffer.alloc(row * 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < row; x++) {
    const a = x > 3 ? out[y * row + x - 4] : 0, b = y ? out[(y - 1) * row + x] : 0, c = x > 3 && y ? out[(y - 1) * row + x - 4] : 0;
    const q = a + b - c, [pa, pb, pc] = [Math.abs(q - a), Math.abs(q - b), Math.abs(q - c)];
    out[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][raw[y * (row + 1)]];
  }
  return ([u, v]) => { let n = 0; const sum = [0, 0, 0]; for (let y = v; y < v + 9; y++) for (let x = u; x < u + 9; x++) { const i = y * row + x * 4; if (out[i + 3]) { n++; for (let k = 0; k < 3; k++) sum[k] += out[i + k]; } } return { n, rgb: sum.map((s) => s / n) }; };
}

test('the colours: red, yellowish for Poison, black for Wither, green for Hunger', () => {
  const at = sheet();
  const [r, g, b] = at(HEARTS.normal.full).rgb;
  assert.ok(r > 200 && g < 60 && b < 60, 'red');
  const poison = at(HEARTS.poison.full).rgb;
  assert.ok(poison[0] > 100 && poison[1] > 100 && poison[2] < 60, 'yellowish');
  assert.ok(at(HEARTS.wither.full).rgb.every((c) => c < 60), 'black');
  const place = at(FOOD.hunger.empty).rgb;
  assert.ok(place[1] > place[0] + 20 && place[1] > place[2] + 20, 'green places');
  assert.ok(at(FOOD.hunger.full).rgb[0] < at(FOOD.normal.full).rgb[0] - 30, 'and drumsticks less red');
  assert.equal(at([200, 200]).n, 0, 'an unused layer shows nothing');
});

test('a bar is drawn from the sheet at twice its size, and time stands still at dt 0', () => {
  const bars = new StatusBars(() => 0.99), player = { health: 3, maxHealth: 20, hunger: 20, saturation: 5 };
  const first = JSON.stringify(bars.look(player));
  bars.advance(0);
  assert.equal(JSON.stringify(bars.look(player)), first);
  const el = { children: Array.from({ length: 10 }, () => ({ style: {} })) };
  drawBar(el, bars.look(player).hearts);
  assert.equal(el.children[0].style.backgroundPosition, '-104px 0px, -32px 0px, -400px -400px');
  assert.equal(el.children[0].style.transform, 'translateY(2px)');
});

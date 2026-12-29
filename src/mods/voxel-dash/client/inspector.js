// The Dash Inspector page (voxel-dash-inspector.html): Voxel Dash itself, played on the right, with the cases of
// inspectorCases.js on the left. A case clicked is shown in the running game; "Run showcase" shows and checks them all.
import { createDashView } from './view.js';
import { dashCases } from './inspectorCases.js';

const $ = (id) => document.getElementById(id);
const view = createDashView({ game: null, extend() {}, onDispose() {}, loader: { closeWorld() {} } });
document.querySelector('[data-game-mod="voxel_dash"]').style.left = `${$('side').offsetWidth}px`;
let last = performance.now();
requestAnimationFrame(function frame(now) { view.update(Math.max(0, (now - last) / 1000)); last = now; view.render(); requestAnimationFrame(frame); });

const cases = dashCases();
function item(c) {
  const li = document.createElement('li'), title = document.createElement('div'), rule = document.createElement('q'), detail = document.createElement('pre');
  title.textContent = c.title; rule.textContent = c.rule; li.append(title, rule, detail); li.tabIndex = 0; li.dataset.id = c.id;
  li.onclick = () => show(c);
  $('results').append(li);
  return { c, li, title, detail };
}
const items = cases.map(item);
function show(c) { for (const i of items) i.li.classList.toggle('current', i.c === c); c.show(view.game); }
function check({ c, li, title, detail }) {
  let result; try { result = c.check(); } catch (error) { result = { ok: false, detail: error.message }; }
  li.classList.toggle('ok', result.ok); li.classList.toggle('fail', !result.ok);
  title.textContent = `${result.ok ? '✓' : '✗'} ${c.title}`; detail.textContent = result.detail;
  return result.ok;
}
let running = false;
$('run').onclick = async () => {
  if (running) return; running = true; $('run').disabled = true; $('status').className = '';
  let passed = 0;
  for (const [n, i] of items.entries()) { $('status').textContent = `Showing ${n + 1}/${items.length}: ${i.c.title}`; show(i.c); i.li.scrollIntoView({ block: 'nearest' }); if (check(i)) passed++; await new Promise((r) => setTimeout(r, 3200)); }
  $('status').textContent = `${passed}/${items.length} cases pass.`; $('status').className = passed === items.length ? 'pass' : 'fail';
  running = false; $('run').disabled = false;
};
window.__dashInspector = { view, cases };

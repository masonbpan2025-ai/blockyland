import { PROFESSIONS, VILLAGER_LEVELS, executeTrade, restockVillager, randomProfession, initVillagerEconomy, tradeUntilLevelUp, villagerCanTrade } from './villagerEconomy.js';
import { VILLAGER_TYPES, dressVillager } from './villagerAppearance.js';

/** The Mob Inspector's villager panel: give it a job, trade with it for free, and see its offers grow. */
export function installVillagerInspector(session, log, updateReadout = () => {}) {
  const panel = document.createElement('section');
  panel.id = 'villager-controls';
  panel.innerHTML = `<label for="vi-job">Villager job</label><select id="vi-job"><option value="unemployed">Unemployed</option><option value="nitwit">Nitwit</option>${Object.values(PROFESSIONS).map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select>
<label for="vi-type">Biome outfit</label><select id="vi-type">${VILLAGER_TYPES.map((t) => `<option value="${t}">${t[0].toUpperCase()}${t.slice(1)}</option>`).join('')}</select>
<label for="vi-badge">Trading level (badge)</label><select id="vi-badge">${VILLAGER_LEVELS.map((l) => `<option value="${l.level}">${l.title}: ${l.badge.toLowerCase()}</option>`).join('')}</select>
<label><input type="checkbox" id="vi-baby"> Baby</label>
<div class="row"><button id="vi-random">Random job</button><button id="vi-trade">Trade once</button><button id="vi-level">Trade to next level</button></div>
<label id="vi-title"></label><pre id="vi-offers" style="white-space:pre-wrap;font:12px monospace;margin:0"></pre><p>Trades are free here, and it restocks when sold out.</p>`;
  document.getElementById('mode').parentElement.insertBefore(panel, document.querySelector('label[for="mode"]'));
  const $ = (id) => panel.querySelector(id);
  const side = (s) => `${s.count} ${s.name ?? s.id}`;
  const title = (v) => VILLAGER_LEVELS.find((l) => l.level === v.level)?.title;

  const refresh = () => {
    const v = session.mob;
    panel.hidden = v?.type !== 'villager';
    if (panel.hidden) return;
    dressVillager(session.manager, v);
    $('#vi-type').value = v.villagerType;
    $('#vi-badge').value = v.level;
    $('#vi-badge').disabled = !PROFESSIONS[v.profession] || !!v.isBaby;
    $('#vi-baby').checked = !!v.isBaby;
    const next = VILLAGER_LEVELS.find((l) => l.level === v.level + 1), can = villagerCanTrade(v);
    $('#vi-job').value = v.profession;
    $('#vi-trade').disabled = !can;
    $('#vi-level').disabled = !can || !next;
    $('#vi-title').textContent = can ? `${title(v)} ${PROFESSIONS[v.profession].name}: ${v.xp}${next ? ` / ${next.xpRequired}` : ''} XP` : 'No job, so nothing to trade';
    $('#vi-offers').textContent = v.trades.map((t) => `L${t.level} ${side(t.cost)}${t.cost2 ? ` + ${side(t.cost2)}` : ''} -> ${side(t.reward)} (${t.maxUses - t.uses} left)`).join('\n');
    updateReadout();
  };
  const setJob = (job) => {
    initVillagerEconomy(session.mob, job);
    session.mob.jobAssigned = !!PROFESSIONS[job];
    log(`Job: ${job}`);
    refresh();
  };
  const levelled = (before) => { if (session.mob.level > before) log(`Level up: ${title(session.mob)}, ${session.mob.trades.length} offers`); refresh(); };

  $('#vi-job').onchange = (e) => setJob(e.target.value);
  $('#vi-type').onchange = (e) => { session.mob.villagerType = e.target.value; refresh(); };
  $('#vi-baby').onchange = (e) => { session.mob.isBaby = e.target.checked; refresh(); };
  $('#vi-badge').onchange = (e) => {
    // Up by trading, as in the game; down by starting the job again.
    const wanted = Number(e.target.value);
    if (wanted < session.mob.level) { initVillagerEconomy(session.mob, session.mob.profession); }
    while (session.mob.level < wanted && tradeUntilLevelUp(session.mob, session.inventory)) ;
    refresh();
  };
  $('#vi-random').onclick = () => setJob(randomProfession());
  $('#vi-trade').onclick = () => {
    const v = session.mob, before = v.level;
    if (!v.trades.some((t) => t.uses < t.maxUses)) restockVillager(v, { force: true });
    executeTrade(v.trades.find((t) => t.uses < t.maxUses), v, session.inventory, null, { isCreative: true });
    levelled(before);
  };
  $('#vi-level').onclick = () => { const before = session.mob.level; tradeUntilLevelUp(session.mob, session.inventory); levelled(before); };
  for (const [id, event] of [['mob', 'change'], ['reset', 'click'], ['content-source', 'change'], ['showcase-stop', 'click']]) document.getElementById(id).addEventListener(event, refresh);
  refresh();
}

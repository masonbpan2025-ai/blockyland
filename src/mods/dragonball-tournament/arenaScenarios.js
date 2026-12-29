// The center arena's rules as Inspector test cases, on Jackie Chun's page (he is who is fought there): any attack, the
// dodge roll, and no block placed. They ask the real rules (arenas.js) about a player put in each place.
import { ArenaRules, ARENA_MOVES } from './arenas.js';

const ATTACKS_AND_DODGE = ['punch', 'kamehameha', 'genki_dama', 'roll'];
const NAMES = { punch: 'punch', kamehameha: 'Kamehameha', genki_dama: 'Genki Dama', roll: 'dodge roll', place: 'placing blocks' };
const names = (moves) => moves.map((m) => NAMES[m]).join(', ') || 'nothing';

/** The rules for a player standing at (x, y, z), in a match or not. */
function rulesAt([x, y, z], fighting = false) {
  return new ArenaRules({
    tournament: { isTournamentMap: true, state: fighting ? 'FIGHTING' : 'IDLE' },
    player: { position: { x, y, z } }, world: { getVoxel: () => 0 },
  });
}

const STAGE = [0, 24, 0], COURTYARD = [0, 21, 20];
const allowed = (rules) => ATTACKS_AND_DODGE.filter((move) => rules.canUseMove(move));
/** How many of the cells over the 16 x 16 stage, four blocks high, a block may go in. */
function openCells(rules) {
  let open = 0;
  for (let x = -8; x < 8; x++) for (let z = -8; z < 8; z++) for (let y = 24; y < 28; y++) open += rules.canPlaceBlock(x, y, z);
  return open;
}

export function centerArenaScenarios() {
  const rule = (id, label, check) => ({ id, label, duration: 0.1, setup() {}, check });
  return [
    rule('center_arena_attacks', 'Center arena: any attack and dodging are allowed, in a match and out of one', (s) => {
      const match = allowed(rulesAt(STAGE, true)), before = allowed(rulesAt(STAGE));
      s.checkDetail = `in a match: ${names(match)}; before it: ${names(before)}`;
      return match.length === 4 && before.length === 4;
    }),
    rule('center_arena_no_blocks', 'Center arena: no block can be placed, in a match or out of one', (s) => {
      const match = openCells(rulesAt(STAGE, true)), before = openCells(rulesAt(STAGE));
      s.checkDetail = `of 1,024 cells, open in a match: ${match}; before it: ${before}`;
      return match === 0 && before === 0;
    }),
    rule('center_arena_from_beside', 'Center arena: nor from the courtyard beside it, where blocks may be placed', (s) => {
      const rules = rulesAt(COURTYARD), open = openCells(rules), courtyard = rules.canPlaceBlock(0, 21, 22);
      s.checkDetail = `onto the stage: ${open} cells; in the courtyard: ${courtyard ? 'allowed' : 'refused'}`;
      return open === 0 && courtyard;
    }),
    rule('training_arenas_unchanged', 'The training arenas still allow only their own moves', (s) => {
      const places = { punching: [45, 21, 0], kamehameha: [-40, 21, 0], genki_dama: [0, 19, -45], parkour: [0, 22, 45] };
      const got = Object.entries(places).map(([arena, at]) => {
        const rules = rulesAt(at);
        return [arena, [...ATTACKS_AND_DODGE, 'place'].filter((move) => rules.canUseMove(move))];
      });
      s.checkDetail = got.map(([arena, moves]) => `${arena}: ${names(moves)}`).join('; ');
      return got.every(([arena, moves]) => moves.length === ARENA_MOVES[arena].length && moves.every((m) => ARENA_MOVES[arena].includes(m)));
    }),
  ];
}

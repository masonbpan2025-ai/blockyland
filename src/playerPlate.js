// What stands over each player's head in the Player Inspector's comparisons: whether it is the control or the
// experimental player, what is different about it, and its own health and hunger, with the game's own icons
// (statusBars.js).

/** The two players' roles, the view's own player first: it is the experimental one unless `compare.control` is 'with'. */
export const playerRoles = (compare) => (compare?.control === 'with' ? ['Control player', 'Experimental player'] : ['Experimental player', 'Control player']);
/** A view whose own player is the control: the usual case, beside the unusual one. */
export const controlFirst = (view) => ({ ...view, compare: { ...view.compare, control: 'with' } });

const SCALE = 8, STEP = 8 * SCALE, ICON = 9 * SCALE, PAD = 18, LINE = 54;
export const PLATE_WIDTH = 9 * STEP + ICON + 2 * PAD;
const heartRows = (look) => Math.ceil(look.hearts.length / 10);
/** How high a plate is: two lines of words, the hearts (ten a row) and the food; the words alone without a `look`. */
export const plateHeight = (look) => 2 * PAD + 2 * LINE + (look ? (heartRows(look) + 1) * (ICON + 4) : 0);

/** Draw it. `look` is StatusBars.look's, null for a Creative player, who has no bars; `sheet` the icons' picture (gui/icons.png), or null while it loads. */
export function drawPlate(c, { role, label, look, sheet = null }) {
  const height = plateHeight(look), rows = look ? heartRows(look) : 0, sheetScale = sheet ? sheet.width / 256 : 1;
  c.clearRect(0, 0, PLATE_WIDTH, height);
  c.fillStyle = '#152030cc';
  c.fillRect(0, 0, PLATE_WIDTH, height);
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.font = 'bold 44px system-ui';
  c.fillStyle = role.startsWith('Control') ? '#9fc6ea' : '#ffe08a';
  c.fillText(role, PLATE_WIDTH / 2, PAD + LINE / 2, PLATE_WIDTH - 2 * PAD);
  c.fillStyle = '#ffffff';
  c.fillText(label, PLATE_WIDTH / 2, PAD + LINE * 1.5, PLATE_WIDTH - 2 * PAD);
  if (!sheet || !look) return;
  c.imageSmoothingEnabled = false;
  // The first layer of an icon is its top one.
  const icon = ({ layers, dy }, x, y) => { for (const [u, v] of [...layers].reverse()) c.drawImage(sheet, u * sheetScale, v * sheetScale, 9 * sheetScale, 9 * sheetScale, x, y + dy * SCALE / 2, ICON, ICON); };
  const top = PAD + 2 * LINE;
  look.hearts.forEach((heart, i) => icon(heart, PAD + (i % 10) * STEP, top + (rows - 1 - Math.floor(i / 10)) * (ICON + 4)));
  look.food.forEach((food, i) => icon(food, PAD + (9 - i) * STEP, top + rows * (ICON + 4)));
}

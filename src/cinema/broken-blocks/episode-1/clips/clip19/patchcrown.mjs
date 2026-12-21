import fs from 'node:fs';
const f = 'src/cinema/broken-blocks/episode-1/clips/clip19.js'; let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('missing ' + a.slice(0, 70)); s = s.replace(a, b); };
rep(`import * as K from './common.js';`, `import * as K from './common.js';\nimport { laurelCrown } from '../../../brokenCastGemini4.js';`);
rep(`fig('princeIlian', 'ilian')`, `fig('emperorIlian', 'ilian')`);
rep(`const crownPt = () => headOf(ilian).add(V(0, .19, 0));`, `const crownTop = () => { ilian.updateMatrixWorld(true); return ilian.head.localToWorld(V(0, .625, 0)); }; // (B-58: the crown sits on the head's top, as the emperor's did on his)\nconst crownPt = () => crownTop().add(V(0, .08, 0));`);
const a = s.indexOf('const laurel = new T.Group()'), b = s.indexOf('function forum(t, who)');
s = s.slice(0, a) + `// the sooted laurel (the cast's laurelCrown, the crown of clip 18): loose in Mordrek's hand until it is set down, then Ilian's own (emperorIlian's props.laurel, fixed to his head, in every shot after)
const laurel = laurelCrown(null, 0, { soot: true }); scene.add(laurel); laurel.visible = false; laurel.scale.setScalar(.88); // (.88: the head's scale, so it is the size it is on the head)
const wear = ilian.props.laurel, circlet = ilian.props.circlet; wear.userData.compact = false; circlet.userData.compact = false;
function placeLaurel(t) { // Mordrek carries it; it comes down onto the head and is Ilian's from DOWN_T
  mordrek.updateMatrixWorld(true);
  if (t >= DOWN_T) { laurel.visible = false; return; }
  laurel.visible = true;
  const hand = mordrek.handR.localToWorld(V(0, -.12, .05)), k = ease(DOWN_T - .22, DOWN_T, t);
  laurel.position.copy(hand).lerp(crownTop(), k); laurel.rotation.set(.5 * (1 - k), 0, .4 * (1 - k));
}
` + s.slice(b);
rep(`function pose(name, t) {
  laurel.visible = false;`, `function pose(name, t) {
  laurel.visible = false; wear.visible = t >= DOWN_T; circlet.visible = t < DOWN_T; // (he wears the crown from the frame it comes down, in every shot after)`);
fs.writeFileSync(f, s);

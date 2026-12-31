// The clothes' layers and an acting face (2026-12-24, episode 3 clip 7: Haldor's eye whites, pupils and teeth were gone): settleLayers when the film is
// set up, then in every frame the pose and watchLayers, must leave every piece of the face its own steps in front of the skin it lies on.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as T from 'three';
import { installActingFace, emotionPose } from '../src/cinema/cineFaceAct.js'; import { settleLayers, watchLayers } from '../src/outfitLayers.js';
const box = (w, h, d, color, at = [0, 0, 0], name) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color })); m.position.set(...at); m.name = name; return m; };
function haldor() {
  const fig = new T.Group(); fig.spec = { head: { size: [.5, .5, .5] } };
  fig.torso = new T.Group(); fig.torso.position.y = 1; fig.torso.add(box(.5, .7, .3, '#224488', [0, 0, 0], 'coat'), box(.52, .3, .304, '#ccaa33', [0, .2, 0], 'collar')); fig.add(fig.torso);
  fig.head = new T.Group(); fig.head.position.y = .35; fig.torso.add(fig.head);
  const skin = new T.Mesh(new T.PlaneGeometry(.5, .5).rotateY(Math.PI), new T.MeshStandardMaterial({ color: '#d9a47c' })); skin.position.set(0, .25, -.2515); skin.name = 'skin';
  fig.head.add(box(.5, .5, .5, '#c98f6a', [0, .25, 0], 'skull'), skin, box(.504, .16, .504, '#ddaa22', [0, .44, 0], 'helmet'));
  installActingFace(fig, { skin: '#d9a47c' }, { surface: .002 }); return fig;
}
const stepOf = (fig, n) => fig.getObjectByName(n).userData.depthStep ?? 0;
const wrong = fig => { if (!(stepOf(fig, 'skin') < stepOf(fig, 'skull'))) return [`the plane with the hair (${stepOf(fig, 'skin')}) is not in front of the bare head (${stepOf(fig, 'skull')})`];
  const under = Math.min(...fig.head.children.filter(o => o.isMesh && o.name !== 'helmet').map(o => o.userData.depthStep ?? 0)), kids = fig.face.group.children, base = kids[0].userData.depthStep - kids[0].userData.faceStep;
  return kids.filter(m => m.userData.depthStep >= under || m.userData.depthStep - m.userData.faceStep !== base).map(m => `${m.name} ${m.userData.depthStep} (skin ${under})`); };
test('eyes and teeth stay in front of the skin when the film is set up, posed and watched, from the first frame on', () => {
  const fig = haldor(); fig.updateMatrixWorld(true); settleLayers(fig); assert.deepEqual(wrong(fig), [], 'after settleLayers');
  for (const [i, e] of ['neutral', 'fury', 'joy', 'fury'].entries()) { fig.face.pose(emotionPose(e) ?? {}); fig.head.rotation.x = [0, .45, -.4, .2][i]; fig.updateMatrixWorld(true); watchLayers(fig); assert.deepEqual(wrong(fig), [], `frame ${i}`); }
});
test('a piece moved by another hand is back at its step with the next pose', () => {
  const fig = haldor(); fig.updateMatrixWorld(true); watchLayers(fig); fig.face.pose({}); fig.face.group.children[1].userData.depthStep = 0; fig.face.pose({}); assert.deepEqual(wrong(fig), []);
});
test('the mouth lies over the cheeks and the tears, never at their height or step', () => {
  const f = haldor().face.group, get = n => f.getObjectByName('face:' + n);
  for (const under of ['cheek1', 'tear1']) for (const over of ['mouth', 'teeth', 'lip']) { assert.ok(get(over).userData.faceStep < get(under).userData.faceStep, `${over} over ${under}`); assert.ok(get(over).userData.front > get(under).userData.front); }
});
test('a piece a film lays on the face (a scar) never gets a step that is no number', () => {
  const fig = haldor(), scar = box(.02, .1, .004, '#e4b798', [.1, 0, -.01], 'face:scar'); fig.face.group.add(scar); fig.updateMatrixWorld(true); settleLayers(fig); fig.face.pose({}); watchLayers(fig);
  assert.ok(!Number.isNaN(scar.userData.depthStep)); assert.deepEqual(wrong({ ...fig, getObjectByName: n => fig.getObjectByName(n), face: { group: { children: fig.face.group.children.filter(m => m !== scar) } } }), []);
});

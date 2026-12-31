// A crowd's painted faces (src/cinema/cineCrowd.js modelCrowd, crowdOptions.ownFaces): each expression's captured picture.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { modelCrowd, crowdOptions } from '../src/cinema/cineCrowd.js';

// a canvas that holds one colour: what was painted on it, or copied from another
const canvas = () => { const c = { width: 8, height: 8, paint: null }; c.getContext = () => ({ drawImage: src => { c.paint = src.paint; } }); return c; };

/** A man of a head and a painted face with two expressions, made into a crowd: the crowd, and the template's own map and canvas. */
function crowdOf() {
  const was = globalThis.document; globalThis.document = { createElement: canvas };
  try {
    const own = canvas(), map = new T.Texture(own), man = new T.Group(), head = new T.Group(); man.add(head);
    const plane = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map })); head.add(plane);
    const scene = new T.Scene(); scene.add(man);
    const crowd = modelCrowd(scene, man, 2, { segments: { head }, face: { mesh: plane, seg: 'head', variants: { fierce: () => { own.paint = 'fierce'; }, fear: () => { own.paint = 'fear'; } } } });
    return { image: k => crowd.faces[k].im.material.map.image, map, own };
  } finally { if (was === undefined) delete globalThis.document; else globalThis.document = was; }
}

describe('modelCrowd faces', () => {
  it('with ownFaces every expression has its own picture and the template keeps its map', () => {
    crowdOptions.ownFaces = true;
    try {
      const { image, map, own } = crowdOf();
      assert.equal(image('fierce').paint, 'fierce'); assert.equal(image('fear').paint, 'fear');
      assert.notEqual(image('fierce'), image('fear'));
      assert.equal(map.image, own);
    } finally { crowdOptions.ownFaces = false; }
  });
  it('without it (the default) the crowd is as it was: one picture for every expression', () => {
    assert.equal(crowdOptions.ownFaces, false);
    const { image, map, own } = crowdOf();
    assert.equal(image('fierce').paint, 'fierce'); assert.equal(image('fear').paint, 'fierce');
    assert.notEqual(map.image, own);
  });
});

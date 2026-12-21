import { buildPlaces, landPlan3, placeAt3 } from '../../sets.js';
import * as K from '../common.js';
import { makeSets as makeBase } from '../clip26/sets.js';

// Clip 30's world (row 26 of PLAN.md, VI.1b: the war room of excess): clip 26's world (sets.js: Goldport's Gilded Throne Hall, imported unchanged but for its `also` hook) with Westmarch (sets.js `westmarch`, 1.6 km east, as clip 9's) built into it for the flash of the
// border village burning (clip 9's roofs, clip30/roofs.js). The watch-bell's post for the other flash stands on Qi's sand (clip 26's Jasper road). All one world (PLAN 4.4).
export async function makeSets() {
  const B = await makeBase({ also: st => { buildPlaces(st, ['westmarch']); } });
  if (B.stage.landPlan) B.stage.landPlan.places.push(...landPlan3(['westmarch']).places);
  const WM = (x, y, z) => placeAt3('westmarch', [x, y, z]);
  K.SCENE_LIGHT.e3Westmarch = { focus: WM(-20, 6, 0), fogNear: 150, fogFar: 520, horizon: 0xc4d4e0, shadow: 70 };
  K.SCENE_LIGHT.e3Hearth = { place: 'qi', focus: [8, 6, 30], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 24 };
  return { ...B, WM };
}

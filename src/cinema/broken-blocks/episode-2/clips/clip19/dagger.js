// Corin's dagger (B-35b, 2026-12-16): the one place its look is kept, so every clip that shows it (clip 19's reveal, clip 20's knife flash) takes the same blade.
// The game's golden sword cut to 0.5 m and tinted bronze: a plain metal blade with the picture's light edge (the copper sword read as a wooden stick). INVENTIONS I19-12.
import { createMinecraftSword } from '../../../../minecraftWeapons.js';

/** The look: item (the game's picture), length (m), tint (multiplies the picture's colours), metalness, roughness; glint: the emissive colour of its catch of the sun, at strength 1. */
export const DAGGER = Object.freeze({ item: 'golden_sword', length: .5, depth: .062, tint: 0xe2ae78, metalness: .7, roughness: .28, glint: [1, .85, .6] });

/** Builds the dagger on `hand` (a rig's handR / handL) with the look above; returns the sword group (minecraftWeapons.js createMinecraftSword's, grip at its origin, the blade along +y). */
export async function createDagger(hand, { length = DAGGER.length } = {}) {
  const sw = await createMinecraftSword(hand, DAGGER.item, { length, depth: DAGGER.depth, metalness: DAGGER.metalness, roughness: DAGGER.roughness });
  dressDagger(sw);
  return sw;
}

/** Gives a sword built elsewhere the dagger's colour (its meshes' material colour set to the bronze tint). */
export function dressDagger(sw) { sw.traverse(o => { if (o.isMesh) o.material.color.setHex(DAGGER.tint); }); return sw; }

/** The glint as the blade catches the sun: k 0..1 (0 off). */
export function daggerGlint(sw, k) { const [r, g, b] = DAGGER.glint; sw.traverse(o => { if (o.isMesh && o.material.emissive) o.material.emissive.setRGB(k * r, k * g, k * b); }); }

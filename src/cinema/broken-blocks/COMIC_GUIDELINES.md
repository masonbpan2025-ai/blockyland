# Comic & Film Production Guidelines (`src/cinema/broken-blocks/`)

Mandatory technical and staging standards for generating comics (`film/scripts/film-comic.mjs`) and renders for *The Age of Broken Blocks*.

---

## 1. Zero Ground, Floor, and Solid-Block Clipping (Critical)

Never let characters, mounts, props, or limbs intersect terrain blocks, raised floors, furniture, or walls. This was the primary defect caught in Episode 2 (characters set to fixed `y: G0` on a raised `G0 + 1` floor sank knee-deep into sandstone blocks).

1. **Always query live terrain height (`G(x, z)` / `groundAt(x, z)`):**
   - Never hardcode `y: G0` for standing actors unless verified on un-layered ground.
   - Any stage built with floor blocks AT `y = G0` has its walkable surface top at `y = G0 + 1` (`groundAt(x, z)` returns the top of the highest non-air solid block).
   - Dais platforms, stepped docks, bridges, and tiered plazas MUST use `G(x, z)` (or explicit tested step constants matching `fill`/`box` bounds + 1).
2. **Furniture (`sit`, `kneel`, `throne`, `banquet`, `beds`) clearance:**
   - When a character transitions from `sit: true` on a throne to standing (`sit: false`), step the character forward onto clear dais floor (`>= 1.1 m` in front of the throne mesh) so legs never embed inside the seat block.
   - Measure `seat` height directly from the prop's top cushion Y in world space (`y + cushionTop`).
   - Verify kneeling (`kneel: true`) feet/shins rest ON top of `G(x, z)` rather than dipping below surface Y.
3. **Fast Panel-Only Gate (`--comic`) Before Generating Any Comic:**
   Comic generation is a fast story-validation pass with only a handful of still frames (~40–90 panels). **Do NOT run slow continuous-timeline checks (`check-film-motion` or un-flagged 12 Hz whole-film `check-film-solids`) when iterating on a comic.** Check **only the frames that will actually appear in the comic panels** via `--comic`:
   ```powershell
   node film/scripts/check-film-bodies.mjs <page>.html --comic
   node film/scripts/check-film-solids.mjs <page>.html --comic
   node film/scripts/check-film-shots.mjs <page>.html --comic
   ```
   - `film-comic.mjs` runs `checkShots()` on shots automatically, **not** `check-film-solids.mjs`—so **run `check-film-solids.mjs <page>.html --comic` explicitly before `film-comic.mjs`**.
   - Reserve full continuous-timeline scans (omitting `--comic`, plus `check-film-motion.mjs`) for full video `.mp4` renders after the comic story is approved.
   - Target `clean` (`0` reported penetrations, `0` body gaps, `0` shot obstructions on the comic panels).

---

## 2. Visual Continuity & Framing Checks

- **Inspect actual rendered JPG panels** across every chapter (`img/*.jpg`), not only script exit codes:
  - Check **boots & knees** in every seated, kneeling, standing, and harbor/pan scene (`G(x, z)` accuracy, no water hovering, no sunk shins).
  - Check **headroom & props** (hats, crowns, chef toques, held weapons, and belt buckles stay fully inside frame without being cropped at the top border).
  - Check **background richness** (keep terraced alpine horizon ridges instead of bare grey blobs; keep courtyard sightlines open).

---

## 3. Naming & Story Consistency

- Follow [src/cinema/broken-blocks/GUIDELINE.md](GUIDELINE.md): **Game of Thrones / Lord of the Rings** epic-fantasy style with sharp character comedy, preserving historical political logic and relationships while replacing Pinyin names with memorable first-letter-matched fantasy names.
- Keep returning character titles and arcs consistent across episodes (e.g., **Emperor Ilian** remains **Emperor**, never downgraded to "King"; **Lord Florin** genuinely retires rather than contradicting his arc).

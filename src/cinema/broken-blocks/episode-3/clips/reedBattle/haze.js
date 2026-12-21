// One haze for the whole battle of Reedford (clips 13-20): the alliance-rush test's own fog colour (allianceRushFilm.js BASE: fog 0xd6dccc), a little nearer than the test's 92-212 m so the ridge's risers and the far
// land mist instead of standing bare, and `terrain: true` so that the game's land takes the shot's haze (cineLook haze.terrain: K.gameLook otherwise puts the game's fog back on every frame). A clip uses it as `haze: REED_HAZE`
// in every land shot; the river shots of clip 13 keep their own mist.
export const REED_HAZE = { color: '#d6dccc', from: 60, reach: 150, hills: .8, terrain: true };
// (clip 19 round 01, the lead's answer to Q5, 2026-12-20) For a lens high over the field (a wide from 25 m up): the alliance-rush test's own range, 92-212 m (cineLook: fog.far = from + reach, so reach is 120), so the far half is clear and the ridge is seen through the mist, not behind a white band.
export const REED_HAZE_HIGH = { color: '#d6dccc', from: 92, reach: 120, hills: .8, terrain: true };

// A bridge so that check-film-background.mjs can reach three.js from inside a film page (page.evaluate cannot resolve a bare
// import): `await import('/film/scripts/background-three.js')` gives the same three the page's own modules use.
export * from 'three';

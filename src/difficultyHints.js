// What each difficulty means, for the world setup screen. In Creative it is about the world's mobs: the player has
// everything, flies and is not hurt on any of the four.
const SURVIVAL = {
  peaceful: 'Peaceful: no hostile mobs, health comes back by itself, and no hunger.',
  easy: 'Easy: hostile mobs spawn and deal less damage.',
  normal: 'Normal: hostile mobs spawn and deal standard damage.',
  hard: 'Hard: hostile mobs spawn and deal more damage.',
};
const CREATIVE = {
  peaceful: 'Peaceful: no hostile mobs at all.',
  easy: 'Easy: hostile mobs spawn, but leave you alone.',
  normal: 'Normal: hostile mobs spawn, but leave you alone.',
  hard: 'Hard: hostile mobs spawn at their strongest, but leave you alone.',
};
export const worldDifficultyHint = (mode, difficulty) => (mode === 'creative' ? `${CREATIVE[difficulty]} You have everything, can fly, and only the void can kill you.` : SURVIVAL[difficulty]);

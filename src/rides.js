// What a player can ride, what it takes and how it is steered: the wiki's page Riding, beside how it is in this game.
// The Player Inspector lists it under Ride. Every one of them is got on with the use button (right click), and off with
// Shift.
export const RIDES = [
  { name: 'Horse, donkey, mule', need: 'Tamed and saddled', how: 'Get on with an empty hand until it stops throwing you off: then it is tame. Put a saddle on it. W, A, S, D steer; hold Space and let go to jump.', here: 'yes' },
  { name: 'Skeleton horse', need: 'Saddled', how: 'No taming. Steered and jumps like a horse, and can be ridden under water.', here: 'yes' },
  { name: 'Zombie horse', need: 'Tamed and saddled', how: 'Tame it as a horse, by getting on until it stops throwing you off; red mushrooms make that easier. Steered and jumps like one.', here: 'yes' },
  { name: 'Camel', need: 'A saddle, to steer it', how: 'Carries two players. W, A, S, D steer; hold Space and let go to dash.', here: 'yes' },
  { name: 'Pig', need: 'Saddled', how: 'Goes where you look while you hold a carrot on a stick; use the stick for a burst of speed.', here: 'yes' },
  { name: 'Strider', need: 'Saddled', how: 'Goes where you look while you hold a warped fungus on a stick, over lava too; use the stick for a burst of speed.', here: 'yes' },
  { name: 'Llama, trader llama', need: 'Tamed', how: 'You can sit on it, but not steer it.', here: 'no' },
  { name: 'Happy ghast', need: 'A harness', how: 'Flies, and carries four players; the first one steers.', here: 'no' },
  { name: 'Camel husk', need: 'Free of its own riders', how: 'Steered like a camel, once saddled.', here: 'no' },
  { name: 'Nautilus, zombie nautilus', need: 'Tamed and saddled', how: 'Swims; hold Space and let go to dash.', here: 'no' },
];
/** Not mobs, but ridden as well. */
export const VEHICLES = 'Not mobs, but ridden too: boats, boats with a chest, and minecarts.';

// Mike's Treehouse Arcade: the list of cabinets, left to right. Six stand on each side of Mike.
// To add a game: publish <id>.js and pics/<id>.webp, then give its line `load`. A line without `load` is a cabinet that says "Coming soon".
// `about` is one line, `help` is the how-to list on the start card. The module's shape is the one in mikes-arcade.js: create(kit), like any mini game.
export const CABINETS = [
  { id: 'bombs', name: 'Coconut Boom', color: '#ff5a36', about: 'Drop coconuts that go boom, blast crates for power-ups, and be the last gorilla standing. One or two players.',
    help: [['Move', 'slide your left thumb, or WASD'], ['Coconut', 'big button, or Space. Then hide around a corner!', '#b44a00'], ['Punch', 'small button, or E, once you find the glove'], ['Two players', 'arrows, Enter and / for player two', '#16792c']], load: () => import('./bombs.js') },
  { id: 'rampart', name: 'Banana Bastion', color: '#8f7bff', about: 'Place cannons, sink the walrus pirates, then patch your castle walls before time runs out.',
    help: [['Move', 'drag anywhere, or use the mouse or arrows'], ['Place', 'Place button, Space or click'], ['Turn a piece', 'Turn button, or R'], ['Fire', 'tap the sea just ahead of a ship', '#b44a00']], load: () => import('./rampart.js') },
  { id: 'smash', name: 'Gorilla Prime Time', color: '#ff2f8e', about: 'You are on a game show! Run and shoot at the same time, clear rooms of tin toys, pick your next door and win giant prizes.',
    help: [['Move', 'left thumb, or WASD'], ['Shoot', 'right thumb, or the arrow keys', '#b44a00'], ['Doors', 'when a room is clear, run out through a green door', '#16792c'], ['Golden keys', 'find 10 to open the Golden Vault', '#8a5a00']], load: () => import('./smash.js') },
  { id: 'balloon', name: 'Gorilla Balloon Battle', color: '#19c3e6', about: 'Flap with two balloons, pop the rascals from above and stay away from the hungry croc.', again: 'Keep going',
    help: [['Fly', 'slide your left thumb, or A and D'], ['Flap', 'tap or hold on the right, or Space'], ['Pop', 'hit a rascal from above, then bump it before it lands', '#b44a00'], ['Water', 'the croc grabs anyone who flies too low', '#16792c']], load: () => import('./balloon.js') },
  { id: 'dirtbike', name: 'Gorilla Dirt Bikes', color: '#ffb52e', about: 'Race dirt bikes over ramps, logs and mud. Land on both wheels and keep the engine cool.',
    help: [['Steer', 'up and down change lane, left and right tilt the bike'], ['Go', 'green Gas and orange Turbo buttons, or hold X and Z'], ['Top bar', 'engine heat. If it fills up, you stall!', '#b44a00']], load: () => import('./dirtbike.js') },
  { id: 'dreamgolf', name: 'Cannonball Golf', color: '#5fd068', about: 'You are a gorilla curled into a ball. Knock out every critter in as few shots as you can. The last one turns into the hole.', again: 'Pick a course',
    help: [['Aim', 'drag on the course, or use the arrows'], ['Shoot', 'tap once, then again to stop the bar. Or Space', '#b44a00'], ['Roll or Loft', 'along the ground or through the air'], ['Power!', 'some critters give you a special move', '#16792c']], load: () => import('./dreamgolf.js') },
  { id: 'paperboy', name: 'Banana Express', color: '#ffd23f', about: 'Ride a delivery bike down a wild street and throw breakfast bananas to your customers, Monday to Sunday.',
    help: [['Ride', 'slide your left thumb, or WASD. Up is faster'], ['Throw', 'big yellow button, or Space'], ['Bright homes', 'feed the porch or mailbox', '#16792c'], ['Gloomy homes', 'smash the windows for points', '#b44a00']], load: () => import('./paperboy.js') },
  { id: 'marble', name: 'Runaway Marble', color: '#4f8dff', about: 'Roll your marble down six wild courses against one strict clock. Time you save carries over to the next course.',
    help: [['Roll', 'slide your left thumb, or WASD or arrows'], ['Roll fast', 'hold the right side, or hold Space'], ['Clock', 'time you save carries over', '#8a5a00'], ['Watch out', 'long falls, gulpers and green goo break your marble', '#b44a00']], load: () => import('./marble.js') },
  { id: 'offroad', name: 'Muddy Knuckles', color: '#e07a3a', about: 'Race a little truck around bumpy dirt tracks, win prize money and buy better parts.', again: 'Next season',
    help: [['Steer', 'the two arrows, or A and D'], ['Gas', 'hold the green button, or W'], ['Nitro', 'blue button, or Space', '#0b5f8a'], ['Shop', 'spend your prize money between races', '#16792c']], load: () => import('./offroad.js') },
  { id: 'pilot', name: 'Gorilla Flight School', color: '#6fd3ff', about: 'Fly a plane, skydive, blast off with a rocket belt and ride a hang glider. Earn eight licenses.', again: 'Next lesson',
    help: [['Steer', 'slide your left thumb, or arrows and WASD'], ['A button', 'power, open the parachute, blast. Or Space'], ['B button', 'slow down, look down, small blast. Or K'], ['Yellow ring', 'fly through this one next!', '#8a5a00']], load: () => import('./pilot.js') },
  { id: 'uniracer', name: 'One Wheel Wild', color: '#c46bff', about: 'A very fast unicycle race. Flip and spin in the air, land on your wheel, and go faster.', again: 'Next track',
    help: [['Jump', 'tap the right side, or Space'], ['Flip and spin', 'in the air: slide any way, or use the arrows or WASD'], ['Land on your wheel', 'every stunt makes you faster', '#8a5a00'], ['Road colors', 'red is a gap, yellow a ramp, purple a twister', '#b44a00']], load: () => import('./uniracer.js') },
  { id: 'spycar', name: 'Agent Silverback', color: '#39e08a', about: 'Race a gorilla spy car. Stop the bad guys, spare the friendly cars, and drive into the moving supply truck for gadgets.',
    help: [['Drive', 'left thumb, or arrows or WASD. Up is faster'], ['Fire', 'big button, or Space'], ['Gadgets', 'Missile, Oil and Smoke buttons, or J, K, L'], ['Supply truck', 'drive up its ramp. When Call truck flashes, tap it, or T', '#b44a00']], load: () => import('./spycar.js') },
];
let next = null; // the cabinet to go straight to, picked in the Mini games menu
export const pick = id => { next = id; }, picked = () => { const c = CABINETS.find(q => q.id === next && q.load); next = null; return c || null; };
export const ready = () => CABINETS.filter(c => c.load);

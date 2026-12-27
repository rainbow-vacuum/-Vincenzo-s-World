// Nico's World of Sport: the list of events, left to right. Nico stands in the middle.
// To add a sport: publish <id>.js and pics/<id>.webp, then give its line `load`. A line without `load` is a stand that says "Coming soon".
// `about` is one line, `help` the how-to list on the start card, `prop` the little model on the stand (nicos-sports.js draws them), `boss` a champion some games ask for, `skip` names that should not turn up in the crowd, `music` says it plays its own music, so the player's song waits.
// Ping pong, disc duel and volleyball used to have treehouses of their own. Their stars are still kept under canopy.<id>, so nobody loses any.
const MIKE = { name: 'Mike', fur: '#274b9f', hat: 'cap', face: 'shades' };
export const EVENTS = [
  { id: 'pingpong', name: 'Gorilla Ping Pong', color: '#12856f', prop: 'table', boss: MIKE, skip: ['Mike'], music: true, about: 'Go on tour! Beat six rivals on six courts, each with a special move, and face Mike for the crown. Win stars to unlock power paddles.',
    help: [['Move', 'the stick, the mouse, or WASD'], ['Hit', 'big button or Space, as the ring closes on your paddle', '#8a5a00'], ['Aim', 'push the stick left or right as you swing'], ['Spin, slice, curve', 'small buttons, or K, L, I', '#b44a00'], ['Smash', 'fill the bar with good hits, then HIT']], load: () => import('./pingpong.js') },
  { id: 'wrestling', name: 'Canopy Clash Wrestling', color: '#e0262f', prop: 'ring', music: true, about: 'Every rival has a pattern and a trick. Learn it, dodge it, then slam them.',
    help: [['Move', 'the stick, or WASD or arrows'], ['Punch, Grab, Run, Star move', 'the buttons. A blue shield means grab, red claws mean punch'], ['Dodge', 'Run turns into Dodge when a red ! or a glowing floor shows', '#b44a00'], ['Win', 'pin them when the Pin button glows', '#8a5a00']], load: () => import('./wrestling.js') },
  { id: 'fieldday', name: 'Dad’s Field Day', color: '#1f9d8f', prop: 'flag', music: true, about: 'Three events in one day: dash down the boardwalk, leap over the lagoon and hurl a coconut. Win a medal in each one.',
    help: [['Steer', 'the stick, or WASD or arrows'], ['Jump or throw', 'big button, or Space'], ['Slide or tuck', 'small button, or K', '#1b5fae'], ['Flow', 'clear hurdles, beams and gaps without a stumble to run faster', '#8a5a00']], load: () => import('./fieldday.js') },
  { id: 'volley', name: 'Power Volleyball', color: '#ff7a3c', prop: 'net', skip: ['Erin'], music: true, about: 'Three gorillas against three! Smash past shields, dodge coconuts and lava, and beat eight rival teams to win the Forest Cup.',
    help: [['Move and aim', 'the stick, or WASD'], ['Hit or block', 'big button or Space, when the ring turns gold', '#8a5a00'], ['Power smash', 'run up first, then hit on gold!', '#b44a00'], ['Tip, dive, quick hit', 'small button, or K'], ['Team smash', 'third button or L, when the crowd bar is full']], load: () => import('./volley.js') },
  { id: 'discduel', name: 'Glow Disc Duel', color: '#4a50c8', prop: 'disc', boss: MIKE, skip: ['Mike'], music: true, about: 'Throw a glowing disc past the other gorilla. Beat 8 rivals on 8 wild courts to reach the champion, win stars for new power throws, smash targets, or play a friend.',
    help: [['Run and aim', 'the stick, or W A S D'], ['Throw or dash', 'big button, or Space'], ['Lob or pop-up', 'green button, or K'], ['Curve', 'purple button, or L'], ['Yellow ring', 'stand on it to charge a power throw!', '#8a5a00'], ['Red arrow', 'shows where the rival will throw', '#c2401f']], load: () => import('./discduel.js') },
];
let next = null; // the event to go straight to, picked in the Mini games menu
export const pickSport = id => { next = id; }, picked = () => { const c = EVENTS.find(q => q.id === next && q.load); next = null; return c || null; };
export const sports = () => EVENTS.filter(c => c.load);

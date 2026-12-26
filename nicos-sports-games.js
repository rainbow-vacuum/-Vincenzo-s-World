// Nico's World of Sport: the list of events, left to right. Nico stands in the middle.
// To add a sport: publish <id>.js and pics/<id>.webp, then give its line `load`. A line without `load` is a stand that says "Coming soon".
// `about` is one line, `help` the how-to list on the start card, `prop` the little model on the stand (nicos-sports.js draws them), `boss` a champion some games ask for, `skip` names that should not turn up in the crowd, `music` says it plays its own music, so the player's song waits.
// Ping pong, disc duel and volleyball used to have treehouses of their own. Their stars are still kept under canopy.<id>, so nobody loses any.
const MIKE = { name: 'Mike', fur: '#274b9f', hat: 'cap', face: 'shades' };
export const EVENTS = [
  { id: 'pingpong', name: 'Gorilla Ping Pong', color: '#12856f', prop: 'table', boss: MIKE, skip: ['Mike'], about: 'Play ping pong through your gorilla’s own eyes. Beat two gorillas, then take on Mike in the final.',
    help: [['Move', 'slide your finger or mouse, or WASD'], ['Serve', 'tap, or Space'], ['Yellow ring', 'put your paddle there to hit the ball', '#8a5a00'], ['Full bar', 'your next hit is a gorilla smash!', '#b44a00']], load: () => import('./pingpong.js') },
  { id: 'wrestling', name: 'Canopy Clash Wrestling', color: '#e0262f', prop: 'ring', music: true, about: 'Slam, suplex and leap off the top rope. Beat seven wild rivals and win the Canopy Belt.',
    help: [['Move', 'slide your left thumb, or WASD or arrows'], ['Punch, Grab, Run', 'the buttons, or J, K, L'], ['Counter', 'when you see a red !, tap Grab', '#b44a00'], ['Win', 'wear them down, stand over them and tap Pin', '#8a5a00']], load: () => import('./wrestling.js') },
  { id: 'volley', name: 'Power Volleyball', color: '#ff7a3c', prop: 'net', skip: ['Erin'], about: 'Three gorillas against three! Run up for wild power smashes, tire out five rival teams and win the Forest Cup.',
    help: [['Run and aim', 'slide your left thumb, or WASD'], ['Hit or block', 'big button or Space, when the ring turns gold', '#8a5a00'], ['Power smash', 'run first to fill the bar, then hit on gold!', '#b44a00'], ['Dive or tip', 'small button, or K']], load: () => import('./volley.js') },
  { id: 'discduel', name: 'Glow Disc Duel', color: '#4a50c8', prop: 'disc', boss: MIKE, skip: ['Mike'], about: 'Throw a glowing disc past the other gorilla. Bounce it off the sides, lob it over the net and charge up power throws.',
    help: [['Run and aim', 'slide your left thumb, or WASD'], ['Throw or dash', 'big button, or Space'], ['Lob', 'small button, or K'], ['Yellow ring', 'stand on it to charge a power throw!', '#8a5a00']], load: () => import('./discduel.js') },
];
let next = null; // the event to go straight to, picked in the Mini games menu
export const pickSport = id => { next = id; }, picked = () => { const c = EVENTS.find(q => q.id === next && q.load); next = null; return c || null; };
export const sports = () => EVENTS.filter(c => c.load);

// Vincenzo's World: who turns up. A new random mix every time, for the forest and for the background of the mini games:
// some hosts from the colored treehouses, some gorillas that people made, and some brand new silly ones.
import { FURS, SKINS, ITEMS, cleanLook, ERIN } from './character.js';
import { GAMES } from './games.js';

export const NAMES = ['Granny Gert', 'Big Dave', 'Sir Bananas', 'Noodle', 'Auntie Flo', 'Bubbles', 'Captain Fuzz', 'Meatball', 'Pickles Jr', 'Miss Mabel', 'Chunk', 'Doris', 'Tater Tot', 'Uncle Bob', 'Sprinkles', 'Moose', 'Wiggles', 'Nana Jo', 'Biscuit', 'Gus Gus', 'Peanut', 'Queen Bev', 'Zoomer', 'Hank', 'Mango', 'Pebble', 'Ziggy', 'Turbo', 'Coco', 'Juniper', 'Waffles', 'Berry', 'Pickle'];
export const HOSTS = [...new Set(GAMES.map(g => g.host))].map(cleanLook); // Vincenzo runs two games but is only one gorilla // Uncle Thomas, Daniel, Vincenzo, Cousin Anthony, Aunt Kelly, Liam and Clara
export const FAMILY = [ERIN, { name: 'Mike', fur: '#274b9f', hat: 'cap', face: 'shades' }, { name: 'Emmy', fur: '#ff4fa3', hat: 'party', body: 'tutu' }].map(cleanLook); // always out in the forest
export const pickOne = a => a[Math.random() * a.length | 0];
export const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };

const KEEP = new Set(GAMES.flatMap(g => [g.prize.id, ...['hat', 'body', 'face', 'wrist', 'hair'].map(k => g.host[k])]).filter(q => q && q !== 'none' && q !== 'purse' && q !== 'gold')); // prizes and the hosts' own clothes stay special
export function stranger(taken = new Set()) { const free = NAMES.filter(n => !taken.has(n)), o = { name: pickOne(free.length ? free : NAMES), fur: pickOne(FURS), skin: pickOne(SKINS) }; for (const k in ITEMS) { const own = ITEMS[k].map(i => i[0]).filter(i => i !== 'none' && !KEEP.has(i)); o[k] = Math.random() < .45 || !own.length ? 'none' : pickOne(own); } return cleanLook(o); }

// hosts are dealt like cards, so everybody gets a turn before anyone comes back
let deck = []; export function host(taken = new Set()) { for (let round = 0; round < 2; round++) { const i = deck.findIndex(l => !taken.has(l.name)); if (i >= 0) return deck.splice(i, 1)[0]; deck = shuffle(HOSTS); } return null; }

// n different gorillas in a random order. `made`: the ones people made; `skip`: names that must not turn up. About two in five are hosts
export function mix(n, made = [], skip = []) { const taken = new Set(skip), out = [], own = shuffle(made.filter(l => l.name && !taken.has(l.name))); for (let i = 0; i < n; i++) { while (own.length && taken.has(own[0].name)) own.shift(); const q = n === 1 ? Math.random() : (i % 5 + .5) / 5, l = q < .3 || q > .6 && q < .8 ? host(taken) : q < .6 && own.length ? own.shift() : null, who = l || stranger(taken); taken.add(who.name); out.push(who); } return shuffle(out); }

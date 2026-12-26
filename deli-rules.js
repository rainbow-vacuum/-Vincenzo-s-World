// Daniel's Deli: the rules. No drawing in here, so a test can run a whole day by itself.
export const BREADS = ['white', 'roll', 'waffle', 'garlic'], FOODS = ['ham', 'cheese', 'lettuce', 'tomato', 'pickle', 'egg', 'bacon', 'banana', 'mallow', 'melon', 'fish', 'pasta', 'worms', 'donut', 'tentacle', 'pizza', 'icecream', 'jelly', 'sock', 'pepper', 'sausage', 'pancake', 'cereal', 'steak', 'broccoli', 'fries', 'mushroom'];
export const NAME = { white: 'Bread', roll: 'Seedy roll', ham: 'Ham', cheese: 'Cheese', lettuce: 'Lettuce', tomato: 'Tomato', pickle: 'Pickles', egg: 'Egg', bacon: 'Bacon', banana: 'Banana', mallow: 'Marshmallow', melon: 'Watermelon', fish: 'Stinky fish', pasta: 'Spaghetti', worms: 'Gummy worms', donut: 'Donut', tentacle: 'Tentacle', pizza: 'Pizza', icecream: 'Ice cream', jelly: 'Blue jelly', sock: 'Old sock', pepper: 'Hot pepper', waffle: 'Waffle', garlic: 'Garlic bread', sausage: 'Sausages', pancake: 'Pancake', cereal: 'Cereal', steak: 'Steak', broccoli: 'Broccoli', fries: 'Fries', mushroom: 'Mushrooms' };
// secs: how long the shift lasts, wait: how long a customer waits, goal: sandwiches for one, two and three stars. Between them the three menus show every food.
export const SHIFTS = [
  { name: 'Breakfast', secs: 80, breads: ['waffle'], menu: ['egg', 'bacon', 'sausage', 'pancake', 'banana', 'cereal', 'donut', 'mallow'], size: [1, 2], slots: 2, wait: 44, goal: [4, 8, 11], say: 'Good morning! Waffles for everybody!' },
  { name: 'Lunch', secs: 90, breads: ['white', 'roll'], menu: ['ham', 'cheese', 'lettuce', 'tomato', 'pickle', 'pizza', 'melon', 'fish', 'worms'], size: [2, 3], slots: 3, wait: 48, goal: [4, 8, 11], say: 'Lunch time! Who packed the gummy worms?' },
  { name: 'Dinner', secs: 100, breads: ['garlic', 'roll'], menu: ['steak', 'pasta', 'broccoli', 'fries', 'mushroom', 'cheese', 'pepper', 'tentacle', 'icecream', 'jelly', 'sock'], size: [2, 4], slots: 3, wait: 56, goal: [5, 8, 11], say: 'Dinner is served! Yes, that is an old sock!' },
];
export const MOST = 6; // fillings on one sandwich
const pick = (a, r) => a[Math.floor(r() * a.length)], sorted = a => [...a].sort().join();
export function anyMenu(shift, r = Math.random) { const own = [...SHIFTS[shift].menu], from = FOODS.filter(f => !own.includes(f)), n = own.length; for (let i = 0; i < 2; i++) { own.splice(Math.floor(r() * own.length), 1); } while (own.length < n) own.push(...from.splice(Math.floor(r() * from.length), 1)); return own; } // for people who have finished the game once: the same meal with two surprise foods
export function order(shift, r = Math.random, menu = SHIFTS[shift].menu) { const s = SHIFTS[shift], n = s.size[0] + Math.floor(r() * (s.size[1] - s.size[0] + 1)), list = []; while (list.length < n) { const f = pick(menu, r); if (list.filter(q => q === f).length < (n > 2 ? 2 : 1)) list.push(f); } return { bread: pick(s.breads, r), list }; }
const empty = () => ({ bread: null, list: [], top: false });
export function begin(shift, menu = SHIFTS[shift].menu) { return { shift, menu, left: SHIFTS[shift].secs, slots: Array(SHIFTS[shift].slots).fill(null), next: .4, served: 0, missed: 0, board: empty(), n: 0, over: false }; }
export const fits = (o, b) => b.bread === o.bread && sorted(b.list) === sorted(o.list), matches = (o, b) => b.top && fits(o, b); // fits: everything but the top piece is right
export function step(s, dt, r = Math.random) { // returns what happened: { come, gone, over }
  const out = {}; if (s.over) return out; const S = SHIFTS[s.shift]; s.left -= dt; if (s.left <= 0) { s.left = 0; s.over = out.over = true; return out; }
  s.slots.forEach((c, i) => { if (c && (c.wait -= dt) <= 0) { s.slots[i] = null; s.missed++; out.gone = { slot: i, c }; s.next = Math.max(s.next, 1.2); } });
  s.next -= dt; const free = s.slots.flatMap((c, i) => c ? [] : [i]); if (free.length && s.next <= 0 && s.left > 6) { const i = pick(free, r), c = { id: s.n++, ...order(s.shift, r, s.menu), wait: S.wait, max: S.wait }; s.slots[i] = c; out.come = { slot: i, c }; s.next = s.slots.some(q => !q) ? 3 : 1.4; } return out; }
export function put(s, id) { // adds a piece: bread first, then fillings, then the same bread again as the top piece
  const b = s.board; if (BREADS.includes(id)) { if (!b.list.length) { b.bread = id; return 'ok'; } if (b.top) return 'topped'; if (id !== b.bread) return 'other'; b.top = true; return 'top'; }
  if (!b.bread) return 'bread'; if (b.list.length >= MOST) return 'full'; b.top = false; b.list.push(id); return 'ok'; } // a filling lifts the top off again
export function undo(s) { const b = s.board; if (b.top) b.top = false; else if (b.list.length) b.list.pop(); else b.bread = null; }
export const clear = s => { s.board = empty(); };
export function serve(s, slot) { // gives the sandwich to a customer: 'ok', 'empty', 'open' (no top piece yet), or what is wrong with it
  const c = s.slots[slot], b = s.board; if (!c) return null; if (!b.bread || !b.list.length) return 'empty'; if (matches(c, b)) { s.slots[slot] = null; s.served++; s.board = empty(); s.next = Math.min(Math.max(s.next, .5), 1.2); return 'ok'; }
  if (!b.top) return 'open'; c.wait = Math.max(1, c.wait - c.max * .12); if (b.bread !== c.bread) return { need: c.bread }; const count = (a, f) => a.filter(q => q === f).length; for (const f of new Set(c.list)) if (count(b.list, f) < count(c.list, f)) return { need: f }; return { extra: b.list.find(f => count(b.list, f) > count(c.list, f)) }; }
export const starsFor = s => SHIFTS[s.shift].goal.filter(g => s.served >= g).length;

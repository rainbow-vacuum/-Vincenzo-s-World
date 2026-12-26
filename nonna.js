// Nonna's Kitchen: cook Italian cookies and pastries with Nonna, then eat them or share them.
// Pick a recipe, find the right things on the shelf, mix, shape, bake, decorate. Its own styles are below, so index.html needs no change.
import * as THREE from './lib/three.module.min.js';
import { Kit, at, box, Gorilla, NONNA } from './character.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cyl = (a, b, h, n = 12, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CREAM = '#fff6e2', PINK = '#ffb7cf', GREEN = '#2f9e4f', RED = '#d8402f', WOOD = '#c98a52', CHOC = '#5a3018';

// ---------- the pantry: name, the shape of its little picture, and its color. silly ones never belong ----------
const FOOD = {
  flour: ['Flour', 'sack', '#f7f1e1'], sugar: ['Sugar', 'sack', '#ffffff'], eggs: ['Eggs', 'eggs', '#f3e0bd'], whites: ['Egg whites', 'cup', '#f4fbff'], butter: ['Butter', 'block', '#ffdf63'], lemon: ['Lemon', 'lemon', '#ffd92e'],
  anise: ['Anise', 'star', '#8a5a34'], vanilla: ['Vanilla', 'bottle', '#7a4a26'], cinnamon: ['Cinnamon', 'sticks', '#b4642c'], almonds: ['Almonds', 'nuts', '#c98a4f'], paste: ['Almond paste', 'block', '#f0d29a'], pine: ['Pine nuts', 'nuts', '#f6e2ae'],
  ricotta: ['Ricotta', 'tub', '#fffdf6'], icing: ['Powdered sugar', 'sack', '#ffe1ec'], chips: ['Chocolate chips', 'nuts', CHOC], honey: ['Honey', 'jar', '#e79a1f'],
  sock: ['Old sock', 'sock', '#8fa878'], fish: ['Stinky fish', 'fish', '#7fa8c0'], garlic: ['Garlic', 'onion', '#efe6f2'], onion: ['Onion', 'onion', '#c67ab0'], pickle: ['Pickle', 'pickle', '#6f9a35'], ketchup: ['Ketchup', 'bottle', RED], worm: ['Gummy worm', 'worm', '#ff6fa8'], duck: ['Rubber duck', 'duck', '#ffd21f'],
};
const SILLY = ['sock', 'fish', 'garlic', 'onion', 'pickle', 'ketchup', 'worm', 'duck'];

// ---------- the recipes ----------
const roll = (key, say) => ({ t: 'roll', key, say }), paint = (key, say) => ({ t: 'paint', key, say }), add = (need, say) => ({ t: 'add', need, say }), stir = say => ({ t: 'stir', say }), rub = (key, say) => ({ t: 'rub', key, say }), bake = (how, say) => ({ t: 'bake', how, say }), deco = (key, choices, say) => ({ t: 'deco', key, choices, say });
const SPRINKLES = [['rainbow', 'Rainbow sprinkles', '#ff5fae'], ['pinksugar', 'Pink sugar', '#ff8fc0'], ['chocbits', 'Chocolate bits', CHOC]];
export const RECIPES = [
  { id: 'sprinkle', name: 'Sprinkle Cookies', it: 'Anginetti', dough: '#f8e3a8', steps: [add(['flour', 'sugar', 'eggs', 'butter', 'lemon'], 'Put everything in my bowl!'), stir('Stir, stir! Round and round.'), roll('shaped', 'Rub in circles to roll little balls.'), bake('oven', 'Pull the handle to open my oven.'), deco('icing', [['#ffffff', 'White icing', '#ffffff'], [PINK, 'Pink icing', PINK], ['#a8e6b0', 'Green icing', '#a8e6b0']], 'Pick an icing and tap the cookies.'), deco('top', SPRINKLES, 'Now the sprinkles!')] },
  { id: 'pizzelle', name: 'Pizzelle', it: 'Snowflake waffle cookies', dough: '#f8e3a8', steps: [add(['flour', 'eggs', 'sugar', 'butter', 'anise'], 'My mamma’s recipe. Fill the bowl!'), stir('Stir until it is smooth.'), roll('shaped', 'Rub to spoon dough onto the iron.'), bake('iron', 'Pull the lid down to close the iron.'), deco('top', [['sugar', 'Snowy sugar', '#ffffff'], ['rainbow', 'Rainbow sprinkles', '#ff5fae'], ['drizzle', 'Chocolate drizzle', CHOC]], 'Make them pretty. Tap each one!')] },
  { id: 'biscotti', name: 'Biscotti', it: 'Twice as crunchy', dough: '#efd08f', steps: [add(['flour', 'sugar', 'eggs', 'almonds', 'vanilla'], 'Crunchy biscotti! Fill the bowl.'), stir('Stir in those almonds.'), rub('log', 'Rub back and forth to roll one long log.'), bake('oven', 'Pull the oven open for the log.'), { t: 'cut', key: 'cut', say: 'Swipe down to chop it into slices!' }, deco('dip', [['#5a3018', 'Dark chocolate', CHOC], ['#fff3da', 'White chocolate', '#fff3da'], ['#ff9fc4', 'Strawberry', '#ff9fc4']], 'Dip them! Tap each one.')] },
  { id: 'cannoli', name: 'Cannoli', it: 'Crispy tubes, creamy middle', dough: '#f3d596', steps: [add(['flour', 'sugar', 'butter', 'cinnamon'], 'First the shells. Fill the bowl!'), stir('Knead and stir!'), roll('shaped', 'Rub to wrap the dough round the tubes.'), bake('fry', 'Sizzle! Fry them golden.'), add(['ricotta', 'icing', 'chips'], 'Now the creamy filling!'), stir('Whip it fluffy.'), { t: 'fill', key: 'filled', say: 'Press and HOLD to squeeze in the filling.' }, deco('top', [['chocbits', 'Chocolate chips', CHOC], ['pistachio', 'Pistachios', '#8fc24a'], ['cherry', 'Cherries', '#d8204a']], 'Dress up the ends. Tap each one!')] },
  { id: 'rainbow', name: 'Rainbow Cookies', it: 'Green, white and red', dough: '#f4dfae', steps: [add(['paste', 'sugar', 'butter', 'eggs', 'flour'], 'The flag cookies! Fill the bowl.'), stir('Mix it very well.'), paint('green', 'Spread the green batter in the first pan.'), paint('white', 'Now spread the white batter.'), paint('red', 'And the red. Fill the whole pan!'), bake('oven', 'Open the oven for our layers.'), paint('jam1', 'Spread raspberry jam all over the green.'), paint('jam2', 'More jam! Spread it on the white.'), paint('choc', 'Now spread melted chocolate on top.'), { t: 'cut', key: 'cut', say: 'Swipe down to cut little squares!' }] },
  { id: 'pignoli', name: 'Pignoli', it: 'Pine nut cookies', dough: '#f4dca6', steps: [add(['paste', 'sugar', 'whites'], 'Only three things. Easy!'), stir('Squish and stir.'), roll('shaped', 'Rub in circles to roll little balls.'), deco('top', [['pine', 'Pine nuts', '#f6e2ae']], 'Press pine nuts on each one.'), bake('oven', 'Open up the oven, tesoro.'), deco('dust', [['sugar', 'Snowy sugar', '#ffffff'], ['none', 'Just as they are', '#e0a860']], 'A little snow on top?')] },
];
const PRAISE = ['Brava!', 'Bravissimo!', 'Perfetto!', 'That’s my tesoro!', 'Mamma mia, so good!'], OOPS = ['No no, not in this one!', 'Mamma mia! Put that back!', 'Eh? In a cookie? Never!', 'Nonna says no, tesoro!'];

// ---------- little pictures of the pantry things, drawn once ----------
const PICS = {};
function picture(id) { if (PICS[id]) return PICS[id]; const [, shape, color] = FOOD[id], c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.lineWidth = 5; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#4a2a1a'; x.fillStyle = color;
  const path = (f, fill = color) => { x.beginPath(); f(); x.fillStyle = fill; x.fill(); x.stroke(); }, oval = (cx, cy, rx, ry, fill, r = 0) => path(() => x.ellipse(cx, cy, rx, ry, r, 0, 7), fill), rect = (a, b, w, h, fill, r = 8) => path(() => x.roundRect(a, b, w, h, r), fill);
  if (shape === 'sack') { path(() => { x.moveTo(28, 26); x.quadraticCurveTo(10, 60, 18, 86); x.lineTo(78, 86); x.quadraticCurveTo(86, 60, 68, 26); x.closePath(); }); rect(30, 12, 36, 14, '#d8a860'); rect(30, 48, 36, 20, id === 'flour' ? '#d8a860' : id === 'icing' ? '#ff8fc0' : '#5fb4e8'); }
  if (shape === 'eggs') { oval(32, 52, 18, 24, color, -.2); oval(62, 58, 18, 24, '#fff4dc', .2); }
  if (shape === 'cup') { path(() => { x.moveTo(20, 30); x.lineTo(76, 30); x.lineTo(68, 84); x.lineTo(28, 84); x.closePath(); }, '#cfeaf5'); oval(48, 34, 26, 7, '#ffffff'); }
  if (shape === 'block') { rect(14, 40, 68, 36, color); path(() => { x.moveTo(14, 44); x.lineTo(28, 26); x.lineTo(92, 26); x.lineTo(80, 42); x.closePath(); }, '#fff2b8'); rect(36, 46, 26, 26, id === 'paste' ? '#d8402f' : '#5fb4e8', 3); }
  if (shape === 'lemon') { oval(48, 52, 36, 26, color, -.4); oval(68, 22, 14, 7, '#4fae4f', -.6); }
  if (shape === 'star') { for (let i = 0; i < 8; i++) oval(48 + Math.cos(i * .785) * 22, 50 + Math.sin(i * .785) * 22, 20, 8, color, i * .785); oval(48, 50, 9, 9, '#c9925a'); }
  if (shape === 'bottle') { rect(28, 34, 40, 54, color, 12); rect(38, 16, 20, 20, color, 3); rect(36, 8, 24, 10, '#ffd23f', 3); rect(32, 50, 32, 22, CREAM, 3); }
  if (shape === 'sticks') { x.save(); x.translate(48, 50); x.rotate(-.6); rect(-36, -18, 72, 13, color, 6); rect(-34, -3, 72, 13, '#c8783a', 6); rect(-38, 12, 72, 13, color, 6); x.restore(); }
  if (shape === 'nuts') for (const [a, b, r] of [[30, 34, .5], [64, 32, -.4], [46, 52, 1.2], [24, 66, -.8], [66, 66, .3], [46, 78, -.2]]) oval(a, b, 15, 9, color, r);
  if (shape === 'tub') { path(() => { x.moveTo(14, 40); x.lineTo(82, 40); x.lineTo(72, 84); x.lineTo(24, 84); x.closePath(); }, '#8fd0f0'); oval(48, 40, 34, 13, color); oval(48, 34, 16, 8, color); }
  if (shape === 'jar') { rect(22, 28, 52, 60, color, 16); rect(20, 14, 56, 16, '#d8402f', 5); rect(32, 46, 32, 24, CREAM, 4); }
  if (shape === 'sock') path(() => { x.moveTo(30, 10); x.lineTo(60, 10); x.lineTo(60, 52); x.quadraticCurveTo(88, 64, 78, 82); x.quadraticCurveTo(62, 94, 34, 68); x.closePath(); });
  if (shape === 'fish') { path(() => { x.moveTo(62, 50); x.lineTo(88, 28); x.lineTo(88, 72); x.closePath(); }); oval(40, 50, 32, 22, color); oval(26, 44, 4, 4, '#1a1a1a'); }
  if (shape === 'onion') { path(() => { x.moveTo(48, 12); x.bezierCurveTo(52, 32, 86, 36, 80, 64); x.bezierCurveTo(72, 92, 24, 92, 16, 64); x.bezierCurveTo(10, 36, 44, 32, 48, 12); }); path(() => { x.moveTo(48, 24); x.quadraticCurveTo(30, 54, 40, 82); }, 'transparent'); }
  if (shape === 'pickle') { oval(48, 50, 18, 40, color, .7); for (const [a, b] of [[40, 56], [52, 44], [60, 34], [34, 68]]) oval(a, b, 2, 2, '#a8cf60'); }
  if (shape === 'worm') { x.lineWidth = 22; x.beginPath(); x.moveTo(12, 66); x.bezierCurveTo(32, 14, 56, 94, 82, 36); x.stroke(); x.lineWidth = 13; x.strokeStyle = color; x.stroke(); }
  if (shape === 'duck') { oval(44, 62, 32, 22, color); oval(58, 34, 19, 19, color); oval(78, 38, 12, 6, '#ff8a1f'); oval(62, 30, 3, 3, '#1a1a1a'); }
  return PICS[id] = c.toDataURL(); }

const CSS = `.nk{position:fixed;pointer-events:auto;touch-action:none}.nk[hidden]{display:none}#nkpad{inset:74px 0 0;position:fixed}@media(max-height:500px){#nkpad{top:60px}}
.nkbook{left:50%;top:calc(74px + env(safe-area-inset-top));transform:translateX(-50%);width:min(720px,calc(100vw - 20px));max-height:calc(100vh - 90px);overflow:auto;touch-action:pan-y;background:#fff8e4;border-radius:26px;padding:14px;border:5px solid #ff8fc0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;color:#7a1f3a}
.nkbook h3{grid-column:1/-1;font-size:28px;line-height:1.1}.nkbook button{touch-action:pan-y;background:#ffe3ee;border-radius:18px;padding:12px 8px 9px;font-weight:800;font-size:20px;line-height:1.1;color:#7a1f3a;box-shadow:0 5px 0 #e79ab8;display:grid;gap:3px;align-content:center;min-height:86px}.nkbook small{font-size:13px;font-weight:700;color:#2f7a4b}.nkbook em{font-style:normal;font-size:14px;color:#b47800}
.nklist{left:max(10px,env(safe-area-inset-left));top:calc(76px + env(safe-area-inset-top));background:#fff8e4;border-radius:18px;padding:10px 16px 8px;color:#7a1f3a;font-weight:800;font-size:17px;line-height:1.35;border:4px solid #ff8fc0;pointer-events:none;max-width:46vw}.nklist b{display:block;font-size:19px}.nklist .got{color:#2f9e4f}.nklist .got::before{content:'✓ '}.nklist span{display:block}.nklist span:not(.got)::before{content:'○ '}
.nkbar{left:50%;transform:translateX(-50%);bottom:max(10px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:max-content;max-width:calc(100vw - 12px)}
.nkbar button{background:#fff8e4;border-radius:18px;min-width:92px;min-height:56px;padding:6px 10px 5px;font-weight:800;font-size:15px;line-height:1.05;color:#4a2a1a;box-shadow:0 5px 0 rgba(90,30,50,.4);display:grid;justify-items:center;align-content:center;gap:3px;touch-action:none}.nkbar img{width:54px;height:54px;pointer-events:none}.nkbar button.used{opacity:.35}.nkbar button[aria-pressed=true]{background:#ffc93c}.nkbar button.no{animation:nkno .4s}.nkbar i{display:block;width:30px;height:30px;border-radius:50%;border:3px solid #4a2a1a}.nkbar .big{min-width:190px;font-size:22px;background:#2f9e4f;color:#fff;padding:12px 18px 8px}.nkbar .big.now{background:#ffc93c;color:#4a2a1a;animation:nkgo .5s ease-in-out infinite}
.nkmeter{left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom));width:min(420px,80vw);height:30px;border-radius:15px;border:4px solid #fff;background:linear-gradient(90deg,#f8e3a8 0 45%,#2f9e4f 45% 75%,#8a4a18 75%);pointer-events:none}.nkmeter i{position:absolute;top:-10px;width:10px;height:42px;margin-left:-5px;border-radius:5px;background:#fff;box-shadow:0 0 0 3px #4a2a1a}
@keyframes nkno{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}@keyframes nkgo{50%{transform:scale(1.07)}}
#game[data-game=nonna] #gsay{color:#7a1f3a;top:calc(76px + env(safe-area-inset-top));border:4px solid #ff8fc0;width:max-content;max-width:min(420px,50vw)}#game[data-game=nonna] .gtrack i{background:#ff8fc0}
@media(max-width:640px){.nkbook{grid-template-columns:repeat(2,1fr);padding:10px;gap:8px}.nkbook button{font-size:17px;min-height:78px}.nkbar{width:calc(100vw - 8px);gap:6px}.nkbar button{min-width:0;width:calc(25vw - 9px);font-size:12.5px;padding:4px 2px}.nkbar img{width:42px;height:42px}.nkbar .big{width:auto;min-width:200px}.nklist{font-size:14px;padding:7px 10px}.nklist b{font-size:15px}.nkmeter{bottom:calc(100px + env(safe-area-inset-bottom))}#game[data-game=nonna] #gsay{font-size:17px;left:auto;right:8px;transform:none;max-width:52vw}}
@media(max-height:500px){.nkbook{grid-template-columns:repeat(3,1fr);top:62px;max-height:calc(100vh - 70px)}.nkbook button{min-height:66px}.nkbook h3{font-size:20px}.nkbar button{min-height:40px;min-width:74px;font-size:12px}.nkbar img{width:34px;height:34px}.nklist{top:62px;font-size:13px;line-height:1.25}#game[data-game=nonna] #gsay{top:62px;left:auto;right:10px;transform:none;font-size:16px;max-width:30vw;padding:8px 12px 5px}.nkmeter{bottom:74px}}`;

// ---------- the treats ----------
const shade = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(k, 0, 1)).getHexString();
const SPR = ['#ff4fa3', '#ffd21f', '#2f9bff', '#45cf5f', '#a45cff', '#ff6a2e'];
function sprinkle(k, kind, spots) { spots.forEach(([x, y, z], i) => { if (kind === 'sugar') k.add(ball(.014, 0), '#ffffff', at(x, y, z)); else if (kind === 'rainbow') k.add(box(.055, .016, .018), SPR[i % 6], at(x, y, z, 0, i * 2.1, 0)); else if (kind === 'pinksugar') k.add(ball(.022, 0), i % 2 ? '#ff5fae' : '#ffb7cf', at(x, y, z)); else if (kind === 'chocbits') k.add(ball(.026, 0), CHOC, at(x, y, z)); else if (kind === 'pistachio') k.add(ball(.024, 0), i % 2 ? '#8fc24a' : '#6fa030', at(x, y, z)); else if (kind === 'pine') k.add(ball(.026, 0), '#fff0c0', at(x, y, z, 0, i * 1.7, 0, [1.7, .8, .8])); }); }
const ring = (n, r, y) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + .5) / n) * r; return [Math.cos(a) * q, typeof y === 'function' ? y(q / r) : y, Math.sin(a) * q]; });
// one finished-or-unfinished treat. o: bake 0..1.6, and what has been done to it
function treat(id, o) { const amt = o.amt || {}, few = (list, key) => list.slice(0, Math.ceil(list.length * (amt[key] ?? 1))), grow = .45 + .55 * (amt.icing ?? 1), k = new Kit(), dough = RECIPES.find(r => r.id === id).dough, b = o.bake || 0, col = b <= 1 ? shade(dough, '#dd9a45', b) : shade('#dd9a45', '#6b3814', (b - 1) / .6);
  if (id === 'sprinkle') { k.add(ball(.19, 1), col, at(0, .12, 0, 0, 0, 0, [1, .72, 1])); if (o.icing) k.add(new THREE.SphereGeometry(.175, 10, 4, 0, 6.29, 0, 1.25), o.icing, at(0, .15, 0, 0, 0, 0, [1.08 * grow, .7, 1.08 * grow])); if (o.top) sprinkle(k, o.top, few(ring(16, .14, q => .27 - q * q * .06), 'top')); }
  if (id === 'pignoli') { k.add(ball(.19, 1), col, at(0, .1, 0, 0, 0, 0, [1, .62, 1])); if (o.top) sprinkle(k, 'pine', few(ring(15, .16, q => .22 - q * q * .08), 'top')); if (o.dust === 'sugar') sprinkle(k, 'sugar', few(ring(30, .17, q => .245 - q * q * .08), 'dust')); }
  if (id === 'pizzelle') { k.add(cyl(.22, .22, .035, 18), col, at(0, .03, 0)); const line = shade(col, '#8a5a20', .28); for (let i = 0; i < 4; i++) k.add(box(.38, .014, .022), line, at(0, .052, 0, 0, i * .785, 0)); for (const r of [.09, .19]) k.add(new THREE.TorusGeometry(r, .013, 4, 18), line, at(0, .05, 0, 1.571)); if (o.top === 'sugar') sprinkle(k, 'sugar', few(ring(40, .2, .072), 'top')); else if (o.top === 'drizzle') for (let i = -2; i < -2 + Math.ceil(5 * (amt.top ?? 1)); i++) k.add(box(.36 - Math.abs(i) * .06, .016, .022), CHOC, at(0, .07, i * .07, 0, i % 2 ? .25 : -.25, 0)); else if (o.top) sprinkle(k, o.top, few(ring(16, .18, .07), 'top')); }
  if (id === 'biscotti') { const oval = (r, h, c, y, from = 0, len = 6.29) => k.add(new THREE.CylinderGeometry(r, r, h, 16, 1, false, from, len), c, at(0, y, 0, 0, 0, 0, [1.5, 1, .8])); oval(.16, .09, col, .055); oval(.125, .1, shade(col, '#fff0c8', .45), .056); for (const [x, z] of [[-.11, -.02], [.02, .04], [.12, -.04]]) k.add(ball(.032, 0), '#8a4a1e', at(x, .11, z, 0, z * 30, 0, [1.4, .5, .9])); if (o.dip) oval(.168, .115, o.dip, .056, 0, 3.1416 * (amt.dip ?? 1)); }
  if (id === 'cannoli') { const tube = () => k.add(cyl(.11, .11, .4, 12, true), col, at(0, .12, 0, 0, 0, 1.571)); tube(); k.add(cyl(.088, .088, .38, 12, true), shade(col, '#8a5a20', .3), at(0, .12, 0, 0, 0, 1.571)); for (const s of [-1, 1]) k.add(new THREE.TorusGeometry(.099, .014, 5, 12), col, at(s * .2, .12, 0, 0, 1.571)); k.add(box(.27, .02, .035), shade(col, '#8a5a20', .35), at(0, .228, .02, 0, .3, 0)); if (!o.bake && !o.filled) k.add(cyl(.05, .05, .52, 8), '#c9d2dc', at(0, .12, 0, 0, 0, 1.571)); if (o.filled) for (const s of [-1, 1]) { const f = .3 + .7 * Math.min(1, o.filled); k.add(ball(.1, 1), '#fffaf0', at(s * .2, .12, 0, 0, 0, 0, [.75 * f, f, f])); if (o.top) { const spots = ring(9, .065, 0).map(([a, , c], i) => [s * (.27 + (i % 2) * .012), .12 + a, c]); if (o.top === 'cherry') { k.add(ball(.05, 1), '#d8204a', at(s * .26, .21, 0)); k.add(box(.012, .08, .012), '#3f8f3f', at(s * .27, .27, 0, 0, 0, s * -.4)); } else sprinkle(k, o.top, few(spots, 'top')); } } if (o.filled) sprinkle(k, 'sugar', Array.from({ length: 16 }, (_, i) => [-.15 + i * .02, .232, Math.sin(i * 4) * .045])); }
  if (id === 'rainbow') { const layer = (y, c, h = .06) => k.add(box(.3, h, .3), c, at(0, y, 0)), toast = c => shade(c, '#a0662a', Math.max(0, b - .9) * 1.6); layer(.03, toast('#4fae5a')); layer(.069, '#c22a52', .018); layer(.108, toast('#fff0cc')); layer(.147, '#c22a52', .018); layer(.186, toast('#e8574a')); layer(.232, CHOC, .034); }
  return k.mesh(); }

export function create({ sound, el, done, mix, calm }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 100); scene.background = new THREE.Color('#ffd9c2'); scene.fog = new THREE.Fog('#ffd9c2', 18, 34);
  scene.add(new THREE.HemisphereLight('#fff6ee', '#a86a4a', 2.1)); const sun = new THREE.DirectionalLight('#fff1dc', 1.6); sun.position.set(-3, 7, 6); scene.add(sun);
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const solid = k => { const m = k.mesh(); scene.add(m); return m; }, drop = m => { if (m) { m.removeFromParent(); m.traverse(o => o.geometry?.dispose()); } };
  // ---------- the kitchen ----------
  { const k = new Kit(); for (let x = -9; x < 9; x++) for (let y = 0; y < 12; y++) k.add(box(.98, .98, .1), (x + y) % 2 ? '#ffe9d6' : '#ffd3bd', at(x + .5, y * 1 - 2, -3.2));
    k.add(box(30, .2, 12), '#b9774a', at(0, -2.6, 0));
    k.add(box(6.6, .16, 2.7), '#f3eee8', at(0, .3, .35)); k.add(box(6.3, 1.7, 2.45), '#8fcbb0', at(0, -.65, .35)); for (let x = -2.1; x <= 2.1; x += 2.1) { k.add(box(1.9, 1.25, .06), '#a5dcc4', at(x, -.65, 1.6)); k.add(ball(.07), '#ffd23f', at(x, -.2, 1.66)); }
    for (const s of [-1, 1]) { k.add(box(2.2, .1, .5), WOOD, at(s * 2.6, 1.05, -2.9)); for (let i = 0; i < 4; i++) { const x = s * 2.6 - .75 + i * .5; k.add(cyl(.17, .17, .42, 10), ['#ff8fc0', '#ffd23f', '#5fb4e8', '#e8574a'][(i + (s > 0 ? 2 : 0)) % 4], at(x, 1.31, -2.9)); k.add(cyl(.12, .12, .07, 10), CREAM, at(x, 1.56, -2.9)); } }
    // a window with the forest outside, a wreath of garlic and a little flag
    const n0 = k.p.length; k.add(box(2.5, 1.7, .08), '#aee0ff', at(0, 2.7, -3.12)); k.add(box(2.5, .5, .09), '#59ad5e', at(0, 2.1, -3.11)); for (const [x, s] of [[-.8, .42], [.75, .34], [.3, .25]]) k.add(new THREE.ConeGeometry(s, s * 2.4, 7), '#2f8f55', at(x, 2.25 + s, -3.06)); for (const x of [-1.3, 0, 1.3]) k.add(box(.12, 1.85, .14), CREAM, at(x, 2.7, -3.05)); for (const y of [1.82, 3.58]) k.add(box(2.75, .14, .16), CREAM, at(0, y, -3.05)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.add(box(.19, 1.9 - i * .06, .09), i % 2 ? '#e8574a' : '#ff8fa0', at(s * (1.52 + i * .15), 2.68, -2.98));
    [GREEN, '#ffffff', RED].forEach((c, i) => k.add(box(.24, .5, .05), c, at(-4.1 + i * .24, 2.9, -3.1)));
    for (let i = 0; i < 6; i++) k.add(ball(.13), i % 2 ? '#f4eef6' : '#e8574a', at(3.9 + Math.sin(i * 2) * .06, 3.3 - i * .2, -3.02, 0, 0, 0, [1, 1.15, 1])); for (let i = n0 + 1; i < k.p.length; i += 3) k.p[i] -= 1.2;
    solid(k); }
  const TOP = .385;

  // ---------- Nonna ----------
  const nonna = new Gorilla(scene, NONNA), rest = { v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9, grounded: true };
  const hands = [{ p: V(), y: V(0, 1, 0) }, { p: V(), y: V(0, 1, 0) }], home = V(0, .62, -1.45);
  // ---------- bowl, spoon, pan, iron, oven ----------
  const bowl = new THREE.Group(); scene.add(bowl); { const pts = [[0, 0], [.34, 0], [.56, .16], [.66, .42], [.6, .43], [.5, .2], [.3, .08], [0, .08]].map(([x, y]) => new THREE.Vector2(x, y)), k = new Kit(); k.add(new THREE.LatheGeometry(pts, 24), (n, c) => c.y > .24 && c.y < .34 ? '#ffffff' : '#ff8fc0'); bowl.add(k.mesh()); }
  const goo = new THREE.Mesh(new THREE.SphereGeometry(.56, 24, 8, 0, 6.29, 0, 1.571), new THREE.MeshLambertMaterial({ color: '#f8e3a8', flatShading: true })); goo.position.y = .09; bowl.add(goo);
  const spoon = new THREE.Group(); bowl.add(spoon); { const k = new Kit(); k.add(cyl(.035, .035, .75, 7), WOOD, at(.1, .55, 0, 0, 0, -.28)); k.add(ball(.11), WOOD, at(0, .2, 0, 0, 0, 0, [1, .6, 1])); spoon.add(k.mesh()); }
  const lumps = new THREE.Group(); bowl.add(lumps);
  bowl.position.set(0, TOP, .35);
  const gear = {}; const make = (name, f) => { const k = new Kit(); f(k); const m = solid(k); m.visible = false; gear[name] = m; };
  make('tray', k => { k.add(box(2.3, .06, 1.45), '#aeb8c4', at(0, .03, 0)); for (const s of [-1, 1]) { k.add(box(2.34, .08, .06), '#8d99a8', at(0, .07, s * .73)); k.add(box(.06, .08, 1.45), '#8d99a8', at(s * 1.16, .07, 0)); } });
  make('board', k => { k.add(box(2.3, .07, 1.45), '#d9a066', at(0, .035, 0)); k.add(cyl(.08, .08, .08, 10), '#8a5a35', at(1.05, .05, -.6)); });
  make('fry', k => { k.add(cyl(1.3, 1.15, .1, 28), '#2f2f38', at(0, .03, 0, 0, 0, 0, [1, 1, .64])); k.add(cyl(1.22, 1.22, .03, 28), '#e8b23a', at(0, .08, 0, 0, 0, 0, [1, 1, .64])); k.add(box(.9, .08, .16), '#2f2f38', at(1.7, .07, 0)); });
  const TRAY = V(0, TOP, .5), spot = i => V(TRAY.x - .68 + (i % 3) * .68, TOP + .08, TRAY.z - .3 + (i / 3 | 0) * .62);
  // a real oven: a red cabinet with knobs, a glowing inside, and a window door with a handle that swings down
  const OVEN = { z: -.1, front: .66, in: -.12, out: 1.34 }, STEEL = '#c9d2dc', OUT = '#d8444a';
  const oven = new THREE.Group(); oven.position.set(0, TOP, 0); scene.add(oven); oven.visible = false;
  { const k = new Kit(); k.add(box(2.8, .12, 1.7), OUT, at(0, .06, -.19)); for (const s of [-1, 1]) { k.add(box(.16, 1.24, 1.72), OUT, at(s * 1.36, .72, -.19)); k.add(box(.04, 1.0, 1.55), '#4a4048', at(s * 1.265, .64, -.19)); for (const y of [.3, .66]) k.add(box(.05, .035, 1.5), STEEL, at(s * 1.23, y, -.19)); }
    k.add(box(2.88, .34, 1.74), OUT, at(0, 1.45, -.19)); k.add(box(2.6, .24, .04), STEEL, at(0, 1.45, .69)); for (const x of [-1, -.65, .65, 1]) { k.add(cyl(.09, .09, .08, 14), '#2b2b33', at(x, 1.45, .75, 1.571)); k.add(box(.022, .085, .02), '#ffffff', at(x, 1.475, .8, 0, 0, x)); } k.add(box(.62, .15, .03), '#14261c', at(0, 1.45, .72)); for (let i = 0; i < 4; i++) k.add(box(.05, .09, .012), '#7dff9e', at(-.17 + i * .11 + (i > 1 ? .01 : 0), 1.45, .742));
    k.add(box(2.52, .02, 1.55), '#3d343b', at(0, .13, -.19)); for (let x = -1.1; x <= 1.1; x += .22) k.add(box(.03, .025, 1.45), STEEL, at(x, .17, -.19)); oven.add(k.mesh()); }
  const oback = new THREE.Mesh(box(2.56, 1.16, .06), new THREE.MeshBasicMaterial({ color: '#3a3038' })); oback.position.set(0, .7, -.99); oven.add(oback);
  const coils = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#55444a' })); { const parts = new THREE.Group(); for (const y of [.3, 1.14]) for (let i = 0; i < 2; i++) { const c = new THREE.Mesh(cyl(.03, .03, 2.3, 8), coils.material); c.rotation.z = 1.571; c.position.set(0, y + i * .1 - .05, -.93); parts.add(c); } oven.add(parts); }
  const door = new THREE.Group(); door.position.set(0, .12, OVEN.front + .02); oven.add(door);
  { const k = new Kit(); k.add(box(2.56, .2, .09), OUT, at(0, .1, 0)); k.add(box(2.56, .24, .09), OUT, at(0, 1.02, 0)); for (const s of [-1, 1]) { k.add(box(.2, .72, .09), OUT, at(s * 1.18, .55, 0)); k.add(box(.04, .74, .1), STEEL, at(s * 1.07, .55, 0)); } for (const y of [.21, .89]) k.add(box(2.18, .04, .1), STEEL, at(0, y, 0));
    for (const s of [-1, 1]) k.add(box(.09, .09, .2), STEEL, at(s * .85, 1.04, .12)); k.add(cyl(.065, .065, 2.05, 12), '#f4f7fb', at(0, 1.04, .23, 0, 0, 1.571)); door.add(k.mesh());
    const glass = new THREE.Mesh(box(2.12, .66, .02), new THREE.MeshBasicMaterial({ color: '#cfeeff', transparent: true, opacity: .14, depthWrite: false })); glass.position.set(0, .55, 0); door.add(glass); for (const [x, w] of [[-.7, .09], [-.52, .04]]) { const shine = new THREE.Mesh(box(w, .5, .005), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .3, depthWrite: false })); shine.position.set(x, .56, .02); shine.rotation.z = -.5; door.add(shine); } }
  // the pizzelle iron: the lid hinges at the back and comes down over the cookies
  const iron = new THREE.Group(); iron.position.set(0, TOP, .5); scene.add(iron); iron.visible = false; const lid = new THREE.Group(); lid.position.set(0, .2, -.82); iron.add(lid);
  { const k = new Kit(); k.add(box(2.3, .09, 1.55), '#3c3c46', at(0, .045, 0)); for (const s of [-1, 1]) k.add(cyl(.07, .07, .35, 10), '#2b2b33', at(s * .7, .12, -.82, 0, 0, 1.571)); for (let i = 0; i < 6; i++) k.add(new THREE.TorusGeometry(.245, .016, 5, 22), '#6a6a78', at(-.68 + (i % 3) * .68, .095, -.3 + (i / 3 | 0) * .62, 1.571)); iron.add(k.mesh());
    const u = new Kit(); u.add(box(2.3, .1, 1.55), '#4a4a58', at(0, 0, .82)); for (let i = 0; i < 6; i++) { const x = -.68 + (i % 3) * .68, z = .52 + (i / 3 | 0) * .62; for (const y of [.055, -.055]) u.add(new THREE.TorusGeometry(.245, .016, 5, 22), '#7a7a8a', at(x, y, z, 1.571)); } for (const s of [-1, 1]) u.add(box(.1, .06, .26), STEEL, at(s * .5, 0, 1.68)); u.add(cyl(.07, .07, 1.35, 12), '#d8402f', at(0, 0, 1.82, 0, 0, 1.571)); lid.add(u.mesh()); }
  const puffs = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(ball(.1, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m; });
  // the things that follow your finger: a spreading knife, a piping bag, a chopping knife
  const hand = {}; const util = (name, f) => { const k = new Kit(); f(k); const m = solid(k); m.visible = false; hand[name] = m; };
  util('spread', k => { k.add(box(.17, .02, .46), '#e6edf4', at(0, .03, .02, -.25)); k.add(cyl(.05, .05, .4, 8), '#d8402f', at(0, .2, .4, 1.05)); });
  util('bag', k => { k.add(new THREE.ConeGeometry(.17, .46, 12), '#fff3da', at(0, .32, 0, 3.1416)); k.add(cyl(.035, .022, .1, 8), '#c9d2dc', at(0, .06, 0)); k.add(ball(.14), '#ffb7cf', at(0, .56, 0, 0, 0, 0, [1, .7, 1])); });
  util('knife', k => { k.add(box(.03, .2, .62), '#e6edf4', at(0, .12, 0)); k.add(box(.07, .09, .3), '#4a2a1a', at(0, .17, .45)); });
  const doughMat = new THREE.MeshLambertMaterial({ flatShading: true });
  const slab = new THREE.Group(); scene.add(slab);
  const platter = (() => { const k = new Kit(); k.add(cyl(1.3, 1.1, .08, 30), '#ffffff', at(0, .04, 0, 0, 0, 0, [1, 1, .66])); k.add(new THREE.TorusGeometry(1.24, .035, 5, 36), '#ff8fc0', at(0, .09, 0, 1.571, 0, 0, [1, .66, 1])); const m = solid(k); m.position.copy(TRAY); m.visible = false; return m; })();

  // ---------- state ----------
  let state = 'intro', t = 0, R = null, si = 0, step = null, made, items = [], count = 0, prog = 0, bakeLv = 0, shown = -1, stirA = null, pick = null, mistakes = 0, wait = 0, flying = [], friend = null, busy = 0, wave = 0, stirred = 0, angle = 0, finished = false, phase = '', open = 0, openTo = 0, slide = 0, slideTo = 0, ready = false, held = false, gesture = null, chop = 0, flip = 0, flipTo = 0, look_ = 0;
  const tip = V();
  const say = (text, long = 2800) => { el.say.textContent = text; el.say.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => el.say.classList.remove('on'), long); };

  // ---------- sound: little blips, and a tarantella ----------
  const tone = (f, dur, vol, type = 'triangle', when = 0) => { const ac = sound(); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + when; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + dur); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + dur + .02); };
  const TUNE = [69, 72, 76, 76, 74, 72, 71, 74, 77, 77, 76, 74, 72, 76, 81, 80, 77, 74, 76, 71, 68, 69, 0, 0], hz = n => 440 * 2 ** ((n - 69) / 12); let beat = 0, nextAt = 0;
  function music() { const ac = sound(); if (!ac || state === 'intro') return; const now = ac.currentTime; if (nextAt < now) nextAt = now + .05; while (nextAt < now + .25) { const n = TUNE[beat % TUNE.length], w = nextAt - now; if (n) tone(hz(n), .17, .045, 'triangle', w); if (beat % 3 === 0) { const bar = (beat / 3 | 0) % 8; tone(hz([45, 40, 43, 45, 45, 41, 40, 45][bar]), .3, .06, 'sine', w); } else if (beat % 3 === 2) tone(hz(64), .08, .015, 'square', w); beat++; nextAt += .18; } }
  const good = () => [660, 880].forEach((f, i) => tone(f, .16, .12, 'triangle', i * .09)), bad = () => tone(150, .35, .14, 'sawtooth'), pop = () => tone(420 + Math.random() * 200, .1, .12, 'sine'), yum = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, .1, 'triangle', i * .1));

  // ---------- the page bits ----------
  el.extra.hidden = false; el.extra.className = 'on';
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = h('button', cls, text); b.onclick = e => { e.stopPropagation(); b.blur(); fn(b); }; return b; };
  const pad = h('div', 'nk'), book = h('div', 'nk nkbook'), list = h('div', 'nk nklist'), bar = h('div', 'nk nkbar'), meter = h('div', 'nk nkmeter'), needle = h('i'); pad.id = 'nkpad'; meter.append(needle);
  el.extra.replaceChildren(pad, book, list, bar, meter);
  const hideAll = () => { for (const e of [pad, book, list, bar, meter]) e.hidden = true; }; hideAll();

  function cookbook() { clearTreats(); hideAll(); bowl.visible = false; for (const g of Object.values(gear)) g.visible = false; platter.visible = false; state = 'book'; R = step = null; book.hidden = false; const cooked = read();
    book.replaceChildren(h('h3', '', 'Nonna’s recipe book'), ...RECIPES.map(r => { const b = btn('', '', () => cook(r)); b.append(h('span', '', r.name), h('small', '', r.it), h('em', '', cooked[r.id] ? '★'.repeat(cooked[r.id]) : 'not made yet')); return b; })); el.stars.textContent = `${Object.keys(cooked).length}/${RECIPES.length} made`; el.tries.textContent = ''; el.tries.style.display = 'none'; el.say.classList.remove('on'); el.bar.style.width = '0%'; }
  const read = () => { try { return JSON.parse(localStorage.getItem('canopy.nonnabook')) || {}; } catch { return {}; } };
  function cook(r) { R = r; si = 0; mistakes = 0; made = { paint: {} }; bakeLv = 0; finished = false; state = 'cook'; book.hidden = true; begin(); }
  function clearTreats() { for (const it of items) drop(it.m); items = []; for (const f of flying) drop(f.m); flying = []; drop(slab.children[0]); slab.clear(); lumps.clear(); oven.visible = iron.visible = false; for (const m of Object.values(hand)) m.visible = false; for (const m of puffs) m.material.opacity = 0; if (friend) { friend.g.dispose(); friend = null; } }
  const toasty = c => shade(c, '#a0662a', Math.max(0, bakeLv - .9) * 1.6), BATTER = { green: '#4fae5a', white: '#fff0cc', red: '#e8574a' };
  // where spreading happens: a flat patch cut into little squares, each square remembers if the knife has been there
  function patch(key) { if (key in BATTER) { const i = Object.keys(BATTER).indexOf(key); return { x: -.7 + i * .7, y: .075, w: .6, d: 1.1, nx: 5, nz: 9, h: .09, color: BATTER[key], r: .17 }; }
    const y = { jam1: .13, jam2: .252, choc: .374 }[key]; return { x: made.jam2done ? 0 : -.3, y, w: 1.4, d: 1.0, nx: 12, nz: 9, h: key === 'choc' ? .04 : .022, color: key === 'choc' ? CHOC : '#c22a52', r: .2 }; }
  const cells = key => made.paint[key] ||= new Set();
  function spread(k, key, q, color = q.color) { const full = cells(key).size >= q.nx * q.nz; if (full) return k.add(box(q.w, q.h, q.d), color, at(q.x, q.y + q.h / 2, 0)); for (const c of cells(key)) { const i = c % q.nx, j = c / q.nx | 0; k.add(box(q.w / q.nx * 1.12, q.h * (1 + (c * 7 % 5) * .05), q.d / q.nz * 1.12), color, at(q.x - q.w / 2 + (i + .5) * q.w / q.nx, q.y + q.h / 2, -q.d / 2 + (j + .5) * q.d / q.nz)); } }
  function cake(k) { if (!made.paint.jam1) { for (const key of Object.keys(BATTER)) { const q = patch(key); k.add(box(q.w + .08, .02, q.d + .08), '#7d8796', at(q.x, .065, 0)); for (const s of [-1, 1]) k.add(box(.04, .09, q.d + .08), '#aeb8c4', at(q.x + s * (q.w / 2 + .03), .11, 0)); if (made.paint[key]) spread(k, key, q, toasty(BATTER[key])); } return; }
    const x = made.jam2done ? 0 : -.3, layer = (y, c) => k.add(box(1.4, .1, 1), c, at(x, y, 0)), aside = (c, i) => k.add(box(.42, .09, .9), c, at(.95, .11 + i * .11, 0));
    layer(.08, toasty(BATTER.green)); spread(k, 'jam1', patch('jam1'));
    if (made.jam1done) { layer(.202, toasty(BATTER.white)); if (made.paint.jam2) spread(k, 'jam2', patch('jam2')); } else aside(toasty(BATTER.white), 0);
    if (made.jam2done) { layer(.324, toasty(BATTER.red)); if (made.paint.choc) spread(k, 'choc', patch('choc')); } else aside(toasty(BATTER.red), made.jam1done ? 0 : 1); }
  const flipUp = () => flip && R.id === 'cannoli' ? .12 * (1 - Math.cos(flip * 3.1416)) : 0; // turning over must not sink them into the pan
  const place = () => { const dz = slide_(), dy = oven.visible ? .16 : iron.visible ? .05 : 0; for (const it of items) if (!it.served) it.m.position.set(it.home.x, it.home.y + dy + flipUp(), it.home.z + dz); slab.position.set(TRAY.x, TRAY.y + .07 + dy, TRAY.z + dz); if (oven.visible) gear.tray.position.set(TRAY.x, TRAY.y + .16, TRAY.z + dz); };
  const slide_ = () => oven.visible ? OVEN.out + (OVEN.in - OVEN.out) * slide - TRAY.z : 0;
  function add_(m, x, y, z, s = 1) { m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); items.push({ m, home: m.position.clone() }); }
  function redraw() { for (const it of items) drop(it.m); items = []; drop(slab.children[0]); slab.clear(); if (!R) return;
    const id = R.id, o = { ...made, bake: bakeLv }, sliced = id === 'biscotti' || id === 'rainbow', n = sliced ? made.cut || 0 : 0;
    if (sliced && n < 6 && state === 'cook') { // the whole loaf, getting shorter with every chop, and the pieces lined up in front
      if (id === 'biscotti' && made.log !== undefined) { const k = new Kit(), full = .5 + made.log * 1.2, w = full * (1 - n / 6), r = .42 - made.log * .2, col = bakeLv <= 1 ? shade(R.dough, '#dd9a45', bakeLv) : shade('#dd9a45', '#6b3814', (bakeLv - 1) / .6), x0 = -full / 2 + w / 2; k.add(cyl(r, r, w, 14), col, at(x0, r * .65, -.18, 0, 0, 1.571, [.65, 1, 1])); for (let i = 0; i < 9 - n * 1.5; i++) k.add(ball(.045, 0), '#a8642c', at(x0 + (i / 8 - .5) * w * .85, r * 1.28, -.18 + Math.sin(i * 2.7) * r * .45)); slab.add(k.mesh()); }
      if (id === 'rainbow' && (made.paint.green || made.paint.jam1)) { const k = new Kit(); if (!n) cake(k); else { const w = 1.4 * (1 - n / 6), x = -.7 + w / 2; [[.08, toasty(BATTER.green), .1], [.141, '#c22a52', .022], [.202, toasty(BATTER.white), .1], [.263, '#c22a52', .022], [.324, toasty(BATTER.red), .1], [.394, CHOC, .04]].forEach(([y, c, h]) => k.add(box(w, h, .62), c, at(x, y, -.18))); } slab.add(k.mesh()); }
      for (let i = 0; i < n; i++) add_(treat(id, o), TRAY.x - .85 + i * .34, TOP + .08, TRAY.z + .5, .75);
      return place(); }
    const many = sliced ? n : Math.ceil(made.shaped || 0), bits = key => ({ icing: made.icingAmt?.[key], top: made.topAmt?.[key], dip: made.dipAmt?.[key], dust: made.dustAmt?.[key] });
    for (let i = 0; i < many; i++) { const part = sliced ? 1 : Math.min(1, (made.shaped || 0) - i), fill = Math.min(1, Math.max(0, (made.filled || 0) - i)); const m = treat(id, { ...o, icing: made.icingAt?.[i], top: made.topAt?.[i], dip: made.dipAt?.[i], dust: made.dustAt?.[i], amt: bits(i), filled: fill }), h = spot(i); add_(m, h.x, h.y, h.z, .3 + .7 * part); if (flip && id === 'cannoli') m.rotation.x = flip * 3.1416; }
    place(); }

  function tool() { for (const g of Object.values(gear)) { g.visible = false; g.position.copy(TRAY); } oven.visible = iron.visible = false; const s = step, cooking = R && R.steps.slice(0, si).some(q => q.t === 'bake');
    if (!R || s.t === 'add' || s.t === 'stir') return; const how = s.t === 'bake' ? s.how : null;
    if (how === 'iron' || (R.id === 'pizzelle' && !cooking)) iron.visible = true; else if (how === 'fry') gear.fry.visible = true; else if (how === 'oven') { oven.visible = true; gear.tray.visible = false; } else if (R.id === 'cannoli' && cooking) gear.board.visible = true; else gear[cooking || s.t !== 'rub' ? 'tray' : 'board'].visible = true;
    lid.rotation.x = how === 'iron' || iron.visible ? -1.85 : 0; }

  function begin() { step = R.steps[si]; if (!step) return serve(); hideAll(); count = 0; prog = 0; pick = null; stirA = null; held = false; gesture = null; phase = ''; flip = flipTo = 0; for (const m of Object.values(hand)) m.visible = false; el.bar.style.width = (si / R.steps.length * 100) + '%'; say(step.say, 3600);
    const s = step, mixing = s.t === 'add' || s.t === 'stir'; bowl.visible = mixing;
    if (s.t === 'add') { lumps.clear(); goo.visible = false; spoon.visible = false; stirred = 0; list.hidden = bar.hidden = false;
      const rows = s.need.map(id => { const r = h('span', '', FOOD[id][0]); r.dataset.id = id; return r; }); list.replaceChildren(h('b', '', R.name), ...rows);
      const extra = SILLY.slice().sort(() => Math.random() - .5).slice(0, 8 - s.need.length), shelf = [...s.need, ...extra].sort(() => Math.random() - .5);
      bar.replaceChildren(...shelf.map(id => { const b = btn('', '', () => putIn(id, b)), img = h('img'); img.src = picture(id); img.alt = ''; b.append(img, h('span', '', FOOD[id][0])); return b; })); }
    const big = (label, fn) => { pad.hidden = bar.hidden = false; const b = btn('big', label, fn); bar.replaceChildren(b); return b; };
    if (s.t === 'stir') { goo.visible = spoon.visible = true; goo.material.color.set(s === R.steps[1] ? R.dough : '#fff8ea'); goo.scale.set(1, .3, 1); big('Stir!', () => stirBy(.14)); }
    if (s.t === 'roll') { made.shaped = 0; big(R.id === 'pizzelle' ? 'Spoon' : R.id === 'cannoli' ? 'Wrap' : 'Roll', () => rollBy(.34)); }
    if (s.t === 'cut') { made.cut = 0; big('Chop!', chopOne); }
    if (s.t === 'fill') { made.filled = 0; const b = big('Hold to squeeze', () => {}); b.onpointerdown = () => held = true; b.onpointerup = b.onpointerleave = b.onpointercancel = () => held = false; hand.bag.visible = true; }
    if (s.t === 'rub') { made[s.key] = 0; big('Roll it', () => rubBy(.13)); }
    if (s.t === 'paint') { cells(s.key); big('Spread', () => { const q = patch(s.key), set = cells(s.key); let n = Math.ceil(q.nx * q.nz / 6); for (let j = 0; j < q.nz && n; j++) for (let i = 0; i < q.nx && n; i++) if (!set.has(j * q.nx + i)) { set.add(j * q.nx + i); tip.set(TRAY.x + q.x - q.w / 2 + (i + .5) * q.w / q.nx, 0, TRAY.z - q.d / 2 + (j + .5) * q.d / q.nz); n--; } painted(); }); const q = patch(s.key); tip.set(TRAY.x + q.x, 0, TRAY.z); hand.spread.visible = true; }
    if (s.t === 'bake') { bakeLv = 0; shown = -1; ready = false; open = openTo = 0; slide = slideTo = 0; pad.hidden = bar.hidden = false; phase = s.how === 'oven' ? 'open' : s.how === 'iron' ? 'shut' : 'bake'; if (s.how === 'iron') open = openTo = 1; if (s.how === 'fry') meter.hidden = false; bakeBar(); }
    if (s.t === 'deco') { made[s.key + 'At'] = []; made[s.key + 'Amt'] = [0, 0, 0, 0, 0, 0]; pick = s.choices[0][0]; pad.hidden = bar.hidden = false; const bs = s.choices.map(([v, n, c]) => { const b = btn('', '', () => { pick = v; for (const o of bs) o.setAttribute('aria-pressed', o === b); pop(); }), dot = h('i'); dot.style.background = c; b.append(dot, h('span', '', n)); b.setAttribute('aria-pressed', v === pick); return b; }); bar.replaceChildren(...bs, btn('', 'All of them!', () => { for (let i = 0; i < 6; i++) if (made[s.key + 'Amt'][i] < 1) { made[s.key + 'At'][i] ||= pick; made[s.key + 'Amt'][i] = 1; } good(); redraw(); decoCheck(); })); }
    tool(); redraw(); for (const it of items) it.m.visible = !mixing && !(s.t === 'bake' && s.how === 'oven'); slab.visible = !mixing && !(s.t === 'bake' && s.how === 'oven'); wait = 0; }

  // ---------- baking: open the door, slide the tray in, close it, watch, take them out ----------
  const DOING = { open: ['Open the oven', 'Grab the handle and pull the oven open!'], load: ['Slide the tray in', 'Push the tray up into the oven.'], shut: ['Close the door', 'Now close the door.'], bake: ['Open the door!', ''] };
  function bakeBar() { const how = step.how; let label = DOING[phase]?.[0]; if (how === 'iron') label = phase === 'shut' ? 'Close the lid' : 'Lift the lid!'; if (how === 'fry') label = 'Scoop them out!'; const bs = [btn('big', label, act)]; if (how === 'fry' && !flip && !flipTo) bs.push(btn('big', 'Flip them!', flipThem)); bar.hidden = false; bar.replaceChildren(...bs); }
  const clunk = () => { tone(120, .18, .18, 'square'); tone(900, .08, .06, 'triangle', .03); }, creak = () => { tone(300, .2, .06, 'sawtooth'); tone(420, .18, .05, 'sawtooth', .08); };
  function act() { if (!step || step.t !== 'bake' || wait) return; const how = step.how;
    if (phase === 'open') { phase = 'load'; openTo = 1; creak(); gear.tray.visible = true; for (const it of items) it.m.visible = true; slab.visible = true; say(DOING.load[1], 2400); }
    else if (phase === 'load') { if (open < .7) return; phase = 'shut'; slideTo = 1; pop(); say(DOING.shut[1], 2400); }
    else if (phase === 'shut') { if (how === 'oven' && slide < .7) return; phase = 'bake'; openTo = 0; clunk(); meter.hidden = false; say(how === 'iron' ? 'Sizzle! Watch the line.' : 'Look through the window. Wait for green!', 2600); }
    else return takeOut(false);
    bakeBar(); }
  function flipThem() { if (step?.t !== 'bake' || step.how !== 'fry' || flipTo) return; flipTo = 1; pop(); tone(700, .3, .08, 'sawtooth'); say('Flip! Like a real chef!', 1400); bakeBar(); }
  function takeOut(forced) { if (!step || step.t !== 'bake' || wait || phase !== 'bake') return; if (bakeLv < .9) { bad(); openTo = 0; return say('Not yet! Keep it closed until the line is green.', 1800); } if (bakeLv > 1.25 || forced) mistakes++; phase = 'out'; openTo = step.how === 'fry' ? 0 : 1; slideTo = 0; if (step.how !== 'fry') creak(); else pop(); meter.hidden = true; bar.hidden = true; next(1.9); if (forced) say('Nonna rescued them! A little toasty.', 2000); else if (bakeLv > 1.25) say('A little toasty. Still tasty!', 1600); }

  // ---------- the hands-on steps ----------
  function rollBy(d) { if (!step || step.t !== 'roll' || wait) return; const was = made.shaped; made.shaped = Math.min(6, was + d); if ((was | 0) !== (made.shaped | 0)) { pop(); wave = .5; redraw(); } else if ((was * 8 | 0) !== (made.shaped * 8 | 0)) redraw(); if (made.shaped >= 6) { redraw(); next(); } }
  function rubBy(d) { if (!step || step.t !== 'rub' || wait) return; const was = made[step.key]; made[step.key] = Math.min(1, was + d); if ((was * 8 | 0) !== (made[step.key] * 8 | 0)) { pop(); redraw(); } if (made[step.key] >= 1) { redraw(); next(); } }
  function chopOne() { if (!step || step.t !== 'cut' || wait || made.cut >= 6) return; const full = R.id === 'biscotti' ? .5 + (made.log ?? 1) * 1.2 : 1.4; chop = .25; hand.knife.position.set(TRAY.x - full / 2 + full * (1 - (made.cut + 1) / 6), TOP + .1, TRAY.z - .18); made.cut++; tone(160, .09, .2, 'square'); redraw(); if (made.cut >= 6) next(); }
  function squeeze(d) { if (!step || step.t !== 'fill' || wait) return; const was = made.filled; made.filled = Math.min(6, was + d); if ((was * 6 | 0) !== (made.filled * 6 | 0)) { tone(220 + (made.filled % 1) * 260, .08, .05, 'sine'); redraw(); } if ((was | 0) !== (made.filled | 0)) pop(); if (made.filled >= 6) { held = false; redraw(); next(); } }
  function painted() { const key = step.key, q = patch(key), set = cells(key), all = q.nx * q.nz; if (set.size >= all * .9) { for (let c = 0; c < all; c++) set.add(c); if (key === 'jam1' || key === 'jam2') made[key + 'done'] = true; } redraw(); if (set.size >= all) next(); }
  function paintAt(x, z) { if (!step || step.t !== 'paint' || wait) return; const q = patch(step.key), set = cells(step.key), was = set.size; for (let j = 0; j < q.nz; j++) for (let i = 0; i < q.nx; i++) { const cx = TRAY.x + q.x - q.w / 2 + (i + .5) * q.w / q.nx, cz = TRAY.z - q.d / 2 + (j + .5) * q.d / q.nz; if (Math.hypot(cx - x, cz - z) < q.r) set.add(j * q.nx + i); } if (set.size !== was) { if ((was / 6 | 0) !== (set.size / 6 | 0)) tone(260 + Math.random() * 90, .09, .05, 'sine'); painted(); } }
  const next = (long = 1.1) => { if (wait) return; good(); say(PRAISE[Math.random() * PRAISE.length | 0], 1100); pad.hidden = true; bar.hidden = true; held = false; wait = long; };
  function wrong(b, text) { mistakes++; bad(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say(text, 1800); wave = 1; }

  function putIn(id, b) { if (!step || step.t !== 'add' || wait || b.classList.contains('used')) return; if (!step.need.includes(id)) return wrong(b, OOPS[Math.random() * OOPS.length | 0]);
    b.classList.add('used'); count++; pop(); [...list.children].find(r => r.dataset.id === id)?.classList.add('got');
    const m = new THREE.Group(), k = new Kit(), c = FOOD[id][2]; if (id === 'eggs') for (const s of [-1, 1]) k.add(ball(.11), c, at(s * .11, 0, 0, 0, 0, 0, [1, 1.3, 1])); else if (FOOD[id][1] === 'nuts') for (let i = 0; i < 9; i++) k.add(ball(.055, 0), c, at(Math.cos(i * 2.4) * .14, i * .02, Math.sin(i * 2.4) * .12)); else if (FOOD[id][1] === 'block') k.add(box(.3, .16, .2), c); else k.add(ball(.19, 1), c, at(0, 0, 0, 0, 0, 0, [1, .75, 1])); m.add(k.mesh()); const a = count * 2.3, end = V(Math.cos(a) * .24, .16 + count * .03, Math.sin(a) * .22); m.position.set(end.x, 1.5, end.z); m.userData.end = end; lumps.add(m);
    if (count === step.need.length) next(); }
  function stirBy(d) { if (!step || step.t !== 'stir' || wait) return; prog = Math.min(1, prog + d * .5); angle += d * 7; stirred += d; if (stirred > .3) { stirred = 0; pop(); } goo.scale.y = .3 + prog * .28; for (const m of lumps.children) m.scale.setScalar(Math.max(.01, 1 - prog * 1.15)); if (prog >= 1) next(); }
  function decoAt(i, d) { if (!step || step.t !== 'deco' || wait || i < 0) return; const at_ = made[step.key + 'At'], amt = made[step.key + 'Amt']; if (at_[i] === pick && amt[i] >= 1) return; const was = amt[i], changed = at_[i] !== pick; at_[i] = pick; amt[i] = Math.min(1, amt[i] + d); if (changed || (was * 8 | 0) !== (amt[i] * 8 | 0)) { if (changed || amt[i] >= 1) pop(); redraw(); } decoCheck(); }
  function decoCheck() { if (made[step.key + 'Amt'].every(a => a >= 1)) next(); }

  // ---------- eating and sharing ----------
  function serve() { state = 'serve'; hideAll(); el.bar.style.width = '100%'; bowl.visible = false; for (const g of Object.values(gear)) g.visible = false; platter.visible = true; oven.visible = iron.visible = false; for (const m of Object.values(hand)) m.visible = false; slide = 0; redraw(); drop(slab.children[0]); slab.clear(); items.forEach((it, i) => { it.served = true; it.m.scale.setScalar(1); it.home = V(TRAY.x - .66 + (i % 3) * .66, TOP + .11, TRAY.z - .26 + (i / 3 | 0) * .52); it.m.position.copy(it.home); });
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1, cooked = read(); cooked[R.id] = Math.max(stars, cooked[R.id] || 0); try { localStorage.setItem('canopy.nonnabook', JSON.stringify(cooked)); } catch {} made.stars = stars; el.stars.textContent = '★'.repeat(stars); yum(); wave = 2; say(`Look at your ${R.name}! Eat one, or share?`, 4200); plateBar(); }
  function plateBar() { bar.hidden = false; const some = items.length > 0; bar.replaceChildren(...(some ? [btn('big', 'Eat one 😋', eat), btn('big', 'Share one 💝', friends)] : []), btn('', some ? 'All done' : 'Finished!', finish)); }
  function eat() { if (busy || !items.length) return; const it = items.pop(); busy = 1.7; wave = 1.5; bar.hidden = true; flying.push({ m: it.m, from: it.home.clone(), to: V(0, 1.15, 2.6), t: 0, eat: true, bites: 0 }); say('Yum! Gnam gnam…', 1500); }
  function friends() { if (busy || !items.length) return; const who = mix(3, ['Nonna']); bar.replaceChildren(...who.map(l => { const b = btn('', '', () => share(l)), dot = h('i'); dot.style.background = l.fur; b.append(dot, h('span', '', l.name)); return b; }), btn('', 'Nonna', () => share(null)), btn('', 'Back', plateBar)); say('Who gets one?', 2200); }
  function share(look) { if (busy || !items.length) return; const it = items.pop(); busy = 2.6; bar.hidden = true; const side = camera.aspect < .8 ? 1.15 : 2.3;
    if (look) { if (friend) friend.g.dispose(); friend = { g: new Gorilla(scene, look), look, p: V(side + 3, .62, -.6), to: V(side, .62, -.6), t: 0 }; } else wave = 2.4;
    flying.push({ m: it.m, from: it.home.clone(), to: look ? V(side - .15, 1.05, -.15) : V(0, 1.1, -.85), t: look ? -.6 : 0, eat: false, bites: 0 }); say(look ? `For you, ${look.name}!` : 'For me? Grazie, tesoro!', 1400); const thanks = look ? [`${look.name}: Mmm! Thank you!`, `${look.name}: The best I ever had!`, `${look.name}: Can I have the recipe?`][Math.random() * 3 | 0] : 'Delizioso! You cook like a real Italian!'; setTimeout(() => { if (state === 'serve') { say(thanks, 2000); yum(); } }, 1500); }
  function finish() { if (finished || busy) return; finished = true; state = 'won'; bar.hidden = true; done({ stars: made.stars, of: 3, tries: 1, text: `${R.name}: ${made.stars} of 3 stars. Nonna is so proud of you!` }); }

  // ---------- fingers ----------
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(V(0, 1, 0), 0), hitP = V(); let down = null;
  const nearest = e => { let best = -1, d = Math.max(56, innerWidth * .07); items.forEach((it, i) => { hitP.copy(it.m.position).y += .12; hitP.project(camera); const q = Math.hypot((hitP.x + 1) / 2 * innerWidth - e.clientX, (1 - hitP.y) / 2 * innerHeight - e.clientY); if (q < d) { d = q; best = i; } }); return best; };
  const under = (x, y, height) => { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, camera); plane.constant = -height; return ray.ray.intersectPlane(plane, hitP) ? hitP : null; };
  const paintPointer = (x, y) => { const q = patch(step.key), p = under(x, y, TRAY.y + .07 + q.y + q.h); if (p) { tip.set(p.x, 0, p.z); paintAt(p.x, p.z); } };
  pad.onpointerdown = e => { down = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, used: false }; try { pad.setPointerCapture(e.pointerId); } catch {} if (!step) return;
    if (step.t === 'paint') paintPointer(e.clientX, e.clientY); else if (step.t === 'deco') decoAt(nearest(e), .25); else if (step.t === 'roll') rollBy(.12); else if (step.t === 'fill') held = true; else if (step.t === 'bake') gesture = { from: phase, moved: 0 }; };
  pad.onpointermove = e => { if (!down || !step) return; const px = down.x, py = down.y, dx = e.clientX - px, dy = e.clientY - py, d = Math.hypot(dx, dy); down.x = e.clientX; down.y = e.clientY; const u = d / Math.min(innerWidth, innerHeight);
    if (step.t === 'stir') stirBy(u * .7); else if (step.t === 'rub') rubBy(u * .45); else if (step.t === 'roll') rollBy(u * 1.5);
    else if (step.t === 'paint') { const n = Math.max(1, d / 8 | 0); for (let i = 1; i <= n && step.t === 'paint' && !wait; i++) paintPointer(px + dx * i / n, py + dy * i / n); }
    else if (step.t === 'deco') decoAt(nearest(e), u * 3.2);
    else if (step.t === 'cut') { if (e.clientY < down.y0) { down.y0 = e.clientY; down.used = false; } else if (!down.used && e.clientY - down.y0 > 45) { down.used = true; chopOne(); } if (down.used && e.clientY - down.y0 > 45) down.y0 = e.clientY; }
    else if (step.t === 'bake' && gesture && gesture.from === phase) { gesture.moved += d; const pull = (e.clientY - down.y0) / (innerHeight * .2), iron_ = step.how === 'iron';
      if (step.how === 'fry') { if (Math.abs(e.clientX - down.x0) > 60) flipThem(); }
      else if (phase === 'open') { open = openTo = clamp(pull, 0, 1); if (open > .8) act(); }
      else if (phase === 'load') { slide = slideTo = clamp(-pull, 0, 1); if (slide > .8) act(); }
      else if (phase === 'shut') { const k = clamp(iron_ ? pull : -pull, 0, 1); open = openTo = 1 - k; if (k > .8) act(); }
      else if (phase === 'bake') { const k = clamp(iron_ ? -pull : pull, 0, 1); open = openTo = bakeLv < .9 ? Math.min(.2, k) : k; if (k > .6) { act(); gesture = null; } } } };
  pad.onpointerup = pad.onpointercancel = () => { held = false; if (down && step?.t === 'bake' && gesture && gesture.from === phase) { if (gesture.moved < 12) act(); else if (phase === 'open') openTo = 0; else if (phase === 'load') slideTo = 0; else if (phase === 'shut') openTo = 1; else openTo = 0; } down = null; gesture = null; };
  const key = e => { if (e.code !== 'Space' || e.repeat || state !== 'cook' || !step) return; e.preventDefault(); if (step.t === 'roll') rollBy(.34); if (step.t === 'cut') chopOne(); if (step.t === 'fill') squeeze(.5); if (step.t === 'stir') stirBy(.14); if (step.t === 'rub') rubBy(.13); if (step.t === 'paint') bar.querySelector('button')?.click(); if (step.t === 'bake') act(); }; addEventListener('keydown', key);

  // ---------- camera ----------
  function resize(aspect) { camera.aspect = aspect; aim(); }
  function aim() { const aspect = camera.aspect, tan = Math.tan(camera.fov * Math.PI / 360), tall = aspect < .8, dist = Math.max((tall ? 1.65 : 2.6) / (tan * aspect), 1.8 / tan), short = innerHeight < 500 && !tall, q = look_, look = V(0, (tall ? .75 : short ? 1.05 : .7) - q * .1, -.1 + q * .45), dir = V(0, .62 - q * .2, 1).normalize(); camera.position.copy(look).addScaledVector(dir, Math.min(13, dist * (short ? 1.12 : 1))); camera.lookAt(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }

  function frame(dt) { t += dt; music();
    if (wait > 0) { wait -= dt; if (wait <= 0) { wait = 0; si++; begin(); } }
    const baking = state === 'cook' && step?.t === 'bake';
    if (baking && !wait && phase === 'bake') { bakeLv += dt * .17; needle.style.left = clamp(bakeLv / 1.65 * 100, 0, 100) + '%'; const lv = bakeLv * 14 | 0; if (lv !== shown) { shown = lv; redraw(); } bar.firstChild?.classList.toggle('now', bakeLv >= .9 && bakeLv <= 1.25); if (bakeLv >= .9 && !ready) { ready = true; tone(1320, .5, .12); tone(1760, .6, .1, 'triangle', .2); say('Ding! They are golden!', 1500); } if (bakeLv >= 1.6) takeOut(true); }
    if (step?.t === 'fill' && held) squeeze(dt * 1.5);
    const ease = 1 - Math.exp(-9 * dt);
    open += (openTo - open) * ease; slide += (slideTo - slide) * ease;
    const want = oven.visible ? 1 : 0; if (Math.abs(want - look_) > .001) { look_ += (want - look_) * (1 - Math.exp(-5 * dt)); aim(); }
    if (oven.visible) { door.rotation.x = open * 1.571; const hot = phase === 'bake' ? .75 + .25 * Math.sin(t * 5) : 0; coils.material.color.set(shade('#55444a', '#ff5a1f', hot)); oback.material.color.set(shade('#3a3038', '#ff9a3d', phase === 'bake' ? .65 + .1 * Math.sin(t * 3) : .12)); }
    if (iron.visible && step?.t === 'bake') lid.rotation.x = -open * 1.85;
    if (flipTo && flip < flipTo) { flip = Math.min(1, flip + dt * 3.5); redraw(); }
    if (baking) { place(); if (step.how === 'fry' && phase === 'bake') { if (bakeLv > .95 && !flipTo) flipThem(); if (!calm) for (const [i, it] of items.entries()) it.m.position.y = it.home.y + flipUp() + Math.abs(Math.sin(t * 9 + i)) * .03 + Math.sin(flip * 3.14) * .5; } }
    // steam from the iron, bubbles in the pan
    const steam = baking && phase === 'bake' && step.how !== 'oven';
    puffs.forEach((m, i) => { const u = (t * .7 + i / 9) % 1; m.position.set(TRAY.x + Math.sin(i * 2.4) * .95, TOP + .2 + u * (step?.how === 'fry' ? .25 : .9), TRAY.z + Math.cos(i * 1.7) * .45 + (step?.how === 'iron' ? .2 : 0)); m.scale.setScalar(.4 + u); m.material.opacity = steam ? (1 - u) * .6 : 0; });
    // the tool under your finger
    if (step?.t === 'paint' && state === 'cook') { const q = patch(step.key); hand.spread.position.set(tip.x, TRAY.y + .09 + q.y + q.h, tip.z); hand.spread.rotation.y = down ? Math.sin(t * 9) * .25 : 0; }
    if (step?.t === 'fill' && state === 'cook') { const c = spot(Math.min(5, made.filled | 0)); hand.bag.position.set(c.x + .24, c.y + .08 + (held ? Math.sin(t * 20) * .012 : .12), c.z); hand.bag.rotation.z = -.55; }
    chop = Math.max(0, chop - dt); hand.knife.visible = step?.t === 'cut' && state === 'cook'; if (hand.knife.visible) { if (!made.cut && !chop) hand.knife.position.set(TRAY.x + (R.id === 'biscotti' ? .75 : .55), TOP + .45, TRAY.z - .18); hand.knife.position.y = TOP + (chop ? .12 : .45 + Math.sin(t * 4) * .03); }
    for (const m of lumps.children) m.position.y += (m.userData.end.y - m.position.y) * (1 - Math.exp(-7 * dt));
    spoon.position.set(Math.cos(angle) * .22, 0, Math.sin(angle) * .2); spoon.rotation.y = -angle * .15; lumps.rotation.y = step?.t === 'stir' ? angle * .6 : 0;
    busy = Math.max(0, busy - dt); if (state === 'serve' && !busy && bar.hidden) plateBar();
    for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt / .7; if (f.t < 0) continue; const u = Math.min(1, f.t); f.m.position.lerpVectors(f.from, f.to, u).y += Math.sin(u * Math.PI) * .6; if (f.eat) { const bites = f.t < 1 ? 0 : 1 + ((f.t - 1) / .35 | 0); if (bites !== f.bites) { f.bites = bites; tone(180 + Math.random() * 90, .09, .16, 'square'); } f.m.scale.setScalar(Math.max(.01, 1.7 - bites * .5)); if (bites >= 4) { drop(f.m); flying.splice(i, 1); } } else if (f.t > 2.6) { drop(f.m); flying.splice(i, 1); } }
    if (friend) { friend.t += dt; friend.p.lerp(friend.to, 1 - Math.exp(-5 * dt)); if (friend.t > 2.8) friend.to.x = 9; const hop = friend.t > 1.4 && friend.t < 2.8 && !calm ? Math.abs(Math.sin(friend.t * 9)) * .22 : 0, p = friend.p.clone(); p.y += hop;
      const h_ = [1, -1].map(s => ({ p: V(p.x + s * .45, p.y + (friend.t > 1.2 && friend.t < 2.8 ? .75 : .1), p.z + .45), y: V(0, 1, 0) })); friend.g.update({ ...rest, p, faceYaw: Math.PI, hands: h_, tilt: 0 }, dt); if (friend.t > 4.5) { friend.g.dispose(); friend = null; } }
    // Nonna: watches, waves her hands when she is pleased, and wags a finger at silly things
    wave = Math.max(0, wave - dt); const mixing = step && (step.t === 'add' || step.t === 'stir') && state === 'cook', tall = camera.aspect < .8;
    const np = home.clone(); if (step?.t === 'bake' && state === 'cook') { np.x = tall ? -1.05 : -2.3; if (tall) np.y += .75; } if (!calm) np.y += Math.sin(t * 2.2) * .025 + (wave > .9 ? Math.abs(Math.sin(t * 9)) * .1 : 0);
    [1, -1].forEach((s, i) => { const hp = hands[i].p; hp.set(np.x + s * .62, TOP + .1, np.z + .62); if (mixing) hp.set(np.x + s * .72, TOP + .25, np.z + .85); if (wave > 0) hp.set(np.x + s * .65, np.y + .6 + Math.sin(t * 11 + s) * .14, np.z + .5); });
    if (step?.t === 'bake' && state === 'cook') [1, -1].forEach((s, i) => hands[i].p.set(np.x + s * .66, np.y - .42, np.z + .16)); // hanging at her sides, clear of the oven
    nonna.update({ ...rest, p: np, faceYaw: Math.PI, hands, tilt: calm ? 0 : Math.sin(t * 1.4) * .04 }, dt); }

  function go() { cookbook(); }
  function dispose() { removeEventListener('keydown', key); clearTimeout(say.t); el.say.classList.remove('on'); clearTreats(); nonna.dispose(); scene.traverse(m => { m.geometry?.dispose(); if (m.material?.type === 'MeshBasicMaterial') m.material.dispose(); }); doughMat.dispose(); style.remove(); el.tries.style.display = ''; el.extra.replaceChildren(); el.extra.className = ''; el.extra.hidden = true; }
  return { scene, camera, frame, resize, dispose, go, intro: ['Nonna’s Kitchen', 'Ciao, tesoro! Pick a recipe, fill my bowl, roll, spread and chop, then work the oven. Eat your treats or share them!'], get state() { return state; }, get info() { return { si, step, count, bakeLv, mistakes, items: items.length, wait, busy, phase, made }; } };
}

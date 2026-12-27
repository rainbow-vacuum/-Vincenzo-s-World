// Nonna's Kitchen rules: the pantry, the recipes and chapters, every hands-on step as plain logic (no drawing), scores, family tastes and the saved book.
// Nothing here touches the page, so it also runs in plain node for tests.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), avg = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0;
const PINK = '#ffb7cf', RED = '#d8402f', CHOC = '#5a3018', CREAM = '#fff6e2';

// ---------- the pantry: name, the shape of its little picture, and its color ----------
export const FOOD = {
  flour: ['Flour', 'sack', '#f7f1e1'], sugar: ['Sugar', 'sack', '#ffffff'], eggs: ['Eggs', 'eggs', '#f3e0bd'], whites: ['Egg whites', 'cup', '#f4fbff'], butter: ['Butter', 'block', '#ffdf63'], lemon: ['Lemon', 'lemon', '#ffd92e'],
  anise: ['Anise', 'star', '#8a5a34'], vanilla: ['Vanilla', 'bottle', '#7a4a26'], cinnamon: ['Cinnamon', 'sticks', '#b4642c'], almonds: ['Almonds', 'nuts', '#c98a4f'], paste: ['Almond paste', 'block', '#f0d29a'], pine: ['Pine nuts', 'nuts', '#f6e2ae'],
  ricotta: ['Ricotta', 'tub', '#fffdf6'], icing: ['Powdered sugar', 'sack', '#ffe1ec'], chips: ['Chocolate chips', 'nuts', CHOC], honey: ['Honey', 'jar', '#e79a1f'],
  milk: ['Milk', 'bottle', '#fdfdf8'], yeast: ['Yeast', 'cup', '#d9c08a'], oil: ['Olive oil', 'bottle', '#b9b23a'], salt: ['Salt', 'jar', '#f4f4f4'], tomato: ['Tomatoes', 'tomato', '#e2382c'], basil: ['Basil', 'leaf', '#3f9a3c'], mozz: ['Mozzarella', 'tub', '#fffef2'],
  parm: ['Parmesan', 'wedge', '#f2d06b'], meat: ['Ground meat', 'block', '#c8665a'], crumbs: ['Breadcrumbs', 'sack', '#e0b070'], coffee: ['Coffee', 'jar', '#4a2c1a'], cocoa: ['Cocoa', 'sack', '#6b3a1e'], masc: ['Mascarpone', 'tub', '#fff5d8'],
  lady: ['Ladyfingers', 'sticks', '#f0cf8e'], cherry: ['Cherries', 'cherry', '#d8204a'], raisins: ['Raisins', 'nuts', '#5a2a4a'], orange: ['Orange', 'lemon', '#ff9a2e'], rosemary: ['Rosemary', 'leaf', '#4f7f4a'], garlicok: ['Garlic', 'onion', '#efe6f2'], onionok: ['Onion', 'onion', '#c67ab0'],
  sock: ['Old sock', 'sock', '#8fa878'], fish: ['Stinky fish', 'fish', '#7fa8c0'], garlic: ['Garlic', 'onion', '#efe6f2'], onion: ['Onion', 'onion', '#c67ab0'], pickle: ['Pickle', 'pickle', '#6f9a35'], ketchup: ['Ketchup', 'bottle', RED], worm: ['Gummy worm', 'worm', '#ff6fa8'], duck: ['Rubber duck', 'duck', '#ffd21f'],
  candy: ['Sprinkles', 'nuts', '#ff5fae'], gum: ['Bubble gum', 'block', '#ff8fc0'],
};
export const SILLY = ['sock', 'fish', 'garlic', 'onion', 'pickle', 'ketchup', 'worm', 'duck'], SILLY2 = ['sock', 'fish', 'pickle', 'ketchup', 'worm', 'duck', 'candy', 'gum']; // silly things for sweets, and for Sunday dinner (garlic belongs there!)

// ---------- where six treats sit: spaced on a tray, tight as one slab, or as slices of a pie ----------
export const LAY = {
  grid: i => [-.68 + (i % 3) * .68, -.3 + (i / 3 | 0) * .62, 0], block: i => [-.5 + (i % 3) * .5, -.25 + (i / 3 | 0) * .5, 0],
  pie: i => { const a = i * Math.PI / 3 + Math.PI / 6; return [Math.cos(a) * .02, Math.sin(a) * .02, Math.PI / 6 - i * Math.PI / 3]; },
};
export const spotsOf = form => Array.from({ length: 6 }, (_, i) => { if (form === 'pie') { const a = i * Math.PI / 3 + Math.PI / 6; return [Math.cos(a) * .47, Math.sin(a) * .47]; } const [x, z] = LAY[form](i); return [x, z]; });
// the dots a piping bag or a spreading knife has to reach: [x, z, which piece or pan]
export function tracePts(shape, form = 'grid') { const p = [];
  if (shape === 'ice') spotsOf(form).forEach(([x, z], g) => { p.push([x, z, g]); for (let k = 0; k < 5; k++) p.push([x + Math.cos(k * 1.2566) * .105, z + Math.sin(k * 1.2566) * .105, g]); });
  if (shape === 'pans') for (let g = 0; g < 3; g++) for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) p.push([-.7 + g * .7 - .2 + i * .2, -.5 + j * .2, g]);
  if (shape === 'slab') for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) p.push([-.63 + i * .21, -.4 + j * .2, 0]);
  if (shape === 'pie') { p.push([0, 0, 0]); for (const [r, n] of [[.24, 6], [.47, 11], [.69, 16]]) for (let i = 0; i < n; i++) p.push([Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r, 0]); }
  if (shape === 'swirl') for (let i = 0; i < 40; i++) { const u = i / 39, a = u * 15.7, r = .68 * (1 - u * .92); p.push([Math.cos(a) * r, Math.sin(a) * r * .9, 0]); }
  return p; }

// ---------- the recipes: each step is [kind, short name, what Nonna says, settings] ----------
const st = (t, name, say, c = {}) => ({ t, name, say, ...c });
const SPRINKLES = [['rainbow', 'Rainbow sprinkles', '#ff5fae', 'rainbow'], ['pinksugar', 'Pink sugar', '#ff8fc0', 'pink'], ['chocbits', 'Chocolate bits', CHOC, 'chocolate']];
export const CHAPTERS = [
  { id: 'jar', name: 'The Cookie Jar', it: 'Biscotti di casa', need: 0, sky: 0 }, { id: 'pastry', name: 'The Pastry Shop', it: 'La pasticceria', need: 5, sky: 1 },
  { id: 'sunday', name: 'Sunday Dinner', it: 'Il pranzo della domenica', need: 12, sky: 2 }, { id: 'feast', name: 'Feast Day', it: 'La festa', need: 20, sky: 3 }];
export const RUSH_NEED = 12, BAKEOFF_NEED = 24;
export const RECIPES = [
  { id: 'sprinkle', ch: 0, name: 'Sprinkle Cookies', it: 'Anginetti', dough: '#f8e3a8', form: 'grid', tags: ['cookie', 'lemon', 'sweet'], quick: [3, 6, 7],
    story: 'My mamma made these for every wedding in the village. I was the one who put on the sprinkles. Half of them went in my mouth.',
    steps: [st('gather', 'Fill the bowl', 'Put everything in my bowl!', { need: ['flour', 'sugar', 'eggs', 'butter', 'lemon'] }), st('crack', 'Crack the eggs', 'Crack the eggs. No shells, tesoro!'), st('stir', 'Stir', 'Stir, stir! Round and round.'),
      st('scoop', 'Scoop', 'Hold to scoop a little ball. Let go when it fits the ring.'), st('bake', 'Oven', 'Into my oven they go!', { bg: true, how: ['Nonna slides the tray in', 'Nonna slides the tray in'] }), st('pour', 'Make the icing', 'Now the icing. Pour the milk right to the line.', { goals: [.6], liquid: '#fdfdf8' }),
      st('trace', 'Ice them', 'Pick an icing and paint the cookies.', { shape: 'ice', key: 'icing', T: 9, choices: [['#ffffff', 'White icing', '#ffffff', 'white'], [PINK, 'Pink icing', PINK, 'pink'], ['#a8e6b0', 'Green icing', '#a8e6b0', 'green']] }), st('sprinkle', 'Sprinkles', 'Now the sprinkles!', { key: 'top', choices: SPRINKLES })] },
  { id: 'pizzelle', ch: 0, name: 'Pizzelle', it: 'Snowflake waffle cookies', dough: '#f8e3a8', form: 'grid', tags: ['cookie', 'crunchy', 'sweet'], quick: [5, 6],
    story: 'This iron is older than your Pops. It came over on the boat in a suitcase, wrapped in three sweaters.',
    steps: [st('gather', 'Fill the bowl', 'My mamma’s recipe. Fill the bowl!', { need: ['flour', 'eggs', 'sugar', 'butter', 'anise'] }), st('sift', 'Sift', 'Sift the flour like snow. Nice and even.'), st('crack', 'Crack the eggs', 'Tap, tap, crack!'), st('stir', 'Stir', 'Stir until it is smooth.'),
      st('scoop', 'Spoon', 'Hold to spoon dough onto the iron.', { skin: 'spoon' }), st('bake', 'Iron', 'Close the iron. Lift the lid when they are golden!', { skin: 'iron', batches: 3, rate: .34, turn: false, how: ['TAP to lift the lid when they are golden', 'SPACE to lift the lid when they are golden'] }),
      st('sprinkle', 'Make them pretty', 'Make them pretty!', { key: 'top', choices: [['sugar', 'Snowy sugar', '#ffffff', 'white'], ['rainbow', 'Rainbow sprinkles', '#ff5fae', 'rainbow'], ['drizzle', 'Chocolate drizzle', CHOC, 'chocolate']] })] },
  { id: 'biscotti', ch: 0, name: 'Biscotti', it: 'Twice as crunchy', dough: '#efd08f', form: 'grid', tags: ['cookie', 'crunchy', 'nutty'], quick: [5, 6],
    story: 'Biscotti means baked two times. Your great grandpa dunked his in coffee until they fell in. Every single morning.',
    steps: [st('gather', 'Fill the bowl', 'Crunchy biscotti! Fill the bowl.', { need: ['flour', 'sugar', 'eggs', 'almonds', 'vanilla'] }), st('crack', 'Crack the eggs', 'Two hands, one tap.'), st('stir', 'Stir', 'Stir in those almonds.'),
      st('rollout', 'Roll the log', 'Roll one long log. Press the fat parts flat.', { skin: 'log' }), st('bake', 'Oven', 'Pull the oven open for the log.'), st('slice', 'Chop', 'Chop it into slices! Hit the lines.'),
      st('scoop', 'Dip', 'Dip them! Hold, and stop at the line.', { skin: 'dip', key: 'dip', how: ['HOLD to dip. Let go in the green', 'Hold SPACE to dip. Let go in the green'], choices: [['#5a3018', 'Dark chocolate', CHOC, 'chocolate'], ['#fff3da', 'White chocolate', '#fff3da', 'white'], ['#ff9fc4', 'Strawberry', '#ff9fc4', 'pink']] })] },
  { id: 'pignoli', ch: 0, name: 'Pignoli', it: 'Pine nut cookies', dough: '#f4dca6', form: 'grid', tags: ['cookie', 'nutty', 'sweet'], quick: [2, 3],
    story: 'Pine nuts cost a fortune, tesoro. So when you were little I counted them. You still ate eleven.',
    steps: [st('gather', 'Fill the bowl', 'Only three things. Easy!', { need: ['paste', 'sugar', 'whites'] }), st('stir', 'Squish', 'Squish and stir. Slow and gentle.', { lo: 2.2, hi: 5, T: 5 }), st('scoop', 'Scoop', 'Little balls, all the same size.'),
      st('sprinkle', 'Pine nuts', 'Press pine nuts on each one.', { key: 'top', choices: [['pine', 'Pine nuts', '#f6e2ae', 'nutty']] }), st('bake', 'Oven', 'Open up the oven, tesoro.'), st('sift', 'Snow', 'A little snow on top?', { what: 'sugar', onto: 'pieces', key: 'dust' })] },

  { id: 'cannoli', ch: 1, name: 'Cannoli', it: 'Crispy tubes, creamy middle', dough: '#f3d596', form: 'grid', tags: ['fried', 'creamy', 'sweet'], quick: [3, 6, 7],
    story: 'My cousin Enzo ate eleven at one wedding. Eleven! He danced all night anyway.',
    steps: [st('gather', 'Fill the bowl', 'First the shells. Fill the bowl!', { need: ['flour', 'sugar', 'butter', 'cinnamon'] }), st('knead', 'Knead', 'Knead it! Push on the beat.'), st('rollout', 'Roll it thin', 'Roll it thin and even. Do not tear it!'),
      st('fry', 'Fry', 'Sizzle! Fry them golden. Flip, then scoop out.', { n: 6, gap: .9 }), st('gather', 'The filling', 'Now the creamy filling!', { need: ['ricotta', 'icing', 'chips'] }), st('stir', 'Whip', 'Whip it fluffy. Fast!', { lo: 6.5, hi: 11.5, T: 5, skin: 'cream' }),
      st('scoop', 'Fill', 'Press and HOLD to squeeze in the filling.', { skin: 'fill', key: 'filled', acc: .9, how: ['HOLD to fill. Let go before it bursts', 'Hold SPACE to fill. Let go before it bursts'] }), st('sprinkle', 'Dress the ends', 'Dress up the ends!', { key: 'top', choices: [['chocbits', 'Chocolate chips', CHOC, 'chocolate'], ['pistachio', 'Pistachios', '#8fc24a', 'nutty'], ['cherry', 'Cherries', '#d8204a', 'pink']] })] },
  { id: 'rainbow', ch: 1, name: 'Rainbow Cookies', it: 'Green, white and red', dough: '#f4dfae', form: 'block', tags: ['cookie', 'chocolate', 'festive'], quick: [7, 8],
    story: 'Green, white and red, like the flag. I made a hundred for your mamma’s birthday. She says I made ninety. I say she cannot count.',
    steps: [st('gather', 'Fill the bowl', 'The flag cookies! Fill the bowl.', { need: ['paste', 'sugar', 'butter', 'eggs', 'flour'] }), st('crack', 'Crack the eggs', 'Four eggs. Quick hands!', { n: 4 }), st('stir', 'Mix', 'Mix it very well.'),
      st('trace', 'Spread the batter', 'Spread green, white and red. Fill every pan!', { shape: 'pans', key: 'batter', T: 12, r: .15 }), st('bake', 'Oven', 'Open the oven for our layers.', { bg: true }), st('pour', 'Melt chocolate', 'Melt the chocolate. Pour it to the line.', { goals: [.45, .75], liquid: CHOC }),
      st('trace', 'Jam', 'Spread raspberry jam all over.', { shape: 'slab', key: 'jam', T: 8, color: '#c22a52' }), st('trace', 'Chocolate', 'Now spread melted chocolate on top.', { shape: 'slab', key: 'choc', T: 7, color: CHOC }), st('slice', 'Cut squares', 'Cut little squares! Hit the lines.', { skin: 'slab' })] },
  { id: 'zeppole', ch: 1, name: 'Zeppole', it: 'Saint Joseph’s puffs', dough: '#f2d9a0', form: 'grid', tags: ['fried', 'creamy', 'festive'], quick: [4, 5, 6],
    story: 'On Saint Joseph’s day the whole street smelled like these. The baker gave one free to every kid named Giuseppe. We were ALL named Giuseppe that day.',
    steps: [st('gather', 'Fill the bowl', 'Puffy zeppole! Fill the bowl.', { need: ['flour', 'butter', 'eggs', 'sugar', 'milk'] }), st('pour', 'Measure', 'Milk, then water. Right to the lines.', { goals: [.7, .4], liquid: '#fdfdf8' }), st('stir', 'Beat', 'Beat the hot dough. Fast, fast!', { lo: 6, hi: 11, T: 5 }),
      st('scoop', 'Pipe rings', 'Squeeze out rings of dough.', { skin: 'ring', n: 5 }), st('fry', 'Fry', 'Into the oil! Flip when golden.', { n: 5 }), st('trace', 'Cream swirl', 'Pipe a swirl of cream. Follow the dots!', { shape: 'swirl', key: 'cream', T: 7, r: .12, color: '#fff3c8' }),
      st('sprinkle', 'Cherries', 'One cherry on each. Aim!', { key: 'top', n: 5, shots: 6, r: .2, choices: [['cherry', 'Cherries', '#d8204a', 'pink']] })] },
  { id: 'tiramisu', ch: 1, name: 'Tiramisù', it: 'Pick me up', dough: '#f0cf8e', form: 'block', tags: ['creamy', 'coffee', 'chocolate'], quick: [1, 4, 6],
    story: 'Tiramisù means pick me up. One spoon and your Pops stands up and sings. Two spoons and nobody can stop him.',
    steps: [st('gather', 'Get ready', 'No oven today. Get everything out!', { need: ['coffee', 'masc', 'eggs', 'sugar', 'lady', 'cocoa'] }), st('espresso', 'Pull the coffee', 'Hold the handle. Keep the needle in the green!'), st('crack', 'Crack the eggs', 'Gently, gently.'),
      st('stir', 'Whip', 'Whip the cream until it is a cloud.', { lo: 6.5, hi: 11.5, T: 5, skin: 'cream' }), st('scoop', 'Dip', 'Dip each ladyfinger. Quick! Not soggy.', { skin: 'soak', acc: .5, how: ['HOLD to dip. Let go in the green', 'Hold SPACE to dip. Let go in the green'] }),
      st('trace', 'Cream', 'Spread the cream to every corner.', { shape: 'slab', key: 'cream', T: 8, color: '#fff5d8' }), st('sift', 'Cocoa', 'Dust it with cocoa. Nice and even.', { what: 'cocoa', onto: 'pieces', key: 'dust' })] },

  { id: 'pizza', ch: 2, name: 'Pizza Margherita', it: 'Fit for a queen', dough: '#f3e2b8', form: 'pie', savory: true, tags: ['savory', 'cheesy', 'tomato'], quick: [3, 4, 5],
    story: 'They made this one for a queen. Red, white and green. She ate three slices and asked for the cook’s name.',
    steps: [st('gather', 'Get ready', 'Pizza night! Get everything out.', { need: ['flour', 'yeast', 'tomato', 'mozz', 'basil'] }), st('pour', 'Measure', 'Water, then a little oil.', { goals: [.75, .3], liquid: '#cfeaf5' }), st('knead', 'Knead', 'Knead it! Push, push, turn.'),
      st('toss', 'Toss', 'Up it goes! Catch it in the middle.'), st('trace', 'Sauce', 'Spread the sauce. Leave a little crust.', { shape: 'pie', key: 'sauce', T: 8, r: .17, color: '#d8402f' }),
      st('sprinkle', 'Cheese', 'Mozzarella on every slice!', { key: 'top', choices: [['mozz', 'Mozzarella', '#fffef2', 'cheesy']] }), st('bake', 'Hot oven', 'A very hot oven. Turn it, then be quick!', { rate: .26, skin: 'pizza' })] },
  { id: 'ravioli', ch: 2, name: 'Ravioli', it: 'Little pillows', dough: '#f6dc8a', form: 'grid', savory: true, tags: ['savory', 'cheesy', 'creamy'], quick: [4, 6],
    story: 'Count them before they go in the pot, and count them when they come out. If one is missing, look at the cat.',
    steps: [st('gather', 'Get ready', 'Fresh pasta! Get everything out.', { need: ['flour', 'eggs', 'ricotta', 'parm', 'tomato'] }), st('crack', 'Eggs in the well', 'Eggs into the flour well.', { n: 4 }), st('knead', 'Knead', 'Knead until it is smooth like your cheek.'),
      st('rollout', 'Roll it thin', 'Thin, thin! I want to read the paper through it.'), st('ravioli', 'Fill and fold', 'A spoon of filling in the middle. Then fold!'), st('slice', 'Cut them', 'Cut them apart.', { skin: 'ravioli', n: 5 }),
      st('bake', 'Boil', 'Into the pot! Scoop them out when they float.', { skin: 'pot', rate: .22, turn: false, how: ['TAP to scoop them out when they float', 'SPACE to scoop them out when they float'] })] },
  { id: 'meatballs', ch: 2, name: 'Sunday Meatballs', it: 'Polpette al sugo', dough: '#b8675a', form: 'grid', savory: true, tags: ['savory', 'tomato', 'fried'], quick: [3, 4],
    story: 'The gravy starts at seven in the morning. By noon the whole building knows it is Sunday.',
    steps: [st('gather', 'Get ready', 'Garlic! NOW it belongs, tesoro.', { need: ['meat', 'crumbs', 'eggs', 'parm', 'garlicok'] }), st('slice', 'Chop', 'Chop the garlic. Fast little cuts!', { skin: 'chop', n: 6, sp: .95 }), st('stir', 'Squish', 'Squish it together. Gentle!', { lo: 2.2, hi: 5, T: 5, skin: 'meat' }),
      st('scoop', 'Roll', 'Roll the meatballs. All the same!', { skin: 'meat' }), st('fry', 'Brown them', 'Brown them all over.', { n: 6 }), st('stir', 'Stir the gravy', 'Low and slow. Never stop stirring!', { lo: 2.4, hi: 5.4, T: 8, skin: 'pot', keep: true })] },
  { id: 'focaccia', ch: 2, name: 'Focaccia', it: 'Olive oil bread', dough: '#f0dca6', form: 'block', savory: true, tags: ['savory', 'crunchy', 'herbs'], quick: [3, 4],
    story: 'Poke it with your fingers, like you are playing the piano. Those little holes are swimming pools for the olive oil.',
    steps: [st('gather', 'Get ready', 'Bread for the table! Get it all out.', { need: ['flour', 'yeast', 'oil', 'salt', 'rosemary'] }), st('pour', 'Measure', 'Water, then a good glug of oil.', { goals: [.8, .5], liquid: '#b9b23a' }), st('knead', 'Knead', 'Push, push, turn!'),
      st('rollout', 'Press it flat', 'Press it into the pan, nice and even.', { skin: 'pan' }), st('sprinkle', 'Toppings', 'Rosemary, tomatoes or just salt?', { key: 'top', choices: [['rosemary', 'Rosemary', '#4f7f4a', 'herbs'], ['tomato', 'Little tomatoes', '#e2382c', 'tomato'], ['salt', 'Just salt', '#ffffff', 'white']] }),
      st('bake', 'Oven', 'Golden on top, please.'), st('slice', 'Cut squares', 'Cut it for the table.', { skin: 'slab' })] },

  { id: 'struffoli', ch: 3, name: 'Struffoli', it: 'Honey balls', dough: '#f0d08a', form: 'grid', tags: ['fried', 'festive', 'sweet'], quick: [4, 5, 6],
    story: 'At Christmas we stack them like a mountain and everybody picks from the bottom. That is why it always falls on your uncle.',
    steps: [st('gather', 'Fill the bowl', 'Christmas honey balls! Fill the bowl.', { need: ['flour', 'eggs', 'butter', 'honey', 'lemon'] }), st('crack', 'Crack the eggs', 'Four eggs, no shells!', { n: 4 }), st('knead', 'Knead', 'A fast one. Keep up with me!'),
      st('slice', 'Cut nuggets', 'Cut the rope into tiny nuggets.', { skin: 'rope', n: 7, sp: .95 }), st('fry', 'Fry', 'A whole crowd in the pan!', { n: 6, gap: .75 }), st('pour', 'Honey', 'Warm honey. It is slow, then it is NOT.', { goals: [.55, .8], liquid: '#e79a1f', lag: .5 }),
      st('sprinkle', 'Sprinkles', 'Make it a party!', { key: 'top', choices: SPRINKLES })] },
  { id: 'panettone', ch: 3, name: 'Panettone', it: 'The Christmas dome', dough: '#f2d48a', form: 'grid', tags: ['festive', 'sweet', 'fruity'], quick: [2, 7],
    story: 'A baker named Toni burned the dessert, so he threw everything he had in a pot. Pan de Toni. The best mistake in Italy.',
    steps: [st('gather', 'Fill the bowl', 'The big one. Fill the bowl!', { need: ['flour', 'yeast', 'butter', 'eggs', 'raisins', 'orange'] }), st('pour', 'Measure', 'Warm milk, right to the line.', { goals: [.65], liquid: '#fdfdf8' }),
      st('knead', 'Knead', 'The long knead. Stay with the beat!'), st('stir', 'Fold', 'Fold in the raisins. Gentle, gentle.', { lo: 2.2, hi: 4.6, T: 6 }), st('scoop', 'Fill the cups', 'A ball of dough in every paper cup.'), st('bake', 'Oven', 'In they go. Now we make the glaze.', { bg: true, rate: .085 }),
      st('pour', 'Glaze', 'Sugar syrup. To the lines.', { goals: [.5, .85, .35], liquid: '#fff0c0', lag: .4 }), st('sift', 'Snow', 'Snow on the domes!', { what: 'sugar', onto: 'pieces', key: 'dust' })] },
];
export const recipe = id => RECIPES.find(r => r.id === id);
export const PRAISE = ['Brava!', 'Bravissimo!', 'Perfetto!', 'That’s my tesoro!', 'Mamma mia, so good!'], OOPS = ['No no, not in this one!', 'Mamma mia! Put that back!', 'Eh? In a cookie? Never!', 'Nonna says no, tesoro!'];
export const TEASE = ['Eh! Even the cat makes a mess.', 'A little wild. I like wild!', 'We call that one rustico.', 'Do not worry. I will eat that one.', 'My first try was worse, tesoro.'];
// how to play each kind of step, for thumbs and for keys
export const HOW = {
  gather: ['Tap what the recipe needs', 'Click what the recipe needs'], crack: ['TAP when the line is in the green', 'SPACE when the line is in the green'], pour: ['HOLD to pour. Let go early, it keeps coming', 'Hold SPACE to pour. Let go early'],
  sift: ['Slide the stick left and right, evenly', 'A and D: sweep left and right, evenly'], stir: ['Circle the stick. Stay in the green', 'Circle the arrow keys, or tap SPACE in time'], knead: ['TAP on the beat. Flick the stick to turn', 'SPACE on the beat. A or D to turn'],
  rollout: ['Stick moves the pin. HOLD to press down', 'A and D move the pin. Hold SPACE to press'], scoop: ['HOLD, and let go at the right size', 'Hold SPACE, let go at the right size'], slice: ['TAP when the knife is on a line', 'SPACE when the knife is on a line'],
  trace: ['Draw with your finger', 'Hold the mouse and draw, or arrows and SPACE'], fry: ['Stick moves the tongs. TAP to flip, TAP to lift out', 'Point or use arrows. SPACE flips, then lifts out'], bake: ['TAP to turn the tray, then TAP when golden', 'SPACE to turn the tray, then SPACE when golden'],
  espresso: ['HOLD and let go to keep the needle in the green', 'Hold and let go of SPACE: needle in the green'], toss: ['Stick moves your hands. TAP to toss', 'A and D move your hands. SPACE to toss'], ravioli: ['TAP to drop the filling. Then flick the arrows', 'SPACE to drop. Then press the arrows shown'],
  sprinkle: ['Stick aims. TAP to shake', 'Point or use arrows. SPACE to shake'] };
export const USES_STICK = { sift: 'Sift', stir: 'Stir', knead: 'Turn', rollout: 'Pin', fry: 'Tongs', toss: 'Hands', ravioli: 'Fold', sprinkle: 'Aim', pour: 'Tilt' };

// ---------- every step as a little machine: make(settings, how hard 0..3) gives a state, tick(state, dt, io) moves it on ----------
// io: steer, lift (-1..1), press (this tick), hold, flick ('L','R','U','D' this tick), aim {x,z} (a finger or mouse on the table), pen (finger down)
const end = (s, q) => { s.over = true; s.q = clamp(q, 0, 1); }, base = o => ({ t: 0, over: false, q: 0, ev: [], ...o }), fall = (v, good, soft) => clamp(1 - (v - good) / soft, 0, 1);
export const cooked = c => c < .55 ? .2 : clamp(1 - (Math.abs(c - 1.02) - .12) / .45, .15, 1); // how good a fried or baked side is: 1 is golden
const move = (p, io, sp, dt, w = 1.05, d = .68) => { if (io.aim) { p.x = clamp(io.aim.x, -w, w); p.z = clamp(io.aim.z, -d, d); } else { p.x = clamp(p.x + (io.steer || 0) * sp * dt, -w, w); p.z = clamp(p.z - (io.lift || 0) * sp * dt, -d, d); } };
export const STEPS = {
  gather: { make: c => base({ need: c.need, got: [], wrong: 0, par: 3 + c.need.length * 1.7 }), tick(s, dt) { s.t += dt; },
    pick(s, id) { if (s.over || s.got.includes(id)) return null; if (!s.need.includes(id)) { s.wrong++; s.ev.push(['no', id]); return false; } s.got.push(id); s.ev.push(['in', id]); if (s.got.length === s.need.length) end(s, Math.max(.2, 1 - .22 * s.wrong - Math.max(0, s.t - s.par) * .03)); return true; } },
  crack: { make: (c, d) => base({ n: c.n || 3, i: 0, v: 0, dir: 1, sp: 1.15 + .22 * d, lo: .54, hi: .76 - .025 * d, res: [], soft: 0, softs: 0, wait: 0, idle: 0 }),
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0 && s.i >= s.n) end(s, avg(s.res)); return; } s.t += dt; s.idle += dt;
      s.v += s.dir * s.sp * (1 + s.i * .2) * dt; if (s.v > 1) { s.v = 2 - s.v; s.dir = -1; } if (s.v < 0) { s.v = -s.v; s.dir = 1; }
      if (!io.press && s.idle < 8) return; let q;
      if (s.idle >= 8) q = .4; else if (s.v < s.lo) { s.soft++; s.softs++; s.ev.push(['soft']); s.idle = 0; if (s.soft < 3) return; q = .5; } else if (s.v <= s.hi) q = Math.abs(s.v - (s.lo + s.hi) / 2) < (s.hi - s.lo) * .3 ? 1 : .82; else q = .25;
      q = Math.max(.15, q - (q >= .8 ? .08 * s.soft : 0)); s.res.push(q); s.ev.push([q <= .25 ? 'shell' : 'crack', q, s.i]); s.i++; s.soft = 0; s.idle = 0; s.v = 0; s.dir = 1; s.wait = .75; } },
  pour: { make: (c, d) => base({ goals: c.goals || [.6], i: 0, lv: 0, air: 0, tilt: 0, still: 0, res: [], rate: (c.rate || .4) * (1 + .15 * d), lag: c.lag || .28, wait: 0, idle: 0 }),
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) { if (s.i >= s.goals.length) end(s, avg(s.res)); else { s.lv = s.air = s.still = 0; } } return; } s.t += dt; s.idle += dt;
      const want = Math.max(io.hold ? 1 : 0, clamp(io.lift || 0, 0, 1)); s.tilt += clamp(want - s.tilt, -4 * dt, 3 * dt); if (s.tilt > .12) { s.air += s.tilt * s.tilt * s.rate * dt; s.idle = 0; }
      const land = Math.min(s.air, s.air * dt / s.lag + .0004); s.air -= land; s.lv += land; s.still = s.tilt < .05 && s.air < .002 && s.lv > .06 ? s.still + dt : 0;
      const goal = s.goals[s.i]; if (s.lv > 1.04 || s.still > .8 || s.idle > 12) { const err = Math.abs(s.lv - goal), q = s.lv > 1.04 ? .12 : s.lv > goal + .14 ? .2 : clamp(1 - (err - .025) / .22, .1, 1); s.res.push(q); s.ev.push([s.lv > 1.04 ? 'spill' : 'poured', q, s.lv - goal]); s.i++; s.wait = 1; s.tilt = 0; s.idle = 0; } } },
  sift: { make: (c, d) => base({ cols: Array(7).fill(0), x: -1, left: 7 * (1.2 - .035 * d), all: 7 * (1.2 - .035 * d), v: 0 }),
    tick(s, dt, io) { const nx = io.aim ? clamp(io.aim.x / .95, -1, 1) : clamp(s.x + (io.steer || 0) * 2.4 * dt, -1, 1); s.v = Math.min(3, Math.abs(nx - s.x) / dt); s.x = nx; if (s.v > .05) s.t += dt; else if (s.t > 0) s.t += dt * .5;
      const a = Math.min(s.left, s.v * .5 * dt); if (a > 0) { s.left -= a; const f = clamp((s.x + 1) / 2 * 7 - .5, 0, 6), i = Math.min(5, f | 0), k = f - i; s.cols[i] += a * (1 - k); s.cols[i + 1] += a * k; if (((s.left + a) * 6 | 0) !== (s.left * 6 | 0)) s.ev.push(['puff', s.x]); }
      if (s.left <= .001 || s.t > 20) end(s, avg(s.cols.map(v => Math.min(1, v)))); } },
  stir: { make: (c, d) => base({ lo: c.lo ?? 3.6, hi: (c.hi ?? 8) - .25 * d, need: c.T || 6, keep: !!c.keep, p: 0, w: 0, ang: 0, la: null, inb: 0, el: 0, splash: 0, hot: 0, cold: 0, stuck: 0 }),
    tick(s, dt, io) { const m = Math.hypot(io.steer || 0, io.lift || 0), a = io.aim && io.pen ? Math.atan2(io.aim.z - .05, io.aim.x) : m > .4 ? Math.atan2(-io.lift, io.steer) : null; let turn = io.press ? 1.1 : 0;
      if (a !== null && s.la !== null) { let da = a - s.la; da = Math.abs(((da + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI); turn += Math.min(1.6, da); } s.la = a; s.w = Math.min(18, s.w + turn * 3) * Math.exp(-3 * dt); s.ang += s.w * dt;
      if (s.w > .6 || s.el > 0) s.el += dt; const inb = s.w >= s.lo && s.w <= s.hi; if (inb) s.inb += dt; s.p += dt / s.need * (inb ? 1 : s.w < s.lo ? .45 * s.w / s.lo : .5); s.t += dt;
      if (s.w > s.hi + 1.5) { s.hot += dt; if (s.hot > .55) { s.hot = 0; s.splash++; s.ev.push(['splash']); } } else s.hot = 0;
      if (s.keep && s.el > 0 && s.w < 1.2) { s.cold += dt; if (s.cold > 1.4) { s.cold = 0; s.stuck++; s.ev.push(['stuck']); } } else s.cold = 0;
      if (s.p >= 1 || s.el > 30) end(s, clamp(s.inb / Math.max(s.need, s.el) * 1.12 - .06 * s.splash - .08 * s.stuck, .15, 1)); } },
  knead: { make: (c, d) => { const pat = c.pat || ['PPPPPPRPPPLP', 'PPRPPLPRPLPP', 'PPRLPPLRPRLPPP', 'PRPLPRLPPLRPRLPP'][d], iv = c.iv || .54, lead = iv * 4; return base({ iv, lead, t: 0, beats: [...pat].map((k, i) => ({ at: lead + i * iv, k, q: null })).filter(b => b.k !== '.'), squish: 0 }); },
    tick(s, dt, io) { s.t += dt; s.squish = Math.max(0, s.squish - dt * 4); const k = io.press ? 'P' : io.flick === 'L' || io.flick === 'R' ? io.flick : null;
      if (k) { const b = s.beats.find(b => b.q === null && Math.abs(b.at - s.t) < .25); if (!b) s.ev.push(['air']); else { const e = Math.abs(b.at - s.t); b.q = b.k !== k ? .15 : e < .08 ? 1 : e < .16 ? .75 : .45; b.e = b.at - s.t; s.squish = 1; s.ev.push(['hit', b.q, b.k]); } }
      for (const b of s.beats) if (b.q === null && s.t > b.at + .25) { b.q = 0; s.ev.push(['miss']); }
      if (s.t > s.beats.at(-1).at + .6) end(s, avg(s.beats.map(b => b.q || 0))); } },
  rollout: { make: (c, d) => base({ h: [2.25, 1.7, 2.5, 1.9, 2.35, 1.75].map((v, i) => v + (c.seed || 0) * ((i * 7) % 3 - 1) * .08), x: 0, T: 19 - d * 1.5, torn: Array(6).fill(false), on: false, lo: .88, hi: 1.12 }),
    tick(s, dt, io) { s.x = io.aim ? clamp(io.aim.x / .95, -1, 1) : clamp(s.x + (io.steer || 0) * 1.9 * dt, -1, 1); s.on = !!(io.hold || io.pen); if (s.on || s.t > 0) s.t += dt;
      if (s.on) { const f = (s.x + 1) / 2 * 6 - .5; for (let i = 0; i < 6; i++) { const w = Math.max(0, 1 - Math.abs(i - f) / 1.1); if (!w) continue; const dh = Math.min(s.h[i] - .6, w * 1.05 * dt); s.h[i] -= dh; for (const j of [i - 1, i + 1]) if (j >= 0 && j < 6 && Math.abs(j - f) > 1.1) s.h[j] += dh * .2; if (s.h[i] < .78 && !s.torn[i]) { s.torn[i] = true; s.ev.push(['tear', i]); } } if ((s.t * 5 | 0) !== ((s.t - dt) * 5 | 0)) s.ev.push(['roll', s.x]); }
      if (s.h.every(v => v <= s.hi) || s.t > s.T) end(s, avg(s.h.map((v, i) => s.torn[i] ? .25 : v > s.hi ? clamp(1 - (v - s.hi) / .9, .1, 1) : v < s.lo ? .75 : 1))); } },
  scoop: { make: (c, d) => base({ n: c.n || 6, i: 0, s: 0, on: false, up: true, res: [], sizes: [], sp: [1, 1.4, .8, 1.6, 1.15, 1.35, .9, 1.5], acc: c.acc || 0, k: 1 + .1 * d, wait: .3, idle: 0 }),
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0 && s.i >= s.n) end(s, avg(s.res)); return; } s.t += dt; if (!io.hold) s.up = true; s.idle += dt;
      const done = () => { const q = s.s < .35 ? .15 : clamp(1 - (Math.abs(s.s - 1) - .06) / .4, .15, 1); s.res.push(q); s.sizes.push(s.s); s.ev.push(['plop', q, s.s, s.i]); s.i++; s.s = 0; s.on = false; s.wait = .42; s.idle = 0; };
      if (io.hold && s.up) { s.on = true; s.s += s.sp[s.i % 8] * s.k * (1 + s.acc * s.s) * .85 * dt; if (s.s > 1.45) { s.up = false; done(); } } else if (s.on) done(); else if (s.idle > 9) { s.s = .5; done(); } } },
  slice: { make: (c, d) => { const n = c.n || 5; return base({ marks: (c.marks || Array.from({ length: n }, (_, i) => -1 + 2 * (i + 1) / (n + 1))).map(x => ({ x, q: null })), x: -1.25, dir: 1, sp: (c.sp || 1.1) * (1 + .1 * d), sweeps: 0, stray: 0, cuts: [], wait: 0 }); },
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) end(s, avg(s.marks.map(m => m.q)) - .08 * s.stray); return; } s.t += dt; s.x += s.dir * s.sp * dt; if (s.x > 1.25) { s.x = 1.25; s.dir = -1; s.sweeps++; } if (s.x < -1.25) { s.x = -1.25; s.dir = 1; s.sweeps++; }
      if (io.press) { let m = null; for (const k of s.marks) if (k.q === null && Math.abs(k.x - s.x) < .2 && (!m || Math.abs(k.x - s.x) < Math.abs(m.x - s.x))) m = k; s.cuts.push(s.x); if (m) { m.q = clamp(1 - (Math.abs(m.x - s.x) - .03) / .19, .2, 1); m.cut = s.x; s.ev.push(['chop', m.q, s.x]); } else { s.stray = Math.min(3, s.stray + 1); s.ev.push(['stray', 0, s.x]); } }
      if (s.sweeps >= 4) for (const m of s.marks) if (m.q === null) { m.q = .3; m.cut = m.x; s.ev.push(['help', .3, m.x]); } if (s.marks.every(m => m.q !== null)) s.wait = .5; } },
  trace: { make: c => { const pts = c.pts || tracePts(c.shape, c.form); return base({ pts: pts.map(([x, z, g]) => ({ x, z, g: g || 0, hit: false })), r: c.r || .13, ink: 1, use: 1 / (c.T || 9), tip: { x: pts[0][0], z: pts[0][1] + .2 }, mess: 0, down: false, got: 0, T: c.T || 9 }); },
    tick(s, dt, io) { move(s.tip, io, 1.5, dt); s.down = !!(io.aim ? io.pen : io.hold) && s.ink > 0; s.t += dt;
      if (s.down) { s.ink -= s.use * dt; let near = false; for (const p of s.pts) { const d = Math.hypot(p.x - s.tip.x, p.z - s.tip.z); if (d < s.r && !p.hit) { p.hit = true; s.got++; s.ev.push(['dab', p.g, s.pts.indexOf(p)]); } if (d < s.r * 1.9) near = true; } if (!near) { s.mess += dt; if ((s.mess * 4 | 0) !== ((s.mess - dt) * 4 | 0)) s.ev.push(['mess', s.tip.x, s.tip.z]); } }
      if (s.got >= s.pts.length || s.ink <= 0 || s.t > 45) end(s, clamp(Math.min(1, s.got / (s.pts.length * .97)) - .3 * s.mess / s.T, .1, 1)); } },
  fry: { make: (c, d) => { const n = c.n || 5; return base({ pcs: [[0, -.05], [-.52, -.28], [.52, -.28], [-.34, .34], [.34, .34], [0, -.5]].slice(0, n).map(([x, z], i) => ({ x, z, a: 0, b: 0, side: 0, at: .5 + i * (c.gap || 1), r: (c.rate || .21) * (1 + .1 * d) * (1.25 - Math.hypot(x, z) * .62), out: false, qa: null, qb: null, turn: 0 })), tong: { x: 0, z: .55 }, left: n, wait: 0 }); },
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) end(s, avg(s.pcs.map(p => (p.qa + p.qb) / 2))); return; } s.t += dt; move(s.tong, io, 1.9, dt, .85, .62);
      const act = (p, forced) => { if (!p.side) { p.qa = forced ? .15 : cooked(p.a); p.side = 1; p.turn = 1; s.ev.push(['flip', p.qa, s.pcs.indexOf(p)]); } else { p.qb = forced ? .15 : cooked(p.b); p.out = true; s.left--; s.ev.push(['out', p.qb, s.pcs.indexOf(p)]); } };
      for (const p of s.pcs) { if (p.out || s.t < p.at) continue; p.turn = Math.max(0, p.turn - dt * 3); if (p.side) p.b += p.r * dt; else p.a += p.r * dt; if ((p.side ? p.b : p.a) > 1.6) { s.ev.push(['burn', 0, s.pcs.indexOf(p)]); act(p, true); } }
      if (io.press) { let best = null, bd = .4; for (const p of s.pcs) { if (p.out || s.t < p.at) continue; const dd = Math.hypot(p.x - s.tong.x, p.z - s.tong.z); if (dd < bd) { bd = dd; best = p; } } if (best) act(best); else s.ev.push(['clack']); }
      if (!s.left) s.wait = .6; } },
  bake: { make: (c, d) => base({ b: 0, rate: (c.rate || .15) * (1 + .1 * d), turn: c.turn !== false, turned: null, batches: c.batches || 1, k: 0, res: [], early: 0, wait: 1 }),
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0 && s.k >= s.batches) end(s, avg(s.res) - .04 * s.early); return; } s.t += dt; s.b += s.rate * dt;
      const out = forced => { const q = forced ? .15 : cooked(s.b); s.res.push(s.turn ? .3 * (s.turned ?? 0) + .7 * q : q); s.ev.push([forced ? 'rescue' : 'out', q, s.b]); s.last = s.b; s.k++; s.wait = 1; if (s.k < s.batches) { s.b = 0; s.turned = null; } };
      if (io.press) { if (s.turn && s.turned === null && s.b <= .72) { if (s.b >= .28) { s.turned = clamp(1 - (Math.abs(s.b - .5) - .07) / .16, .3, 1); s.ev.push(['turn', s.turned]); } else { s.early = Math.min(3, s.early + 1); s.ev.push(['notyet']); } } else if (s.b < .8) { s.early = Math.min(3, s.early + 1); s.ev.push(['notyet']); } else out(false); }
      if (s.b >= 1.6) out(true); } },
  espresso: { make: (c, d) => base({ p: 0, fill: 0, good: 0, c0: .62, w: .13 - .012 * d, mid: .62, drift: .05 + .025 * d, hiss: 0, cool: 0, cups: c.cups || 2, k: 0, res: [], wait: 0, inb: false }),
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) { if (s.k >= s.cups) end(s, avg(s.res)); else { s.fill = s.good = 0; } } return; } s.t += dt; s.p = clamp(s.p + (io.hold ? .95 : -.8) * dt, 0, 1.25); s.mid = s.c0 + s.drift * Math.sin(s.t * 1.3); s.inb = Math.abs(s.p - s.mid) < s.w;
      const flow = s.p < .3 ? 0 : s.inb ? .2 : s.p > s.mid ? .27 : .1; s.fill += flow * dt; if (s.inb) s.good += flow * dt; s.cool -= dt; if (s.p >= 1.2 && s.cool <= 0) { s.cool = .8; s.hiss++; s.ev.push(['hiss']); }
      if (s.fill >= 1 || s.t > 40) { const q = clamp(s.good / Math.max(.01, s.fill) * 1.1 - .07 * s.hiss, .15, 1); s.res.push(q); s.ev.push(['cup', q, s.k]); s.k++; s.hiss = 0; s.wait = 1; s.p = 0; s.t = s.k * 2; } } },
  toss: { make: (c, d) => base({ n: c.n || 5, k: 0, hx: 0, x: 0, y: 0, sx: 0, tx: 0, u: 0, air: false, held: 0, started: false, quick: true, size: 0, res: [], land: [.55, -.7, .4, -.85, .75, -.3, .6], amp: .82 + .06 * d, T: 1.15 - .05 * d, wait: 0, spin: 0 }),
    tick(s, dt, io) { if (io.aim) s.hx = clamp(io.aim.x, -1, 1); else s.hx = clamp(s.hx + (io.steer || 0) * 2.5 * dt, -1, 1); s.t += dt; if (s.wait > 0) { s.wait -= dt; s.x = s.hx; if (s.wait <= 0 && s.k >= s.n) end(s, avg(s.res)); return; }
      if (!s.air) { s.x = s.hx; s.y = 0; s.held += dt; if (io.press || s.held > (s.started ? 1.3 : 9)) { s.quick = !s.started || s.held < .32; s.started = true; s.air = true; s.u = 0; s.sx = s.x; s.tx = clamp(s.land[s.k % 7] * s.amp, -1, 1); s.ev.push(['toss', s.quick ? 1 : 0]); } return; }
      s.u += dt / s.T; s.spin += dt * 9; s.x = s.sx + (s.tx - s.sx) * Math.min(1, s.u); s.y = 4.4 * Math.max(0, s.u * (1 - s.u));
      if (s.u >= 1) { const e = Math.abs(s.hx - s.x); s.air = false; s.held = 0; s.y = 0; if (e < .36) { const q = clamp(1 - (e - .09) / .3, .4, 1) * (s.quick ? 1 : .85); s.res.push(q); s.size++; s.ev.push(['catch', q, s.x]); } else { s.res.push(0); s.started = false; s.wait = .9; s.ev.push(['drop', 0, s.x]); } s.k++; if (s.k >= s.n && s.wait <= 0) s.wait = .7; } } },
  ravioli: { make: (c, d) => base({ n: c.n || 5, k: 0, ph: 'drop', a: 0, w: 2.3 + .25 * d, x: 0, seqs: [['U'], ['R', 'U'], ['L', 'D'], ['U', 'R'], ['D', 'L', 'U'], ['R', 'L', 'U']], j: 0, lim: 0, bad: 0, qa: 0, res: [], drops: [], wait: .3 }),
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0 && s.k >= s.n) end(s, avg(s.res)); return; } s.t += dt; const seq = s.seqs[s.k % 6];
      if (s.ph === 'drop') { s.a += (s.w + s.k * .28) * dt; s.x = Math.sin(s.a) * .5; if (io.press || s.a > 50) { const e = Math.abs(s.x); s.qa = e > .4 ? .15 : clamp(1 - (e - .05) / .33, .2, 1); s.drops.push(s.x); s.ev.push(['dollop', s.qa, s.x]); s.ph = 'fold'; s.j = 0; s.lim = 0; s.bad = 0; } return; }
      s.lim += dt; if (io.flick) { if (io.flick === seq[s.j]) { s.j++; s.ev.push(['fold', 1, s.j]); } else { s.bad++; s.ev.push(['wrong']); } }
      if (s.j >= seq.length || s.lim > 6) { const qb = s.j >= seq.length ? clamp(1 - s.bad * .3 - Math.max(0, s.lim - (1.3 + .55 * seq.length)) * .3, .2, 1) : .2; s.res.push(.6 * s.qa + .4 * qb); s.ev.push(['sealed', qb, s.k]); s.k++; s.ph = 'drop'; s.a = 0; s.wait = .45; } } },
  sprinkle: { make: (c, d) => { const spots = (c.spots || spotsOf(c.form || 'grid')).slice(0, c.n || 6); return base({ spots: spots.map(([x, z]) => ({ x, z, c: 0 })), base: { x: 0, z: .1 }, p: { x: 0, z: 0 }, shots: c.shots || spots.length + 2, r: c.r || .25, sway: .08 + .03 * d, cool: 0, wait: 0 }); },
    tick(s, dt, io) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) end(s, avg(s.spots.map(k => Math.min(1, k.c)))); return; } s.t += dt; move(s.base, io, 1.7, dt); s.p.x = s.base.x + s.sway * Math.sin(s.t * 2.3); s.p.z = s.base.z + s.sway * Math.cos(s.t * 1.7); s.cool -= dt;
      if (io.press && s.cool <= 0 && s.shots > 0) { s.shots--; s.cool = .22; let best = 0; s.spots.forEach((k, i) => { const add = clamp(1.4 - Math.hypot(k.x - s.p.x, k.z - s.p.z) / s.r, 0, 1); if (add > 0) { k.c = Math.min(1.3, k.c + add); best = Math.max(best, add); s.ev.push(['top', add, i]); } }); s.ev.push(['shake', best, s.p.x, s.p.z]); }
      if (!s.shots || s.spots.every(k => k.c >= 1)) s.wait = .6; } },
};
// turns a thumb stick or arrow keys into flicks: one letter when the stick is pushed out from the middle
export function flicker() { let home = true; return (steer, lift) => { const m = Math.max(Math.abs(steer), Math.abs(lift)); if (m < .35) { home = true; return null; } if (!home || m < .6) return null; home = false; return Math.abs(steer) > Math.abs(lift) ? (steer > 0 ? 'R' : 'L') : (lift > 0 ? 'U' : 'D'); }; }

// ---------- scores ----------
export const GRADES = [['Mamma mia!', '#c2500a'], ['Not bad!', '#b47800'], ['Brava!', '#1d7a3c'], ['PERFETTO!', '#d8204a']];
export const grade = q => q >= .9 ? 3 : q >= .7 ? 2 : q >= .45 ? 1 : 0;
export const starsFor = a => a >= .8 ? 3 : a >= .58 ? 2 : 1;
// points for a step: clean work in a row is worth more
export function tally(run, q) { const g = grade(q); run.combo = g >= 2 ? run.combo + 1 : 0; run.best = Math.max(run.best, run.combo); const pts = Math.round(q * 100) * (10 + Math.min(run.combo, 10)); run.points += pts; run.qs.push(q); return { g, pts, combo: run.combo }; }
export const newRun = () => ({ combo: 0, best: 0, points: 0, qs: [] });

// ---------- the family: what they love, for the Sunday rush and the bake-off ----------
export const FAMILY = [
  { name: 'Pops', like: 'savory', want: 'cheesy', line: 'Go Pack Go! Is it ready?' }, { name: 'Erin', like: 'lemon', want: 'green', line: 'It smells like home in here.' }, { name: 'Mike', like: 'chocolate', want: 'chocolate', line: 'Save me the chocolate one!' },
  { name: 'Emmy', like: 'festive', want: 'pink', line: 'Pink! Pink! Pink!' }, { name: 'Mom (Jenna)', like: 'creamy', want: 'pink', line: 'Make mine pretty, please.' }, { name: 'Liam', like: 'fried', want: 'rainbow', line: 'Extra crunchy for happydude!' }, { name: 'Clara', like: 'cookie', want: 'white', line: 'Something sweet after surfing?' }];
const WORD = { pink: 'pink', chocolate: 'chocolate', white: 'white', green: 'green', rainbow: 'rainbow', cheesy: 'extra cheesy', nutty: 'nutty', herbs: 'with herbs', tomato: 'with tomatoes' };
export const wantWord = w => WORD[w] || w;
// which toppings an order can ask for: the tags of the choices in the quick steps
export const choicesIn = (r, quick = true) => (quick ? r.quick.map(i => r.steps[i]) : r.steps).flatMap(s => (s.choices || []).map(c => c[3]));
// six tickets for the Sunday rush, the same every time for the same day number, from recipes the player knows
export function rushOrders(known, day = 0, n = 6) { const list = known.length ? known : ['sprinkle'], out = []; for (let i = 0; i < n; i++) { const who = FAMILY[(i * 3 + day) % FAMILY.length], fits = list.filter(id => recipe(id).tags.includes(who.like)), pool = fits.length && (i + day) % 3 ? fits : list, id = pool[(i * 5 + day * 2 + (i >> 1)) % pool.length], r = recipe(id), ch = choicesIn(r);
    out.push({ who: who.name, dish: id, want: ch.includes(who.want) ? who.want : ch.length > 1 ? ch[(i + day) % ch.length] : null, wait: 58 + r.quick.length * 18 + (i % 3) * 8, at: i < 2 ? 0 : (i - 1) * 24 }); } return out; }
// how happy an order made its owner: the cooking, how long they waited, and whether they got what they asked for
export const orderScore = (o, q, waited, picked) => { const fast = clamp(1 - waited / o.wait, 0, 1), match = !o.want ? 0 : picked.includes(o.want) ? 1 : -1; return { fast, match, pts: Math.round(600 * q + 250 * fast + 150 * match), happy: q * .6 + fast * .25 + (match > 0 ? .15 : match < 0 ? 0 : .1) }; };
export const rushMedal = (pts, lost) => lost >= 3 ? 0 : pts >= 4500 ? 3 : pts >= 3300 ? 2 : pts >= 1800 ? 1 : 0, MEDALS = ['No medal', 'Bronze spoon', 'Silver spoon', 'Golden spoon'];
// the bake-off: three judges, each with a craving. A plate is out of ten
export const JUDGES = [{ name: 'Pops', crave: 'savory', says: 'something for dinner' }, { name: 'Emmy', crave: 'festive', says: 'something for a party' }, { name: 'Mike', crave: 'chocolate', says: 'something with chocolate' }, { name: 'Mom (Jenna)', crave: 'creamy', says: 'something creamy' }, { name: 'Liam', crave: 'fried', says: 'something fried' }, { name: 'Clara', crave: 'cookie', says: 'a cookie' }];
export const judgesFor = n => [0, 1, 2].map(i => JUDGES[(n * 2 + i * (n % 2 ? 1 : 2) + (i === 2 ? 1 : 0)) % JUDGES.length]).filter((j, i, a) => a.findIndex(k => k.name === j.name) === i).concat(JUDGES).filter((j, i, a) => a.findIndex(k => k.name === j.name) === i).slice(0, 3);
export const plateScore = (j, r, q) => clamp(Math.round(q * 8.4 + (r.tags.includes(j.crave) ? 2 : -1)), 1, 10);
export const ribbon = total => total >= 27 ? 3 : total >= 22 ? 2 : total >= 15 ? 1 : 0;

// ---------- the saved book. old: canopy.nonnabook = { recipe: stars }. new: canopy.nonna.book ----------
export function openBook(oldText, newText) { let old = {}, b = {}; try { old = JSON.parse(oldText) || {}; } catch {} try { b = JSON.parse(newText) || {}; } catch {} if (typeof old !== 'object') old = {}; if (typeof b !== 'object') b = {};
  const book = { stars: {}, pts: {}, steps: {}, rush: 0, medal: 0, ribbon: 0, off: 0, offs: 0, rushes: 0, ...b }; for (const k of ['stars', 'pts', 'steps']) if (!book[k] || typeof book[k] !== 'object') book[k] = {};
  for (const id in old) if (recipe(id) && old[id] > 0) book.stars[id] = clamp(Math.max(old[id] | 0, book.stars[id] || 0), 1, 3); return book; }
export const totalStars = book => RECIPES.reduce((s, r) => s + (book.stars[r.id] || 0), 0);
export const chapterOpen = (book, ch) => totalStars(book) >= CHAPTERS[ch].need;
// write a finished recipe into the book; says what is new
export function record(book, id, stars, pts, grades) { const before = totalStars(book), news = { first: !book.stars[id], best: pts > (book.pts[id] || 0), opened: [] }; book.stars[id] = Math.max(stars, book.stars[id] || 0); book.pts[id] = Math.max(pts, book.pts[id] || 0);
  const old = book.steps[id] || []; book.steps[id] = grades.map((g, i) => Math.max(g, old[i] ?? -1)); const now = totalStars(book); CHAPTERS.forEach((c, i) => { if (c.need > before && c.need <= now) news.opened.push(c.name); }); if (RUSH_NEED > before && RUSH_NEED <= now) news.opened.push('Sunday Dinner Rush'); if (BAKEOFF_NEED > before && BAKEOFF_NEED <= now) news.opened.push('The Feast Day Bake-Off'); return news; }
export const oldBook = book => { const o = {}; for (const id in book.stars) o[id] = book.stars[id]; return o; };

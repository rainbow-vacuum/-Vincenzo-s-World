// Cannonball Golf: the holes. Each tile is a height (0 to 9), then maybe a slope (n e s w: the side that is one step higher), a kind of ground, and a thing standing on it.
// Ground: ~ water, % sand, = ice, * thorns, ^ > v < speed arrows, j jump pad, ! no fence. Things: T tee, O bumper, M mine, X Y Z warp pairs,
// A plain critter, and critters with a power: W wheel, N burr, B boulder, F comet, I frost, H spring, U leaf, R whirlwind, S saucer, E spark.
// Movers: [thing, x, z, how far x, how far z, seconds there and back].
export const COURSES = [
{ name: 'Banana Meadow', theme: 'meadow', holes: [
{ name: 'First Swing', par: 2, map: `
1 1 1 1 1 1 1 1 1
1T 1 1 1A 1 1 1 1A 1
1 1 1 1 1 1 1 1 1` },
{ name: 'Round the Bend', par: 3, map: `
1 1 1 1 1 1
1T 1 1 1 1A 1
1 1 1 1 1 1
. . . 1 1 1
. . . 1 1A 1
. . . 1 1 1
. . . 1 1A 1
. . . 1 1 1` },
{ name: 'Over the Hump', par: 2, map: `
1 1 1 1e 2 2 1w 1 1 1
1T 1 1A 1e 2 2A 1w 1 1A 1
1 1 1 1e 2 2 1w 1 1 1` },
{ name: 'Sandwich', par: 3, map: `
1 1 1 1% 1% 1 1 1 1
1T 1 1 1% 1% 1 1A 1 1
1 1 1 1% 1% 1 1 1 1
. . . . . . 1 1 1
1 1 1 1% 1 1 1 1 1
1 1A 1 1% 1 1H 1 1 1
1 1 1 1% 1 1 1 1 1` },
{ name: 'Bumper Alley', par: 3, map: `
1 1 1 1 1 1 1 1
1 1 1O 1 1 1A 1O 1
1T 1 1 1 1O 1 1 1
1 1 1O 1 1 1 1O 1
1 1 1 1A 1 1O 1 1
1 1O 1 1 1 1 1 1A
1 1 1 1O 1 1 1 1` },
{ name: 'Two Ledges', par: 4, map: `
1 1 1 1 3 3 3 3
1T 1 1A 1 3 3 3H 3
1 1 1 1 3 3 3 3
1 1 1 1 1e 2 2s 3
1A 1 1 1 1e 2 2 2
1 1 1 1 1e 2 2A 2` },
{ name: 'Lily Pads', par: 3, map: `
1 1 1 . . . 1 1 1
1T 1 1! . . . 1! 1A 1
1 1 1 . . . 1 1! 1
. . . . . . . . .
. . . . . . . . .
2 2 2 . . . 1 1! 1
2 2A 2! . . . 1! 1U 1
2 2 2 . . . 1 1 1` },
{ name: 'Banana Pyramid', par: 5, map: `
1 1 1 1 1 1 1 1 1
1 1A 1 1 1 1 1 1W 1
1 1 1s 1s 1s 1s 1s 1 1
1 1 1e 2 2s 2 1w 1 1
1 1 1e 2e 3A 2w 1w 1 1
1 1 1e 2 2n 2 1w 1 1
1 1 1n 1n 1n 1n 1n 1 1
1 1 1 1 1T 1 1 1A 1
1 1 1 1 1 1 1 1 1` },
] },
{ name: 'Moonlit Lagoon', theme: 'lagoon', holes: [
{ name: 'Splashdown', par: 3, map: `
1 1 1 1~ 1~ 1 1 1
1T 1 1 1~ 1~ 1 1I 1
1 1 1 1~ 1~ 1 1 1
1~ 1~ 1~ 1~ 1~ 1 1 1
1 1 1 1~ 1~ 1~ 1~ 1~
1 1A 1 1~ 1~ 1~ 1~ 1~
1 1 1 1~ 1~ 1~ 1~ 1~` },
{ name: 'Skating Rink', par: 2, map: `
. . 1= 1= 1= 1= 1= 1
1 1 1= 1= 1= 1= 1= 1A
1T 1 1= 1=O 1= 1= 1= 1
1 1 1= 1= 1= 1=O 1= 1
. . 1= 1=A 1= 1= 1= 1
. . 1= 1= 1= 1= 1= 1A` },
{ name: 'Express Lane', par: 2, map: `
1 1 1> 1 1 1 1 1v 1
1T 1 1> 1 1A 1 1 1v 1
1 1 1> 1 1 1 1 1v 1
. . . . . . 1 1 1
1 1 1 1 1 1 1 1 1
1 1A 1 1 1 1W 1 1< 1
1 1 1 1 1 1 1 1 1` },
{ name: 'Magic Doors', par: 4, map: `
1 1 1 1 . 3 3 3 3
1T 1 1A 1X . 3X 3 3 3A
1 1 1 1 . 3 3 3 3
. . . . . . . . .
2 2 2 2 . 1 1 1 1~
2A 2 2 2Y . 1 1 1 1~
2 2 2 2 . 1Y 1 1N 1
. . . . . 1 1 1 1` },
{ name: 'Leaf Landing', par: 5, map: `
4 4 4 . . . . 1~ 1~ 1~
4T 4 4! . . . 1~ 1~ 1 1~
4 4U 4! . . . 1~ 1 1A 1
4 4 4 . . . 1~ 1~ 1 1~
. 4! . . . . 1~ 1~ 1~ 1~
. . . . . . 1~ 1~ 1~ 1~
2 2 2 2 . . 1~ 1 1 1~
2 2 2A 2 . . 1~ 1 1A 1~
2 2 2 2 . . 1~ 1~ 1~ 1~` },
{ name: 'Halfpipe', par: 3, map: `
3 3 3 3 3 3 3 3 3
2n 2n 2n 2n 2n 2n 2n 2n 2n
1n 1n 1n 1n 1n 1n 1n 1n 1n
1 1T 1 1O 1 1B 1 1O 1A
1s 1s 1s 1s 1s 1s 1s 1s 1s
2s 2s 2s 2s 2s 2s 2s 2s 2s
3 3 3A 3 3 3 3A 3 3` },
{ name: 'Tide Pools', par: 4, movers: [['A', 3, 3, 3, 0, 4]], map: `
1 1 1 1~ 1~ 1~ 1 1 1
1T 1 1 1 1 1 1 1R 1
1 1 1 1~ 1~ 1~ 1 1 1
1~ 1 1 1 1 1 1 1 1~
1~ 1 1~ 1~ 1~ 1~ 1~ 1 1~
1 1 1 1~ 2 2 1~ 1 1
1 1A 1 1~ 2 2A 1~ 1 1A
1 1 1 1~ 2 2 1~ 1 1` },
{ name: 'Lighthouse Rock', par: 5, map: `
1~ 1~ 1~ 1~ 1~ 1~ 1~ 1~ 1~
1~ 1 1 1 1 1 1 1A 1~
1~ 1 5 5 4w 3 3 1 1~
1~ 1 5 5A 4w 3 3 1 1~
1~ 1 5 5 4w 3 3 1 1~
1~ 1 1 1 1 2n 2n 1 1~
1~ 1H 1 1 1 1n 1n 1 1~
1~ 1 1 1 1 1T 1 1 1~
1~ 1~ 1A 1~ 1~ 1 1 1I 1~` },
] },
{ name: 'Thunder Volcano', theme: 'volcano', holes: [
{ name: 'Thorny Start', par: 3, map: `
1 1 1 1 1 1* 1 1 1
1T 1 1F 1 1 1* 1 1A 1
1 1 1 1 1 1* 1 1 1
. . . 1 1 1* 1 1 1
. . . 1 1A 1* 1 1A 1
. . . 1 1 1* 1 1 1` },
{ name: 'Minefield', par: 4, movers: [['M', 3, 1, 0, 4, 3], ['M', 7, 5, 0, -4, 2.6]], map: `
1 1 1 1 1 1 1 1 1 1
1 1 1 1 1M 1 1 1 1A 1
1 1 1 1 1 1 1 1 1 1
1T 1 1 1 1 1E 1 1 1 1
1 1 1 1 1 1 1M 1 1 1
1 1A 1 1 1 1 1 1 1A 1
1 1 1 1 1M 1 1 1 1 1` },
{ name: 'Lava Leap', par: 5, map: `
1 1 1 1 1e 2! . . 1 1 1 1
1T 1 1A 1 1e 2! . . 1 1 1A 1
1 1 1 1 1e 2! . . 1 1 1 1
. . . . . . . . . 1^ . .
4 4 4 4 3w 2w 1w 1 1 1 1 .
4 4A 4 4 3w 2w 1w 1 1 1N 1 .
4 4 4 4 3w 2w 1w 1 1 1 1 .` },
{ name: 'Crater Rim', par: 4, map: `
4 4 4 4 4 4 4 4
4 3n 3n 3n 3n 3n 3n 4
4A 3w 2n 2n 2n 2n 3e 4
4 3w 2w 1T 1 2e 3e 4N
4 3w 2w 1 1B 2e 3e 4
4 3w 2s 2s 2s 2s 3e 4
4 3s 3s 3s 3s 3s 3s 4
4 4 4 4A 4 4 4 4` },
{ name: 'Spring Tower', par: 5, map: `
1 1 1 1 1 5 5 5
1T 1 1H 1 1 5 5A 5
1 1 1 1 1 5 5 5
1 1 1 1 1 1 1 1
1 1j 1 1 1 1 1 1
1* 1 1* 1 1 1 1M 1
3 3 3 1 1 1 1 1
3 3A 3 1 1M 1 1A 1
3 3 3 1 1 1 1 1` },
{ name: 'Saucer Run', par: 6, map: `
1 1 1 . . . . 3 3 3
1T 1 1S! . . . . 3 3A 3
1 1 1 . . . . 3 3 3
. . . . . . . . . .
. . . 2 2 2 2 . . .
. . . 2 2 2A 2 . . .
. . . 2 2 2 2 . . .
. . . 2 2 2 2 . . .
2 2 2 . . . . 1 1 1
2 2A 2 . . . . 1 1A 1
2 2 2 . . . . 1 1 1` },
{ name: 'Switchback', par: 6, movers: [['M', 4, 5, 3, 0, 3.2]], map: `
4 4 4 4 3w 3 3 3 3
4 4A 4 4 3w 3 3 3F 3
4 4 4 4 3w 3 3 3 3
. . . . . . 2n 2n 2n
1 1 1 1e 2 2 2 2 2
1T 1 1 1e 2 2 2 2 2A
1 1 1 1e 2 2 2 2 2
1* 1* 1* . . . . . .
1 1 1 1 1 1 1 1 1
1 1R 1 1O 1 1O 1 1A 1
1 1 1 1 1 1 1 1 1` },
{ name: 'King of the Mountain', par: 7, movers: [['M', 4, 8, 4, 0, 3], ['M', 7, 2, 0, 3, 2.8]], map: `
1 1 1 1 1 1 1 1 1 1 1
1 1W 1 1 1 1 1 1 1 1S 1
1 1 2 2 2 2 2 2 2 1 1
1 1 2 3s 3s 3s 3s 3s 2 1 1
1 1 2 3e 4 5 4 3w 2 1 1
1 1 2 3e 5 6A 5 3w 2 1 1
1 1 2 3e 4 5 4 3w 2 1 1
1 1 2 3n 3n 3n 3n 3n 2 1 1
1 1 1n 1n 1n 1n 1n 1n 1n 1 1
1 1B 1 1 1 1T 1 1 1 1H 1
1* 1 1 1 1 1 1 1 1 1 1*
. 1! 1 1A 1 1 1 1A 1 1! .` },
] } ];

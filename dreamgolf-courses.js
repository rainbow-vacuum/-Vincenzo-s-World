// Cannonball Golf: the holes. Each tile is a height (0 to 9), then maybe a slope (n e s w: the side that is one step higher), a kind of ground, and a thing standing on it.
// Ground: ~ water, % sand, = ice, * thorns, ^ > v < speed arrows (add r: they turn round on every beat), j jump pad, ! no fence,
// p o spikes that pop up on the beat (o: on the other beat), c cracked tile (falls after the ball leaves it), b button that opens the g gates, d button that opens the q gates.
// Things: T tee, O bumper, M mine, X Y Z warp pairs, G golden banana, C barrel cannon (shoots to the next spot in cannons), A plain critter, D bucket head (hop on it),
// and critters with a power: W wheel, N burr, B boulder, F comet, I frost, H spring, U leaf, R whirlwind, S saucer, E spark.
// Movers: [thing, x, z, how far x, how far z, seconds there and back]. wind: [x0, z0, x1, z1, push x, push z]. float: how high the golden banana hangs. beat: seconds per beat.
export const COURSES = [
{ name: 'Banana Meadow', theme: 'meadow', holes: [
{ name: 'First Swing', par: 2, tip: 'aim', map: `
1 1 1 1 1 1 1 1 1
1T 1 1 1A 1 1 1 1A 1
1 1 1 1 1 1G 1 1 1` },
{ name: 'Round the Bend', par: 3, tip: 'wall', map: `
1 1 1 1 1 1
1T 1 1 1 1A 1
1 1 1 1 1 1
. . . 1 1 1
. . . 1 1A 1
. . . 1 1 1
. . . 1 1A 1
. . . 1G 1 1` },
{ name: 'Over the Hump', par: 2, tip: 'hop', map: `
1 1 1 1e 2 2G 1w 1 1 1
1T 1 1A 1e 2 2A 1w 1 1A 1
1 1 1 1e 2 2 1w 1 1 1` },
{ name: 'Sandwich', par: 4, tip: 'power', map: `
1 1 1 1% 1% 1 1 1 1
1T 1 1 1% 1% 1 1A 1 1
1 1 1 1% 1% 1 1 1 1
. . . . . . 1 1G 1
1 1 1 1% 1 1 1 1 1
1 1A 1 1% 1 1H 1 1 1
1 1 1 1% 1 1 1 1 1` },
{ name: 'Bumper Alley', par: 4, tip: 'spin', map: `
1 1 1 1 1 1 1 1
1 1 1O 1 1 1A 1O 1
1T 1 1 1 1O 1 1 1
1 1 1O 1 1G 1 1O 1
1 1 1 1A 1 1O 1 1
1 1O 1 1 1 1 1 1A
1 1 1 1O 1 1 1 1` },
{ name: 'Two Ledges', par: 4, tip: 'bounce', map: `
1 1 1 1 3 3 3 3G
1T 1 1A 1 3 3 3H 3
1 1 1 1 3 3 3 3
1 1 1 1 1e 2 2s 3
1A 1 1 1 1e 2 2 2
1 1 1 1 1e 2 2A 2` },
{ name: 'Lily Pads', par: 4, map: `
1 1 1 . . . 1 1 1
1T 1 1! . . . 1! 1U 1
1 1 1 . . . 1 1! 1
. . . . . . . . .
. . . . . . . . .
2 2 2 . . . 1 1! 1
2 2A 2! . . . 1! 1A 1
2G 2 2 . . . 1 1 1` },
{ name: 'Banana Pyramid', par: 5, float: 1.1, map: `
1 1 1 1 1 1 1 1 1
1 1A 1 1 1 1 1 1W 1
1 1 1s 1s 1s 1s 1s 1 1
1 1 1e 2 2s 2 1w 1 1
1 1 1e 2e 3AG 2w 1w 1 1
1 1 1e 2 2n 2 1w 1 1
1 1 1n 1n 1n 1n 1n 1 1
1 1 1 1 1T 1 1 1A 1
1 1 1 1 1 1 1 1 1` },
] },
{ name: 'Moonlit Lagoon', theme: 'lagoon', holes: [
{ name: 'Splashdown', par: 4, map: `
1 1 1 1~ 1~ 1 1 1
1T 1 1I 1~ 1~ 1 1A 1
1 1A 1 1% 1~ 1 1 1
1~ 1~ 1~ 1~ 1~ 1 1 1
1 1 1 1~ 1~ 1~ 1~ 1~
1 1A 1 1~ 1~G 1~ 1~ 1~
1 1 1 1~ 1~ 1~ 1~ 1~` },
{ name: 'Skating Rink', par: 3, map: `
. . 1= 1= 1= 1= 1= 1
1 1 1= 1= 1= 1= 1= 1A
1T 1 1= 1=O 1=G 1= 1= 1
1 1 1= 1= 1= 1=O 1= 1
. . 1= 1=A 1= 1= 1= 1
. . 1= 1= 1= 1= 1= 1A` },
{ name: 'Express Lane', par: 3, beat: 2, map: `
1 1 1>r 1 1 1 1 1v 1
1T 1 1>r 1 1A 1 1 1v 1
1 1 1>r 1 1 1 1 1v 1
. . . . . . 1* 1 1
1 1 1 1 1 1 1 1 1
1 1A 1 1 1 1W 1 1< 1G
1 1 1 1 1 1 1 1 1` },
{ name: 'Magic Doors', par: 4, map: `
1 1 1 1 . 3 3 3 3
1T 1 1A 1X . 3X 3 3 3A
1 1 1 1 . 3 3 3 3
. . . . . . . . .
2 2 2 2 . 1 1 1 1~
2A 2 2 2Y . 1 1 1 1~
2G 2 2 2 . 1Y 1 1N 1
. . . . . 1 1 1 1` },
{ name: 'Leaf Landing', par: 5, map: `
4 4 4 . . . . 1~ 1~ 1~
4T 4 4! . . . 1~ 1~ 1 1~
4 4U 4! . . . 1~ 1 1A 1
4 4 4 . . . 1~ 1~ 1 1~
. 4! . . . . 1~ 1~ 1~ 1~
. . . . . . 1~ 1~ 1~ 1~
2 2 2 2 . . 1~ 1 1G 1~
2 2 2A 2 . . 1~ 1 1A 1~
2 2 2 2 . . 1~ 1~ 1~ 1~` },
{ name: 'Halfpipe', par: 3, map: `
3 3 3 3 3G 3 3 3 3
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
1 1 1 1~ 2G 2 1~ 1 1
1 1A 1 1~ 2 2A 1~ 1 1A
1 1 1 1~ 2 2 1~ 1 1` },
{ name: 'Lighthouse Rock', par: 6, map: `
1~ 1~ 1~ 1~ 1~ 1~ 1~ 1~ 1~
1~ 1 1 1 1 1 1 1A 1~
1~ 1 5G 5 4w 3 3 1 1~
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
. . . 1 1A 1*G 1 1A 1
. . . 1 1 1* 1 1 1` },
{ name: 'Minefield', par: 4, movers: [['M', 3, 1, 0, 4, 3], ['M', 7, 5, 0, -4, 2.6]], map: `
1 1 1 1 1 1 1 1 1 1
1 1 1 1 1M 1 1 1 1A 1
1 1 1 1 1 1 1 1 1 1
1T 1 1 1G 1 1E 1 1 1 1
1 1 1 1 1 1 1M 1 1 1
1 1A 1 1 1 1 1 1 1A 1
1 1 1 1 1M 1 1 1 1 1` },
{ name: 'Lava Leap', par: 5, map: `
1 1 1 1 1e 2! . . 1 1 1 1G
1T 1 1A 1 1e 2! . . 1 1 1A 1
1 1 1 1 1e 2! . . 1 1 1 1
. . . . . . . . . 1^ . .
4 4 4 4 3w 2w 1w 1 1 1 1 .
4 4A 4 4 3w 2w 1w 1 1 1N 1 .
4 4 4 4 3w 2w 1w 1 1 1 1 .` },
{ name: 'Crater Rim', par: 5, movers: [['M', 1, 0, 5, 0, 4]], map: `
4 4 4 4 4 4 4 4
4 3n 3n 3n 3n 3n 3n 4
4A 3w 2n 2n 2n 2n 3e 4
4 3w 2w 1T 1 2e 3e 4N
4 3w 2w 1 1W 2e 3e 4
4 3w 2s 2s 2s 2s 3e 4
4 3s 3s 3s 3s 3s 3s 4
4G 4 4 4A 4 4 4 4j` },
{ name: 'Spring Tower', par: 5, map: `
1 1 1 1 1 5 5 5G
1T 1 1H 1 1 5 5A 5
1 1 1 1 1 5 5 5
1 1 1 1 1 1 1 1
1 1j 1 1 1 1 1 1
1* 1 1* 1 1 1 1M 1
3 3 3 1 1 1 1 1
3 3A 3 1 1M 1 1A 1
3 3 3 1 1 1 1 1` },
{ name: 'Saucer Run', par: 7, movers: [['M', 3, 4, 3, 0, 3]], map: `
1 1 1 . . . . 3 3 3
1T 1 1! . . . . 3 3A 3
1 1 1 . . . . 3 3 3
1 . . . . . . . . .
1 . . 2 2 2 2 . . .
1S 1 . 2 2 2A 2 . . .
. . . 2 2 2 2 . . .
. . . 2 2G 2 2 . . .
2 2 2 . . . . 1 1 1
2 2A 2 . . . . 1 1A 1
2 2 2 . . . . 1 1 1` },
{ name: 'Switchback', par: 7, movers: [['M', 4, 5, 3, 0, 3.2]], map: `
4 4 4 4 3w 3 3 3 3G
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
{ name: 'King of the Mountain', par: 6, float: .8, movers: [['M', 4, 8, 4, 0, 3], ['M', 7, 2, 0, 3, 2.8]], map: `
1 1 1 1 1 1 1 1 1 1 1
1 1W 1 1 1 1 1 1 1 1S 1
1 1 2 2 2 2 2 2 2 1 1
1 1 2 3s 3s 3s 3s 3s 2 1 1
1 1 2 3e 4 5 4 3w 2 1 1
1 1 2 3e 5 6AG 5 3w 2 1 1
1 1 2 3e 4 5 4 3w 2 1 1
1 1 2 3n 3n 3n 3n 3n 2 1 1
1 1 1n 1n 1n 1n 1n 1n 1n 1 1
1 1B 1 1 1 1T 1 1 1 1H 1
1* 1 1 1 1 1 1 1 1 1 1*
. 1! 1 1A 1 1 1 1A 1 1! .` },
] },
{ name: 'Neon Nebula', theme: 'nebula', holes: [
{ name: 'Gatekeeper', par: 4, tip: 'gate', map: `
1 1 1 1 1g 1 1 1
1T 1 1A 1 1g 1 1A 1
1 1 1 1 1g 1 1G 1
. . 1 . . . . .
. . 1 . . . . .
. 1 1b 1 . . . .
. 1 1 1 . . . .` },
{ name: 'Spike Beat', par: 3, tip: 'spike', map: `
1 1 1p 1 1o 1 1p 1 1
1T 1 1p 1A 1o 1G 1p 1A 1
1 1 1p 1 1o 1 1p 1 1
. . . . . . . 1o 1o
. . . . . . 1 1 1
. . . . . . 1 1A 1` },
{ name: 'Barrel Blast', par: 4, tip: 'barrel', cannons: [[8, 1], [1, 6], [8, 6]], map: `
1 1 1 . . . . 3 3 3
1T 1 1C . . . . 3 3A 3
1 1A 1 . . . . 3 3 3C
. . . . . . . . . .
. . . . . . . . . .
2 2 2 2 . . . 1 1 1
2 2G 2A 2 . . . 1 1A 1
2 2 2 2C . . . 1 1 1` },
{ name: 'Bucket Brigade', par: 5, tip: 'bucket', map: `
1 1 1 1 1 1 1 1
1T 1 1 1D 1 1 1A 1
1 1 1 1 1 1O 1 1
1 1D 1 1 1 1 1D 1
1 1 1O 1 1G 1 1 1
1 1 1 1 1 1 1 1` },
{ name: 'Flip Flop', par: 3, beat: 2, map: `
1 1 1>r 1>r 1>r 1 1 1*
1T 1 1 1A 1 1 1A 1*
1 1 1<r 1<r 1<r 1 1 1*
. . . . . . 1 1
1* 1 1 1^r 1 1 1 1
1* 1A 1 1^r 1 1 1G 1
1* 1 1 1^r 1 1 1 1` },
{ name: 'Solar Wind', par: 4, tip: 'wind', wind: [[3, 0, 5, 7, 0, 3.5]], map: `
1 1 1 . . . 1 1 1
1T 1 1! . . . 1! 1A 1
1 1 1 . . . 1 1 1
. . . . . . . 1 .
1 1 1 . . . 1 1 1
1 1A 1! . . . 1! 1G 1
1 1 1 . . . 1 1 1U` },
{ name: 'Crumble Bridge', par: 4, tip: 'crack', map: `
1 1 1 1c 1c 1c 1 1 1
1T 1 1 1c 1c 1c 1 1A 1
1 1 1 1c 1c 1c 1 1 1
. . . . . . . 1c .
. . . . . . . 1c .
1 1 1 1c 1c 1c 1 1 1
1 1A 1 1c 1Gc 1c 1 1D 1
1 1 1 1c 1c 1c 1 1 1` },
{ name: 'The Gauntlet', par: 7, cannons: [[9, 5]], movers: [['M', 5, 8, 4, 0, 3]], map: `
1 1 1 1p 1 1 1g 1 1 1 1
1T 1 1 1p 1A 1 1g 1 1W 1 1
1 1 1 1p 1 1 1g 1 1 1 1C
. . . . . 1o . . . . .
. . . . . 1 . . 4 4 4
1 1 1 . . 1b . . 4 4D 4
1 1G 1 . . . . . 4 4 4
1 1 1 . . . . . . . .
1c 1c 1c . . 2 2 2 2 2 .
1 1 1 1 1e 2 2A 2 2H 2 .
1 1A 1 1 1e 2 2 2 2 2 .` },
] } ];

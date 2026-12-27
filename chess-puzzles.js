// Liam's Happy Chess: the puzzles and the small training games. Only rules and lists in here, no drawing, so node can check that every puzzle really works (see the checks at the bottom).
import { Chess, rate, score, from, to, promo, word, STEPS, P, N, B, R, Q, K } from './chess-rules.js';

// ---------- what makes a puzzle right ----------
const mated = g => g.check() && !g.moves().length, think = (g, d, w = 0) => { const it = rate(g.clone(), d, w); let r; do r = it.next(); while (!r.done); return r.value; };
export const mates1 = g => g.moves().filter(m => { g.make(m); const ok = mated(g); g.undo(); return ok; }); // every move that is checkmate right now
export function forces2(g, m) { g.make(m); let ok = !mated(g); const rs = ok ? g.moves() : []; if (!rs.length) ok = false; for (const r of rs) { if (!ok) break; g.make(r); if (!mates1(g).length) ok = false; g.undo(); } g.undo(); return ok; } // after m, whatever the answer, there is a checkmate
const queenAt = (g, side) => { let s = -1, n = 0; for (let i = 0; i < 120; i++) if (!(i & 136) && g.b[i] === side * Q) { s = i; n++; } return n === 1 ? s : -1; }, stuff = g => { let v = 0; for (let i = 0; i < 120; i++) if (!(i & 136)) { const p = g.b[i]; v += Math.sign(p) * [0, 1, 3, 3, 5, 9, 0][Math.abs(p)]; } return v * g.turn; }; // pieces counted the school way, for the side to move
export const takesQueen = g => { const q = queenAt(g, -g.turn); return q < 0 ? [] : g.moves().filter(m => to(m) === q); };
// m wins the queen: it takes her safely, or after any answer you can take her and stay well ahead
export function winsQueen(g, m) { const base = stuff(g), q = queenAt(g, -g.turn); if (q < 0) return false; const after = n => { const l = think(n, 2); return l.length ? -l[0][1] : n.check() ? 30000 : 0; }; // how it stands for the side that just moved, after the dust settles
  const good = n => { const quiet = think(n, 3), was = n.turn; if (!quiet.length) return n.check(); const c = n.clone(); let i = 0; for (; i < 6; i++) { const l = think(c, 2); if (!l.length) break; const x = l[0][0]; if (!c.b[to(x)] && !promo(x) && !c.check()) break; c.make(x); } return stuff(c) * (c.turn === was ? -1 : 1) >= base + 5; }; // follow the takes until it is quiet, then count: at least a rook's worth better than before
  g.make(m); let ok; if (to(m) === q) ok = good(g); else { ok = !mated(g); const rs = g.moves(); if (!rs.length) ok = false; for (const r of rs) { if (!ok) break; g.make(r); ok = takesQueen(g).some(x => { g.make(x); const w = good(g); g.undo(); return w; }); g.undo(); } } g.undo(); return ok; }
export const KINDS = { m1: ['Mate in 1', 'Find the one move that is checkmate.'], m2: ['Mate in 2', 'Checkmate in two moves. Liam answers your first one.'], q: ['Win the queen', 'Find the move that wins Liam’s queen.'] };
// is this the right first move? and after it, is the puzzle solved, still going, or lost? Used by the game and by the checks
export function judge(z, g, m, step) { const [kind, , key] = z; if (kind === 'm1') { g.make(m); const ok = mated(g); g.undo(); return ok ? 'solved' : 'wrong'; }
  if (kind === 'm2') { if (step === 0) { g.make(m); const done = mated(g); g.undo(); return done ? 'solved' : word(m) === key ? 'more' : 'wrong'; } g.make(m); const ok = mated(g); g.undo(); return ok ? 'solved' : 'wrong'; }
  const q = queenAt(g, -g.turn); if (step === 0) return word(m) !== key ? 'wrong' : to(m) === q ? 'solved' : 'more'; return to(m) === q ? 'solved' : 'wrong'; }
export const answer = g => { const l = think(g, 2); return l.length ? l[0][0] : 0; }; // Liam's reply inside a puzzle: his best try
export function flip(fen) { const [rows, ...rest] = fen.split(' '); return [rows.split('/').map(r => [...r].reverse().join('')).join('/'), ...rest].join(' '); } // the same puzzle seen in a mirror (only for puzzles without castling)
export const flipWord = w => 'hgfedcba'['abcdefgh'.indexOf(w[0])] + w[1] + 'hgfedcba'['abcdefgh'.indexOf(w[2])] + w[3] + w.slice(4);

// ---------- the puzzles. Each one: kind, the board (you are white and it is your move), the first move of the answer. The first 36 are the ladder, in order; all of them turn up in the rush ----------
export const PUZ = [
  ['m1', '8/6R1/4k3/7p/2R1K2P/5P2/P2b1P2/8', 'c4c6'],
  ['m1', '3r3b/7k/2Q4p/4pP2/1P5P/3B4/8/6K1', 'c6g6'],
  ['m1', '8/2r5/2k1N3/2P3PP/P7/7B/2K1P3/3R4', 'h3g2'],
  ['m1', '8/5r2/N2R1n2/1k5p/2p5/PP6/3B4/1K6', 'a3a4'],
  ['m1', '6Q1/1b1kb3/3p3r/1N3p1P/1R6/5P2/3K4/2R5', 'c1c7'],
  ['m1', '8/6b1/2b2kPp/4p1p1/P5P1/Q3P3/5P2/4K1R1', 'a3d6'],
  ['m1', '8/6N1/2p2p2/kp1P3p/4pn2/2P1B2P/5K2/6R1', 'g1a1'],
  ['m1', '3qkb2/p6R/P7/2PppBP1/3P1P2/4P3/2N5/6K1', 'f5g6'],
  ['m1', '3r4/kp1Qn3/p1p3pp/4B3/4P3/P1N5/6P1/KR3B1q', 'd7b7'],
  ['m1', '5bnr/1b2p1p1/pp3p1p/2PP2kP/5qP1/P2P4/2P2N2/1RB2KNR', 'g1f3'],
  ['m1', 'rnb2bnr/1pN4p/3Bpk2/p4ppB/3P4/PP1QP3/2P1KP1P/q6R', 'c7e8'],
  ['m1', '1rb2b1r/1pp1p2p/3p3n/pP1N1p1k/3P1p2/4PN1P/1PP2PP1/RQ1K1B1R', 'd5f4'],
  ['q', '4k2r/8/2p5/P6q/1p2P1P1/1P4P1/6R1/1KR5', 'g4h5'],
  ['q', '8/6q1/1kp1Npn1/1p1p3p/3PPP2/2P1B2P/5K2/R7', 'e6g7'],
  ['q', 'r3k2r/p2p4/8/1QP2pp1/4P3/2q4P/3B1RP1/4K2R', 'd2c3'],
  ['q', '3r1k2/1p6/p7/2qpPp2/K2N4/2P3P1/3BP1B1/3R4', 'd4e6'],
  ['q', '1n2q1n1/2p4Q/1p2k3/1N6/2P5/4bPP1/P4N1P/6KR', 'b5c7'],
  ['q', '4q1n1/2p3Q1/1pn1k3/1N6/2P5/4bPP1/P4N1P/6KR', 'b5c7'],
  ['q', '3r1k2/1p6/p3b3/2qpPp2/3N4/2P1B1P1/4P1B1/2RK4', 'd4e6'],
  ['q', '3r1k2/1p6/p3b3/2qpPpB1/3N4/2P3P1/2K1P1B1/2R5', 'd4e6'],
  ['q', '1n1q1k2/1b4p1/2p2p2/1p4P1/4pN1P/P7/P3K3/R1B5', 'f4e6'],
  ['q', '4k1r1/p1p5/b3q1p1/3pn3/1PpP3P/P1B5/4R1R1/3K2Q1', 'e2e5'],
  ['q', '2R5/4k1q1/2p1ppn1/1pNp3p/3PPP1b/2P4P/3B1P2/4K2R', 'c8c7'],
  ['q', 'r2rk3/5qB1/2p2PQ1/p1Ppn1p1/p7/1P3P2/3P3P/4RRK1', 'e1e5'],
  ['m2', '2k5/8/3Q4/3K4/2p2P2/8/5P2/8', 'd5c6'],
  ['m2', '5R2/8/2Pp4/6P1/5P2/7k/4B3/6K1', 'g1f2'],
  ['m2', '7k/p1R5/P5P1/4PB2/8/2p2K2/8/8', 'f5e6'],
  ['m2', '8/p1R3Pk/P3B3/4P3/8/2p2K2/8/8', 'g7g8q'],
  ['m2', '1Q6/p5r1/2k5/4K3/4P3/P7/7P/7R', 'h1c1'],
  ['m2', '8/k7/5R2/5P1p/p3p2P/P5R1/3K4/8', 'g3g7'],
  ['m2', '6R1/k7/5R2/5P1p/p3p2P/P7/3K4/8', 'g8g7'],
  ['m2', '6k1/1b3R2/1P1pP3/8/1p2P3/6K1/1P6/R7', 'f7b7'],
  ['m2', '6k1/6P1/3p2n1/P2N3P/8/8/4p3/R3K1R1', 'g1g6'],
  ['m2', '3r4/1Q4bk/2r4p/4pP2/1P5P/3B4/8/6K1', 'f5f6'],
  ['m2', '7k/4Q3/p7/6P1/PnP1p3/5nR1/P7/K7', 'e7f8'],
  ['m2', '5R2/8/2n3kp/2N5/P1p4P/1pB4N/8/2K5', 'h3f4'],
  ['m1', 'r7/7p/2R4n/4k1p1/1p2Pp1P/1P3P2/8/2KR4', 'd1d5'],
  ['m1', '2k1b2R/4RN2/8/2pP1Pp1/p5P1/Pn4P1/3P4/6K1', 'h8e8'],
  ['m1', '7R/7r/p4p2/1ppb1K1k/3P4/1P4B1/P4PP1/R4B2', 'h8h7'],
  ['m1', '5b1k/4p3/6Rp/1p1Q3n/1B4P1/NPP2P2/PK6/r7', 'd5g8'],
  ['m1', '5b1r/1R2p1p1/p4n1p/5P1P/2p4R/P1kP4/3NKN2/8', 'h4c4'],
  ['m1', '5b1r/1R2p3/p4npp/5P1P/2p2R2/P1kP4/3NKN2/8', 'f4c4'],
  ['m1', '3n3k/1b1p4/1P4Q1/rP1Pp2p/2P5/5rb1/5P2/4B1KR', 'h1h5'],
  ['m1', '1n1k4/8/4Q1pn/pP3p1p/3N1P1P/2BP4/4PN2/5K1b', 'c3a5'],
  ['m1', 'r6k/p2b1Q2/P1p1p2P/1pb2p2/1P1P4/7R/3N3P/2K5', 'f7g7'],
  ['m1', 'r1k5/1b6/1P6/p1pp1Pnr/8/1P1PQ3/2P2PP1/2RK3R', 'e3e8'],
  ['m1', '5bn1/4p1pr/p4p1p/2pb3P/6P1/P1kP1N2/4KN2/1R5R', 'h1c1'],
  ['m1', '2n2bnr/2pR3N/8/4N2k/q3P2p/4B2P/PP4PR/2K2B2', 'f1e2'],
  ['m1', 'br6/2kn2Q1/Bp2p3/2p1p1p1/5p2/2P2P1P/P2R2PR/6K1', 'g7d7'],
  ['m1', '3rk2r/1bpn2Q1/1p1b4/pB1p2Pp/P2P3P/1P6/8/3K1R2', 'g7f7'],
  ['m1', '4kb1r/p3p3/2R1P2p/B4p1p/3P3P/1P5N/Pq3PPK/8', 'c6c8'],
  ['m1', '4r1kr/p2pQ1b1/b5Pp/5p2/q7/BRP1P1P1/5K1P/1N4R1', 'e7f7'],
  ['m1', '3r4/p4Q2/Pn1k2pr/1PR4p/5pbP/3p1N2/6P1/1N1K1B1R', 'c5c6'],
  ['m1', '3r3r/1bpnk1p1/1p1b2Q1/pB1p2Pp/P2P3P/1P6/8/3K1R2', 'g6f7'],
  ['m1', 'r4bnr/2p1p3/p4p2/P5Pp/k1Nn2P1/3P4/3B3P/1R2K1RN', 'b1b4'],
  ['m1', '4rbnr/2p1p3/p4p2/P5Pp/k1Nn2P1/3P4/3B1N1P/1R2K1R1', 'b1b4'],
  ['m1', 'r2qk3/p1pn4/R3Pbr1/7Q/B5p1/BPP4P/3P1K2/1N4NR', 'h5g6'],
  ['m1', 'r4bnr/2p1p3/p3np2/P5Pp/k1NP2P1/3P4/3B3P/1R1K2RN', 'b1b4'],
  ['m1', '1nbkr3/5Q1p/ppp1p1p1/2B1pp2/8/1RP4P/P3BPPR/4K3', 'c5b6'],
  ['m1', 'r1b3R1/4Pk2/p1n2N1p/P1ppP3/2p1P2P/8/1PPP4/1RB1N2K', 'e7e8q'],
  ['m1', '2b2kn1/p1Q2ppr/4p1q1/4P2p/2BP3P/N4P2/P2N1KP1/R5R1', 'c7d8'],
  ['m1', 'r1b4r/ppp1p1bp/5n2/k1P1p3/P3P3/B1N1K3/6PP/1R3BNR', 'a3b4'],
  ['m1', 'r1b4r/ppp1p2p/5n1b/k1P1p3/P3P3/B1N5/5KPP/1R3BNR', 'a3b4'],
  ['m1', 'r2q2Q1/2pk4/p2b1p2/1p1Pp1p1/1P4np/P3P3/2R3PP/1NK2BR1', 'g8e6'],
  ['m1', 'rq3k1r/2pQ1p1p/pp2pN1n/P3P1B1/8/5N1R/1PP1K1P1/R4B2', 'g5h6'],
  ['m1', 'r2n1knB/1pp5/pq2b1Bp/3pPPp1/Q6P/N1P5/3PR3/R4KN1', 'a4e8'],
  ['m1', 'bn1q1bnr/2p3pp/2kp4/4pP2/1QP4P/5N1R/1B1PPP2/1N1K1B2', 'b4b5'],
  ['m1', 'rn3Bn1/pbpp3q/p1k5/4Qp1p/P1P1P2P/P2PR3/5PP1/R4K2', 'e5c5'],
  ['m1', '2b2br1/1pP2ppp/r2k4/pB5Q/n3PP2/N1P1q2P/PP4P1/R4K1R', 'h5e5'],
  ['m1', '2b2br1/1pP2p1p/r2k2p1/pB5Q/n1P1PP2/N3q2P/PP4PK/R6R', 'h5e5'],
  ['m1', 'r1q4k/p1p1b3/np2ppQB/8/b4P1P/1P2P1P1/P1PP4/RN1K2NR', 'g6g7'],
  ['m1', 'r1b3nr/1pk4p/1b1pQ3/p1p2pN1/3P1BP1/P1P4P/1P2KP1R/1N3B2', 'e6d6'],
  ['m1', '1nbk3r/4rQ1p/ppp1p1p1/4ppB1/4q3/1R5P/P1P1PPPR/4KB2', 'f7e7'],
  ['m1', 'r1bq1kr1/1ppp3Q/P1nbP3/1B4p1/8/2P1P3/P2PKn1P/RNB3NR', 'h7f7'],
  ['m1', 'r1bq1k1r/p2pb3/2p2pQ1/1p1nP1pB/6P1/1P2PN2/PB1P1K1P/R6R', 'g6f7'],
  ['m1', 'r2q1b2/pbp4Q/1p1p1kp1/4ppNp/2Pn2n1/P3B1P1/RP2PP1P/1N2KBR1', 'h7f7'],
  ['q', '1n1q4/1b2k1p1/2p1Np2/1p4P1/4p2P/P7/P3K3/R1B5', 'e6d8'],
  ['q', '6r1/p1p2k2/b3q1p1/3pR3/1PpP3P/P1B5/6R1/3K2Q1', 'e5e6'],
  ['q', '3r4/rq1k2b1/np6/5P2/2PPBNp1/P7/RPQ2P2/2B1K3', 'e4b7'],
  ['q', '5k2/3pnp2/r3pb2/p1p4R/N3P3/1q3PP1/PP1PN3/R1B1K3', 'a2b3'],
  ['q', 'r2k1b2/1p1bp1r1/p6p/6p1/Pq1Q2PP/4P3/5P2/R1B1N1KR', 'd4b4'],
  ['q', 'r2n4/1b1p1k2/1P4p1/R2Pp2p/1PP1q2b/3Q1rN1/3B1P2/6KR', 'd3e4'],
  ['q', 'r2n2k1/1b1p4/1P4p1/R2Pp2p/1PP1q2b/3Q1rN1/5P2/4B1KR', 'd3e4'],
  ['q', '2B1kb2/2pqp1pr/7p/1p2p3/8/N5P1/1PPnKP1P/r2Q2NR', 'c8d7'],
  ['q', 'r4rk1/1qp5/ppPb1p1p/3Pp1N1/4P3/3P1B1P/P4P1P/R2Q1K2', 'c6b7'],
  ['q', 'rn2k1n1/p4p1r/b3p3/1N1P4/1PB1Pbq1/P7/2P2PP1/R2Q1KR1', 'd1g4'],
  ['q', '1nb3n1/1p3kpr/2pQpq2/4Pp1p/7P/2P1PP2/P4KBR/RN2B3', 'e5f6'],
  ['q', 'r4knr/1ppq1pb1/2Pp4/p3p2p/N1P5/4BPP1/PP2PK2/n2Q1BNR', 'c6d7'],
  ['q', 'rnb2rk1/4qp1p/p2p1P1b/P1p1p3/2p1P2P/2N5/1PPP2PK/1RB1NQ1R', 'f6e7'],
  ['q', '2r2b2/p1pq4/3k2P1/1p1np3/1PP3p1/4P3/P1Q2PB1/3R1K1R', 'd1d5'],
  ['q', '3qk1nR/4p3/r1np4/pN3b2/Pp2P3/2PP1P2/4N1P1/Q3KB2', 'h8g8'],
  ['q', '1br3k1/n3n2q/6p1/3pP3/1P3PNp/PP1P4/3B3P/N2RKB1R', 'g4f6'],
  ['q', 'rnb4r/3knq1p/pp5Q/2RPPp2/P1P2Pp1/2K3P1/2P4P/2B2B1R', 'e5e6'],
  ['q', '1nbq1bnr/3pp1p1/rp2k2p/3N4/p4Q2/6P1/PP1P1P1P/R1B2KNR', 'd5c7'],
  ['q', 'rnbq1b1r/p2pk2p/2p1p3/1p5p/8/N2P2P1/PPP1PP2/1RBQKBN1', 'c1g5'],
  ['q', 'r1bq3r/n2p2b1/p3pk1n/5p1p/3P2pP/P2Q1PP1/2PBPK1R/3R1BN1', 'd2g5'],
  ['q', 'rnb2b1r/p2p1ppp/1p1k4/2qPp2n/R7/5P2/P1PBP1P1/R2QKBN1', 'd2b4'],
  ['q', '1n1q1b1r/r1pkpppp/7n/pP1p2NP/2Q5/3PBPP1/1P2PK2/R5NR', 'c4d5'],
  ['q', '2rk2nr/2qn2b1/2b4p/p1pp1pP1/3PpN2/1PP1BPP1/P1Q1P2R/RN1K4', 'f4e6'],
  ['q', 'r1b1qbr1/2p1p1pp/p2pk2n/1N3p2/Q1P2P2/3PP1PP/RP6/2B1KBNR', 'b5c7'],
  ['m2', '6r1/p4Qp1/8/3P4/2P3kP/q5P1/3P4/6KR', 'f7f4'],
  ['m2', 'r7/p5k1/b1pp4/6Np/2P2Q2/1B3P1p/P4K1P/8', 'f4f7'],
  ['m2', '2k5/4RN2/7R/1bpP1Pp1/p5P1/Pn4P1/3P4/6K1', 'h6h8'],
  ['m2', '8/2kP2br/6Pn/2BRp3/P7/7B/1PP4P/R1K5', 'd7d8q'],
  ['m2', 'k7/rp4pB/4P3/p3P2p/7b/2P3P1/P6N/R3KR2', 'f1f8'],
  ['m2', '6nr/6Q1/4k1p1/1p3p1p/7P/4P1P1/1P1P2Kb/R1n5', 'a1a6'],
  ['m2', '3r1b2/3k1p1r/2bp2p1/1B4Pp/3N4/4P2P/2Q2P1R/1N2K3', 'c2c6'],
  ['m2', '3k2nr/6Q1/6pp/1p3p2/5b1P/3nP3/1P1P2PR/R1B2K2', 'a1a8'],
  ['m2', '1r2k1r1/3p2pN/1p6/p1pN1P2/P6B/5P2/P3K1PP/n5QR', 'g1e3'],
  ['m2', 'r1k3r1/1b3n2/1P6/p1pp1PB1/7P/3P4/1PP1QPP1/2RK3R', 'e2e7'],
  ['m2', 'r1k4r/1b3n2/1P6/p1pp1PBP/8/3P4/1PP1QPP1/2RK3R', 'e2e7'],
  ['m2', '1r3b2/p2q3r/b1p3k1/R7/P1P2Q2/4N1PP/2P1P1N1/2B1K1R1', 'a5g5'],
  ['m2', '3r4/p2k1p2/Pn4pr/1PR4p/5pbP/1Q1p1N2/6P1/1N1K1B1R', 'b3f7'],
  ['m2', 'r2qk3/p1pn2r1/R3Pb2/5Q2/B5p1/BPP4P/3P1K2/1N4NR', 'f5h5'],
  ['m2', 'rkbR4/p4p1r/n1p2B1p/Q7/pP4P1/N1P3P1/5P2/4KB1q', 'f6e5'],
  ['m2', '1nb1r3/3kBQ1p/ppp1p1p1/4pp2/8/1RP4P/P3BPPR/4K3', 'e7c5'],
  ['m2', 'r1b2R2/4P1k1/p1n2N1p/P1ppP3/2p1P2P/8/1PPP4/1RB1N2K', 'f8g8'],
  ['m2', 'rq3b2/p6k/4p2r/1Bpn4/1PP2Q2/N3PP1P/PB1P2P1/4RK1R', 'f4f7'],
  ['m2', 'r4bnr/1b2kppp/p1P5/4p3/1P2P1P1/7P/3BK1P1/RN1Q1B1R', 'd2g5'],
  ['m2', '2r1kb1r/p3p3/4P2p/B4p1p/2BP2nP/NP3N2/P1p2PP1/R4K2', 'c4b5'],
  ['m2', 'rq5r/2ppkp1p/pp2pN1n/P3P1B1/8/5N1R/1PP1K1P1/R2Q1B2', 'd1d7'],
  ['m2', 'r1bq2nr/ppp1Q2p/5p2/1k6/2NP1b2/4P1P1/P1P1K2P/R1B3NR', 'e7c5'],
  ['m2', 'r1bq2nr/ppp4p/5p2/1k2b3/2NP4/Q3P1P1/P1P1K2P/R1B3NR', 'a3c5'],
  ['m2', 'r1q3k1/p1p1b1B1/np2ppQ1/8/b4P1P/1P2P1P1/P1PP4/RN1K2NR', 'g7h6'],
  ['m2', 'r1b3nr/1pkp3p/1b2Q3/p1p2pN1/3P2P1/P1P4P/1P1BKP1R/1N3B2', 'd2f4'],
  ['m2', 'r6r/p1q1np2/n1Pp4/2b3Pp/P1Np2PR/1k2P1P1/3B4/R2K1BNQ', 'h1e4'],
  ['m2', '2rkr3/4p2p/4P2b/pNP2p1p/2PnbP1N/PP6/1B2B1Pn/3RK1R1', 'd1d4'],
  ['m2', '1nbk3r/r4Q1p/ppp1p1p1/4pp2/4q3/1R5P/P1P1PPPR/2B1KB2', 'c1g5'],
  ['m2', 'r1bqkb1r/4p3/pp2Q2p/2pP4/P3n3/2P5/1P1P1PP1/RNBK1BNR', 'e6g6'],
  ['m2', 'r1bqkb1r/4p3/1p2Q2p/p1pP4/P2Pn3/2P5/1P3PP1/RNBK1BNR', 'e6g6'],
  ['m2', 'r1bq1br1/2k1pp2/p2p3p/3P2p1/2PP4/PQ3P1N/1R2B1PP/1NB2K1R', 'b3b6'],
  ['m2', 'r1bq1brn/ppp1p1pp/2kp1p2/8/1PP2PP1/3PP2B/2Q4P/RNBK2NR', 'c2a4']];
export const LADDER = 36, board = z => new Chess(z[1] + ' w - - 0 1');

// ---------- banana grab: one piece, a few bananas, crates in the way, and not many moves ----------
// A banana is taken by landing on it, just like taking a piece: rooks, bishops and queens stop there. Crates block like your own pieces.
export function reach(kind, s, crates, bananas) { const out = []; for (const d of STEPS[kind]) { let z = s + d; while (!(z & 136) && !crates.has(z)) { out.push(z); if (bananas.has(z) || kind === N || kind === K) break; z += d; } } return out; }
export function par(l) { const ban = l.b, full = (1 << ban.length) - 1, crates = new Set(l.c), seen = new Set([l.s * 4096]); let now = [[l.s, 0]], n = 0; while (now.length) { const next = []; for (const [s, mask] of now) { if (mask === full) return n; const left = new Set(ban.filter((_, i) => !(mask >> i & 1))); for (const z of reach(l.k, s, crates, left)) { const i = ban.indexOf(z), m2 = i >= 0 ? mask | 1 << i : mask, key = z * 4096 + m2; if (!seen.has(key)) { seen.add(key); next.push([z, m2]); } } } now = next; n++; } return -1; } // the fewest moves that take every banana
export const hops = (a, crates) => { const d = new Map([[a, 0]]); let now = [a]; while (now.length) { const next = []; for (const s of now) for (const st of STEPS[N]) { const z = s + st; if (!(z & 136) && !crates.has(z) && !d.has(z)) { d.set(z, d.get(s) + 1); next.push(z); } } now = next; } return d; }; // how many knight hops from a to every square
// the rival knight in the race: always one hop closer to the banana that is nearest by hops; if two are as near, the one with the lower square number. Same rule every time, so you can plan around it
export function rivalHop(s, bananas, crates, me) { const d = hops(s, crates); let goal = -1; for (const b of [...bananas].sort((x, y) => x - y)) if (d.has(b) && (goal < 0 || d.get(b) < d.get(goal))) goal = b; if (goal < 0) return -1; const back = hops(goal, crates); let best = -1; for (const st of STEPS[N]) { const z = s + st; if (z & 136 || crates.has(z) || z === me || !back.has(z)) continue; if (best < 0 || back.get(z) < back.get(best) || back.get(z) === back.get(best) && z < best) best = z; } return best; }

// the banana grab levels: k the piece, s where it starts, b the bananas, c the crates, par the fewest moves (worked out by par() above and checked again in the tests)
export const GRAB = [{k:4,s:36,b:[115,35,54],c:[],par:4},{k:3,s:116,b:[39,97,5],c:[19,3],par:5},{k:2,s:117,b:[99,87],c:[],par:4},{k:5,s:1,b:[50,68,65,113],c:[114,67,22,7],par:5},{k:6,s:64,b:[113,98,96],c:[103,1,32],par:4},{k:4,s:64,b:[70,1,66,39],c:[97,80,55,102,21,53,20],par:6},{k:3,s:83,b:[23,6,55,87],c:[99,4,101,80,102,71],par:6},{k:2,s:64,b:[66,67,38],c:[16,32,82,17],par:7},{k:5,s:115,b:[7,19,71,21,114,70],c:[66,16,17,37,102,117,99,118,83,2],par:8},{k:6,s:65,b:[37,19,83,53],c:[112,55,18,101,7,69],par:7},{k:4,s:35,b:[115,100,116,52,48],c:[23,3,118,38,39,119,51,96,19,37,97,68],par:10},{k:3,s:117,b:[32,115,113,64,53],c:[66,17,20,21,103,80,48,69,0,35],par:8},{k:2,s:0,b:[67,17,54,65],c:[1,32,71,114,70,83],par:10},{k:5,s:113,b:[118,18,112,4,20,84,19],c:[119,5,50,39,67,34,83,35,66,68,99,71,69,36],par:9},{k:6,s:85,b:[49,50,98,19,69],c:[17,116,100,117,6,38,34,67,7],par:10}];
// the knight race rounds: where you and the rival start, the bananas, the crates, and how many seconds the rival takes for each hop
export const RACE = [{ s: 1, foe: 118, b: [35, 52, 67, 82, 21, 100, 55], c: [], tempo: 2.3 }, { s: 6, foe: 113, b: [16, 39, 51, 68, 84, 98, 23], c: [34, 37, 82, 85], tempo: 1.8 }, { s: 4, foe: 115, b: [32, 19, 53, 66, 71, 87, 102], c: [17, 22, 35, 52, 67, 84, 97, 101], tempo: 1.45 }];
export const DASH = '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1'; // pawn dash: real chess with only pawns and kings. The first new queen wins

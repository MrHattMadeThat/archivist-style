// A design aid for the stores' daily mazes (js/basement-layouts.js). It is not used by the game: it prints candidate
// layouts as rows of letters to paste into LAYOUTS and touch up by hand (a joke, a landmark, Mr. Cobb's line).
//
//   node scripts/design-basement.mjs [seed] [--d 0.12] [--must W,S] [--tries 400]
//
// How a maze is made: nodes on rows 1, 3, 5, 7 and the even columns; a few blocks of nodes are left out (big masses
// of stored things); a random depth-first walk joins the rest into one maze; then a few extra walls are knocked
// through so there is more than one way. The way in is column 19, rows 3-5; the way out column 0, rows 3-5. Walls are
// filled by the rules in js/basement-layouts.js: flat landmarks only where both sides are solid, racks against the
// back, tall stacks in the back half, low things in the front row. Each candidate is scored with the same
// analysis scripts/check-basement.mjs uses, and the best of --tries seeds is printed.
import { createRequire } from 'node:module';
import { analyse } from './check-basement.mjs';
const require = createRequire(import.meta.url);
globalThis.window = globalThis.window || {};
require('../js/basement-layouts.js');
const L = window.BasementLayouts;

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const SEED = +(args.find((a) => /^\d+$/.test(a)) ?? 1), DPROB = +opt('d', 0.1), MUST = opt('must', '').split(',').filter(Boolean), TRIES = +opt('tries', 400);
const R = 9, C = 20, NODE_ROWS = [1, 3, 5, 7], NODE_COLS = [...Array(10)].map((_, i) => i * 2);

function rngOf(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function maze(rnd) {
  const g = [...Array(R)].map(() => Array(C).fill('#'));
  const nodes = []; for (const r of NODE_ROWS) for (const c of NODE_COLS) nodes.push([r, c]);
  // blocks of stuff: two to four 2x2 node blocks left out (never the doorway nodes)
  const out = new Set(), keyN = (r, c) => r * 100 + c;
  const nBlocks = 2 + Math.floor(rnd() * 3);
  for (let b = 0; b < nBlocks; b++) {
    const r = NODE_ROWS[Math.floor(rnd() * 3)], c = NODE_COLS[1 + Math.floor(rnd() * 7)];
    for (const [a, d] of [[r, c], [r + 2, c], [r, c + 2], [r + 2, c + 2]]) if (rnd() < 0.8 && !(c + 2 >= 18 && (a === 3 || a === 5))) out.add(keyN(a, d));
  }
  const live = nodes.filter(([r, c]) => !out.has(keyN(r, c)));
  const isLive = (r, c) => live.some(([a, b]) => a === r && b === c);
  const seen = new Set(); const stack = [[3, 18]]; seen.add(keyN(3, 18)); g[3][18] = '.';
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const opts = [[0, 2], [0, -2], [2, 0], [-2, 0]].map(([dr, dc]) => [r + dr, c + dc]).filter(([a, b]) => isLive(a, b) && !seen.has(keyN(a, b)));
    if (!opts.length) { stack.pop(); continue; }
    const [a, b] = opts[Math.floor(rnd() * opts.length)];
    g[(r + a) / 2][(c + b) / 2] = '.'; g[a][b] = '.'; seen.add(keyN(a, b)); stack.push([a, b]);
  }
  // braid: knock through a few walls between two open nodes, so there is a second way
  const walls = [];
  for (const [r, c] of live) for (const [dr, dc] of [[0, 2], [2, 0]]) { const a = r + dr, b = c + dc; if (seen.has(keyN(r, c)) && seen.has(keyN(a, b)) && g[(r + a) / 2][(c + b) / 2] === '#') walls.push([(r + a) / 2, (c + b) / 2]); }
  for (let k = 0, n = 2 + Math.floor(rnd() * 3); k < n && walls.length; k++) { const [r, c] = walls.splice(Math.floor(rnd() * walls.length), 1)[0]; g[r][c] = '.'; }
  for (const r of [3, 4, 5]) g[r][19] = '.';// the landing inside the stairs doorway
  if (g[3][0] !== '.' && g[5][0] !== '.') return null;
  return g;
}

// fill the walls with things
function furnish(g, rnd) {
  const solid = (r, c) => c < 0 || c >= C || g[r][c] !== '.';
  const flatOK = (r, c) => solid(r, c - 1) && solid(r, c + 1);
  const rows = g.map((row) => row.map((ch) => (ch === '.' ? '.' : null)));
  const put = (r, c, ch) => { rows[r][c] = ch; };
  const pickW = (w) => { let t = Object.values(w).reduce((a, b) => a + b, 0) * rnd(); for (const [k, v] of Object.entries(w)) { t -= v; if (t < 0) return k; } return Object.keys(w)[0]; };
  // the back row: racks, heaps, barrels, a covered pallet
  for (let c = 0; c < C;) { if (rows[0][c] !== null) { c++; continue; }
    const r = rnd(); if (c < C - 1 && rows[0][c + 1] === null && r < 0.55) { put(0, c, 'R'); put(0, c + 1, 'R'); c += 2; }
    else if (c < C - 1 && rows[0][c + 1] === null && r < 0.65) { const t = rnd() < 0.5 ? 'P' : 'Q'; put(0, c, t); put(0, c + 1, t); c += 2; }
    else { put(0, c, pickW({ b: 3, o: 2, C: 2, h: 1 })); c++; } }
  // landmarks that must appear (Mr. Cobb mentions them): a flat one where both sides are solid
  for (const m of MUST) {
    const two = 'PQGH'.includes(m), spots = [];
    for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) {
      if (two) { if (c < C - 1 && rows[r][c] === null && rows[r][c + 1] === null && solid(r, c - 1) && solid(r, c + 2)) spots.push([r, c]); }
      else if (rows[r][c] === null && (!L.FLAT.has(m) || flatOK(r, c))) spots.push([r, c]);
    }
    if (!spots.length) return null;
    const [r, c] = spots[Math.floor(rnd() * spots.length)]; put(r, c, m); if (two) put(r, c + 1, m);
  }
  for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) {
    if (rows[r][c] !== null) continue;
    const front = r === R - 1, flat = flatOK(r, c) && rnd() < (front ? 0.18 : 0.16);
    if (flat) {
      if (c < C - 1 && rows[r][c + 1] === null && solid(r, c + 2) && rnd() < 0.35) { const t = pickW({ P: 1, Q: 1, G: 1, H: 0.5 }); put(r, c, t); put(r, c + 1, t); continue; }
      put(r, c, pickW(front ? { f: 2, J: 1, W: 0.5 } : { W: 1, M: 1, S: r < 5 ? 1 : 0.2, J: 1, f: 1 })); continue;
    }
    if (front) { put(r, c, pickW({ h: 2, k: 2, T: 2, o: 1, b: 1, C: 1 })); continue; }
    put(r, c, pickW({ C: 6, D: r < 5 ? DPROB * 40 : DPROB * 8, T: 1.2, b: 1.6, o: 1, h: 0.6, k: 0.3 }));
  }
  const top = rows.map((row, r) => row.map((ch) => (('CDT'.includes(ch) && r > 0 && r < R - 1 && rnd() < 0.1) ? pickW({ f: 1, M: 1, W: 0.6, r: 1.4, l: 1 }) : '.')));
  return { rows: rows.map((r) => r.join('')), top: top.map((r) => r.join('')) };
}

function score(a) { return !a.solvable ? -1 : (a.filled >= 0.5 ? 10 : 0) + Math.min(a.fakes, 6) * 2 + (a.ways ? 8 : 0) + Math.min(a.len, 48) / 4; }

let best = null;
for (let s = SEED; s < SEED + TRIES; s++) {
  const rnd = rngOf(s * 7919), g = maze(rnd); if (!g) continue;
  const f = furnish(g, rnd); if (!f) continue;
  L.LAYOUTS.__try = { say: null, rows: f.rows, top: f.top };
  let a; try { L.parse('__try'); a = analyse('__try'); } catch (e) { continue; }
  const sc = score(a); if (!best || sc > best.sc) best = { sc, s, f, a };
}
if (!best) { console.log('nothing found'); process.exit(1); }
const { f, a, s } = best;
console.log(`seed ${s}: route ${a.len} cells · ${Math.round(a.filled * 100)}% filled · ${a.fakes} fake paths (${a.branches.join(' ')}) · ${a.ways ? 'a second way' : 'one way'}`);
console.log('rows: [\n' + f.rows.map((r) => `      '${r}',`).join('\n') + ' ],');
if (f.top.some((r) => /[^.]/.test(r))) console.log('top: [\n' + f.top.map((r) => `      '${r}',`).join('\n') + ' ],');

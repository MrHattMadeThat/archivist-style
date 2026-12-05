// Checks the stores in the basement (js/basement-layouts.js): every layout parses, every piece it names exists in
// js/basement-props.js, and the Archivist can walk from the foot of the stairs to every shelf in the stacks.
// The walk uses the game's own rules (blocked() in js/world.js: body radius 0.42, the partitions' doorways, the
// quarter-unit grid). Run: node scripts/check-basement.mjs (scripts/check.mjs runs it too).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.window = globalThis.window || {};
require('../js/basement-layouts.js');
const L = window.BasementLayouts;
require('../js/basement-props.js');
require('../js/basement-3d.js');
const PROPS = new Set(window.BasementProps.map((p) => p.id));
const B3 = window.Basement3D;

// keep these in step with world.js: AREAS.basement, the shelves, the sort table, the stairs door
const AREA = { x0: 100, x1: 140, parts: [110, 130] }, RAD = 0.42, GS = 0.25;
const FIXED = [...[102.4, 105.2, 108].map((x) => ({ x, z: -4.5, hx: 1.36, hz: 0.45 })), { x: 136.8, z: 1.6, hx: 1.6, hz: 0.35 }];
const START = [135, -3.5], SHELVES = { 'a-f': 102.4, 'g-o': 105.2, 'p-z': 108 };

function blockedBy(boxes) {
  return (x, z) => {
    if (x < AREA.x0 + RAD || x > AREA.x1 - RAD || z < -5 + RAD + 0.1 || z > 4.6) return true;
    for (const wx of AREA.parts) if (Math.abs(x - wx) < RAD + 0.12 && !(z > -2 + RAD * 0.85 && z < 1 - RAD * 0.85)) return true;
    for (const b of boxes) if (Math.abs(x - b.x) < b.hx + RAD && Math.abs(z - b.z) < b.hz + RAD) return true;
    return false;
  };
}
// breadth-first over the quarter-unit grid (four ways): the length of the shortest walk, or null
function walk(blocked, [sx, sz], [gx, gz]) {
  const GW = Math.round((AREA.x1 - AREA.x0) / GS), GH = 40, cell = (x, z) => [Math.floor((x - AREA.x0) / GS), Math.floor((z + 5) / GS)];
  const free = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && !blocked(AREA.x0 + (i + 0.5) * GS, -5 + (j + 0.5) * GS);
  const near = (i, j) => { for (let r = 0; r < 4; r++) for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) if (free(i + di, j + dj)) return [i + di, j + dj]; return null; };
  const s = near(...cell(sx, sz)), g = near(...cell(gx, gz)); if (!s || !g) return null;
  const dist = new Int32Array(GW * GH).fill(-1), q = [s]; dist[s[1] * GW + s[0]] = 0;
  while (q.length) {
    const [i, j] = q.shift(); if (i === g[0] && j === g[1]) return dist[j * GW + i] * GS;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj; if (!free(a, b) || dist[b * GW + a] >= 0) continue;
      dist[b * GW + a] = dist[j * GW + i] + 1; q.push([a, b]);
    }
  }
  return null;
}

// The maze as cells (what a student sees): free cells and their four neighbours. Rows 0 and 8 count as cells too.
// The way in is column 19, rows 3-5; the way out is column 0, rows 3-5.
export function analyse(id) {
  const rows = L.LAYOUTS[id].rows, R = rows.length, C = rows[0].length;
  const free = (r, c) => r >= 0 && c >= 0 && r < R && c < C && rows[r][c] === '.';
  const key = (r, c) => r * C + c, nb = (r, c) => [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(([a, b]) => free(a, b));
  const ins = [3, 4, 5].filter((r) => free(r, C - 1)).map((r) => [r, C - 1]), outs = new Set([3, 4, 5].filter((r) => free(r, 0)).map((r) => key(r, 0)));
  // breadth-first from the way in; blocked: a cell to treat as filled
  function bfs(blocked = -1) {
    const dist = new Map(), prev = new Map(), q = [];
    for (const [r, c] of ins) if (key(r, c) !== blocked) { dist.set(key(r, c), 1); q.push([r, c]); }
    while (q.length) { const [r, c] = q.shift(), k = key(r, c); if (outs.has(k)) { const path = []; for (let x = k; x != null; x = prev.get(x)) path.push(x); return { len: dist.get(k), path }; }
      for (const [a, b] of nb(r, c)) { const j = key(a, b); if (j === blocked || dist.has(j)) continue; dist.set(j, dist.get(k) + 1); prev.set(j, k); q.push([a, b]); } }
    return null;
  }
  const best = bfs(); if (!best) return { solvable: false };
  // a second way: a cell of the shortest route that can be walked round, the long way no more than 1.6 times as far
  let ways = 0, longest = 0;
  for (const k of best.path.slice(2, -2)) { const alt = bfs(k); if (alt && alt.len <= best.len * 1.6) { ways++; longest = Math.max(longest, alt.len); } }
  // fake paths: prune dead-end cells one at a time; whatever gets pruned is a branch that goes nowhere
  const deg = new Map(), keep = new Set(), gone = new Set();
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (free(r, c)) { keep.add(key(r, c)); deg.set(key(r, c), nb(r, c).length); }
  const ends = new Set([...ins.map(([r, c]) => key(r, c)), ...outs]);
  let changed = true;
  while (changed) { changed = false;
    for (const k of keep) { if (ends.has(k) || gone.has(k)) continue; const r = Math.floor(k / C), c = k % C;
      if (nb(r, c).filter(([a, b]) => !gone.has(key(a, b))).length <= 1) { gone.add(k); changed = true; } } }
  // group the pruned cells into branches
  const branches = []; const seen = new Set();
  for (const k of gone) { if (seen.has(k)) continue; let n = 0; const q = [k]; seen.add(k);
    while (q.length) { const x = q.pop(); n++; for (const [a, b] of nb(Math.floor(x / C), x % C)) { const j = key(a, b); if (gone.has(j) && !seen.has(j)) { seen.add(j); q.push(j); } } }
    branches.push(n); }
  const inner = rows.slice(1, R - 1).join(''), filled = [...inner].filter((ch) => ch !== '.').length / inner.length;
  return { solvable: true, len: best.len, ways, longest, fakes: branches.filter((n) => n >= 3).length, branches: branches.sort((a, b) => b - a), filled };
}
// a flat piece may only block the way toward or away from the camera: solid on its left and its right
function flatErrors(id) {
  const rows = L.LAYOUTS[id].rows, errs = [], solid = (r, c) => c < 0 || c >= rows[r].length || rows[r][c] !== '.';
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (!L.FLAT.has(ch)) return;
    const two = 'PQGH'.includes(ch), left = two && row[c - 1] === ch ? true : solid(r, c - 1), right = two && row[c + 1] === ch ? true : solid(r, c + 1);
    if (!left || !right) errs.push(`basement ${id}: the flat "${ch}" at row ${r}, column ${c} has open floor beside it (flat things only block the way toward or away from you)`);
  }));
  return errs;
}

export function checkBasement() {
  const errs = [], report = [];
  let openLen = null;
  for (const id of Object.keys(L.LAYOUTS)) {
    let lay; try { lay = L.parse(id); } catch (e) { errs.push(`basement ${id}: ${e.message}`); continue; }
    for (const p of lay.pieces) if (!PROPS.has(p.prop) && !B3.kindOf(p.prop)) errs.push(`basement ${id}: no prop "${p.prop}" in js/basement-props.js`);
    const blocked = blockedBy([...FIXED, ...lay.solids]);
    const lens = Object.entries(SHELVES).map(([name, x]) => { const d = walk(blocked, START, [x, -2.9]); if (d == null) errs.push(`basement ${id}: no way from the stairs to shelf ${name}`); return d; });
    const len = lens[2];
    if (id === 'open') openLen = len;
    report.push(`${id}: ${len == null ? 'blocked' : len.toFixed(1) + ' units'} to shelf P – Z`);
    if (id !== 'open' && len != null && openLen != null && len < openLen + 6) errs.push(`basement ${id}: barely a maze (${len.toFixed(1)} units vs ${openLen.toFixed(1)} on an open floor)`);
    if (len != null && len > 100) errs.push(`basement ${id}: too long a walk (${len.toFixed(1)} units)`);
    errs.push(...flatErrors(id));
    if (id !== 'open') {
      const a = analyse(id);
      if (a.solvable) {
        report[report.length - 1] += ` · ${Math.round(a.filled * 100)}% filled · ${a.fakes} fake paths (${a.branches.join(' ')}) · ${a.ways ? 'a second way' : 'ONE way only'}`;
        if (a.filled < 0.5) errs.push(`basement ${id}: not packed enough (${Math.round(a.filled * 100)}% of rows 1-7 filled; at least 50%)`);
        if (a.fakes < 3) errs.push(`basement ${id}: only ${a.fakes} fake paths of 3 cells or more (at least 3)`);
        if (!a.ways) errs.push(`basement ${id}: only one way through (needs a second route no more than 1.6 times as long)`);
      }
    }
  }
  return { errs, report };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/').replace(/^\//, '')}`) {
  const { errs, report } = checkBasement();
  console.log(report.join('\n'));
  if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
  console.log('Basement layouts OK.');
}

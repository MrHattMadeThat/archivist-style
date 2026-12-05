// The stores in the basement: the floor between the foot of the stairs and the stacks (docs/BASEMENT_FETCH.md).
// Mr. Cobb, who keeps the collections, moves things about every day, so each fetch day has its own layout. The pieces
// are Codex's cut-paper props (js/basement-props.js); this file only says where they stand.
//
// A layout is 9 rows of 20 cells. Each cell is 1 x 1 world unit. Column 0 is x 110 (the stacks side, left) and column
// 19 is x 129 (the stairs side, right). Row 0 is z -5 (against the back wall) and row 8 is z 3 (the front). The
// doorways in the two partitions are rows 3–5, so the way in is column 19 and the way out is column 0, rows 3–5.
// Row 0 is never a path (too tight against the wall): use it for racks and big things.
//
// Letters (a two-cell piece is written twice, e.g. RR):
//   C crate  T trunk  D crates two high  R storage rack (2)  h shallow box  k loading skids  f picture frames
//   W whale vertebra  M moose antlers  S sheeted mount  J specimen jars  B chart barrel
//   b a heap of boxes  o a barrel (both built in 3D by js/basement-3d.js, like crates, trunks, racks, barrels, pallets)
//   P covered pallet, high (2)  Q covered pallet, twin (2)  G glass case in sacking (2)  H ship model (2)
// Runs of C, D, T and R get their left end, middles and right end automatically.
//
// Flat and solid (the user, 2026-12-04): crates, trunks, racks, barrels, heaps, shallow boxes and skids are built in 3D,
// so they can block a path any way. The landmarks (f W M S J P Q G H) are flat cut paper standing face-on to the
// camera, so they may only block a path going TOWARD or AWAY from the camera: the cells to their left and right must
// be solid (another piece, or the room's side). scripts/check-basement.mjs enforces it.
//
// On top of things: an optional `top` grid (the same 9 x 20) puts a flat prop on the crate, two-high stack or trunk
// under it: f frames  M moose antlers  W whale vertebra  r rope coil  l a lantern. Anything else there is '.'.
//
// Loaded as a classic script by the game (window.BasementLayouts) and by node (scripts/check.mjs).
(function (root) {
  const X0 = 110, Z0 = -5, COLS = 20, ROWS = 9;
  const ONE = { h: 'half-crate', k: 'pallets', f: 'frames', W: 'whale-vertebra', M: 'moose-antlers', S: 'sheeted-mount',
    J: 'specimen-trolley', B: 'chart-barrel', b: 'pile', o: 'barrel' };
  const TWO = { P: 'covered-pallet-high', Q: 'covered-pallet-twin', G: 'wrapped-case', H: 'ship-model' };
  const RUN = { C: 'crate', D: 'crate', T: 'trunk' };
  const TALL = new Set(['R', 'D', 'S']);
  const DRESS = ['spilled-straw', 'rope-coil', 'fallen-tag', 'spilled-straw'];
  const FLAT = new Set([...'fWMSJPQGH']);
  const TOPS = { f: 'frames', M: 'moose-antlers', W: 'whale-vertebra', r: 'rope-coil', l: 'hook-lantern' };
  // how high the top of each thing is that a prop may stand on (js/basement-3d.js: CRATE_H 0.88, trunks 0.58)
  const TOP_H = { C: 0.88, D: 1.76, T: 0.58 };

  // Mr. Cobb's line when you come down, one layout per fetch day (the stage it starts on). He says why things moved.
  const LAYOUTS = {
    open: { say: null, rows: [
      'RRRRbbCCCobPPboRRRRb',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      'b.b.....o.....B...o.',
      'hhb.CC..o..kk.b.h..b'] },
    p1fetch: { say: [
      'Morning! Cobb. I keep the collections.',
      'I’m choosing what goes upstairs for the summer, so the crates are out. Go round them. The stacks are on the far side.'], rows: [
      'oRRRRQQRRRRPPoRRRRQQ',
      '...DCDMT...........C',
      '.bDDCDWC.b.CbC.DCTCT',
      '.DGGCbDT.T.......D..',
      '.CoTCCDD.D.CDCCD.T..',
      '...kbT.....CooJh....',
      '.C.CCo.CCCQQSCCk.TTJ',
      '.D...........TCC...C',
      'TkbHHkokbhCHHfCPPhHH'], top: [
      '....................',
      '....................',
      '................l...',
      '......r.............',
      '...........f........',
      '....................',
      '....................',
      '...............l....',
      '....................'] },
    fetch2: { say: [
      'I brought the whale bone out for the new case. Then Mr. Harrow said no.',
      'So the crates have moved again. Mind your shins.'], rows: [
      'RRPPCRRCRRCRRCCRRRRo',
      '...bWTDCPPCo.......o',
      '.CCbCCDDQQTT.C.D.DCb',
      '.D...ooCCQQb.C.b.C..',
      '.C.D.DDbCTTC.C.CkT..',
      '.o.h.......T........',
      '.C.Tbo.oCCoC.C.CChCC',
      '.....C.............o',
      'kkbGGCkTWohohGGbhJkT'], top: [
      '....................',
      '....................',
      '......r.............',
      '....................',
      '.f...f.......r.M....',
      '....................',
      '...............l....',
      '....................',
      '....................'] },
    fetch3: { say: [
      'Don’t lift that sheet. There’s a mounted deer under it, and the moths have had enough of it already.',
      'Everything else is crates. There’s more than one way round, and some of them go nowhere.'], rows: [
      'RRPPRRRRRRRRobRRohbo',
      '...ChC.....DCDCD...D',
      'Ck.bDfSb.DoDCCkT.oTC',
      '...CTGGC...CbCDC....',
      '.T.TCCTD.T.CoCSD.T..',
      '.C.......o.T.....C..',
      '.D.ChCbbDb.C.C.ToC.o',
      '.........C...C.....C',
      'bkkkThTfhbfbfbHHfhoM'], top: [
      '....................',
      '...................l',
      '.........M..........',
      '....................',
      '.......f............',
      '....................',
      '...............W....',
      '....................',
      '....................'] },
    fetch4: { say: [
      'Granite from the Bay shore came in. Two crates high, so don’t try climbing them.',
      'There’s a way through. There always is.'], rows: [
      'RRRRhRRbCbPPhCoRRRRb',
      '...D.........DWb...T',
      '.CDC.D.CDDoDDDDbDD.b',
      '.....T.CDDCDDbDDDD..',
      '.TCD.D.DDCCDWDDDbC..',
      '.......DCoDT........',
      'oo.C.CDhTCCk.CCDCkoD',
      '...b...............D',
      'ToCkooTbToThofkWPPQQ'], top: [
      '....................',
      '...................f',
      '..l.................',
      '....................',
      '.....l..l......r....',
      '........r...........',
      '.........r..........',
      '....................',
      '....................'] },
    p3fetch: { say: [
      'The charts came back from the lecture hall. I put them... somewhere.',
      'Watch your feet. And don’t touch the ship.'], rows: [
      'RRRRRRRRRRRRRRQQoRRC',
      '...b.C.............C',
      '.D.b.h.CCCfTTo.DCD.C',
      '.b.o.b.C...TDD...T..',
      '.h.C.D.D.DCBoCDSDC..',
      '.D...C...oDobbCoJC..',
      '.bbC.C.h.CbfTCTQQb.C',
      '.............TCCCC.T',
      'oThTkkHHkbkJfoTkkJkT'], top: [
      '....................',
      '....................',
      '....................',
      '............l.......',
      '.............l......',
      '....................',
      '............M.......',
      '....................',
      '....................'] },
    fetch5: { say: [
      'I’ve moved everything again. Sorry.',
      'Well. Not very sorry. It looks better.'], rows: [
      'bRRbQQoCCCRRhRRPPRRo',
      '...TCMCD...D.......h',
      '.DDTCDoC.C.D.CDDCb.C',
      '...CCDTC...D.DCSDT..',
      '.b.bDooC.C.D.CCDCT..',
      '.D.....C.....DMCbC..',
      '.DWC.CJD.bDToGGTTC.o',
      '...T.........CMC...C',
      'hkQQTTfkChPPohhoTkbh'], top: [
      '....................',
      '....................',
      '................r...',
      '....l...............',
      '................l...',
      '...............W....',
      '...r................',
      '....................',
      '....................'] },
  };

  // the layout standing on a stage: the last fetch day at or before it (the stores stay put until the next one)
  function forStage(stage, order) {
    const i = order.indexOf(stage);
    let best = 'open';
    for (const id of Object.keys(LAYOUTS)) { const j = order.indexOf(id); if (j >= 0 && j <= i) { if (best === 'open' || j > order.indexOf(best)) best = id; } }
    return best;
  }

  const seeded = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // pieces: { prop, x, z (front edge), y (floor or stacked), tall, cells }; solids: collision boxes like world.js's solid()
  function parse(id) {
    const L = LAYOUTS[id], rows = L.rows, pieces = [], solids = [], used = rows.map((r) => [...r].map((ch) => ch !== '.'));
    rows.forEach((row, r) => {
      if (row.length !== COLS) throw new Error(`layout ${id}, row ${r}: ${row.length} cells, needs ${COLS}`);
      for (let c = 0; c < COLS;) {
        const ch = row[c], x = X0 + c, zf = Z0 + r + 1;
        if (ch === '.') { c++; continue; }
        let w = 1, ids = [];
        if (RUN[ch] || ch === 'R') {
          const step = ch === 'R' ? 2 : 1;
          let n = 0; while (row[c + n * step] === ch && (step === 1 || row[c + n * step + 1] === ch)) n++;
          if (ch === 'R' && n === 0) throw new Error(`layout ${id}, row ${r}: a rack needs two cells`);
          const fam = ch === 'R' ? 'rack' : RUN[ch];
          for (let k = 0; k < n; k++) ids.push(n === 1 ? `${fam}-mid-a` : k === 0 ? `${fam}-left` : k === n - 1 ? `${fam}-right` : `${fam}-mid-${k % 2 ? 'a' : 'b'}`);
          ids.forEach((p, k) => {
            pieces.push({ prop: p, x: x + k * step, z: zf, y: 0, tall: TALL.has(ch), cells: step });
            if (ch === 'D') pieces.push({ prop: p, x: x + k * step, z: zf, y: 1, tall: true, cells: 1 });
          });
          w = n * step;
        } else if (TWO[ch]) {
          if (row[c + 1] !== ch) throw new Error(`layout ${id}, row ${r}: "${ch}" needs two cells`);
          pieces.push({ prop: TWO[ch], x, z: zf, y: 0, tall: false, cells: 2 }); w = 2;
        } else if (ONE[ch]) {
          pieces.push({ prop: ONE[ch], x, z: zf, y: 0, tall: TALL.has(ch), cells: 1 });
        } else throw new Error(`layout ${id}, row ${r}: unknown letter "${ch}"`);
        // one box per piece, a little smaller than its cells so a one-cell gap is wide enough to walk through; the front
        // row reaches to the front edge, so nobody slips round the outside of the room
        const front = r === ROWS - 1;
        solids.push({ x: x + w / 2, z: front ? Z0 + r + 0.9 : Z0 + r + 0.5, hx: w / 2 - 0.1, hz: front ? 0.8 : 0.4 });
        c += w;
      }
    });
    // flat props standing on top of crates and trunks
    (L.top || []).forEach((row, r) => {
      if (row.length !== COLS) throw new Error(`layout ${id}, top row ${r}: ${row.length} cells, needs ${COLS}`);
      [...row].forEach((ch, c) => {
        if (ch === '.') return;
        const under = rows[r][c], x = X0 + c, zf = Z0 + r + 1;
        if (!TOPS[ch]) throw new Error(`layout ${id}, top row ${r}: unknown letter "${ch}"`);
        if (!TOP_H[under]) throw new Error(`layout ${id}, top row ${r}, column ${c}: "${ch}" needs a crate, a stack or a trunk under it, not "${under}"`);
        for (const q of pieces) if (q.x === x && q.z === zf && !q.top) q.topped = true;
        pieces.push({ prop: TOPS[ch], x: x + 0.06, z: zf - 0.42, y: TOP_H[under], tall: false, cells: 0, top: true });
      });
    });
    // a little straw and rope on the free floor, the same every time for this layout
    const rnd = seeded([...id].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 11));
    for (let k = 0, tries = 0; k < 16 && tries < 400; tries++) {
      const r = 1 + Math.floor(rnd() * (ROWS - 1)), c = Math.floor(rnd() * COLS);
      if (used[r][c]) continue; used[r][c] = true;
      pieces.push({ prop: DRESS[k % DRESS.length], x: X0 + c + 0.1 + rnd() * 0.3, z: Z0 + r + 0.6 + rnd() * 0.3, y: 0, tall: false, cells: 0, dressing: true });
      k++;
    }
    return { id, say: L.say, pieces, solids };
  }

  const api = { X0, Z0, COLS, ROWS, LAYOUTS, FLAT, forStage, parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BasementLayouts = api;
})(typeof window !== 'undefined' ? window : globalThis);

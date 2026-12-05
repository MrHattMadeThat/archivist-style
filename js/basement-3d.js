// The stores' solid things, built as real boxes and barrels (2026-12-04, the user: "the crates look like turnstiles").
// Codex's flat props (js/basement-props.js) stay for the landmarks (whale bone, antlers, sheeted things, the ship);
// everything that is a box in real life is a box here: crates, trunks, racks with their boxes, barrels, pallets.
//
// How it looks like the rest of the game: every face is a canvas drawing in the house style (ink edges, wood grain,
// nails, stencils), and the gaslight is painted INTO the faces (the game's materials are unlit): tops catch the light,
// fronts darken toward the floor, sides are in shadow. One texture atlas per box (front | side over top), so a crate
// is one draw call, and identical variants share their atlas.
//
// window.Basement3D.build(THREE, piece) -> { group, mats, h } for a piece from js/basement-layouts.js parse(), or null
// when the piece is not one of these (the caller then uses the flat prop). dressWall(THREE, x0, x1) -> a group of
// shelves, pipes and boxes for the back wall. KINDS lists the prop ids it builds (scripts/check-basement.mjs).
(function (root) {
  'use strict';
  const P = { ink: '#06080e', paper: '#dad4c1', wood: '#5c3b24', woodDark: '#36210f', woodLight: '#8a5f3a',
    plaster: '#c9bd9c', brass: '#d1a14b', felt: '#4e2522', stone: '#6c7486', stoneDark: '#3f4659', glow: '#ffb34b',
    iron: '#23252c', straw: '#b89a52', board: '#6b6a58' };
  const PPU = 240;// texture pixels per world unit
  const CRATE_H = 0.88;// one crate high: the height a climbing step (BASEMENT_FETCH step 5) will use

  function mix(a, b, u) {
    return '#' + [1, 3, 5].map((i) => {
      const v = parseInt(a.slice(i, i + 2), 16), w = parseInt(b.slice(i, i + 2), 16);
      return Math.round(v + (w - v) * u).toString(16).padStart(2, '0');
    }).join('');
  }
  function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }
  function mulberry(a) {
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const hash = (s) => [...String(s)].reduce((a, ch) => Math.imul(a, 31) + ch.charCodeAt(0) | 0, 7);
  const pick = (rng, a) => a[Math.floor(rng() * a.length)];

  let T3 = null;
  const cache = new Map();
  function texture(key, w, h, paint) {
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w)); c.height = Math.max(8, Math.round(h));
    const ctx = c.getContext('2d'); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    paint(ctx, c.width, c.height, mulberry(hash(key)));
    const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4;
    cache.set(key, t); return t;
  }

  /* ---------- the ink toolkit for faces ---------- */
  function grain(ctx, x, y, w, h, rng, vertical) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const n = Math.ceil((vertical ? w : h) / 4);
    for (let i = 0; i < n; i++) {
      ctx.strokeStyle = rng() < 0.6 ? hexA(P.woodDark, 0.22 + rng() * 0.25) : hexA(P.paper, 0.07 + rng() * 0.08);
      ctx.lineWidth = 0.6 + rng() * 1.3; ctx.beginPath();
      if (!vertical) { const yy = y + rng() * h, d = () => (rng() - 0.5) * 5;
        ctx.moveTo(x - 2, yy); ctx.bezierCurveTo(x + w * 0.3, yy + d(), x + w * 0.7, yy + d(), x + w + 2, yy + d()); }
      else { const xx = x + rng() * w, d = () => (rng() - 0.5) * 5;
        ctx.moveTo(xx, y - 2); ctx.bezierCurveTo(xx + d(), y + h * 0.3, xx + d(), y + h * 0.7, xx + d(), y + h + 2); }
      ctx.stroke();
    }
    if (rng() < 0.45) { const kx = x + 6 + rng() * (w - 12), ky = y + 4 + rng() * (h - 8);
      ctx.fillStyle = hexA(P.woodDark, 0.6); ctx.beginPath(); ctx.ellipse(kx, ky, vertical ? 2.6 : 6, vertical ? 6 : 2.6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = hexA(P.woodDark, 0.35); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(kx, ky, vertical ? 5 : 11, vertical ? 11 : 5, 0, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  function plank(ctx, x, y, w, h, base, rng, vertical, edge = 1.8) {
    ctx.fillStyle = mix(base, rng() < 0.5 ? P.woodDark : P.paper, rng() * 0.2); ctx.fillRect(x, y, w, h);
    grain(ctx, x, y, w, h, rng, vertical);
    // a lit top edge on each board, a dark seam under it
    ctx.fillStyle = hexA(P.paper, 0.16); if (vertical) ctx.fillRect(x + 1, y, 2, h); else ctx.fillRect(x, y + 1, w, 2);
    ctx.strokeStyle = hexA(P.ink, 0.9); ctx.lineWidth = edge; ctx.strokeRect(x + edge / 2, y + edge / 2, w - edge, h - edge);
  }
  function nail(ctx, x, y, r = 2.3) {
    ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = hexA(P.paper, 0.55); ctx.fillRect(x - r * 0.4, y - r * 0.7, r * 0.5, r * 0.5);
    ctx.fillStyle = hexA('#7a3d1c', 0.35); ctx.beginPath(); ctx.ellipse(x + 1, y + r * 2.2, r * 0.7, r * 1.8, 0, 0, 7); ctx.fill();// a rust tear
  }
  function poly(ctx, pts, fillc, w = 2) {
    ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath();
    if (fillc) { ctx.fillStyle = fillc; ctx.fill(); } if (w) { ctx.strokeStyle = P.ink; ctx.lineWidth = w; ctx.stroke(); }
  }
  // worn stencil paint: the letters, then flecks knocked out of them
  function stencil(ctx, text, cx, cy, size, color, rng, rot = 0) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.font = `bold ${size}px Georgia,"Times New Roman",serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const m = document.createElement('canvas'), tw = Math.ceil(ctx.measureText(text).width) + 8;
    m.width = tw; m.height = Math.ceil(size * 1.4); const c = m.getContext('2d');
    c.font = ctx.font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(text, tw / 2, m.height / 2);
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < tw * 1.4; i++) { c.fillStyle = `rgba(0,0,0,${0.4 + rng() * 0.6})`; c.fillRect(rng() * tw, rng() * m.height, 1 + rng() * 3, 1 + rng() * 2); }
    // stencil bridges: thin gaps through each letter
    for (let x = 4; x < tw; x += size * 0.62) c.fillRect(x + size * 0.3, m.height * 0.47, 2, m.height * 0.1);
    ctx.globalAlpha = 0.85; ctx.drawImage(m, -tw / 2, -m.height / 2); ctx.restore();
  }
  // the gaslight painted in, then the face's ink edge
  function light(ctx, x, y, w, h, face, rng) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (face === 'top') {
      const g = ctx.createLinearGradient(x, y + h, x + w, y); g.addColorStop(0, hexA(P.glow, 0.05)); g.addColorStop(1, hexA(P.glow, 0.17));
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = hexA(P.paper, 0.08); ctx.fillRect(x, y, w, h);
      // dust on the top
      for (let i = 0; i < w * h / 60; i++) { ctx.fillStyle = hexA(P.paper, 0.05 + rng() * 0.08); ctx.fillRect(x + rng() * w, y + rng() * h, 1 + rng() * 2, 1); }
    } else {
      if (face === 'side') { ctx.fillStyle = hexA(P.ink, 0.36); ctx.fillRect(x, y, w, h); }
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, hexA(P.glow, face === 'side' ? 0.02 : 0.08)); g.addColorStop(0.55, hexA(P.ink, 0)); g.addColorStop(1, hexA(P.ink, 0.5));
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      // hatching in the lower shadow, like the characters' cel shading
      ctx.strokeStyle = hexA(P.ink, 0.2); ctx.lineWidth = 1;
      for (let k = -h; k < w; k += 7) { ctx.beginPath(); ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h * 0.25, y + h * 0.75); ctx.stroke(); }
    }
    ctx.restore();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
    // the warm rim on the lit (upper, right) edges
    ctx.strokeStyle = hexA(P.glow, face === 'side' ? 0.12 : 0.3); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + w - 6, y + 6); ctx.lineTo(x + w - 6, y + h - 6); ctx.stroke();
  }

  /* ---------- an atlas box: front | side, over the top ---------- */
  // paint(ctx, face, x, y, w, h, rng) draws one face; dims are the nominal size the drawing is made for
  function atlas(key, [w, h, d], paint) {
    const fw = w * PPU, fh = h * PPU, sw = d * PPU, th = d * PPU;
    const tex = texture(key, fw + sw, fh + th, (ctx, W, H, rng) => {
      ctx.fillStyle = P.ink; ctx.fillRect(0, 0, W, H);
      for (const [face, x, y, ww, hh] of [['front', 0, 0, fw, fh], ['side', fw, 0, sw, fh], ['top', 0, fh, fw, th]]) {
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, ww, hh); ctx.clip(); ctx.translate(x, y);
        paint(ctx, face, ww, hh, rng); ctx.restore(); light(ctx, x, y, ww, hh, face, rng);
      }
    });
    const W = fw + sw, H = fh + th;
    return { tex, regions: { front: [0, 0, fw, fh], side: [fw, 0, sw, fh], top: [0, fh, fw, th] }, W, H };
  }
  function boxMesh(at, [w, h, d], o = {}) {
    const g = new T3.BoxGeometry(w, h, d), uv = g.attributes.uv;
    // BoxGeometry faces: +x, -x, +y, -y, +z, -z; four vertices each
    const faceOf = ['side', 'side', 'top', 'top', 'front', 'front'];
    for (let f = 0; f < 6; f++) {
      const [rx, ry, rw, rh] = at.regions[faceOf[f]];
      for (let i = f * 4; i < f * 4 + 4; i++) {
        const u = uv.getX(i), v = uv.getY(i);
        uv.setXY(i, (rx + u * rw) / at.W, 1 - (ry + (1 - v) * rh) / at.H);
      }
    }
    uv.needsUpdate = true; g.translate(0, h / 2, 0);
    const m = new T3.Mesh(g, mat(at.tex, o.tall));
    return m;
  }
  function mat(tex, tall) { return new T3.MeshBasicMaterial({ map: tex, transparent: !!tall, side: T3.FrontSide }); }

  /* ---------- crates ---------- */
  const TIMBER = ['#9a7a52', '#8a6a44', '#a88a5c', '#7b5d3d', '#8f7a5a', '#6e5236'];
  const MARKS = [['N.H.S.', 'ST. JOHN'], ['GRANITE', 'BAY SHORE'], ['FRAGILE', 'GLASS'], ['THIS SIDE UP', '↑'],
    ['N.B.', 'No. 14'], ['SPECIMENS', 'KEEP DRY'], ['FOSSILS', 'FERN LEDGES'], ['MINERALS', 'No. 9'], ['CARE OF', 'MR. COBB'],
    ['BOOKS', 'LIBRARY'], ['SHELLS', 'GRAND MANAN'], ['RETURN TO', 'N.H.S.N.B.']];
  function crateAtlas(v, style, dims) {
    const base = TIMBER[v % TIMBER.length], cut = mix(base, P.paper, 0.28), mark = MARKS[(v * 5 + style.length) % MARKS.length];
    return atlas(`crate:${style}:${v}:${dims.join('x')}`, dims, (ctx, face, w, h, rng) => {
      const b = 0.085 * PPU;
      if (face === 'top') {
        const n = Math.max(3, Math.round(h / 50));
        for (let i = 0; i < n; i++) plank(ctx, 0, i * h / n, w, h / n, base, rng, false);
        if (style === 'slatted') for (let i = 1; i < n; i++) { ctx.fillStyle = P.ink; ctx.fillRect(0, i * h / n - 3, w, 6);
          for (let k = 0; k < 14; k++) { ctx.strokeStyle = hexA(P.straw, 0.9); ctx.lineWidth = 1.2; const sx = rng() * w; ctx.beginPath(); ctx.moveTo(sx, i * h / n); ctx.lineTo(sx + (rng() - 0.5) * 18, i * h / n + (rng() - 0.5) * 14); ctx.stroke(); } }
        plank(ctx, 0, 0, b, h, cut, rng, true); plank(ctx, w - b, 0, b, h, cut, rng, true);
        for (let i = 0; i < n; i++) { nail(ctx, b / 2, (i + 0.5) * h / n); nail(ctx, w - b / 2, (i + 0.5) * h / n); }
        if (rng() < 0.55) { ctx.save(); ctx.translate(w * (0.3 + rng() * 0.3), h * (0.3 + rng() * 0.3)); ctx.rotate((rng() - 0.5) * 0.4);
          ctx.strokeStyle = hexA(P.paper, 0.75); ctx.lineWidth = 3; ctx.font = 'italic 30px Georgia,serif'; ctx.fillStyle = hexA(P.paper, 0.7);
          ctx.fillText(pick(rng, ['No. ' + (3 + v * 7), 'Up', 'Cobb', '✕', 'Dec. 09', 'Upstairs?', 'NO']), 0, 0); ctx.restore(); }
        return;
      }
      const n = Math.max(3, Math.round(h / 48));
      for (let i = 0; i < n; i++) plank(ctx, 0, i * h / n, w, h / n + 1, base, rng, false);
      if (face === 'side') {
        plank(ctx, 0, 0, b, h, cut, rng, true); plank(ctx, w - b, 0, b, h, cut, rng, true);
        if (rng() < 0.6) { // a rope handle
          const x = w / 2, y = h * 0.32; ctx.strokeStyle = P.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.quadraticCurveTo(x, y + 30, x + 26, y); ctx.stroke();
          ctx.strokeStyle = P.plaster; ctx.lineWidth = 5; ctx.stroke(); nail(ctx, x - 26, y); nail(ctx, x + 26, y); }
        return;
      }
      if (style === 'battened' || style === 'slatted') {
        const L = b + 2, R = w - b - 2, T = b + 2, B = h - b - 2;
        stencil(ctx, mark[0], w / 2, h * 0.34, Math.min(38, w / (mark[0].length * 0.62)), mix(P.woodDark, P.ink, 0.4), rng, (rng() - 0.5) * 0.05);
        stencil(ctx, mark[1], w / 2, h * 0.66, Math.min(30, w / (mark[1].length * 0.6)), mix(P.woodDark, P.ink, 0.4), rng, (rng() - 0.5) * 0.05);
        const up = rng() < 0.5;
        poly(ctx, up ? [[L, B - 10], [L + 14, B], [R, T + 10], [R - 14, T]] : [[L, T + 10], [L + 14, T], [R, B - 10], [R - 14, B]], cut, 2.2);
        plank(ctx, 0, 0, w, b, cut, rng, false); plank(ctx, 0, h - b, w, b, cut, rng, false);
        plank(ctx, 0, 0, b, h, cut, rng, true); plank(ctx, w - b, 0, b, h, cut, rng, true);
        for (const [x, y] of [[b / 2, b / 2], [w - b / 2, b / 2], [b / 2, h - b / 2], [w - b / 2, h - b / 2], [w / 2, b / 2], [w / 2, h - b / 2]]) nail(ctx, x, y);
      } else { // plain: boards and two cleats, a paper label tacked on
        plank(ctx, w * 0.14, 0, b, h, cut, rng, true); plank(ctx, w * 0.86 - b, 0, b, h, cut, rng, true);
        stencil(ctx, mark[0], w / 2, h * 0.3, Math.min(34, w / (mark[0].length * 0.7)), mix(P.woodDark, P.ink, 0.4), rng);
        const lx = w * 0.32 + rng() * w * 0.1, ly = h * 0.5, lw = w * 0.32, lh = h * 0.26;
        ctx.save(); ctx.translate(lx + lw / 2, ly + lh / 2); ctx.rotate((rng() - 0.5) * 0.12);
        poly(ctx, [[-lw / 2, -lh / 2], [lw / 2, -lh / 2], [lw / 2, lh / 2], [-lw / 2, lh / 2]], mix(P.paper, P.straw, 0.25), 2);
        ctx.strokeStyle = hexA(P.ink, 0.6); ctx.lineWidth = 1.3;
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-lw / 2 + 8, -lh / 2 + 12 + k * lh / 3.5); ctx.lineTo(-lw / 2 + 10 + rng() * (lw - 20), -lh / 2 + 12 + k * lh / 3.5); ctx.stroke(); }
        nail(ctx, -lw / 2 + 5, -lh / 2 + 5, 1.8); nail(ctx, lw / 2 - 5, -lh / 2 + 5, 1.8); ctx.restore();
        for (const x of [w * 0.14 + b / 2, w * 0.86 - b / 2]) for (let i = 0; i < n; i++) nail(ctx, x, (i + 0.5) * h / n);
      }
    });
  }
  const STYLES = ['battened', 'battened', 'plain', 'slatted'];
  function crate(rng, dims, o = {}) {
    const v = Math.floor(rng() * 6), style = o.style || pick(rng, STYLES);
    const at = crateAtlas(v, style, dims);
    return boxMesh(at, dims, o);
  }

  /* ---------- trunks: canvas-covered, slatted, brass corners ---------- */
  const HIDE = ['#5a3a28', '#3f4a3a', '#4b2e2a', '#5b4a32'];
  function trunkAtlas(v, dims) {
    const cloth = HIDE[v % HIDE.length], slat = mix(P.woodLight, P.paper, 0.15);
    return atlas(`trunk:${v}:${dims.join('x')}`, dims, (ctx, face, w, h, rng) => {
      ctx.fillStyle = cloth; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 25; i++) { ctx.fillStyle = hexA(rng() < 0.5 ? P.ink : P.paper, 0.05 + rng() * 0.06); ctx.fillRect(rng() * w, rng() * h, 2, 1); }
      const s = 0.07 * PPU;
      if (face === 'top') { for (const y of [h * 0.18, h * 0.62]) plank(ctx, 0, y, w, s, slat, rng, false);
        for (const x of [w * 0.2, w * 0.8 - s]) plank(ctx, x, 0, s, h, slat, rng, true); return; }
      plank(ctx, 0, h * 0.3, w, s, slat, rng, false); plank(ctx, 0, h - s - 3, w, s, slat, rng, false);
      if (face === 'front') { for (const x of [w * 0.22, w * 0.78 - s]) plank(ctx, x, 0, s, h, slat, rng, true);
        // the lock plate and the lid line
        ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, h * 0.27); ctx.lineTo(w, h * 0.27); ctx.stroke();
        poly(ctx, [[w / 2 - 16, h * 0.2], [w / 2 + 16, h * 0.2], [w / 2 + 13, h * 0.42], [w / 2 - 13, h * 0.42]], P.brass, 2.4);
        ctx.fillStyle = P.ink; ctx.fillRect(w / 2 - 2, h * 0.3, 4, 10); }
      else { const x = w / 2, y = h * 0.5; ctx.strokeStyle = P.ink; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x + 24, y); ctx.stroke(); ctx.strokeStyle = mix(P.felt, P.woodDark, 0.4); ctx.lineWidth = 6; ctx.stroke(); }
      for (const [x, y, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) poly(ctx, [[x, y], [x + 26 * sx, y], [x, y + 26 * sy]], P.brass, 2);
    });
  }

  /* ---------- pasteboard document boxes, for the racks and the piles ---------- */
  const PASTE = ['#6d6b55', '#5b5f4e', '#7a6a4a', '#6a5843', '#5a5a60'];
  const DOCS = ['MSS.', 'LETTERS', 'MAPS', 'A – F', 'G – O', 'P – Z', 'RECEIPTS', 'MINUTES', '1862–', 'GESNER', 'BIRDS', 'DUPL.'];
  function docAtlas(v, dims) {
    const base = PASTE[v % PASTE.length];
    return atlas(`doc:${v}:${dims.map((n) => n.toFixed(2)).join('x')}`, dims, (ctx, face, w, h, rng) => {
      ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 30; i++) { ctx.fillStyle = hexA(P.paper, 0.04 + rng() * 0.05); ctx.fillRect(rng() * w, rng() * h, 2, 1); }
      ctx.strokeStyle = hexA(P.ink, 0.6); ctx.lineWidth = 2;
      if (face === 'top') { ctx.strokeRect(6, 6, w - 12, h - 12); return; }
      ctx.beginPath(); ctx.moveTo(0, Math.min(16, h * 0.18)); ctx.lineTo(w, Math.min(16, h * 0.18)); ctx.stroke();// the lid's edge
      if (face === 'front') { const lw = Math.min(w * 0.7, 90), lh = Math.min(h * 0.4, 34);
        poly(ctx, [[w / 2 - lw / 2, h * 0.5 - lh / 2], [w / 2 + lw / 2, h * 0.5 - lh / 2], [w / 2 + lw / 2, h * 0.5 + lh / 2], [w / 2 - lw / 2, h * 0.5 + lh / 2]], P.paper, 1.6);
        ctx.fillStyle = P.ink; ctx.font = `${Math.max(9, Math.min(16, lh * 0.5))}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(DOCS[(v * 3 + Math.round(w)) % DOCS.length], w / 2, h * 0.5 + 1); }
    });
  }
  function docBox(rng, dims, tall) { const v = Math.floor(rng() * 10); return boxMesh(docAtlas(v, dims), dims, { tall }); }

  /* ---------- pallets: slats on runners ---------- */
  function palletAtlas(dims) {
    return atlas(`pallet:${dims.join('x')}`, dims, (ctx, face, w, h, rng) => {
      ctx.fillStyle = P.ink; ctx.fillRect(0, 0, w, h);
      if (face === 'top') { const n = 5; for (let i = 0; i < n; i++) plank(ctx, 0, i * h / n + 4, w, h / n - 9, mix(P.woodLight, P.wood, 0.3), rng, false); return; }
      plank(ctx, 0, 0, w, h * 0.38, mix(P.woodLight, P.wood, 0.3), rng, false);
      for (const x of [0, w / 2 - 14, w - 28]) plank(ctx, x, h * 0.38, 28, h * 0.62, P.wood, rng, true);
    });
  }

  /* ---------- barrels: a lathe with staves and iron hoops; light painted round it ---------- */
  function barrelTex(v) {
    return texture(`barrel:${v}`, 640, 260, (ctx, W, H, rng) => {
      const base = TIMBER[(v + 2) % TIMBER.length];
      const n = 18; for (let i = 0; i < n; i++) plank(ctx, i * W / n, 0, W / n + 1, H, mix(base, P.wood, 0.25), rng, true, 1.6);
      for (const f of [0.1, 0.3, 0.7, 0.9]) { ctx.fillStyle = P.iron; ctx.fillRect(0, f * H - 7, W, 14); ctx.fillStyle = hexA('#8a4a22', 0.45);
        for (let i = 0; i < 40; i++) ctx.fillRect(rng() * W, f * H - 6 + rng() * 12, 3 + rng() * 6, 2); ctx.fillStyle = hexA(P.paper, 0.2); ctx.fillRect(0, f * H - 6, W, 2); }
      if (v % 2) stencil(ctx, pick(rng, ['N.H.S.', 'ALCOHOL', 'CHARTS', 'SALT']), W * 0.5, H * 0.5, 30, P.woodDark, rng);
      // the light round the barrel: u = 0 faces us (+z), light from the upper right
      const g = ctx.createLinearGradient(0, 0, W, 0);
      for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2, lit = 0.5 + 0.35 * Math.cos(a) + 0.25 * Math.sin(a);
        g.addColorStop(k / 16, lit > 0.55 ? hexA(P.glow, (lit - 0.55) * 0.25) : hexA(P.ink, (0.55 - lit) * 0.9)); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const gv = ctx.createLinearGradient(0, 0, 0, H); gv.addColorStop(0.6, hexA(P.ink, 0)); gv.addColorStop(1, hexA(P.ink, 0.45)); ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H);
    });
  }
  function lidTex(key, ring) {
    return texture(`lid:${key}`, 256, 256, (ctx, W, H, rng) => {
      ctx.fillStyle = P.ink; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, W / 2 - 4, 0, 7); ctx.clip();
      for (let i = 0; i < 6; i++) plank(ctx, 0, i * H / 6, W, H / 6 + 1, mix(P.woodLight, P.paper, 0.15), rng, false);
      ctx.fillStyle = hexA(P.glow, 0.14); ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.strokeStyle = ring || P.iron; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(W / 2, H / 2, W / 2 - 10, 0, 7); ctx.stroke();
      ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2, H / 2, W / 2 - 3, 0, 7); ctx.stroke();
    });
  }
  function barrel(rng, r, h, tall) {
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new T3.Vector2(r * (0.86 + 0.14 * Math.sin(Math.PI * t)), h * t)); }
    const g = new T3.Group(), v = Math.floor(rng() * 4);
    const body = new T3.Mesh(new T3.LatheGeometry(pts, 24), mat(barrelTex(v), tall)); g.add(body);
    const lid = new T3.Mesh(new T3.CircleGeometry(r * 0.86, 24), mat(lidTex('barrel'), tall)); lid.rotation.x = -Math.PI / 2; lid.position.y = h - 0.02; g.add(lid);
    return g;
  }
  // rolled charts standing up out of the chart barrel
  function charts(rng, g, r, h, tall) {
    const paper = texture('chartroll', 64, 256, (ctx, W, H, rng2) => { ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 30; i++) { ctx.fillStyle = hexA(P.ink, 0.06 + rng2() * 0.08); ctx.fillRect(rng2() * W, rng2() * H, 2, 6); }
      ctx.fillStyle = '#8b2f25'; ctx.fillRect(0, H * 0.25, W, 10); ctx.fillStyle = hexA(P.ink, 0.45); ctx.fillRect(0, 0, W * 0.3, H);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.strokeRect(1, 1, W - 2, H - 2); });
    for (let i = 0; i < 7; i++) {
      const len = 0.5 + rng() * 0.6, rad = 0.035 + rng() * 0.03;
      const c = new T3.Mesh(new T3.CylinderGeometry(rad, rad, len, 8), mat(paper, tall));
      const a = rng() * Math.PI * 2, d = rng() * r * 0.6;
      c.position.set(Math.cos(a) * d, h + len * 0.3, Math.sin(a) * d); c.rotation.set((rng() - 0.5) * 0.5, 0, (rng() - 0.5) * 0.5); g.add(c);
    }
  }
  function jar(rng, tall) {
    const tex = texture(`jar:${Math.floor(rng() * 3)}`, 128, 128, (ctx, W, H, r2) => {
      ctx.fillStyle = pick(r2, ['#4a5a3a', '#5a4a2a', '#3a4a4a']); ctx.fillRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, hexA(P.paper, 0.35)); g.addColorStop(0.2, hexA(P.paper, 0.05)); g.addColorStop(0.6, hexA(P.ink, 0.2)); g.addColorStop(1, hexA(P.paper, 0.15));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = P.paper; ctx.fillRect(W * 0.3, H * 0.4, W * 0.3, H * 0.25); ctx.fillStyle = P.ink; ctx.fillRect(0, 0, W, 14); });
    const r = 0.06 + rng() * 0.04, h = 0.16 + rng() * 0.14;
    const m = new T3.Mesh(new T3.CylinderGeometry(r, r, h, 10), mat(tex, tall)); m.position.y = h / 2; return m;
  }

  /* ---------- racks: posts and boards, and the boxes on them ---------- */
  function wood(dims, tall, key = 'rackwood') {
    return boxMesh(atlas(`${key}:${dims.map((n) => n.toFixed(2)).join('x')}`, dims, (ctx, face, w, h, rng) => {
      plank(ctx, 0, 0, w, h, mix(P.woodLight, P.wood, 0.35), rng, h > w);
    }), dims, { tall });
  }
  function fillShelf(rng, g, x0, x1, y, depth, maxH, tall) {
    let x = x0 + 0.03;
    while (x < x1 - 0.2) {
      const r = rng();
      if (r < 0.12) { x += 0.1 + rng() * 0.2; continue; }// a gap
      if (r < 0.28) { const j = jar(rng, tall); j.position.x = x + 0.1; j.position.y += y; j.position.z = (rng() - 0.5) * 0.15; g.add(j); x += 0.2; continue; }
      const w = 0.24 + rng() * 0.26; if (x + w > x1) break;
      const h = Math.min(maxH, 0.2 + rng() * 0.22), d = Math.min(depth - 0.06, 0.3 + rng() * 0.2);
      const b = docBox(rng, [w, h, d], tall); b.position.set(x + w / 2, y, (rng() - 0.5) * 0.05); b.rotation.y = (rng() - 0.5) * 0.1; g.add(b);
      if (rng() < 0.3 && maxH - h > 0.15) { const w2 = w * (0.7 + rng() * 0.25), b2 = docBox(rng, [w2, 0.12 + rng() * 0.08, d * 0.9], tall); b2.position.set(x + w / 2, y + h, 0); b2.rotation.y = (rng() - 0.5) * 0.2; g.add(b2); }
      x += w + 0.02;
    }
  }
  function rack(rng, cells, tall) {
    const g = new T3.Group(), W = cells - 0.08, D = 0.62, H = 2.45, levels = [0.12, 0.72, 1.32, 1.92, H - 0.05];
    for (const sx of [-W / 2 + 0.04, W / 2 - 0.04]) for (const sz of [-D / 2 + 0.04, D / 2 - 0.04]) { const p = wood([0.08, H, 0.08], tall, 'post'); p.position.set(sx, 0, sz); g.add(p); }
    if (cells > 1) for (const sz of [-D / 2 + 0.04, D / 2 - 0.04]) { const p = wood([0.07, H, 0.07], tall, 'post'); p.position.set(0, 0, sz); g.add(p); }
    for (const y of levels) { const s = wood([W, 0.05, D], tall, 'shelf'); s.position.y = y; g.add(s); }
    for (let i = 0; i < levels.length - 1; i++) fillShelf(rng, g, -W / 2 + 0.06, W / 2 - 0.06, levels[i] + 0.05, D, levels[i + 1] - levels[i] - 0.1, tall);
    // something too big for the shelves, on top
    if (rng() < 0.7) { const c = crate(rng, [0.7, 0.42, 0.55], { tall }); c.position.set((rng() - 0.5) * (W - 0.8), H, 0); c.rotation.y = (rng() - 0.5) * 0.2; g.add(c); }
    return g;
  }

  /* ---------- contact shadow under a piece ---------- */
  function shadowTex() { return texture('shadow', 128, 128, (ctx, W, H) => {
    const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.6, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }); }
  function shadow(w, d) {
    const m = new T3.Mesh(new T3.PlaneGeometry(w + 0.35, d + 0.35), new T3.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: 0.7 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.013; m.renderOrder = -4; return m;
  }

  /* ---------- the pieces ---------- */
  const KINDS = ['crate', 'trunk', 'rack', 'half-crate', 'pallets', 'chart-barrel', 'barrel', 'pile'];
  const kindOf = (id) => KINDS.find((k) => id === k || id.startsWith(k + '-'));

  function build(THREE, p) {
    T3 = THREE; const kind = kindOf(p.prop); if (!kind) return null;
    const rng = mulberry(hash(`${p.prop}@${p.x},${p.z},${p.y}`)), g = new T3.Group(), tall = !!p.tall;
    const cells = Math.max(1, p.cells || 1), cx = p.x + cells / 2, cz = p.z - 0.5;
    g.position.set(cx, 0, cz);
    let h = 0;
    const jit = (a) => (rng() - 0.5) * a;
    if (kind === 'crate') {
      // a crate on the floor sits square in its cell (a platform to climb, one day); one stacked on it is set down less carefully
      const top = p.y > 0, dims = top ? [0.84, CRATE_H, 0.82] : [0.9, CRATE_H, 0.88];
      const c = crate(rng, dims, { tall }); c.position.set(jit(top ? 0.08 : 0.03), p.y * CRATE_H, jit(top ? 0.08 : 0.03)); c.rotation.y = jit(top ? 0.16 : 0.05); g.add(c);
      h = (p.y + 1) * CRATE_H;
      if (!top && !p.y) g.add(shadow(0.9, 0.88));
      // on a two-high stack, now and then a small box on top
      if (top && !p.topped && rng() < 0.35) { const s = docBox(rng, [0.38, 0.24, 0.32], tall); s.position.set(jit(0.3), h, jit(0.25)); s.rotation.y = jit(0.6); g.add(s); h += 0.24; }
    } else if (kind === 'trunk') {
      const dims = [0.88, 0.58, 0.62], t = boxMesh(trunkAtlas(Math.floor(rng() * 4), dims), dims, { tall }); t.position.set(jit(0.04), 0, jit(0.1)); t.rotation.y = jit(0.08); g.add(t);
      g.add(shadow(0.88, 0.62)); h = 0.58;
      if (!p.topped && rng() < 0.45) { const s = docBox(rng, [0.42, 0.22, 0.34], tall); s.position.set(jit(0.3), h, 0); s.rotation.y = jit(0.5); g.add(s); h += 0.22; }
    } else if (kind === 'rack') {
      g.position.z = p.z - 0.62; g.add(rack(rng, cells, tall)); g.add(shadow(cells - 0.1, 0.62)); h = 2.45;
    } else if (kind === 'half-crate') {
      const a = crate(rng, [0.86, 0.44, 0.7], { tall }); a.position.set(jit(0.04), 0, jit(0.1)); a.rotation.y = jit(0.1); g.add(a);
      const b = crate(rng, [0.6, 0.4, 0.5], { tall }); b.position.set(jit(0.15), 0.44, jit(0.1)); b.rotation.y = jit(0.5); g.add(b);
      g.add(shadow(0.86, 0.7)); h = 0.84;
    } else if (kind === 'pallets') {
      const dims = [0.92, 0.15, 0.9], pl = boxMesh(palletAtlas(dims), dims, { tall }); g.add(pl); g.add(shadow(0.92, 0.9)); h = 0.15;
      const r = rng();
      if (r < 0.4) { for (let i = 0; i < 3; i++) { const s = docBox(rng, [0.4 + jit(0.08), 0.2, 0.32], tall); s.position.set(jit(0.25), h + i * 0.2, jit(0.2)); s.rotation.y = jit(0.5); g.add(s); } h += 0.6; }
      else if (r < 0.75) { const c = crate(rng, [0.7, 0.5, 0.62], { tall, style: 'slatted' }); c.position.set(jit(0.1), h, jit(0.1)); c.rotation.y = jit(0.3); g.add(c); h += 0.5; }
    } else if (kind === 'chart-barrel' || kind === 'barrel') {
      const r = 0.34, bh = 0.86, b = barrel(rng, r, bh, tall); b.position.set(jit(0.08), 0, jit(0.08)); g.add(b); g.add(shadow(0.7, 0.7)); h = bh;
      if (kind === 'chart-barrel') charts(rng, b, r, bh, tall);
    } else if (kind === 'pile') {
      // a heap of whatever came down last: a crate, smaller boxes on it, sometimes a jar on top
      const a = crate(rng, [0.8, 0.6, 0.76], { tall }); a.position.set(jit(0.08), 0, jit(0.08)); a.rotation.y = jit(0.2); g.add(a);
      const b = crate(rng, [0.56, 0.42, 0.5], { tall }); b.position.set(jit(0.2), 0.6, jit(0.15)); b.rotation.y = jit(0.7); g.add(b);
      h = 1.02;
      if (rng() < 0.6) { const s = docBox(rng, [0.34, 0.2, 0.28], tall); s.position.set(jit(0.15), h, jit(0.1)); s.rotation.y = jit(0.8); g.add(s); h += 0.2; }
      else if (rng() < 0.5) { const j = jar(rng, tall); j.position.y += h; g.add(j); }
      g.add(shadow(0.8, 0.76));
    }
    // tall pieces fade while you stand behind them: hand back their materials (each piece has its own)
    const mats = []; if (tall) g.traverse((o) => { if (o.material && o.material.depthWrite) mats.push(o.material); });
    return { group: g, mats, h };
  }

  // the back wall of the stores: iron pipes and shelves on brackets, loaded with boxes (no collision: above your head)
  function dressWall(THREE, spans) {
    T3 = THREE; const g = new T3.Group(), rng = mulberry(91);
    const ironTex = texture('ironpipe', 128, 64, (ctx, W, H) => { const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a5e68'); gr.addColorStop(0.35, P.iron); gr.addColorStop(1, P.ink);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
    for (const [x0, x1] of spans) {
      for (const [y, r] of [[4.7, 0.07], [4.42, 0.045]]) {
        const pipe = new T3.Mesh(new T3.CylinderGeometry(r, r, x1 - x0, 10), new T3.MeshBasicMaterial({ map: ironTex }));
        pipe.rotation.z = Math.PI / 2; pipe.position.set((x0 + x1) / 2, y, -4.86); g.add(pipe);
        for (let x = x0 + 0.6; x < x1; x += 2.2) { const cl = wood([0.06, 0.16, 0.12], false, 'clamp'); cl.position.set(x, y - 0.08, -4.9); g.add(cl); }
      }
    }
    return g;
  }
  function wallShelf(THREE, x0, x1, y) {
    T3 = THREE; const g = new T3.Group(), rng = mulberry(hash(`ws${x0}`)), w = x1 - x0;
    g.position.set((x0 + x1) / 2, y, -4.78);
    const b = wood([w, 0.05, 0.4], false, 'wshelf'); g.add(b);
    for (const x of [-w / 2 + 0.25, w / 2 - 0.25]) { const br = wood([0.05, 0.32, 0.36], false, 'bracket'); br.position.set(x, -0.32, -0.02); g.add(br); }
    fillShelf(rng, g, -w / 2, w / 2, 0.05, 0.4, 0.42, false);
    return g;
  }

  const api = { KINDS, kindOf, build, dressWall, wallShelf, CRATE_H };
  root.Basement3D = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

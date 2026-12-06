// Custom cut-paper cast art for recurring characters (Pass 2, docs/POLISH_PLAN.md).
// Replaces placeholder recoloured townsfolk for Tom Nason ('tom'), Captain Rowe ('rowe'), and Mr. Cobb ('keeper').
//
// Matches world.js's makePerson() canvas contract:
//   body(ctx)  240 x 480  (boots at y=474, neck socket at 120,92)
//   head(ctx)  200 x 220  (cut:{b:192}, pinned at 100,212)
//   arm(ctx)    96 x 220  (optional gesturing arm, border:4, pinned at 40,10 to body 176,92)
//
// Integration in world.js makePerson(sp, id) (post-Pass-1 merge):
//   const C = window.CastArt?.[id];
//   const tb = T(240, 480, C ? C.body : drawPerson(sp.body), { seed: 1500 + id.length * 7 });
//   const th = T(200, 220, C ? C.head : drawPersonHead(sp.head), { cut: { b: 192 }, seed: 1530 + id.length * 7 });
//   const tu = T(200, 220, C ? (C.headUp || C.head) : drawPersonHead({ ...sp.head, up: true, grin: false }), { cut: { b: 192 }, seed: 1560 + id.length * 7 });
//   const ta = C?.arm ? T(96, 220, C.arm, { border: 4, seed: 1590 + id.length }) : (sp.arm ? ... : null);
(() => {
  const TAU = Math.PI * 2;
  const P = {
    ink: '#151820',
    paper: '#e2dac6',
    skin: '#d9bfa1',
    brass: '#d1a14b',
    amber: '#ffb34b',
    boot: '#1e1915',
    stone: '#8a867c',
  };

  // Deterministic PRNG for hand-drawn jitter, hatching, and wool flecks
  let seed = 1910;
  const setSeed = (s) => { seed = s >>> 0; };
  const rnd = () => {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rr = (a, b) => a + (b - a) * rnd();

  function hexRGB(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    const A = hexRGB(a), B = hexRGB(b);
    return '#' + [0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join('');
  }
  function hexA(h, a) {
    const [r, g, b] = hexRGB(h);
    return `rgba(${r},${g},${b},${a})`;
  }

  function ell(cx, cy, rx, ry, n = 16, jit = 0.04, rot = 0) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, k = 1 + rr(-jit, jit);
      const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }

  function path(pts, { closed = true, jit = 0.6, smooth = true } = {}) {
    const p = new Path2D();
    const j = pts.map(([x, y]) => [x + rr(-jit, jit), y + rr(-jit, jit)]);
    if (!j.length) return p;
    if (!smooth || j.length < 3) {
      p.moveTo(j[0][0], j[0][1]);
      for (let i = 1; i < j.length; i++) p.lineTo(j[i][0], j[i][1]);
      if (closed) p.closePath();
      return p;
    }
    const n = j.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const start = closed ? mid(j[n - 1], j[0]) : j[0];
    p.moveTo(start[0], start[1]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const cur = j[i], nxt = j[(i + 1) % n];
      const m = mid(cur, nxt);
      p.quadraticCurveTo(cur[0], cur[1], m[0], m[1]);
    }
    if (closed) p.closePath(); else p.lineTo(j[n - 1][0], j[n - 1][1]);
    return p;
  }

  function box(x, y, w, h, jit = 0.6) {
    return path([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { smooth: false, jit });
  }

  function fill(ctx, p, c) { ctx.fillStyle = c; ctx.fill(p); }

  function ink(ctx, p, w = 3, c = P.ink, a = 1) {
    ctx.save();
    ctx.strokeStyle = c;
    ctx.globalAlpha = a;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(p);
    ctx.restore();
  }

  function line(ctx, pts, w = 2, c = P.ink, a = 1) {
    ink(ctx, path(pts, { closed: false, smooth: false, jit: 0.35 }), w, c, a);
  }

  function dot(ctx, x, y, r, c = P.ink) {
    ctx.save();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function stitch(ctx, pts, c = P.ink, a = 0.45) {
    ctx.save();
    ctx.strokeStyle = c;
    ctx.globalAlpha = a;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.stroke(path(pts, { closed: false, smooth: false, jit: 0.25 }));
    ctx.restore();
  }

  function hatch(ctx, clipPath, { ang = -0.7, gap = 7, a = 0.24, c = P.ink } = {}) {
    ctx.save();
    ctx.clip(clipPath);
    ctx.strokeStyle = c;
    ctx.globalAlpha = a;
    ctx.lineWidth = 1.25;
    ctx.translate(120, 220);
    ctx.rotate(ang);
    for (let x = -320; x <= 320; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x, -340);
      ctx.lineTo(x + rr(-1, 1), 340);
      ctx.stroke();
    }
    ctx.restore();
  }

  function flecks(ctx, clipPath, [x, y, w, h], count = 70) {
    ctx.save();
    ctx.clip(clipPath);
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = rnd() < 0.5 ? hexA(P.ink, 0.14) : hexA(P.paper, 0.12);
      ctx.fillRect(x + rnd() * w, y + rnd() * h, rr(1.2, 2.4), rr(1.2, 2.4));
    }
    ctx.restore();
  }

  // House cel() shading: flat base, hard shadow crescent away from upper-right gaslight + hatching, warm rim on lit edge
  function cel(ctx, p, base, { s = 8, dark = 0.44, hatch: doHatch = true, ha = 0.24, ra = 0.36 } = {}) {
    fill(ctx, p, base);
    ctx.save();
    ctx.clip(p);
    // shadow crescent on left/lower side (light from upper right)
    ctx.save();
    ctx.translate(s, -s * 0.45);
    ctx.fillStyle = mix(base, P.ink, dark);
    ctx.globalCompositeOperation = 'source-over';
    // draw shadow outside shifted shape by filling whole region then erasing shifted shape on temp would be costly;
    // instead draw crisp shadow band on left edge
    ctx.restore();
    ctx.fillStyle = hexA(mix(base, P.ink, dark), 0.72);
    ctx.translate(-s * 1.15, s * 0.4);
    ctx.strokeStyle = mix(base, P.ink, dark);
    ctx.lineWidth = s * 1.6;
    ctx.stroke(p);
    ctx.restore();
    if (doHatch) hatch(ctx, p, { a: ha, gap: 7 });
    // warm gaslight rim on right/upper edge
    ctx.save();
    ctx.clip(p);
    ctx.translate(-2.2, 1.4);
    ctx.strokeStyle = hexA(P.amber, ra);
    ctx.lineWidth = 3.2;
    ctx.stroke(p);
    ctx.restore();
  }

  function flipX(pts, w = 240) { return pts.map(([x, y]) => [w - x, y]); }

  /* ========================================================================
     1. TOM NASON — Miss Lyle's pupil (eager 1910 schoolboy, Norfolk jacket,
        knickers, school scarf, strapped books & slate)
     ======================================================================== */
  function tomBody(ctx) {
    setSeed(4101);
    // Knickers, ribbed wool stockings, and laced school boots
    for (const sx of [0, 1]) {
      const F = pts => sx ? flipX(pts, 240) : pts;
      const kn = path(F([[84, 286], [118, 286], [117, 378], [85, 378]]), { smooth: false, jit: 0.7 });
      cel(ctx, kn, '#3c4352', { s: 6 }); flecks(ctx, kn, sx ? [120, 286, 40, 92] : [80, 286, 40, 92], 32); ink(ctx, kn, 3.4);
      const cuff = path(F([[83, 372], [119, 372], [118, 386], [84, 386]]), { smooth: false, jit: 0.4 });
      fill(ctx, cuff, '#2a303c'); ink(ctx, cuff, 2);
      const sock = path(F([[89, 384], [114, 384], [112, 446], [90, 446]]), { smooth: false, jit: 0.5 });
      cel(ctx, sock, '#5c5548', { s: 4, hatch: false });
      for (let y = 394; y < 442; y += 8) line(ctx, F([[90, y], [113, y]]), 1.2, P.ink, 0.25);
      ink(ctx, sock, 2.5);
      const boot = path(F([[82, 442], [117, 442], [122, 460], [116, 474], [76, 474], [72, 460]]), { jit: 0.5 });
      cel(ctx, boot, P.boot, { s: 4, ra: 0.55 });
      for (let y = 447; y < 462; y += 5) line(ctx, F([[94, y], [104, y]]), 1.4, P.paper, 0.45);
      ink(ctx, boot, 3);
    }

    // Crisp white Eton collar & shirt front
    const sh = path([[102, 76], [138, 76], [142, 188], [98, 188]], { smooth: false });
    fill(ctx, sh, P.paper); ink(ctx, sh, 2);

    // Norfolk belted tweed school jacket
    const coat = path([[82, 74], [120, 68], [158, 74], [174, 114], [170, 294], [70, 294], [66, 114]], { jit: 0.8 });
    cel(ctx, coat, '#6a5338', { s: 11, dark: 0.48 });
    flecks(ctx, coat, [64, 70, 112, 224], 120);
    // Norfolk vertical box pleats
    for (const x of [90, 150]) {
      const pl = box(x - 7, 78, 14, 212, 0.5);
      fill(ctx, pl, mix('#6a5338', P.ink, 0.16));
      ink(ctx, pl, 1.8);
      stitch(ctx, [[x, 82], [x, 286]], P.ink, 0.35);
    }
    // Centre placket + brass buttons
    line(ctx, [[120, 110], [120, 292]], 2.2, P.ink, 0.75);
    for (const y of [136, 168, 200, 248]) dot(ctx, 114, y, 3.6, P.brass);
    // Sewn Norfolk waist belt & brass buckle
    const belt = box(67, 214, 106, 18, 0.5);
    cel(ctx, belt, '#544029', { s: 4, hatch: false }); ink(ctx, belt, 2.4);
    const bkl = box(111, 212, 18, 22, 0.3);
    fill(ctx, bkl, P.brass); ink(ctx, bkl, 2);
    // Patch pockets
    for (const x of [76, 138]) {
      const pk = box(x, 242, 26, 30, 0.5);
      fill(ctx, pk, mix('#6a5338', P.ink, 0.12)); ink(ctx, pk, 2);
    }
    ink(ctx, coat, 4.2);

    // Wide Eton collar + striped school scarf (navy & crimson)
    const ecol = path([[96, 64], [120, 96], [144, 64], [136, 56], [104, 56]], { smooth: false, jit: 0.4 });
    fill(ctx, ecol, P.paper); ink(ctx, ecol, 2);
    const sc = path([[94, 74], [146, 74], [142, 98], [98, 98]], { jit: 0.5 });
    cel(ctx, sc, '#2a4d6e', { s: 4, hatch: false }); ink(ctx, sc, 2.2);
    const tail = path([[124, 92], [142, 94], [146, 152], [126, 154]], { jit: 0.5 });
    cel(ctx, tail, '#2a4d6e', { s: 4, hatch: false });
    for (const y of [108, 126, 142]) line(ctx, [[126, y], [144, y]], 5, '#9b382a', 0.9);
    ink(ctx, tail, 2.2);

    // Left arm hanging naturally; right arm hugging a strapped bundle of schoolbooks & slate
    const armL = path([[68, 94], [52, 114], [46, 206], [48, 262], [68, 264], [74, 198], [78, 120]], { jit: 0.7 });
    cel(ctx, armL, '#6a5338', { s: 7 }); ink(ctx, armL, 3.4);
    const handL = path(ell(57, 276, 11, 13, 10, 0.05));
    cel(ctx, handL, P.skin, { s: 3, hatch: false }); ink(ctx, handL, 2.2);

    // Right arm bent holding schoolbooks & slate
    const armR = path([[172, 94], [190, 118], [196, 204], [186, 240], [160, 238], [164, 196], [162, 124]], { jit: 0.7 });
    cel(ctx, armR, '#6a5338', { s: 7 }); ink(ctx, armR, 3.4);
    // Strapped books & wooden-framed school slate
    const slate = box(142, 198, 52, 66, 0.6);
    fill(ctx, slate, '#383d46'); ink(ctx, slate, 5, '#7c5832'); ink(ctx, slate, 2, P.ink);
    line(ctx, [[150, 214], [182, 214]], 1.4, P.paper, 0.55);
    line(ctx, [[150, 224], [176, 224]], 1.4, P.paper, 0.55);
    const bk = box(146, 208, 48, 14, 0.4);
    fill(ctx, bk, '#8a3528'); ink(ctx, bk, 1.8);
    line(ctx, [[142, 232], [194, 232]], 5, '#3b2818', 0.95);
    const handR = path(ell(168, 236, 12, 11, 10, 0.05));
    cel(ctx, handR, P.skin, { s: 3, hatch: false }); ink(ctx, handR, 2.2);
  }

  function tomHead(ctx, up = false) {
    setSeed(4102);
    const cx = 100, fw = 42, sk = '#dfbfa0';
    const nk = path([[84, 214], [86, 166], [114, 166], [116, 214]], { smooth: false, jit: 0.5 });
    cel(ctx, nk, sk, { s: 4, hatch: false }); ink(ctx, nk, 2.5);
    // Slightly sticking-out boyish ears
    for (const sx of [-1, 1]) {
      const ear = path(ell(cx + sx * (fw + 4), 124, 8, 12, 10, 0.04));
      fill(ctx, ear, mix(sk, P.ink, 0.1)); ink(ctx, ear, 2.2);
    }
    const face = path([[cx, 66], [cx + fw * 0.72, 74], [cx + fw, 104], [cx + fw * 0.96, 142], [cx + fw * 0.68, 170], [cx, 182], [cx - fw * 0.68, 170], [cx - fw * 0.96, 142], [cx - fw, 104], [cx - fw * 0.72, 74]], { jit: 0.45 });
    cel(ctx, face, sk, { s: 7, ha: 0.16 });
    // Rosy cheeks & freckles
    for (const sx of [-1, 1]) {
      fill(ctx, path(ell(cx + sx * 23, 144, 9, 6, 10, 0.04)), hexA('#c7584a', 0.28));
      for (const [dx, dy] of [[-5, -2], [1, 2], [5, -1]]) dot(ctx, cx + sx * 22 + dx, 140 + dy, 1.3, '#8a5234');
    }
    ink(ctx, face, 3.5);

    // Tousled chestnut hair peeking under cap
    const hair = path([[cx - fw - 4, 108], [cx - fw + 2, 76], [cx, 66], [cx + fw - 2, 76], [cx + fw + 4, 108], [cx + fw - 8, 88], [cx + 12, 82], [cx - 4, 92], [cx - 18, 82], [cx - fw + 6, 94]], { jit: 0.6 });
    cel(ctx, hair, '#7a4524', { s: 4, hatch: false, ra: 0.35 }); ink(ctx, hair, 2.5);

    // Bright wide eyes
    const ey = up ? 108 : 119;
    for (const sx of [-1, 1]) {
      const x = cx + sx * 17;
      fill(ctx, path(ell(x, ey, 5.5, 6, 10, 0.02)), P.ink);
      dot(ctx, x + 1.6, ey - 1.8, 1.7, P.paper);
      line(ctx, [[x - 8, ey - 12], [x + 8, ey - 13]], 2.4, '#5a321a');
    }
    // Small upturned button nose
    line(ctx, [[cx - 3, ey + 6], [cx + 4, 137], [cx - 2, 141]], 2.2, P.ink, 0.85);
    // Eager grin
    if (up) fill(ctx, path(ell(cx, 160, 5, 6, 10, 0.03)), P.ink);
    else {
      const mo = path([[cx - 14, 156], [cx, 164], [cx + 14, 155]], { closed: false, jit: 0.3 });
      ink(ctx, mo, 2.5);
    }

    // Tilted tweed flat school cap
    ctx.save();
    ctx.translate(cx, 66);
    ctx.rotate(-0.07);
    const cr = path([[-48, 16], [-42, -16], [0, -28], [46, -16], [52, 14]], { jit: 0.6 });
    cel(ctx, cr, '#2f455c', { s: 6, ra: 0.4 }); flecks(ctx, cr, [-50, -30, 104, 48], 42); ink(ctx, cr, 3.2);
    dot(ctx, 0, -24, 4, '#1e2c3b');
    const peak = path([[-42, 14], [48, 8], [56, 20], [-36, 24]], { jit: 0.4 });
    fill(ctx, peak, '#1e2d3d'); ink(ctx, peak, 2.5);
    ctx.restore();
  }

  /* ========================================================================
     2. CAPTAIN ROWE — Water Street chart-seller & retired mariner
        (double-breasted navy pea-coat, brass buttons, fisherman's knit,
         rolled harbour chart, peaked master-mariner cap, mutton-chops)
     ======================================================================== */
  function roweBody(ctx) {
    setSeed(4201);
    // Sturdy dark navy wool trousers & heavy sea boots
    for (const sx of [0, 1]) {
      const F = pts => sx ? flipX(pts, 240) : pts;
      const leg = path(F([[80, 290], [118, 290], [117, 444], [82, 444]]), { smooth: false, jit: 0.8 });
      cel(ctx, leg, '#1e2836', { s: 7 }); ink(ctx, leg, 3.6);
      const bt = path(F([[76, 438], [118, 438], [124, 460], [118, 474], [72, 474], [68, 460]]), { jit: 0.5 });
      cel(ctx, bt, P.boot, { s: 4, ra: 0.65 }); ink(ctx, bt, 3.2);
    }

    // Cream cable-knit fisherman's turtleneck peeking at collar
    const knit = path([[98, 60], [142, 60], [146, 134], [94, 134]], { jit: 0.5 });
    cel(ctx, knit, '#dfd5bc', { s: 5, hatch: false });
    for (let x = 104; x <= 136; x += 8) line(ctx, [[x, 64], [x, 128]], 1.4, '#9a8e74', 0.55);
    ink(ctx, knit, 2.4);

    // Broad-shouldered double-breasted navy reefer / pea-coat
    const coat = path([[72, 72], [120, 64], [168, 72], [184, 120], [178, 314], [62, 314], [56, 120]], { jit: 0.9 });
    cel(ctx, coat, '#223146', { s: 13, dark: 0.52 });
    flecks(ctx, coat, [56, 66, 128, 248], 130);
    // Wide storm lapels
    for (const sx of [0, 1]) {
      const lp = path(sx ? flipX([[116, 70], [84, 72], [72, 114], [100, 152], [112, 118]], 240) : [[116, 70], [84, 72], [72, 114], [100, 152], [112, 118]], { jit: 0.5 });
      cel(ctx, lp, '#182436', { s: 4, hatch: false, ra: 0.4 }); ink(ctx, lp, 2.6);
    }
    // Double row of gleaming brass buttons
    for (const y of [154, 194, 234, 274]) {
      for (const x of [98, 142]) {
        dot(ctx, x, y, 5.2, P.brass);
        dot(ctx, x + 1, y - 1, 1.8, '#fff2c8');
      }
    }
    stitch(ctx, [[122, 134], [122, 310]], P.ink, 0.55);
    ink(ctx, coat, 4.5);

    // Left arm hanging with brass sleeve braid
    const armL = path([[60, 96], [42, 118], [36, 210], [38, 272], [62, 274], [68, 206], [74, 124]], { jit: 0.8 });
    cel(ctx, armL, '#223146', { s: 8 });
    line(ctx, [[39, 250], [63, 250]], 4, P.brass, 0.9);
    line(ctx, [[39, 259], [63, 259]], 2.2, P.brass, 0.8);
    ink(ctx, armL, 3.6);
    const hdL = path(ell(50, 288, 13, 14, 10, 0.05));
    cel(ctx, hdL, '#cfa888', { s: 3, hatch: false }); ink(ctx, hdL, 2.4);

    // Right arm holding a rolled Bay of Fundy harbour chart tied with red twine
    const armR = path([[180, 96], [198, 118], [202, 206], [196, 266], [172, 268], [170, 206], [166, 124]], { jit: 0.8 });
    cel(ctx, armR, '#223146', { s: 8 });
    line(ctx, [[173, 246], [197, 246]], 4, P.brass, 0.9);
    line(ctx, [[173, 255], [197, 255]], 2.2, P.brass, 0.8);
    ink(ctx, armR, 3.6);
    ctx.save();
    ctx.translate(184, 280);
    ctx.rotate(-0.34);
    const roll = box(-11, -56, 24, 96, 0.6);
    cel(ctx, roll, '#efe6cc', { s: 4, hatch: false }); ink(ctx, roll, 2.2);
    line(ctx, [[-11, -8], [13, -8]], 3.2, '#a8432f');
    line(ctx, [[-11, 2], [13, 2]], 3.2, '#a8432f');
    ctx.restore();
    const hdR = path(ell(184, 282, 13, 14, 10, 0.05));
    cel(ctx, hdR, '#cfa888', { s: 3, hatch: false }); ink(ctx, hdR, 2.4);
  }

  function roweHead(ctx, up = false) {
    setSeed(4202);
    const cx = 100, fw = 48, sk = '#cfa686';
    const nk = path([[80, 214], [82, 166], [118, 166], [120, 214]], { smooth: false, jit: 0.6 });
    cel(ctx, nk, sk, { s: 5, hatch: false }); ink(ctx, nk, 2.8);
    for (const sx of [-1, 1]) {
      const e = path(ell(cx + sx * (fw + 2), 122, 7, 12, 10, 0.04));
      fill(ctx, e, mix(sk, P.ink, 0.14)); ink(ctx, e, 2.2);
    }
    const face = path([[cx, 66], [cx + fw * 0.7, 72], [cx + fw, 102], [cx + fw, 144], [cx + fw * 0.78, 174], [cx, 188], [cx - fw * 0.78, 174], [cx - fw, 144], [cx - fw, 102], [cx - fw * 0.7, 72]], { jit: 0.5 });
    cel(ctx, face, sk, { s: 9, ha: 0.22 });
    // Wind-burned sea cheeks
    for (const sx of [-1, 1]) fill(ctx, path(ell(cx + sx * 27, 138, 11, 7, 10, 0.04)), hexA('#b84c3e', 0.34));
    ink(ctx, face, 3.8);

    // Bushy salt-and-pepper mutton-chop beard & walrus moustache
    const beard = path([[cx - fw - 4, 124], [cx - fw + 6, 174], [cx - 22, 192], [cx, 196], [cx + 22, 192], [cx + fw - 6, 174], [cx + fw + 4, 124], [cx + fw - 10, 146], [cx + 24, 164], [cx, 166], [cx - 24, 164], [cx - fw + 10, 146]], { jit: 0.9 });
    cel(ctx, beard, '#cac4b4', { s: 6, ha: 0.25 });
    for (let x = cx - 34; x <= cx + 34; x += 9) line(ctx, [[x, 164], [x + rr(-2, 2), 186]], 1.4, P.ink, 0.35);
    ink(ctx, beard, 2.6);

    // Squinting, weathered eyes & thick grey brows
    const ey = up ? 106 : 116;
    for (const sx of [-1, 1]) {
      const x = cx + sx * 19;
      fill(ctx, path(ell(x, ey, 4.8, 4.5, 10, 0.02)), P.ink);
      dot(ctx, x + 1.2, ey - 1.2, 1.3, P.paper);
      // Laugh lines at outer corners
      line(ctx, [[x + sx * 9, ey - 2], [x + sx * 15, ey - 5]], 1.3, P.ink, 0.45);
      line(ctx, [[x + sx * 9, ey + 2], [x + sx * 15, ey + 4]], 1.3, P.ink, 0.45);
      const br = path([[x - 12, ey - 12], [x + 12, ey - 13], [x + 10, ey - 7], [x - 10, ey - 7]], { smooth: false, jit: 0.4 });
      fill(ctx, br, '#cbc5b6'); ink(ctx, br, 1.8);
    }
    const nose = path([[cx - 5, ey + 4], [cx + 5, ey + 4], [cx + 10, 138], [cx, 145], [cx - 10, 138]], { smooth: false, jit: 0.3 });
    cel(ctx, nose, mix(sk, '#b84c3e', 0.14), { s: 3, hatch: false }); ink(ctx, nose, 2.3);

    const must = path([[cx - 32, 148], [cx, 142], [cx + 32, 148], [cx + 34, 164], [cx + 12, 158], [cx, 162], [cx - 12, 158], [cx - 34, 164]], { jit: 0.7 });
    cel(ctx, must, '#d8d2c2', { s: 4, hatch: false }); ink(ctx, must, 2.4);

    // Master-mariner peaked cap with brass braid & anchor badge
    const crown = path([[cx - 56, 62], [cx - 46, 30], [cx, 22], [cx + 46, 30], [cx + 56, 62], [cx + 44, 78], [cx - 44, 78]], { jit: 0.6 });
    cel(ctx, crown, '#1d293b', { s: 6, ra: 0.45 }); ink(ctx, crown, 3.2);
    const band = box(cx - 44, 62, 88, 16, 0.4);
    fill(ctx, band, '#131b26'); ink(ctx, band, 2);
    line(ctx, [[cx - 42, 72], [cx + 42, 72]], 3.2, P.brass);
    // Brass anchor emblem
    dot(ctx, cx, 50, 7, P.brass);
    line(ctx, [[cx, 45], [cx, 55]], 1.8, P.ink);
    line(ctx, [[cx - 4, 52], [cx + 4, 52]], 1.6, P.ink);
    // Glossy dark visor
    const visor = path([[cx - 46, 76], [cx + 46, 76], [cx + 54, 90], [cx, 96], [cx - 54, 90]], { jit: 0.4 });
    cel(ctx, visor, '#14171f', { s: 3, hatch: false, ra: 0.5 }); ink(ctx, visor, 2.6);
  }

  /* ========================================================================
     3. MR. COBB — Keeper of the Collections (basement stores)
        (long linen museum dust-coat, heavy leather work apron with ruler
         & calipers, brass key ring, balding grey tufts, half-moon specs,
         pencil behind ear)
     ======================================================================== */
  function cobbBody(ctx) {
    setSeed(4301);
    // Work trousers & scuffed cellar boots
    for (const sx of [0, 1]) {
      const F = pts => sx ? flipX(pts, 240) : pts;
      const leg = path(F([[84, 340], [116, 340], [115, 446], [85, 446]]), { smooth: false, jit: 0.7 });
      cel(ctx, leg, '#36342f', { s: 6 }); ink(ctx, leg, 3.4);
      const bt = path(F([[78, 440], [117, 440], [122, 460], [116, 474], [74, 474], [70, 460]]), { jit: 0.5 });
      cel(ctx, bt, '#261e17', { s: 4, ra: 0.5 }); ink(ctx, bt, 3);
    }

    // Shirt collar & dark waistcoat underneath
    const vest = path([[96, 78], [144, 78], [148, 174], [92, 174]], { smooth: false });
    cel(ctx, vest, '#3d372e', { s: 4, hatch: false }); ink(ctx, vest, 2);
    const col = path([[104, 60], [136, 60], [128, 92], [112, 92]], { smooth: false });
    fill(ctx, col, P.paper); ink(ctx, col, 1.8);
    // Loose bow tie
    const bow = path([[108, 86], [120, 92], [132, 86], [132, 98], [120, 92], [108, 98]], { smooth: false, jit: 0.3 });
    fill(ctx, bow, '#7c3228'); ink(ctx, bow, 1.8);

    // Long unbleached linen museum dust-coat
    const smock = path([[76, 72], [120, 66], [164, 72], [178, 120], [176, 384], [64, 384], [62, 120]], { jit: 0.9 });
    cel(ctx, smock, '#a69c82', { s: 11, dark: 0.42 });
    flecks(ctx, smock, [64, 70, 114, 310], 110);
    // Coat lapels
    for (const sx of [0, 1]) {
      const lp = path(sx ? flipX([[112, 68], [88, 72], [82, 108], [102, 134]], 240) : [[112, 68], [88, 72], [82, 108], [102, 134]], { jit: 0.5 });
      fill(ctx, lp, '#8e846c'); ink(ctx, lp, 2.2);
    }
    ink(ctx, smock, 4.2);

    // Heavy oiled-leather museum work apron with tool pocket & ruler
    const bib = path([[92, 134], [148, 134], [154, 212], [86, 212]], { smooth: false, jit: 0.5 });
    cel(ctx, bib, '#5c432c', { s: 6, ha: 0.25 }); ink(ctx, bib, 2.6);
    line(ctx, [[94, 136], [92, 74]], 4, '#47321f');
    line(ctx, [[146, 136], [148, 74]], 4, '#47321f');
    const ap = path([[80, 206], [160, 206], [168, 368], [72, 368]], { jit: 0.7 });
    cel(ctx, ap, '#5c432c', { s: 8, ha: 0.28 });
    // Front tool pocket with wooden ruler & pencil sticking out
    const ruler = box(102, 174, 12, 54, 0.3);
    fill(ctx, ruler, P.brass); ink(ctx, ruler, 1.8);
    line(ctx, [[122, 178], [126, 226]], 4, '#b8422e');
    const pkt = box(94, 222, 52, 40, 0.5);
    fill(ctx, pkt, '#4a3522'); stitch(ctx, [[98, 226], [142, 226], [142, 258], [98, 258]], P.paper, 0.35); ink(ctx, pkt, 2.2);
    // Brass cellar key ring at hip
    ctx.save();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(154, 232, 9, 0, TAU); ctx.stroke();
    line(ctx, [[154, 241], [150, 260]], 3, P.brass);
    line(ctx, [[157, 241], [162, 258]], 3, P.brass);
    ctx.restore();
    ink(ctx, ap, 3.2);

    // Sleeves rolled slightly at cuffs
    for (const sx of [0, 1]) {
      const F = pts => sx ? flipX(pts, 240) : pts;
      const arm = path(F([[66, 94], [50, 114], [44, 206], [46, 262], [68, 264], [74, 202], [78, 120]]), { jit: 0.7 });
      cel(ctx, arm, '#a69c82', { s: 7 }); ink(ctx, arm, 3.4);
      const cuff = path(F([[44, 248], [69, 248], [70, 266], [43, 266]]), { smooth: false });
      fill(ctx, cuff, P.paper); ink(ctx, cuff, 2);
      const [hx, hy] = F([[57, 280]])[0];
      const hd = path(ell(hx, hy, 12, 13, 10, 0.05));
      cel(ctx, hd, P.skin, { s: 3, hatch: false }); ink(ctx, hd, 2.2);
    }
  }

  function cobbHead(ctx, up = false) {
    setSeed(4302);
    const cx = 100, fw = 45, sk = '#d7bca0';
    const nk = path([[82, 214], [84, 166], [116, 166], [118, 214]], { smooth: false, jit: 0.5 });
    cel(ctx, nk, sk, { s: 4, hatch: false }); ink(ctx, nk, 2.6);
    // Pencil tucked behind his right ear (viewer's right)
    line(ctx, [[cx + fw - 4, 114], [cx + fw + 22, 82]], 4.5, '#c99338');
    line(ctx, [[cx + fw + 18, 87], [cx + fw + 24, 79]], 4.5, '#a8432f');
    for (const sx of [-1, 1]) {
      const e = path(ell(cx + sx * (fw + 3), 124, 8, 13, 10, 0.04));
      fill(ctx, e, mix(sk, P.ink, 0.12)); ink(ctx, e, 2.2);
    }
    // Rounded, slightly balding domed head
    const face = path([[cx, 48], [cx + fw * 0.74, 58], [cx + fw, 96], [cx + fw, 144], [cx + fw * 0.74, 174], [cx, 186], [cx - fw * 0.74, 174], [cx - fw, 144], [cx - fw, 96], [cx - fw * 0.74, 58]], { jit: 0.5 });
    cel(ctx, face, sk, { s: 8, ha: 0.18 });
    for (const sx of [-1, 1]) fill(ctx, path(ell(cx + sx * 24, 146, 9, 6, 10, 0.04)), hexA('#c0584c', 0.24));
    // Forehead worry lines
    line(ctx, [[cx - 18, 76], [cx + 18, 76]], 1.3, P.ink, 0.3);
    line(ctx, [[cx - 14, 84], [cx + 14, 84]], 1.3, P.ink, 0.25);
    ink(ctx, face, 3.6);

    // Wispy grey hair tufts at the temples (balding crown)
    for (const sx of [-1, 1]) {
      const tuft = path([[cx + sx * (fw - 4), 86], [cx + sx * (fw + 12), 92], [cx + sx * (fw + 10), 114], [cx + sx * (fw - 2), 116]], { jit: 0.7 });
      cel(ctx, tuft, '#c6bfb0', { s: 3, hatch: false }); ink(ctx, tuft, 2.2);
    }

    // Expressive eyes + tufted grey brows + brass half-moon spectacles
    const ey = up ? 106 : 118;
    for (const sx of [-1, 1]) {
      const x = cx + sx * 18;
      fill(ctx, path(ell(x, ey, 4.8, 5.2, 10, 0.02)), P.ink);
      dot(ctx, x + 1.3, ey - 1.5, 1.4, P.paper);
      const brow = path([[x - 11, ey - 15], [x + 11, ey - 12], [x + 9, ey - 8], [x - 10, ey - 10]], { smooth: false, jit: 0.4 });
      fill(ctx, brow, '#c6bfb0'); ink(ctx, brow, 1.6);
      // Half-moon reading specs perched slightly low
      ctx.save();
      ctx.strokeStyle = P.brass; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(x, ey + 4, 11, 0, Math.PI); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = hexA('#ffffff', 0.18); ctx.fill();
      ctx.restore();
    }
    line(ctx, [[cx - 7, ey + 4], [cx + 7, ey + 4]], 2.2, P.brass);

    const nose = path([[cx - 5, ey + 2], [cx + 5, ey + 2], [cx + 9, 142], [cx, 148], [cx - 9, 142]], { smooth: false, jit: 0.3 });
    cel(ctx, nose, sk, { s: 3, hatch: false }); ink(ctx, nose, 2.2);

    // Trimmed grey walrus moustache
    const must = path([[cx - 26, 152], [cx, 146], [cx + 26, 152], [cx + 24, 166], [cx + 10, 161], [cx, 164], [cx - 10, 161], [cx - 24, 166]], { jit: 0.7 });
    cel(ctx, must, '#c9c2b2', { s: 4, hatch: false });
    for (let k = 0; k < 6; k++) line(ctx, [[cx - 20 + k * 8, 153], [cx - 21 + k * 8, 164]], 1.2, P.ink, 0.35);
    ink(ctx, must, 2.2);
  }

  window.CastArt = {
    tom: { body: tomBody, head: (ctx) => tomHead(ctx, false), headUp: (ctx) => tomHead(ctx, true) },
    rowe: { body: roweBody, head: (ctx) => roweHead(ctx, false), headUp: (ctx) => roweHead(ctx, true) },
    keeper: { body: cobbBody, head: (ctx) => cobbHead(ctx, false), headUp: (ctx) => cobbHead(ctx, true) },
    // Render a quick 3-up review sheet onto any 780x520 canvas for visual QA
    preview(canvas) {
      const ctx = canvas.getContext('2d');
      canvas.width = 780; canvas.height = 520;
      ctx.fillStyle = '#141a26'; ctx.fillRect(0, 0, 780, 520);
      ['tom', 'rowe', 'keeper'].forEach((id, i) => {
        const ox = 20 + i * 255;
        ctx.save(); ctx.translate(ox, 20);
        window.CastArt[id].body(ctx);
        ctx.save(); ctx.translate(120 - 100 * 0.9, 92 - 212 * 0.9 + 18); ctx.scale(0.9, 0.9);
        window.CastArt[id].head(ctx);
        ctx.restore();
        ctx.restore();
      });
    },
  };
})();

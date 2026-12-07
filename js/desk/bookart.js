// The pictures in Miss Lyle's picture books: cut-paper figures pinned to the page, like the rest of the game (a pale
// cut margin, a hard shadow, an ink outline, brass pins at the joints), on a page with a soft watercolour wash.
//
// Each scene is { len (seconds), loop, still (the time shown when motion is reduced), draw(ctx, t) } on a 640 × 440
// page. A scene with idle: true is given the time since the page opened: its story plays once and holds, with only a
// gentle sway after. Motion is slow and gentle: nothing flashes, nothing flickers.

export const SW = 640, SH = 440;
const TAU = Math.PI * 2;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
function rnd(seed) { let s = (seed % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

const K = {
  page: '#f1e8d2', margin: '#f8f3e6', ink: '#1d1a16', shadow: 'rgba(52,36,18,.28)',
  coat: '#2f3140', trouser: '#3a3d52', skin: '#ecd9bd', hat: '#22232b', scarfA: '#3f6b8b', scarfB: '#d9c9a1',
  boot: '#17181e', wood: '#8a5f3a', woodD: '#5c3b24', manila: '#d9bb7c', box: '#9b8768', red: '#a8432f',
  brass: '#d1a14b', sea: '#6f97ad', seaD: '#46718c', grass: '#7c9450', sheet: '#fbf7ec', night: '#2b3448',
  doublet: '#7a4a2c', plume: '#b8463a', scholar: '#4a3a30',
};
const FELL = '"IM Fell English", Georgia, serif';
const FELL_SC = '"IM Fell English SC", Georgia, serif';

// ---------- the paper-cut toolkit
const P2 = (f) => { const p = new Path2D(); f(p); return p; };
// the simple shapes remember their box (bb), so the game look hatches only there
const boxed = (p, x0, y0, x1, y1) => { p.bb = [x0, y0, x1, y1]; return p; };
const rectP = (x, y, w, h) => boxed(P2((p) => p.rect(x, y, w, h)), Math.min(x, x + w), Math.min(y, y + h), Math.max(x, x + w), Math.max(y, y + h));
const polyP = (pts) => { const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]); return boxed(P2((p) => { p.moveTo(...pts[0]); for (const q of pts.slice(1)) p.lineTo(...q); p.closePath(); }), Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)); };
const circP = (x, y, r) => boxed(P2((p) => p.arc(x, y, r, 0, TAU)), x - r, y - r, x + r, y + r);
const ellP = (x, y, rx, ry) => boxed(P2((p) => p.ellipse(x, y, rx, ry, 0, 0, TAU)), x - rx, y - ry, x + rx, y + ry);

// The look. 'book' (Miss Lyle's books): flat colour. 'game' (the Nickel's films): the world's character style from
// js/world.js, so the films look like the game: a hard shadow crescent on the side away from the light (light from
// the upper right), hatched inside, a thin warm rim on the lit edge, a heavier ink line, and the game's paper margin
// with a darker cut edge. Only solid-colour pieces that cast a shadow get the crescent (not windows, labels or specks).
let LOOK = 'book';
export function setLook(look) { const was = LOOK; LOOK = look; return was; }
const GAME = { ink: '#0c0d12', paper: '#e6dfcc', edge: '#9c9483', glow: '#ffb34b', lx: 0.86, ly: -0.5 };
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const darker = (h, k) => `rgb(${hexRGB(h).map((v) => Math.round(v * (1 - k) + 12 * k)).join(',')})`;
function moved(p, dx, dy) { const q = new Path2D(); q.addPath(p); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); return q; }
function celOn(ctx, p, fill, o) {
  const s = o.cel ?? 9, r = 2.6, sh = moved(p, GAME.lx * s, GAME.ly * s);
  ctx.save(); ctx.clip(p);
  ctx.fillStyle = darker(fill, 0.46); ctx.fill(sh, 'evenodd');
  // the hatching, in screen space so every piece's hatching runs the same way. (Plain strokes: a pattern fill
  // with a transform was four times slower on a software canvas.)
  const m = ctx.getTransform(); ctx.save(); ctx.clip(sh, 'evenodd'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const W = ctx.canvas.width, H = ctx.canvas.height, step = Math.max(4, W / 160);
  let x0 = 0, y0 = 0, x1 = W, y1 = H; // the piece's box on screen, if it knows it; else the whole canvas
  if (p.bb) {
    const [a, b, c, d] = p.bb, xs = [], ys = [];
    for (const [px, py] of [[a, b], [c, b], [a, d], [c, d]]) { const q = m.transformPoint({ x: px, y: py }); xs.push(q.x); ys.push(q.y); }
    x0 = Math.max(0, Math.min(...xs) - 2); x1 = Math.min(W, Math.max(...xs) + 2); y0 = Math.max(0, Math.min(...ys) - 2); y1 = Math.min(H, Math.max(...ys) + 2);
  }
  ctx.strokeStyle = 'rgba(12,13,18,.4)'; ctx.lineWidth = Math.max(1.2, W / 500); ctx.beginPath();
  // lines k + 0.55 y, on the same screen grid for every piece, only across the box
  const k0 = Math.floor((x0 - y1 * 0.55) / step) * step;
  for (let k = k0; k < x1 - y0 * 0.55; k += step) { ctx.moveTo(k + y0 * 0.55, y0); ctx.lineTo(k + y1 * 0.55, y1); }
  ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(255,179,75,.42)'; ctx.fill(moved(p, -GAME.lx * r, -GAME.ly * r), 'evenodd');
  ctx.restore();
}

// a piece of cut paper: shadow, pale margin, colour, ink line
function cut(ctx, p, fill, o = {}) {
  const game = LOOK === 'game';
  const m = o.margin ?? 3.5, lw = (o.line ?? 1.8) * (game ? 1.45 : 1);
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (o.shadow !== false) {
    ctx.save(); ctx.translate(2.5, 3.5);
    ctx.fillStyle = game ? 'rgba(10,8,6,.42)' : K.shadow; ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = m * 2;
    ctx.fill(p); ctx.stroke(p); ctx.restore();
  }
  if (m) {
    if (game) { ctx.strokeStyle = GAME.edge; ctx.lineWidth = m * 2 + 1.6; ctx.stroke(p); }
    ctx.strokeStyle = game ? GAME.paper : K.margin; ctx.lineWidth = m * 2; ctx.stroke(p);
  }
  ctx.fillStyle = fill; ctx.fill(p);
  if (game && o.shadow !== false && o.cel !== false && fill !== K.skin && typeof fill === 'string' && fill[0] === '#' && fill.length === 7) celOn(ctx, p, fill, o);
  if (lw) { ctx.strokeStyle = game ? GAME.ink : K.ink; ctx.lineWidth = lw; ctx.stroke(p); }
  ctx.restore();
}
function pin(ctx, x, y) {
  ctx.save(); ctx.fillStyle = K.brass; ctx.strokeStyle = K.ink; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
}
function stroke(ctx, pts, w = 1.6, c = K.ink, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts.slice(1)) ctx.lineTo(...q); ctx.stroke(); ctx.restore();
}
function words(ctx, text, x, y, size = 20, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  ctx.font = `${o.caps ? '' : 'italic '}${size}px ${o.caps ? FELL_SC : FELL}`;
  ctx.fillStyle = o.c || K.ink; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y); ctx.restore();
}
// handwriting as a wavy line, written left to right up to u (0..1)
function scribble(ctx, x0, x1, y, u = 1, seed = 1, c = K.ink) {
  if (u <= 0) return;
  const r = rnd(seed), xe = lerp(x0, x1, clamp01(u));
  ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath();
  let pen = false;
  for (let x = x0; x <= xe; x += 2) {
    const gap = r() < 0.035;
    const yy = y + Math.sin(x * 0.55 + seed) * 2.6 + Math.sin(x * 0.13) * 0.8;
    if (gap || !pen) { ctx.moveTo(x, yy); pen = true; } else ctx.lineTo(x, yy);
  }
  ctx.stroke(); ctx.restore();
}
// words written by hand: revealed left to right
function writeIn(ctx, text, x, y, size, u, o = {}) {
  if (u <= 0) return;
  ctx.save();
  ctx.font = `italic ${size}px ${FELL}`;
  const w = ctx.measureText(text).width, left = o.align === 'left' ? x : x - w / 2;
  ctx.beginPath(); ctx.rect(left - 4, y - size * 1.2, (w + 8) * clamp01(u), size * 1.8); ctx.clip();
  words(ctx, text, left, y, size, { align: 'left', c: o.c });
  ctx.restore();
}

// the page itself: cream paper with a soft watercolour wash
let grain = null;
function grainPattern(ctx) {
  if (grain) return grain;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), d = g.createImageData(128, 128), r = rnd(7);
  for (let i = 0; i < d.data.length; i += 4) { const v = 120 + r() * 100; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 40; }
  g.putImageData(d, 0, 0);
  grain = ctx.createPattern(c, 'repeat');
  return grain;
}
function ground(ctx, seed = 1, washes = ['rgba(63,107,139,.15)', 'rgba(209,161,75,.18)']) {
  ctx.fillStyle = K.page; ctx.fillRect(0, 0, SW, SH);
  const r = rnd(seed * 97 + 5);
  for (let i = 0; i < 5; i++) {
    const x = r() * SW, y = r() * SH, rad = 130 + r() * 170;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, washes[i % washes.length]); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
  }
}
function finish(ctx) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = grainPattern(ctx); ctx.fillRect(0, 0, SW, SH); ctx.restore(); }
function floor(ctx, y, c = 'rgba(122,82,51,.22)') {
  ctx.save(); ctx.fillStyle = c; ctx.fillRect(0, y, SW, SH - y);
  stroke(ctx, [[0, y], [SW, y]], 1.4, K.ink, 0.5); ctx.restore();
}

// ---------- people: pinned paper puppets. Feet at (x, y); face 1 looks right, -1 left.
// o: { s, face, walk (phase), walking, arm (front arm angle; 0 hangs down, negative swings forward), arm2, kind, seated }
// kind 'pupil' is a child visitor: o.coat colours them; o.cap gives a flat cap, o.bow a hair ribbon and a dress.
function person(ctx, x, y, o = {}) {
  const s = o.s ?? 1, face = o.face ?? 1, kind = o.kind || 'archivist';
  const coat = o.coat || { archivist: K.coat, explorer: K.doublet, scholar: K.scholar, pupil: '#6e2b22' }[kind];
  const walk = o.walk ?? 0, amp = o.walking ? 0.42 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
  if (o.walking) ctx.translate(0, -Math.abs(Math.sin(walk)) * 3);
  // the back arm, behind the body
  arm(ctx, -10, -114, o.arm2 ?? (o.walking ? Math.sin(walk) * 0.35 : 0.08), coat, true);
  if (!o.seated) {
    for (const [ph, back] of [[walk + Math.PI, true], [walk, false]]) {
      ctx.save(); ctx.translate(back ? -4 : 4, -62); ctx.rotate(Math.sin(ph) * amp + (o.walking ? 0 : back ? 0.07 : -0.07));
      cut(ctx, rectP(-7, 0, 14, 54), back ? '#2c2f40' : (kind === 'explorer' ? '#5a4a3a' : K.trouser), { margin: 2.5 });
      cut(ctx, P2((p) => { p.moveTo(-8, 52); p.lineTo(10, 52); p.quadraticCurveTo(17, 60, 9, 62); p.lineTo(-8, 62); p.closePath(); }), K.boot, { margin: 2.5 });
      pin(ctx, 0, 3);
      ctx.restore();
    }
  }
  // the coat (the explorer has a short cloak; the scholar a plain frock coat)
  const hem = kind === 'explorer' ? -64 : o.bow ? -30 : -50, flare = kind === 'explorer' || o.bow ? 30 : 26;
  cut(ctx, polyP([[-19, -124], [19, -124], [flare, hem], [-flare, hem]]), coat);
  if (kind === 'archivist') {
    cut(ctx, polyP([[-19, -124], [-4, -124], [-10, -104], [-19, -110]]), '#4a2f3a', { margin: 0, shadow: false, line: 1.2 }); // velvet collar
    for (const by of [-104, -90, -76]) { ctx.save(); ctx.fillStyle = K.ink; ctx.beginPath(); ctx.arc(6, by, 1.8, 0, TAU); ctx.fill(); ctx.restore(); }
    // the striped scarf, and its tail
    cut(ctx, rectP(-16, -128, 32, 9), K.scarfA, { margin: 1.5, line: 1.2 });
    for (let i = -12; i < 16; i += 8) stroke(ctx, [[i, -128], [i, -119]], 3, K.scarfB);
    cut(ctx, polyP([[4, -121], [13, -121], [14, -92], [5, -92]]), K.scarfA, { margin: 1.5, line: 1.2 });
    stroke(ctx, [[5, -110], [13.5, -110]], 3, K.scarfB); stroke(ctx, [[5, -100], [14, -100]], 3, K.scarfB);
    // index cards in the pocket
    cut(ctx, rectP(-17, -84, 10, 12), K.sheet, { margin: 1, line: 1, shadow: false });
  } else if (kind === 'explorer') {
    cut(ctx, rectP(-14, -128, 28, 6), '#efe6cf', { margin: 1, line: 1 }); // a white collar
    stroke(ctx, [[-22, -70], [22, -70]], 3, K.brass);
  } else {
    cut(ctx, polyP([[-6, -126], [6, -126], [0, -112]]), '#efe6cf', { margin: 0, line: 1, shadow: false });
  }
  // the head
  cut(ctx, circP(0, -141, 14.5), K.skin);
  ctx.save(); ctx.fillStyle = K.ink; ctx.beginPath(); ctx.arc(9, -143, 1.6, 0, TAU); ctx.fill(); ctx.restore();
  stroke(ctx, [[14, -140], [17, -136], [13.5, -134]], 1.4);
  if (kind === 'archivist') {
    ctx.save(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(9, -143, 4.2, 0, TAU); ctx.stroke(); ctx.restore();
    stroke(ctx, [[5, -143], [-6, -144]], 1.1);
    // the hat, with a quill in the band
    cut(ctx, P2((p) => { p.moveTo(-14, -154); p.quadraticCurveTo(-13, -174, 0, -174); p.quadraticCurveTo(13, -174, 14, -154); p.closePath(); }), K.hat, { margin: 2.5 });
    cut(ctx, ellP(0, -154, 21, 4), K.hat, { margin: 2, line: 1.4 });
    stroke(ctx, [[-12, -158], [-26, -186]], 2.2, '#efe6cf');
    stroke(ctx, [[-14, -162], [-25, -183]], 4, '#efe6cf', 0.8);
  } else if (kind === 'explorer') {
    cut(ctx, ellP(0, -153, 26, 5), '#3b2a1e', { margin: 2 });
    cut(ctx, P2((p) => { p.moveTo(-12, -153); p.quadraticCurveTo(-10, -170, 2, -169); p.quadraticCurveTo(13, -168, 12, -153); p.closePath(); }), '#3b2a1e', { margin: 2 });
    cut(ctx, P2((p) => { p.moveTo(-6, -165); p.quadraticCurveTo(-30, -186, -36, -160); p.quadraticCurveTo(-24, -170, -8, -160); p.closePath(); }), K.plume, { margin: 1.5, line: 1.2 });
    stroke(ctx, [[4, -131], [8, -126], [12, -131]], 2, '#5a4030'); // a little beard
  } else {
    const hair = o.hair || '#6b5a48';
    if (o.bow) cut(ctx, polyP([[-15, -146], [-5, -152], [-7, -118], [-17, -121]]), hair, { margin: 1, line: 1.2, shadow: false });
    cut(ctx, P2((p) => { p.moveTo(-14, -146); p.quadraticCurveTo(-12, -158, 2, -157); p.quadraticCurveTo(-8, -150, -14, -146); }), hair, { margin: 1, line: 1.2, shadow: false });
    if (kind === 'scholar') stroke(ctx, [[6, -133], [14, -134]], 2.4, hair); // a moustache
    if (o.cap) { cut(ctx, P2((p) => { p.moveTo(-15, -148); p.quadraticCurveTo(-12, -164, 4, -162); p.quadraticCurveTo(14, -160, 14, -151); p.closePath(); }), '#4a4a52', { margin: 1.5, line: 1.2 }); cut(ctx, ellP(15, -150, 9, 3), '#4a4a52', { margin: 1, line: 1.1, shadow: false }); }
    if (o.bow) { cut(ctx, polyP([[-14, -152], [-24, -160], [-24, -146]]), K.red, { margin: 1, line: 1, shadow: false }); cut(ctx, polyP([[-14, -152], [-4, -160], [-4, -146]]), K.red, { margin: 1, line: 1, shadow: false }); }
  }
  // the front arm, pinned at the shoulder
  arm(ctx, 12, -116, o.arm ?? (o.walking ? -Math.sin(walk) * 0.35 : -0.08), coat, false);
  ctx.restore();
}
function arm(ctx, x, y, a, coat, back) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  cut(ctx, rectP(-5.5, 0, 11, 46), back ? '#24262f' : coat, { margin: 2.5 });
  cut(ctx, circP(0, 50, 5.5), K.skin, { margin: 2 });
  pin(ctx, 0, 4);
  ctx.restore();
}
// where the front hand is, for props held in it
function handAt(x, y, o = {}) {
  const s = o.s ?? 1, face = o.face ?? 1, a = o.arm ?? -0.08;
  const hx = 12 - Math.sin(a) * 50, hy = -116 + Math.cos(a) * 50;
  return [x + hx * s * face, y + hy * s];
}

// ---------- things on the page
function sheet(ctx, x, y, w, h, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot);
  cut(ctx, rectP(-w / 2, -h / 2, w, h), o.fill || K.sheet, { margin: o.margin ?? 2.5, line: 1.4 });
  const n = o.lines ?? Math.max(1, Math.floor((h - 16) / 11));
  for (let i = 0; i < n; i++) scribble(ctx, -w / 2 + 8, w / 2 - 8 - (i === n - 1 ? w * 0.3 : 0), -h / 2 + 12 + i * 11, 1, (o.seed || 1) * 31 + i);
  ctx.restore();
}
function box(ctx, x, y, w, h, label) {
  cut(ctx, rectP(x, y, w, h), K.box, { margin: 2.5 });
  stroke(ctx, [[x + 3, y + 8], [x + w - 3, y + 8]], 1, K.ink, 0.5);
  if (label) {
    cut(ctx, rectP(x + 8, y + h * 0.35, w - 16, 20), K.sheet, { margin: 1, line: 1, shadow: false });
    words(ctx, label, x + w / 2, y + h * 0.35 + 15, 14, { caps: true });
  }
}
function envelope(ctx, x, y, w, h, open = 0, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  cut(ctx, rectP(-w / 2, -h / 2, w, h), '#efe2c2', { margin: 2.5 });
  stroke(ctx, [[-w / 2, h / 2], [0, 0], [w / 2, h / 2]], 1.1, K.ink, 0.6);
  // the flap folds up as it opens
  const fy = lerp(h * 0.15, -h * 1.05, open);
  cut(ctx, polyP([[-w / 2, -h / 2], [w / 2, -h / 2], [0, fy]]), '#e6d6b2', { margin: 1.5, line: 1.2, shadow: false });
  ctx.restore();
}
function shelfUnit(ctx, x, y, w, h, planks) {
  for (const px of [x, x + w - 12]) cut(ctx, rectP(px, y, 12, h), K.woodD, { margin: 2 });
  for (const py of planks) cut(ctx, rectP(x - 4, py, w + 8, 10), K.wood, { margin: 2 });
}
function lampGlow(ctx, x, y, r, k) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,190,90,${0.42 * k})`); g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- things for books 2 and 3
const ROCKS = ['#8a8378', '#a08a6e', '#6f7a80', '#b59b7a'];
function rock(ctx, x, y, r, fill = ROCKS[0], seed = 1) {
  const g = rnd(seed * 13 + 1), pts = [];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, rr = r * (0.75 + g() * 0.35); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.72]); }
  cut(ctx, polyP(pts), fill, { margin: 1.5, line: 1.2 });
}
function crystal(ctx, x, y, r, fill = '#8d6bb3') {
  cut(ctx, polyP([[x - r, y + r * 0.6], [x - r * 0.6, y - r * 0.5], [x - r * 0.1, y - r * 1.3], [x + r * 0.5, y - r * 0.7], [x + r, y + r * 0.6]]), fill, { margin: 1.5, line: 1.2 });
  stroke(ctx, [[x - r * 0.1, y - r * 1.3], [x, y + r * 0.6]], 1, '#e9dcf5', 0.8);
}
function fossil(ctx, x, y, r) { // an ammonite
  cut(ctx, circP(x, y, r), '#c9b48f', { margin: 1.5, line: 1.2 });
  const pts = []; for (let a = 0; a < TAU * 2.2; a += 0.3) { const rr = r * 0.85 * (1 - a / (TAU * 2.4)); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  stroke(ctx, pts, 1, K.ink, 0.7);
}
function shell(ctx, x, y, r) { // a scallop, hinge at the bottom
  cut(ctx, P2((p) => { p.moveTo(x - r, y); p.quadraticCurveTo(x, y - r * 1.6, x + r, y); p.lineTo(x + r * 0.3, y + r * 0.5); p.lineTo(x - r * 0.3, y + r * 0.5); p.closePath(); }), '#e8c7a8', { margin: 1.5, line: 1.2 });
  for (const k of [-0.5, 0, 0.5]) stroke(ctx, [[x + k * r * 0.4, y + r * 0.4], [x + k * r * 1.4, y - r * 0.55]], 1, K.ink, 0.5);
}
// one of the nine things on the cabinet's shelves
function cabFind(ctx, i, x, y, r) { if (i % 3 === 1) crystal(ctx, x, y, r); else if (i % 3 === 2) fossil(ctx, x, y, r); else rock(ctx, x, y, r, ROCKS[i % 4], i + 3); }
const CAB_SPOTS = [[-26, -112], [0, -113], [25, -112], [-25, -76], [1, -77], [26, -76], [-25, -37], [0, -38], [25, -37]];
function eyes(ctx, x, y, gap = 8, look = 0) {
  for (const ex of [x - gap, x + gap]) {
    cut(ctx, ellP(ex, y, 4.2, 4.8), '#fbf7ec', { margin: 0, line: 1, shadow: false });
    ctx.save(); ctx.fillStyle = K.ink; ctx.beginPath(); ctx.arc(ex + look * 1.6, y + 0.5, 1.9, 0, TAU); ctx.fill(); ctx.restore();
  }
}
function feet(ctx, x, y, gap) { for (const fx of [x - gap, x + gap]) cut(ctx, ellP(fx, y - 4, 7, 4.5), K.woodD, { margin: 1.5, line: 1.2 }); }

// the cabinet from Dr. Gesner's museum, drawn as a character (glass doors, a face on the cornice, bun feet). Feet at
// (x, y). o: { s, hop (0..1, off the ground), sad, fill (how many of its 9 finds are on the shelves), lean, look, a }
function cabinet(ctx, x, y, o = {}) {
  const s = o.s ?? 1, n = o.fill ?? 9;
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  ctx.translate(x, y - (o.hop || 0) * 18 * s); ctx.scale(s, s); ctx.rotate(o.lean || 0);
  for (const fx of [-36, 36]) cut(ctx, ellP(fx, -5, 10, 6), K.woodD, { margin: 2 });
  cut(ctx, rectP(-50, -148, 100, 140), K.wood, { margin: 3 });
  ctx.save(); ctx.fillStyle = 'rgba(222,236,238,.9)'; ctx.fillRect(-42, -140, 84, 112); ctx.restore();
  for (const sy of [-104, -68]) stroke(ctx, [[-42, sy], [42, sy]], 3, K.woodD);
  CAB_SPOTS.slice(0, n).forEach(([sx, sy], i) => cabFind(ctx, i, sx, sy, 8));
  ctx.save(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6; ctx.strokeRect(-42, -140, 84, 112); ctx.restore();
  stroke(ctx, [[0, -140], [0, -28]], 2.5, K.woodD);
  stroke(ctx, [[-36, -132], [-24, -120]], 2.5, '#ffffff', 0.55); stroke(ctx, [[8, -132], [18, -122]], 2.5, '#ffffff', 0.45);
  pin(ctx, -5, -84); pin(ctx, 5, -84);
  // the cornice, with its face
  cut(ctx, rectP(-58, -174, 116, 28), K.woodD, { margin: 2.5 });
  eyes(ctx, 0, -162, 17, o.look || 0);
  if (o.sad) { stroke(ctx, [[-25, -168], [-11, -172]], 1.6, '#f1e8d2'); stroke(ctx, [[25, -168], [11, -172]], 1.6, '#f1e8d2'); }
  ctx.save(); ctx.strokeStyle = '#f1e8d2'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath();
  if (o.sad) ctx.arc(0, -146, 5, 1.2 * Math.PI, 1.8 * Math.PI); else ctx.arc(0, -155, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke(); ctx.restore();
  ctx.restore();
}
// hopping from x0 to x1 between times a and b: where it is, and how high off the ground
function hopAlong(t, a, b, x0, x1, hops) {
  const u = seg(t, a, b);
  return { x: lerp(x0, x1, u), hop: u > 0 && u < 1 ? Math.abs(Math.sin(u * hops * Math.PI)) : 0, moving: u > 0 && u < 1 };
}

// the Mechanics' Institute on Carleton Street: a pale hall with four pillars across the front. Centre x, ground y.
// o: { s, glow (0..1: lamplight in the door and windows), sign (the Nickel's board over the door) }
function institute(ctx, x, y, o = {}) {
  const s = o.s ?? 1, gl = o.glow || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(ctx, rectP(-122, -176, 244, 176), '#e2d8c2', { margin: 3 });
  for (const wx of [-66, 66]) for (const wy of [-152, -100]) {
    cut(ctx, rectP(wx - 11, wy, 22, 38), '#55606e', { margin: 1.5, line: 1.2, shadow: false });
    if (gl > 0) { ctx.save(); ctx.globalAlpha = gl; ctx.fillStyle = '#ffd58a'; ctx.fillRect(wx - 10, wy + 1, 20, 36); ctx.restore(); }
    stroke(ctx, [[wx, wy], [wx, wy + 38]], 1, K.ink, 0.6); stroke(ctx, [[wx - 11, wy + 19], [wx + 11, wy + 19]], 1, K.ink, 0.6);
  }
  cut(ctx, rectP(-18, -74, 36, 62), '#3b2a1e', { margin: 2 });
  if (gl > 0) { ctx.save(); ctx.globalAlpha = gl; ctx.fillStyle = '#ffcf7a'; ctx.fillRect(-15, -71, 30, 59); ctx.restore(); }
  cut(ctx, rectP(-62, -12, 124, 6), '#cfc4ad', { margin: 1.5 }); cut(ctx, rectP(-72, -6, 144, 6), '#cfc4ad', { margin: 1.5 });
  for (const px of [-96, -36, 36, 96]) {
    cut(ctx, rectP(px - 8, -168, 16, 156), '#f4eddc', { margin: 2 });
    cut(ctx, rectP(px - 11, -175, 22, 8), '#f4eddc', { margin: 1.5, line: 1.2 });
    cut(ctx, rectP(px - 11, -16, 22, 6), '#f4eddc', { margin: 1.5, line: 1.2 });
    stroke(ctx, [[px - 3, -164], [px - 3, -20]], 1, K.ink, 0.25); stroke(ctx, [[px + 3, -164], [px + 3, -20]], 1, K.ink, 0.25);
  }
  cut(ctx, rectP(-130, -194, 260, 20), '#e9e0cb', { margin: 2 });
  cut(ctx, polyP([[-136, -194], [0, -238], [136, -194]]), '#e9e0cb', { margin: 2.5 });
  cut(ctx, circP(0, -210, 8), '#cfc4ad', { margin: 1, line: 1, shadow: false });
  if (o.sign) {
    cut(ctx, rectP(-50, -110, 100, 28), '#8e2a22', { margin: 2 });
    words(ctx, 'THE NICKEL', 0, -90, 15, { caps: true, c: '#f6e7c4' });
    for (let k = 0; k < 10; k++) { ctx.save(); ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(-45 + k * 10, -113, 2, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  ctx.restore();
}
// St. John's, the Stone Church, next door: grey stone, a square tower and a spire. Left edge x, ground y.
function stoneChurch(ctx, x, y, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.s ?? 1, o.s ?? 1);
  const stone = o.dark ? '#6f6b66' : '#9d978b', roof = o.dark ? '#57534e' : '#7f7a70';
  cut(ctx, rectP(50, -130, 110, 130), stone, { margin: 2.5 });
  cut(ctx, polyP([[44, -130], [105, -178], [166, -130]]), roof, { margin: 2.5 });
  cut(ctx, rectP(0, -200, 56, 200), stone, { margin: 2.5 });
  cut(ctx, polyP([[-4, -200], [28, -300], [60, -200]]), roof, { margin: 2.5 });
  const arch = (wx, wy, ww, wh) => cut(ctx, P2((p) => { p.moveTo(wx, wy + wh); p.lineTo(wx, wy + ww / 2); p.quadraticCurveTo(wx + ww / 2, wy - ww * 0.4, wx + ww, wy + ww / 2); p.lineTo(wx + ww, wy + wh); p.closePath(); }), '#4b5262', { margin: 1.5, line: 1.2, shadow: false });
  arch(80, -100, 18, 50); arch(122, -100, 18, 50); arch(18, -160, 20, 44); arch(16, -76, 24, 76);
  const g = rnd(5); for (let k = 0; k < 12; k++) { const sx = 60 + g() * 90, sy = -10 - g() * 20; stroke(ctx, [[sx, sy], [sx + 10, sy]], 1, K.ink, 0.25); }
  for (let k = 0; k < 6; k++) { const sy = -100 - k * 16; stroke(ctx, [[4, sy], [14, sy]], 1, K.ink, 0.25); stroke(ctx, [[42, sy - 8], [52, sy - 8]], 1, K.ink, 0.25); }
  ctx.restore();
}
// the museum on Union Street: three storeys of red brick. Left edge x, ground y, 220 wide.
// o: { glow (0..1), door (0..1, the door open) }
const UNION_WINDOWS = [[24, -228], [94, -228], [164, -228], [24, -162], [164, -162], [24, -96], [164, -96], [94, -162]];
function unionMuseum(ctx, x, y, o = {}) {
  ctx.save(); ctx.translate(x, y);
  cut(ctx, rectP(0, -250, 220, 250), '#9b5a43', { margin: 3 });
  cut(ctx, rectP(-6, -262, 232, 14), '#7a4232', { margin: 2 });
  const g = rnd(9); for (let k = 0; k < 26; k++) { const bx = 6 + g() * 200, by = -8 - g() * 236; stroke(ctx, [[bx, by], [bx + 12, by]], 1, '#5e2f22', 0.45); }
  for (const [wx, wy] of UNION_WINDOWS) {
    cut(ctx, rectP(wx, wy, 32, 44), '#4b5262', { margin: 1.5, line: 1.2, shadow: false });
    if (o.glow) { ctx.save(); ctx.globalAlpha = o.glow; ctx.fillStyle = '#ffd58a'; ctx.fillRect(wx + 1, wy + 1, 30, 42); ctx.restore(); }
    cut(ctx, rectP(wx - 3, wy + 42, 38, 5), '#d9c9a8', { margin: 1, line: 1, shadow: false });
  }
  cut(ctx, rectP(8, -124, 204, 20), K.sheet, { margin: 1.5, line: 1.2 });
  words(ctx, 'NATURAL HISTORY SOCIETY · MUSEUM', 110, -109, 9, { caps: true });
  cut(ctx, rectP(94, -76, 32, 76), '#3b2a1e', { margin: 2 });
  if (o.door) { ctx.save(); ctx.globalAlpha = o.door; ctx.fillStyle = '#ffcf7a'; ctx.fillRect(97, -73, 26, 73); ctx.restore(); }
  cut(ctx, rectP(84, -6, 52, 6), '#cfc4ad', { margin: 1.5 });
  ctx.restore();
}
function horse(ctx, x, y, walk = 0, walking = false) { // facing right; x = middle of the body, hooves on y
  const amp = walking ? 0.38 : 0, brown = '#7a5236', dark = '#5a3a26';
  ctx.save(); ctx.translate(x, y);
  const leg = (lx, ph, back) => { ctx.save(); ctx.translate(lx, -46); ctx.rotate(Math.sin(walk + ph) * amp); cut(ctx, rectP(-4.5, 0, 9, 46), back ? dark : brown, { margin: 2 }); cut(ctx, rectP(-5.5, 40, 11, 6), K.boot, { margin: 1.5, line: 1.2 }); pin(ctx, 0, 3); ctx.restore(); };
  leg(-26, Math.PI, true); leg(22, 0, true);
  stroke(ctx, [[-40, -62], [-52, -42], [-48, -26]], 5, dark);
  cut(ctx, ellP(0, -60, 42, 18), brown, { margin: 2.5 });
  cut(ctx, polyP([[22, -68], [38, -102], [52, -96], [40, -56]]), brown, { margin: 2.5 });
  cut(ctx, polyP([[36, -104], [52, -108], [72, -90], [70, -82], [44, -88]]), brown, { margin: 2.5 });
  cut(ctx, polyP([[42, -106], [46, -118], [50, -106]]), brown, { margin: 1.5, line: 1.2 });
  stroke(ctx, [[24, -72], [36, -100], [42, -106]], 3, dark);
  ctx.save(); ctx.fillStyle = K.ink; ctx.beginPath(); ctx.arc(54, -98, 1.8, 0, TAU); ctx.fill(); ctx.restore();
  leg(-18, 0, false); leg(30, Math.PI, false);
  ctx.restore();
}
function wagon(ctx, x, y, roll = 0) { // x = middle of the bed, wheels on y
  stroke(ctx, [[x + 66, y - 50], [x + 128, y - 64]], 3, K.woodD);
  cut(ctx, rectP(x - 70, y - 58, 140, 16), K.wood, { margin: 2.5 });
  for (const wx of [x - 44, x + 44]) {
    ctx.save(); ctx.translate(wx, y - 22); cut(ctx, circP(0, 0, 22), K.woodD, { margin: 2 });
    ctx.rotate(roll); for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); stroke(ctx, [[-17, 0], [17, 0]], 2, '#c9a57a'); }
    pin(ctx, 0, 0); ctx.restore();
  }
}
// a stuffed bird on its perch; perch at (x, y)
function bird(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke(ctx, [[-22, 0], [22, 0]], 3, K.woodD);
  stroke(ctx, [[-2, -4], [-3, 0]], 1.4); stroke(ctx, [[4, -4], [5, 0]], 1.4);
  cut(ctx, polyP([[-10, -14], [-30, -4], [-10, -8]]), '#45526a', { margin: 1.5, line: 1.2 });
  cut(ctx, ellP(0, -14, 14, 10), '#5d6f8a', { margin: 1.5, line: 1.2 });
  cut(ctx, ellP(6, -11, 7, 5.5), '#c96a4a', { margin: 0, line: 1, shadow: false });
  cut(ctx, polyP([[-8, -19], [8, -17], [-4, -9]]), '#45526a', { margin: 0, line: 1, shadow: false });
  cut(ctx, circP(10, -26, 7), '#5d6f8a', { margin: 1.5, line: 1.2 });
  cut(ctx, polyP([[16, -28], [25, -25], [16, -23]]), K.brass, { margin: 1, line: 1, shadow: false });
  ctx.save(); ctx.fillStyle = K.ink; ctx.beginPath(); ctx.arc(12, -27, 1.6, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
}
// a glass dome on a wooden base, with a bird inside; base bottom at (x, y)
function dome(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(ctx, rectP(-34, -12, 68, 12), K.woodD, { margin: 2 });
  bird(ctx, 0, -22);
  const d = P2((p) => { p.moveTo(-28, -12); p.lineTo(-28, -50); p.quadraticCurveTo(-28, -80, 0, -80); p.quadraticCurveTo(28, -80, 28, -50); p.lineTo(28, -12); });
  ctx.save(); ctx.fillStyle = 'rgba(220,236,240,.3)'; ctx.fill(d); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.4; ctx.stroke(d); ctx.restore();
  stroke(ctx, [[-20, -54], [-16, -68]], 2.5, '#ffffff', 0.6);
  ctx.restore();
}
function kerosene(ctx, x, y, s = 1, lit = 0) { // a kerosene lamp; base at (x, y)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit) lampGlow(ctx, 0, -50, 70, lit);
  cut(ctx, ellP(0, -4, 18, 5), K.brass, { margin: 1.5, line: 1.2 });
  cut(ctx, rectP(-4, -22, 8, 18), K.brass, { margin: 1.5, line: 1.2 });
  cut(ctx, ellP(0, -32, 15, 11), 'rgba(170,200,170,.9)', { margin: 1.5, line: 1.2 });
  cut(ctx, rectP(-9, -46, 18, 6), K.brass, { margin: 1, line: 1.1 });
  if (lit) cut(ctx, ellP(0, -58, 3.5, 7), '#ffcf6a', { margin: 0, line: 0.8, shadow: false });
  const c = P2((p) => { p.moveTo(-7, -46); p.quadraticCurveTo(-11, -60, -5, -66); p.lineTo(-5, -80); p.lineTo(5, -80); p.lineTo(5, -66); p.quadraticCurveTo(11, -60, 7, -46); });
  ctx.save(); ctx.fillStyle = 'rgba(230,240,240,.35)'; ctx.fill(c); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.2; ctx.stroke(c); ctx.restore();
  ctx.restore();
}
function moth(ctx, x, y, t, s = 1) {
  const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 9));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const side of [-1, 1]) { ctx.save(); ctx.scale(side, f); cut(ctx, P2((p) => { p.moveTo(0, 0); p.quadraticCurveTo(14, -14, 18, -2); p.quadraticCurveTo(14, 8, 0, 3); p.closePath(); }), '#b9ad98', { margin: 1, line: 1, shadow: false }); ctx.restore(); }
  cut(ctx, ellP(0, 1, 2.5, 7), '#6b5a48', { margin: 0, line: 1, shadow: false });
  stroke(ctx, [[-1, -6], [-5, -12]], 0.9); stroke(ctx, [[1, -6], [5, -12]], 0.9);
  ctx.restore();
}
// a table-top display case: legs, base and a glass top; contents drawn by fill(). Left edge x, floor y.
function showCase(ctx, x, y, w, fill) {
  for (const lx of [x + 8, x + w - 16]) cut(ctx, rectP(lx, y - 70, 8, 70), K.woodD, { margin: 2 });
  cut(ctx, rectP(x, y - 84, w, 16), K.wood, { margin: 2.5 });
  fill?.();
  const g = rectP(x + 4, y - 134, w - 8, 50);
  ctx.save(); ctx.fillStyle = 'rgba(220,236,240,.28)'; ctx.fill(g); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.4; ctx.stroke(g); ctx.restore();
  stroke(ctx, [[x + 14, y - 124], [x + 30, y - 96]], 2.5, '#ffffff', 0.5);
  cut(ctx, rectP(x, y - 138, w, 6), K.woodD, { margin: 1.5, line: 1.2 });
}
function card(ctx, x, y, w, h, rot = 0, n = 2) { // a little label card, pinned
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  cut(ctx, rectP(-w / 2, -h / 2, w, h), K.sheet, { margin: 1.5, line: 1.1 });
  for (let i = 0; i < n; i++) scribble(ctx, -w / 2 + 5, w / 2 - 5 - (i === n - 1 ? w * 0.3 : 0), -h / 2 + 8 + i * 7, 1, 200 + i + Math.round(x));
  ctx.restore();
}
function penAt(ctx, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-1.0);
  cut(ctx, rectP(0, -3, 110, 6), '#6b4931', { margin: 1.5, line: 1.2 });
  cut(ctx, polyP([[0, -3], [-14, 0], [0, 3]]), '#3a3d4a', { margin: 1, line: 1 });
  ctx.restore();
}
function textWidth(ctx, text, size) { ctx.save(); ctx.font = `italic ${size}px ${FELL}`; const w = ctx.measureText(text).width; ctx.restore(); return w; }
function night(ctx, k) { ctx.save(); ctx.fillStyle = `rgba(24,30,48,${k})`; ctx.fillRect(0, 0, SW, SH); ctx.restore(); }
function wall(ctx, y, c = 'rgba(122,82,51,.12)') { ctx.save(); ctx.fillStyle = c; ctx.fillRect(0, 0, SW, y); ctx.restore(); stroke(ctx, [[0, y - 40], [SW, y - 40]], 2, K.woodD, 0.35); }

// ---------- the scenes
export const SCENES = {
  // the cover: an archivist with a box, index cards turning slowly round them
  cover: {
    len: 14, loop: true, still: 2,
    draw(ctx, t) {
      ground(ctx, 3);
      floor(ctx, 380, 'rgba(122,82,51,.16)');
      const cards = [];
      for (let i = 0; i < 7; i++) {
        const a = t * 0.45 + (i * TAU) / 7;
        cards.push({ i, a, x: 320 + Math.cos(a) * 205, y: 215 + Math.sin(a) * 70, front: Math.sin(a) > 0 });
      }
      const card = (c) => {
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(Math.sin(c.a * 1.3 + c.i) * 0.25);
        cut(ctx, rectP(-26, -17, 52, 34), K.sheet, { margin: 2, line: 1.2 });
        stroke(ctx, [[-22, -8], [22, -8]], 1, K.red, 0.7);
        words(ctx, 'ABCDEFG'[c.i], -14, 10, 15, { caps: true });
        scribble(ctx, -4, 20, 4, 1, c.i + 3); scribble(ctx, -4, 14, 11, 1, c.i + 9);
        ctx.restore();
      };
      cards.filter((c) => !c.front).forEach(card);
      const o = { s: 1.8, face: 1, arm: -1.15, arm2: -0.95 };
      person(ctx, 296, 400, o);
      const [hx, hy] = handAt(296, 400, o);
      box(ctx, hx - 62, hy - 48, 76, 60, 'A – F');
      cards.filter((c) => c.front).forEach(card);
      finish(ctx);
    },
  },

  // page 1: a letter being written, and the other papers people keep
  write: {
    len: 9, loop: true, still: 6,
    draw(ctx, t) {
      ground(ctx, 5);
      const fade = 1 - seg(t, 7.8, 8.6);
      ctx.save(); ctx.translate(230, 220); ctx.rotate(-0.035);
      cut(ctx, rectP(-160, -170, 320, 340), K.sheet, { margin: 3 });
      words(ctx, 'Saint John, 1910', 90, -136, 15);
      ctx.globalAlpha = fade;
      let tip = null;
      for (let i = 0; i < 8; i++) {
        const u = seg(t, 0.5 + i * 0.75, 1.25 + i * 0.75), x0 = -130, x1 = i === 7 ? 20 : 128, y = -100 + i * 32;
        scribble(ctx, x0, x1, y, u, 40 + i);
        if (u > 0 && u < 1) tip = [lerp(x0, x1, u), y + Math.sin(t * 22) * 2];
      }
      ctx.globalAlpha = 1;
      if (!tip) tip = [40, 140];
      // the dip pen
      ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(-1.0);
      cut(ctx, rectP(0, -3, 130, 6), '#6b4931', { margin: 1.5, line: 1.2 });
      cut(ctx, polyP([[0, -3], [-14, 0], [0, 3]]), '#3a3d4a', { margin: 1, line: 1 });
      ctx.restore();
      ctx.restore();
      // the other papers people keep, arriving one by one
      const items = [
        { at: 1.2, y: 96, label: 'a map', draw: () => {
          cut(ctx, rectP(-48, -34, 96, 68), K.sheet, { margin: 2, line: 1.3 });
          cut(ctx, P2((p) => { p.moveTo(-48, -34); p.lineTo(-6, -34); p.quadraticCurveTo(-20, -6, 4, 6); p.quadraticCurveTo(14, 20, 0, 34); p.lineTo(-48, 34); p.closePath(); }), K.sea, { margin: 0, line: 1.2, shadow: false });
          stroke(ctx, [[22, -12], [30, -4]], 2, K.red); stroke(ctx, [[30, -12], [22, -4]], 2, K.red);
        } },
        { at: 2.8, y: 214, label: 'a diary', draw: () => {
          cut(ctx, rectP(-40, -40, 80, 80), '#6e2b22', { margin: 2.5 });
          stroke(ctx, [[-30, -40], [-30, 40]], 2, K.ink, 0.6);
          cut(ctx, rectP(30, -8, 14, 16), K.brass, { margin: 1, line: 1, shadow: false });
        } },
        { at: 4.4, y: 332, label: 'a list', draw: () => {
          cut(ctx, rectP(-30, -44, 60, 88), K.sheet, { margin: 2, line: 1.3 });
          for (let i = 0; i < 5; i++) { stroke(ctx, [[-22, -30 + i * 16], [-18, -26 + i * 16], [-12, -36 + i * 16]], 1.6, K.red); scribble(ctx, -6, 22 - (i % 2) * 8, -30 + i * 16, 1, 70 + i); }
        } },
      ];
      for (const it of items) {
        const u = ease(seg(t, it.at, it.at + 0.6)) * fade;
        if (u <= 0) continue;
        ctx.save(); ctx.globalAlpha = u; ctx.translate(508, it.y + Math.sin(t * 1.4 + it.at) * 3);
        ctx.scale(0.7 + 0.3 * u, 0.7 + 0.3 * u); ctx.rotate(Math.sin(it.at) * 0.08);
        it.draw();
        ctx.restore();
        words(ctx, it.label, 590, it.y + 6, 17, { a: u, align: 'left' });
      }
      finish(ctx);
    },
  },

  // page 2: the pile grows, and topples
  pile: {
    len: 10, loop: true, still: 5.6,
    draw(ctx, t) {
      ground(ctx, 9);
      floor(ctx, 392);
      const r = rnd(11), N = 16;
      const papers = [];
      for (let k = 0; k < N; k++) papers.push({ dx: (r() - 0.5) * 34, rot: (r() - 0.5) * 0.5, dir: r() < 0.5 ? -1 : 1, spin: (r() - 0.5) * 3 });
      const topple = ease(seg(t, 6.6, 8.0)), gone = 1 - seg(t, 8.6, 9.4);
      papers.forEach((p, k) => {
        const u = ease(seg(t, 0.3 + k * 0.36, 0.66 + k * 0.36));
        if (u <= 0) return;
        let x = 230 + p.dx, y = lerp(-60, 382 - k * 8, u), rot = p.rot * u + (1 - u) * 1.2;
        if (k >= 5) {
          const f = topple * ((k - 4) / (N - 4));
          x += p.dir * f * (120 + k * 10); y += f * (k * 8) - Math.sin(f * Math.PI) * 30; rot += p.spin * f;
        }
        ctx.save(); ctx.globalAlpha = gone;
        sheet(ctx, x - 50, y - 6, 100, 13, rot, { lines: 0, margin: 2 });
        ctx.restore();
      });
      // the archivist, scratching their head
      const puzzled = seg(t, 2.6, 3.2);
      const o = { s: 1.25, face: -1, arm: lerp(-0.1, -2.75, ease(puzzled)) + Math.sin(t * 7) * 0.1 * puzzled };
      person(ctx, 480, 400, o);
      words(ctx, '?', 470 + Math.sin(t * 2) * 4, 160 + Math.sin(t * 2.6) * 5, 52, { a: puzzled });
      if (topple > 0.4) words(ctx, '?', 520, 140, 40, { a: seg(t, 7, 7.5) * gone });
      finish(ctx);
    },
  },

  // page 3: papers go in folders, folders go in boxes, boxes go on the shelf, A to Z
  order: {
    len: 10.5, loop: true, still: 1.1,
    draw(ctx, t) {
      ground(ctx, 13);
      floor(ctx, 400);
      const boxes = [{ label: 'A – F', x: 392 }, { label: 'G – O', x: 470 }, { label: 'P – Z', x: 548 }];
      shelfUnit(ctx, 380, 150, 250, 250, [240, 340]);
      const runs = [{ who: 'Champlain', year: '1613', letter: 'C', to: 0 }, { who: 'Lescarbot', year: '1609', letter: 'L', to: 1 }, { who: 'Stewart', year: '1877', letter: 'S', to: 2 }];
      const i = Math.floor(t / 3.5) % 3, u = t % 3.5, run = runs[i];
      // the boxes on the shelf; the one receiving a folder bounces
      boxes.forEach((b, k) => {
        const hop = k === run.to ? Math.sin(seg(u, 2.55, 2.95) * Math.PI) * 6 : 0;
        box(ctx, b.x, 162 - hop, 66, 78, b.label);
      });
      for (const b of boxes) box(ctx, b.x, 262, 66, 78, null); // the bottom shelf: no labels to see
      // the folder in the middle
      const fx = 250, fy = 300;
      const folderUp = seg(u, 1.6, 2.5), inFolder = u > 1.35;
      // the paper: appears on the left, flies into the folder
      const pa = ease(seg(u, 0.1, 0.4)), pf = ease(seg(u, 0.65, 1.35));
      if (u < 1.4) {
        const px = lerp(90, fx, pf), py = lerp(170, fy - 20, pf) - Math.sin(pf * Math.PI) * 70, sc = lerp(1, 0.5, pf);
        ctx.save(); ctx.globalAlpha = pa; ctx.translate(px, py); ctx.scale(sc, sc); ctx.rotate(lerp(-0.08, 0.3, pf));
        cut(ctx, rectP(-55, -70, 110, 140), K.sheet, { margin: 3, line: 1.4 });
        words(ctx, run.who, 0, -40, 19);
        words(ctx, run.year, 0, -18, 15);
        for (let k = 0; k < 5; k++) scribble(ctx, -42, 42 - (k === 4 ? 30 : 0), 2 + k * 12, 1, 90 + k + i * 7);
        ctx.restore();
      }
      // the folder: waits, then flies to its box
      const ff = ease(folderUp), b = boxes[run.to];
      const fxx = lerp(fx, b.x + 33, ff), fyy = lerp(fy, 170, ff) - Math.sin(ff * Math.PI) * 90;
      const fsc = lerp(1, 0.55, ff), fa = 1 - seg(u, 2.4, 2.55);
      if (fa > 0) {
        ctx.save(); ctx.globalAlpha = fa; ctx.translate(fxx, fyy); ctx.scale(fsc, fsc);
        cut(ctx, rectP(-52, -34, 104, 68), K.manila, { margin: 2.5 });
        cut(ctx, rectP(-46, -46, 34, 14), K.manila, { margin: 2, line: 1.2 });
        if (inFolder) words(ctx, run.letter, -29, -35, 13, { caps: true });
        stroke(ctx, [[-52, -20], [52, -20]], 1, K.ink, 0.4);
        ctx.restore();
      }
      // the next folder waits at the table when this one has gone
      if (fa <= 0) {
        ctx.save(); ctx.globalAlpha = seg(u, 2.8, 3.2); ctx.translate(fx, fy);
        cut(ctx, rectP(-52, -34, 104, 68), K.manila, { margin: 2.5 });
        cut(ctx, rectP(-46, -46, 34, 14), K.manila, { margin: 2, line: 1.2 });
        ctx.restore();
      }
      words(ctx, 'filed by who made it', 505, 132, 17);
      finish(ctx);
    },
  },

  // page 4: a letter with a question; the archivist fetches the box and writes back with the answer and the proof
  letter: {
    len: 12, loop: true, still: 7.9,
    draw(ctx, t) {
      ground(ctx, 17);
      floor(ctx, 404);
      shelfUnit(ctx, 470, 130, 160, 274, [226, 320]);
      box(ctx, 482, 248, 62, 72, 'A – F'); box(ctx, 554, 248, 62, 72, 'G – O');
      box(ctx, 482, 342, 62, 62, null); box(ctx, 554, 342, 62, 62, null);
      const took = t > 5.0 && t < 11.4;
      if (!took) box(ctx, 518, 154, 62, 72, 'P – Z');
      // the archivist: waits, walks to the shelf, reaches, walks back
      const out = ease(seg(t, 2.6, 4.4)), back = ease(seg(t, 5.2, 7.0));
      const x = lerp(lerp(330, 440, out), 330, back);
      const walking = (t > 2.6 && t < 4.4) || (t > 5.2 && t < 7.0);
      const face = t > 2.5 && t < 5.15 ? 1 : -1;
      const reach = Math.sin(seg(t, 4.4, 5.2) * Math.PI);
      const o = { s: 1.3, face, walking, walk: t * 9, arm: walking ? undefined : (t < 2.4 ? -0.9 * seg(t, 0.8, 1.2) : (reach > 0 ? -2.6 * reach : (t > 7 ? -0.6 : -0.08))) };
      if (t > 7.0 && took) box(ctx, 372, 342, 62, 62, 'P – Z');
      person(ctx, x, 404, o);
      if (took && t <= 7.0) { const [hx, hy] = handAt(x, 404, o); box(ctx, hx - 31, hy - 40, 62, 62, 'P – Z'); }
      // the envelope arrives, opens, and the question comes out
      const arrive = ease(seg(t, 0.2, 1.3));
      const leave = ease(seg(t, 9.6, 10.8));
      if (t < 2.6 || t > 9.3) {
        const ex = t < 2.6 ? lerp(-70, 150, arrive) : lerp(150, -90, leave), ey = 240 - Math.sin((t < 2.6 ? arrive : leave) * Math.PI) * 40;
        ctx.save(); ctx.globalAlpha = t < 2.6 ? 1 : seg(t, 9.3, 9.6);
        envelope(ctx, ex, ey, 92, 58, t < 2.6 ? seg(t, 1.4, 2.0) : 0, Math.sin(t * 3) * 0.04);
        ctx.restore();
      }
      const q = ease(seg(t, 1.8, 2.5)) * (1 - seg(t, 11.2, 11.8));
      if (q > 0) {
        ctx.save(); ctx.globalAlpha = q; ctx.translate(140, lerp(170, 110, q)); ctx.rotate(-0.04);
        cut(ctx, rectP(-110, -50, 220, 100), K.sheet, { margin: 3, line: 1.4 });
        words(ctx, '“When was the', 0, -12, 21); words(ctx, 'Great Fire?”', 0, 16, 21);
        words(ctx, '— a pupil', 60, 40, 13);
        ctx.restore();
      }
      // the reply: the answer, then the proof, then the seal
      const rep = seg(t, 7.2, 7.5) * (1 - leave);
      if (rep > 0 && t < 9.8) {
        ctx.save(); ctx.globalAlpha = rep; ctx.translate(140, 290); ctx.rotate(0.03);
        cut(ctx, rectP(-120, -54, 240, 108), K.sheet, { margin: 3, line: 1.4 });
        writeIn(ctx, '20 June 1877.', -100, -18, 21, seg(t, 7.5, 8.2), { align: 'left' });
        writeIn(ctx, 'Proof: Stewart’s book, 1877.', -100, 12, 17, seg(t, 8.2, 9.0), { align: 'left' });
        const st = ease(seg(t, 9.0, 9.25));
        if (st > 0) { ctx.save(); ctx.translate(82, 32); ctx.scale(1.6 - 0.6 * st, 1.6 - 0.6 * st); ctx.globalAlpha *= st; cut(ctx, circP(0, 0, 17), K.red, { margin: 1.5, line: 1.2 }); words(ctx, 'PROOF', 0, 4, 9, { caps: true, c: '#f4e7d0' }); ctx.restore(); }
        ctx.restore();
      }
      finish(ctx);
    },
  },

  // page 5: two stamps: MADE BY and WHEN
  stamp: {
    len: 9, loop: true, still: 6.5,
    draw(ctx, t) {
      ground(ctx, 21);
      const fade = 1 - seg(t, 8.2, 8.9);
      ctx.save(); ctx.translate(320, 225); ctx.rotate(0.02);
      cut(ctx, rectP(-150, -185, 300, 370), K.sheet, { margin: 3 });
      words(ctx, 'LES VOYAGES', 0, -142, 22, { caps: true });
      words(ctx, 'Paris', 0, -120, 14);
      for (let k = 0; k < 7; k++) scribble(ctx, -125, 125 - (k === 6 ? 90 : 0), -90 + k * 18, 1, 120 + k);
      const boxes = [{ x: -128, word: 'MADE BY', fill: 'Champlain', at: 0.4 }, { x: 8, word: 'WHEN', fill: '1613', at: 3.4 }];
      for (const b of boxes) {
        const imp = seg(t, b.at + 0.62, b.at + 0.7) * fade;
        if (imp > 0) {
          ctx.save(); ctx.globalAlpha = imp * 0.9; ctx.strokeStyle = K.red; ctx.lineWidth = 3; ctx.strokeRect(b.x, 60, 120, 82);
          words(ctx, b.word, b.x + 60, 82, 16, { caps: true, c: K.red }); ctx.restore();
          ctx.save(); ctx.globalAlpha = fade; writeIn(ctx, b.fill, b.x + 60, 122, 24, seg(t, b.at + 1.5, b.at + 2.3)); ctx.restore();
        }
        // the rubber stamp: comes down, presses, lifts away
        const down = ease(seg(t, b.at, b.at + 0.6)), up = ease(seg(t, b.at + 0.85, b.at + 1.45));
        if (down > 0 && up < 1) {
          const sx = b.x + 60, sy = lerp(-300, 101, down) - up * 360, squash = t > b.at + 0.6 && t < b.at + 0.85 ? 0.92 : 1;
          ctx.save(); ctx.translate(sx + up * 120, sy); ctx.scale(1, squash);
          cut(ctx, rectP(-64, -26, 128, 26), K.woodD, { margin: 2.5 });
          cut(ctx, rectP(-10, -72, 20, 46), K.wood, { margin: 2.5 });
          cut(ctx, circP(0, -80, 16), K.wood, { margin: 2.5 });
          ctx.restore();
        }
      }
      ctx.restore();
      // the two questions, in the margins
      words(ctx, 'Who made it?', 88, 330, 19, { a: seg(t, 1.6, 2.2) * fade });
      words(ctx, 'And when?', 560, 330, 19, { a: seg(t, 4.6, 5.2) * fade });
      finish(ctx);
    },
  },

  // page 6: Champlain on the island in 1604; Parkman in his study in 1865, reading Champlain's book
  there: {
    len: 8, loop: true, still: 3.3,
    draw(ctx, t) {
      ground(ctx, 25);
      // the island, 1604
      ctx.save(); ctx.beginPath(); ctx.rect(24, 44, 280, 356); ctx.clip();
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(24, 44, 280, 356);
      ctx.fillStyle = K.sea; ctx.fillRect(24, 300, 280, 100);
      for (let k = 0; k < 5; k++) { const y = 318 + k * 18; const pts = []; for (let x = 24; x <= 304; x += 8) pts.push([x, y + Math.sin(x * 0.08 + t * 1.6 + k) * 3]); stroke(ctx, pts, 1.4, K.seaD, 0.7); }
      cut(ctx, ellP(160, 316, 118, 26), K.grass, { margin: 2.5 });
      for (const [tx, th] of [[70, 70], [96, 90], [240, 80]]) { cut(ctx, polyP([[tx, 300 - th], [tx - 18, 306], [tx + 18, 306]]), '#4f6b3a', { margin: 2, line: 1.4 }); }
      cut(ctx, rectP(196, 270, 40, 32), '#9a7a58', { margin: 2 }); cut(ctx, polyP([[192, 272], [216, 250], [240, 272]]), '#6b4931', { margin: 2 });
      const oc = { s: 0.88, face: 1, kind: 'explorer', arm: -1.25 + Math.sin(t * 6) * 0.08, arm2: -1.05 };
      person(ctx, 140, 318, oc);
      const [bx, by] = handAt(140, 318, oc);
      cut(ctx, rectP(bx - 4, by - 26, 30, 22), K.sheet, { margin: 1.5, line: 1.2 });
      ctx.restore();
      ctx.save(); ctx.strokeStyle = K.ink; ctx.lineWidth = 2; ctx.strokeRect(24, 44, 280, 356); ctx.restore();
      words(ctx, '1604', 70, 82, 28, { caps: true });
      words(ctx, 'on the island', 164, 82, 17);
      // the study, 1865
      ctx.save(); ctx.beginPath(); ctx.rect(336, 44, 280, 356); ctx.clip();
      ctx.fillStyle = K.night; ctx.fillRect(336, 44, 280, 356);
      lampGlow(ctx, 560, 250, 230, 1);
      cut(ctx, rectP(360, 112, 74, 116), '#1d2433', { margin: 2 }); // a window
      for (let s = 0; s < 3; s++) { const sx = 372 + s * 22, sy = 130 + (s % 2) * 30; ctx.save(); ctx.fillStyle = '#e8dcbc'; ctx.beginPath(); ctx.arc(sx, sy, 1.4, 0, TAU); ctx.fill(); ctx.restore(); }
      const os = { s: 0.92, face: -1, kind: 'scholar', seated: true, arm: -1.3 + Math.sin(t * 2.2) * 0.12, arm2: -1.1 };
      person(ctx, 520, 350, os);
      cut(ctx, rectP(400, 300, 216, 20), K.wood, { margin: 2.5 });
      cut(ctx, rectP(412, 320, 192, 80), K.woodD, { margin: 2.5 });
      cut(ctx, polyP([[590, 300], [602, 300], [598, 262], [594, 262]]), K.brass, { margin: 1.5, line: 1.2 });
      cut(ctx, ellP(596, 254, 11, 13), '#ffd58a', { margin: 1.5, line: 1.2 });
      // Champlain's book, open on the desk; a page turns now and then
      cut(ctx, polyP([[430, 298], [470, 292], [470, 300], [430, 302]]), K.sheet, { margin: 1.5, line: 1.1 });
      cut(ctx, polyP([[470, 292], [510, 298], [510, 302], [470, 300]]), K.sheet, { margin: 1.5, line: 1.1 });
      const turn = seg(t % 4, 2.6, 3.2);
      if (turn > 0 && turn < 1) { const fx = lerp(508, 432, turn), lift = Math.sin(turn * Math.PI) * 16; cut(ctx, polyP([[470, 292], [fx, 296 - lift], [fx, 300 - lift], [470, 300]]), '#fffaf0', { margin: 1, line: 1, shadow: false }); }
      ctx.restore();
      ctx.save(); ctx.strokeStyle = K.ink; ctx.lineWidth = 2; ctx.strokeRect(336, 44, 280, 356); ctx.restore();
      words(ctx, '1865', 382, 82, 28, { caps: true, c: '#f1e8d2' });
      words(ctx, 'in Boston', 470, 82, 17, { c: '#f1e8d2' });
      // the book travels from the island to the study, across the years
      const fly = ease(seg(t, 1.0, 3.6)), fa = Math.sin(seg(t, 1.0, 3.6) * Math.PI);
      if (fa > 0.01) {
        const x = lerp(170, 470, fly), y = lerp(250, 270, fly) - Math.sin(fly * Math.PI) * 170;
        ctx.save(); ctx.globalAlpha = Math.min(1, fa * 2); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2) * 0.1);
        cut(ctx, rectP(-24, -30, 48, 60), '#6e2b22', { margin: 2.5 });
        words(ctx, '1613', 0, 6, 13, { caps: true, c: '#efe2c2' });
        ctx.restore();
      }
      finish(ctx);
    },
  },

  // the last page: the last box goes on the shelf, and the lamp is turned down
  end: {
    len: 9, loop: false, still: 9,
    draw(ctx, t) {
      ground(ctx, 29, ['rgba(63,107,139,.2)', 'rgba(43,52,72,.18)']);
      floor(ctx, 404);
      shelfUnit(ctx, 60, 120, 520, 284, [210, 310]);
      const r = rnd(31), labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T'];
      let n = 0;
      for (const py of [138, 238]) {
        for (let x = 80; x < 548; x += 64) {
          if (py === 238 && x === 336) continue; // the gap the last box goes in
          box(ctx, x, py + (r() * 6) | 0, 56, 72 - ((r() * 6) | 0), labels[n++ % labels.length]);
        }
      }
      for (let x = 80; x < 548; x += 64) box(ctx, x, 334, 56, 70, null);
      // the archivist brings the last box, and puts it in its place
      const walkIn = ease(seg(t, 0.2, 2.6)), slide = ease(seg(t, 2.8, 3.6));
      const x = lerp(-40, 300, walkIn);
      const walking = t > 0.2 && t < 2.6;
      const o = { s: 1.25, face: t < 4.2 ? 1 : 1, walking, walk: t * 9, arm: walking ? -1.1 : (t < 3.6 ? -1.6 : lerp(-1.6, -0.08, seg(t, 3.6, 4.2))) };
      person(ctx, x, 404, o);
      if (t < 2.8) { const [hx, hy] = handAt(x, 404, o); box(ctx, hx - 28, hy - 44, 56, 64, 'S'); }
      else box(ctx, lerp(320, 336, slide), lerp(196, 238, slide), 56, 72, 'S');
      // the lamp is turned down: the room darkens a little
      const dim = ease(seg(t, 4.4, 7.4));
      lampGlow(ctx, 330, 60, 420, 1 - dim * 0.6);
      cut(ctx, rectP(328, 0, 4, 40), K.ink, { margin: 0, line: 0, shadow: false });
      cut(ctx, P2((p) => { p.moveTo(300, 64); p.lineTo(360, 64); p.lineTo(346, 40); p.lineTo(314, 40); p.closePath(); }), K.brass, { margin: 2 });
      ctx.save(); ctx.fillStyle = `rgba(20,24,36,${0.28 * dim})`; ctx.fillRect(0, 0, SW, SH); ctx.restore();
      const e = ease(seg(t, 6.0, 7.6));
      if (e > 0) {
        ctx.save(); ctx.globalAlpha = e;
        cut(ctx, rectP(210, 92, 220, 70), K.sheet, { margin: 3 });
        words(ctx, 'The End', 320, 140, 40);
        stroke(ctx, [[236, 150], [404, 150]], 1.2, K.red);
        ctx.restore();
      }
      finish(ctx);
    },
  },
  // ===== book 2: The Cabinet That Moved House. Scenes with idle: true get the time since the page opened; the
  // story part plays once and holds, and only a gentle sway goes on.

  // the cover: the cabinet on the road, between Carleton Street and Union Street
  cabinetCover: {
    len: 8, loop: true, still: 0.5,
    draw(ctx, t) {
      ground(ctx, 41, ['rgba(209,161,75,.2)', 'rgba(124,148,80,.16)']);
      floor(ctx, 372, 'rgba(122,82,51,.18)');
      for (let k = 0; k < 9; k++) { const dx = ((k * 96 - t * 48) % 864 + 864) % 864 - 96; stroke(ctx, [[dx, 404], [dx + 40, 404]], 3, K.ink, 0.25); }
      for (const [cx, cy, ph] of [[120, 92, 0], [470, 70, 2]]) {
        const x = cx + Math.sin(t * 0.8 + ph) * 10;
        cut(ctx, ellP(x, cy, 42, 14), K.margin, { margin: 1.5, line: 1.2 }); cut(ctx, ellP(x + 16, cy - 10, 24, 13), K.margin, { margin: 1.5, line: 1.2 });
      }
      // the signpost
      cut(ctx, rectP(528, 224, 10, 148), K.woodD, { margin: 2 });
      cut(ctx, polyP([[540, 236], [620, 236], [634, 250], [620, 264], [540, 264]]), K.sheet, { margin: 2, line: 1.4 });
      words(ctx, 'UNION ST.', 582, 256, 13, { caps: true });
      cut(ctx, polyP([[526, 274], [424, 274], [410, 288], [424, 302], [526, 302]]), K.sheet, { margin: 2, line: 1.4 });
      words(ctx, 'CARLETON ST.', 470, 294, 13, { caps: true });
      const hop = Math.abs(Math.sin(t * Math.PI));
      ctx.save(); ctx.fillStyle = 'rgba(52,36,18,.18)'; ctx.beginPath(); ctx.ellipse(300, 374, 70 - hop * 14, 8, 0, 0, TAU); ctx.fill(); ctx.restore();
      cabinet(ctx, 300, 372, { s: 1.25, hop, lean: Math.sin(t * Math.PI) * 0.04, look: 1 });
      finish(ctx);
    },
  },

  // page 1: 5 April 1842. Dr. Gesner fills his cabinet
  gesner: {
    len: 9, idle: true, still: 9,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 43); floor(ctx, 392);
      cut(ctx, rectP(26, 330, 110, 12), K.wood, { margin: 2 });
      for (const lx of [34, 120]) cut(ctx, rectP(lx, 342, 8, 50), K.woodD, { margin: 2 });
      rock(ctx, 50, 322, 10, ROCKS[1], 3); crystal(ctx, 80, 324, 9); fossil(ctx, 112, 320, 10);
      const landed = Math.max(0, Math.min(9, Math.floor((T - 1.2) / 0.8) + 1));
      const sway = Math.sin(t * 1.4) * 0.025 * seg(T, 8, 8.6);
      const cs = 1.2, cx = 440, cy = 392;
      cabinet(ctx, cx, cy, { s: cs, fill: landed, lean: sway, look: -1 });
      const i = Math.floor((T - 0.6) / 0.8), p = T - 0.6 - i * 0.8, throwing = i >= 0 && i < 9;
      const o = { s: 1.3, kind: 'scholar', face: 1, arm: throwing ? lerp(-0.5, -1.7, Math.sin(clamp01(p / 0.8) * Math.PI)) : -0.3 + Math.sin(t * 1.4) * 0.05 };
      person(ctx, 210, 392, o);
      if (throwing && p < 0.6) {
        const [hx, hy] = handAt(210, 392, o), [sx, sy] = CAB_SPOTS[i];
        const u = ease(p / 0.6), tx = cx + sx * cs, ty = cy + sy * cs;
        cabFind(ctx, i, lerp(hx, tx, u), lerp(hy, ty, u) - Math.sin(u * Math.PI) * 60, lerp(8, 9.6, u));
      }
      const d = seg(T, 7.9, 8.7);
      if (d > 0) {
        ctx.save(); ctx.globalAlpha = Math.min(1, d * 3); ctx.translate(200, 96); ctx.rotate(-0.03);
        cut(ctx, rectP(-120, -40, 240, 74), K.sheet, { margin: 3 });
        writeIn(ctx, '5 April 1842', 0, -2, 28, d);
        words(ctx, 'Gesner’s Museum, Saint John', 0, 24, 14, { a: seg(T, 8.4, 8.8) });
        ctx.restore();
      }
      finish(ctx);
    },
  },

  // page 2: 1843. The people he owed take the cabinet away
  creditors: {
    len: 9, idle: true, still: 3.2,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 47, ['rgba(63,107,139,.16)', 'rgba(43,52,72,.12)']); floor(ctx, 392);
      const comeIn = ease(seg(T, 0.2, 2.2)), goOut = seg(T, 4.0, 7.6);
      const walkingIn = T > 0.2 && T < 2.2, walkingOut = goOut > 0 && goOut < 1;
      const face = T < 3.7 ? -1 : 1;
      const m1x = lerp(700, 492, comeIn) + goOut * 380, m2x = lerp(780, 574, comeIn) + goOut * 380;
      const show = seg(T, 2.3, 2.7) * (1 - seg(T, 3.4, 3.7));
      const coat = '#2b2b33';
      const o2 = { s: 1.25, kind: 'scholar', coat, hair: '#2b2420', face, walking: walkingIn || walkingOut, walk: T * 9 + 1 };
      person(ctx, m2x, 392, o2);
      const o1 = { s: 1.25, kind: 'scholar', coat, hair: '#3b2a1e', face, walking: walkingIn || walkingOut, walk: T * 9, arm: show > 0 ? -1.7 * show : undefined };
      person(ctx, m1x, 392, o1);
      // the cabinet follows them, sadly
      const h = hopAlong(T, 4.3, 7.9, 330, 330 + 380, 7);
      cabinet(ctx, h.x, 392, { s: 1.05, hop: h.hop * 0.6, sad: T > 2.5, look: T > 4 ? -1 : 1 });
      if (show > 0) {
        const [hx, hy] = handAt(m1x, 392, o1);
        ctx.save(); ctx.globalAlpha = show; ctx.translate(hx - 14, hy - 20); ctx.rotate(-0.08);
        cut(ctx, rectP(-34, -24, 68, 48), K.sheet, { margin: 2, line: 1.3 }); words(ctx, 'I.O.U.', 0, 0, 16, { caps: true }); scribble(ctx, -24, 18, 13, 1, 77);
        ctx.restore();
      }
      // Dr. Gesner reaches after it
      const reach = seg(T, 4.2, 5.0) * (1 - seg(T, 7.6, 8.6));
      person(ctx, 140, 392, { s: 1.25, kind: 'scholar', face: 1, arm: lerp(-0.1, -1.4, ease(reach)), arm2: 0.15 });
      words(ctx, '1843', 120, 96, 32, { caps: true, a: seg(T, 0.4, 1.0) });
      finish(ctx);
    },
  },

  // page 3: 1846. The cabinet goes to the Mechanics' Institute on Carleton Street, next to the Stone Church
  institute: {
    len: 9, idle: true, still: 8.6,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 53, ['rgba(209,161,75,.18)', 'rgba(63,107,139,.14)']);
      floor(ctx, 392, 'rgba(122,82,51,.2)');
      stoneChurch(ctx, 412, 392);
      const glow = seg(T, 4.8, 6.0) * 0.7;
      institute(ctx, 250, 392, { glow });
      words(ctx, '1846', 62, 70, 30, { caps: true, a: seg(T, 0.2, 0.8) });
      words(ctx, 'Carleton Street', 62, 94, 15, { a: seg(T, 0.6, 1.2) });
      // the cabinet hops up to the door and goes in
      const h = hopAlong(T, 0.4, 4.0, -60, 250, 8), inside = seg(T, 4.0, 4.7);
      if (inside < 1) cabinet(ctx, h.x, 380 - inside * 6, { s: 0.48 * (1 - inside * 0.3), hop: h.hop, a: 1 - inside, look: 1 });
      // visitors go in after it
      for (const [k, kind, o] of [[0, 'scholar', {}], [1, 'pupil', { cap: true, coat: '#3f6b8b' }], [2, 'pupil', { bow: true, coat: '#7a4a6a', hair: '#a8743c' }]]) {
        const u = seg(T, 5.0 + k * 0.9, 7.6 + k * 0.4);
        if (u <= 0 || u >= 1) continue;
        const x = lerp(-30, 250, u), a = 1 - seg(u, 0.9, 1);
        ctx.save(); ctx.globalAlpha = a;
        person(ctx, x, 392, { s: kind === 'pupil' ? 0.42 : 0.55, kind, face: 1, walking: true, walk: T * 9 + k, ...o });
        ctx.restore();
      }
      finish(ctx);
    },
  },

  // page 4: 1890. The Natural History Society takes it in, and it meets its new friends
  society: {
    len: 9, idle: true, still: 8.6,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 59, ['rgba(124,148,80,.18)', 'rgba(209,161,75,.18)']); wall(ctx, 392); floor(ctx, 392);
      const b = seg(T, 0.1, 0.7);
      ctx.save(); ctx.globalAlpha = b;
      cut(ctx, polyP([[150, 54], [490, 54], [474, 76], [490, 98], [150, 98], [166, 76]]), K.sheet, { margin: 2.5 });
      words(ctx, 'The Natural History Society', 320, 76, 17); words(ctx, '1890', 320, 94, 15, { caps: true });
      ctx.restore();
      const party = ease(seg(T, 6.4, 7.0)), jump = Math.sin(seg(T, 6.4, 7.2) * Math.PI);
      const idle = (ph) => Math.sin(t * 1.5 + ph) * 0.02;
      // the friends: a bird under glass, a tray of shells, a press of ferns, a bundle of old papers
      const friends = [
        { from: -80, to: 160, at: 0.6, draw: (x, h) => { ctx.save(); ctx.translate(x, 392 - h * 16); ctx.scale(1.3, 1.3); dome(ctx, 0, -8, 1.1); feet(ctx, 0, 0, 22); ctx.restore(); } },
        { from: 720, to: 478, at: 1.9, draw: (x, h) => { ctx.save(); ctx.translate(x, 392 - h * 16); ctx.scale(1.3, 1.3); feet(ctx, 0, 0, 20); cut(ctx, rectP(-36, -34, 72, 26), K.wood, { margin: 2 }); shell(ctx, -18, -36, 10); shell(ctx, 4, -36, 9); shell(ctx, 24, -36, 8); eyes(ctx, 0, -21, 9, -1); ctx.restore(); } },
        { from: -80, to: 64, at: 3.2, draw: (x, h) => { ctx.save(); ctx.translate(x, 392 - h * 16); ctx.scale(1.3, 1.3); feet(ctx, 0, 0, 18); cut(ctx, rectP(-30, -62, 60, 54), K.manila, { margin: 2 }); for (let k = 0; k < 4; k++) stroke(ctx, [[-4 + k * 4, -62], [-14 + k * 8, -86 + k * 3]], 2, '#4f6b3a'); for (let k = 0; k < 6; k++) stroke(ctx, [[-8 + k, -66 - k * 3], [-16 + k * 3, -70 - k * 3]], 1.6, '#4f6b3a'); eyes(ctx, 0, -38, 10, 1); ctx.restore(); } },
        { from: 720, to: 574, at: 4.5, draw: (x, h) => { ctx.save(); ctx.translate(x, 392 - h * 16); ctx.scale(1.3, 1.3); feet(ctx, 0, 0, 18); for (let k = 0; k < 4; k++) cut(ctx, rectP(-28 + (k % 2) * 3, -20 - k * 12, 56, 12), K.sheet, { margin: 1.5, line: 1.1, shadow: k === 0 }); stroke(ctx, [[0, -68], [0, -8]], 3, K.red); stroke(ctx, [[-29, -40], [29, -40]], 3, K.red); eyes(ctx, -12, -54, 6, -1); ctx.restore(); } },
      ];
      for (const f of friends) {
        const h = hopAlong(T, f.at, f.at + 1.4, f.from, f.to, 3);
        f.draw(h.x, h.hop * 0.7 + jump * 0.8);
      }
      const near = friends.reduce((a, f) => (T > f.at && T < f.at + 1.6 ? Math.sign(f.to - 320) : a), 0);
      cabinet(ctx, 320, 392, { s: 1.0, hop: jump * 0.8, lean: idle(0) * party, look: near });
      finish(ctx);
    },
  },

  // page 5: 1906. Everything moves to Union Street on a wagon
  union: {
    len: 9, idle: true, still: 8.8,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 61, ['rgba(63,107,139,.15)', 'rgba(209,161,75,.2)']);
      floor(ctx, 392, 'rgba(122,82,51,.2)');
      const door = seg(T, 4.4, 5.0), glow = seg(T, 7.4, 8.4) * 0.7;
      unionMuseum(ctx, 404, 392, { door, glow });
      words(ctx, '1906', 70, 70, 30, { caps: true, a: seg(T, 0.2, 0.8) });
      words(ctx, 'Union Street', 70, 94, 15, { a: seg(T, 0.6, 1.2) });
      const drive = ease(seg(T, 0.2, 4.4)), moving = T > 0.2 && T < 4.4;
      const hx = lerp(-120, 300, drive), wx = hx - 128;
      // what rides on the wagon: the bird and the papers stay; the cabinet hops off and goes in
      wagon(ctx, wx, 392, drive * 9);
      dome(ctx, wx - 44, 334, 0.6);
      ctx.save(); ctx.translate(wx + 38, 334); for (let k = 0; k < 3; k++) cut(ctx, rectP(-18, -9 - k * 8, 36, 8), K.sheet, { margin: 1, line: 1, shadow: false }); stroke(ctx, [[0, -33], [0, -1]], 2, K.red); ctx.restore();
      horse(ctx, hx, 392, T * 7, moving);
      const off = seg(T, 5.0, 7.4), inside = seg(T, 7.0, 7.6);
      if (inside < 1) {
        const x = off > 0 ? lerp(wx, 514, off) : wx, y = off > 0 ? lerp(334, 392, ease(off)) : 334;
        const hop = off > 0 && off < 1 ? Math.abs(Math.sin(off * 4 * Math.PI)) : 0;
        cabinet(ctx, x, y - (off > 0 ? 0 : 0), { s: 0.42 * (1 - inside * 0.3), hop, a: 1 - inside, look: 1, lean: off === 0 ? Math.sin(T * 5) * 0.03 * (moving ? 1 : 0) : 0 });
      }
      finish(ctx);
    },
  },

  // the last page: the old Mechanics' Institute in the evening, now the Nickel. Halley's comet is in the sky (May 1910)
  nickel: {
    len: 9, idle: true, still: 9,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 67, ['rgba(43,52,72,.25)', 'rgba(63,107,139,.2)']);
      night(ctx, 0.5);
      // the comet, low over the church
      ctx.save(); const cg = ctx.createLinearGradient(560, 70, 470, 130); cg.addColorStop(0, 'rgba(255,246,220,.9)'); cg.addColorStop(1, 'rgba(255,246,220,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(560, 66); ctx.lineTo(462, 136); ctx.lineTo(474, 140); ctx.lineTo(564, 74); ctx.closePath(); ctx.fill(); ctx.restore();
      cut(ctx, circP(562, 70, 4), '#fff6dc', { margin: 1, line: 0.8, shadow: false });
      for (const [sx, sy] of [[60, 50], [140, 120], [330, 40], [420, 90], [610, 150]]) { ctx.save(); ctx.fillStyle = '#e8dcbc'; ctx.beginPath(); ctx.arc(sx, sy, 1.4, 0, TAU); ctx.fill(); ctx.restore(); }
      floor(ctx, 392, 'rgba(20,20,30,.3)');
      stoneChurch(ctx, 412, 392, { dark: true });
      institute(ctx, 250, 392, { glow: 0.9, sign: true });
      // a poster by the door, and a gas lamp
      cut(ctx, rectP(96, 360, 4, 32), K.woodD, { margin: 1, line: 1 });
      cut(ctx, rectP(70, 300, 56, 62), K.sheet, { margin: 2, line: 1.3 });
      words(ctx, 'PICTURES', 98, 320, 8, { caps: true }); words(ctx, 'TO-NIGHT', 98, 334, 8, { caps: true }); words(ctx, '5¢', 99, 354, 14, { caps: true, c: K.red });
      lampGlow(ctx, 40, 250, 110, 1);
      cut(ctx, rectP(37, 256, 6, 136), K.ink, { margin: 1.5, line: 1 });
      cut(ctx, polyP([[28, 256], [52, 256], [46, 232], [34, 232]]), '#ffd58a', { margin: 1.5, line: 1.2 });
      // people going in
      for (const [k, kind, o] of [[0, 'scholar', { coat: '#3a3d52' }], [1, 'pupil', { bow: true, coat: '#7a4a6a', hair: '#a8743c' }], [2, 'pupil', { cap: true, coat: '#3f6b8b' }], [3, 'archivist', {}]]) {
        const u = seg(T, 0.3 + k * 1.1, 3.6 + k * 1.1);
        if (u <= 0 || u >= 1) continue;
        ctx.save(); ctx.globalAlpha = 1 - seg(u, 0.9, 1);
        person(ctx, lerp(-30, 250, u), 392, { s: kind === 'pupil' ? 0.42 : 0.55, kind, face: 1, walking: true, walk: T * 9 + k, ...o });
        ctx.restore();
      }
      const e = ease(seg(T, 7.0, 8.4));
      if (e > 0) {
        ctx.save(); ctx.globalAlpha = e;
        cut(ctx, rectP(30, 60, 200, 64), K.sheet, { margin: 3 });
        words(ctx, 'The End', 130, 102, 36); stroke(ctx, [[54, 112], [206, 112]], 1.2, K.red);
        ctx.restore();
      }
      finish(ctx);
    },
  },

  // ===== book 3: What Is a Museum For?

  // the cover: a bird under glass, its label, and two pupils looking
  museumCover: {
    len: 8, loop: true, still: 2,
    draw(ctx, t) {
      ground(ctx, 71); wall(ctx, 392); floor(ctx, 392);
      cut(ctx, rectP(270, 270, 100, 122), K.wood, { margin: 2.5 });
      cut(ctx, rectP(262, 262, 116, 12), K.woodD, { margin: 2 });
      dome(ctx, 320, 262, 1.5);
      card(ctx, 320, 330, 70, 34, Math.sin(t * 0.8) * 0.03, 3);
      person(ctx, 180, 392, { s: 0.9, kind: 'pupil', cap: true, coat: '#3f6b8b', face: 1, arm: -1.9 + Math.sin(t * 1.6) * 0.1 });
      person(ctx, 470, 392, { s: 0.85, kind: 'pupil', bow: true, coat: '#7a4a6a', hair: '#a8743c', face: -1, arm: -0.3 + Math.sin(t * 1.2) * 0.05 });
      words(ctx, '?', 320, 120 + Math.sin(t * 1.6) * 5, 70, { c: K.red });
      finish(ctx);
    },
  },

  // page 1: things that tell a story fly into the museum, one to each window
  house: {
    len: 9, idle: true, still: 9,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 73); floor(ctx, 392, 'rgba(122,82,51,.2)');
      const glow = seg(T, 7.2, 8.4) * 0.6, bx = 210;
      unionMuseum(ctx, bx, 392, { glow, door: glow });
      const items = [
        { name: 'a rock', from: [40, 140], draw: (s) => rock(ctx, 0, 0, 26 * s, ROCKS[2], 4) },
        { name: 'a bird', from: [600, 120], draw: (s) => bird(ctx, 0, 18 * s, 1.3 * s) },
        { name: 'a lamp', from: [40, 300], draw: (s) => kerosene(ctx, 0, 38 * s, 1.0 * s) },
        { name: 'a map', from: [600, 300], draw: (s) => { cut(ctx, rectP(-34 * s, -24 * s, 68 * s, 48 * s), K.sheet, { margin: 2, line: 1.2 }); cut(ctx, P2((p) => { p.moveTo(-34 * s, -24 * s); p.lineTo(-4 * s, -24 * s); p.quadraticCurveTo(-14 * s, -4 * s, 2 * s, 4 * s); p.quadraticCurveTo(10 * s, 14 * s, 0, 24 * s); p.lineTo(-34 * s, 24 * s); p.closePath(); }), K.sea, { margin: 0, line: 1.1, shadow: false }); } },
        { name: 'a letter', from: [320, 40], draw: (s) => envelope(ctx, 0, 0, 64 * s, 42 * s, 0) },
      ];
      items.forEach((it, i) => {
        const a = 0.4 + i * 1.3, u = ease(seg(T, a, a + 1.1)), shown = T >= a;
        if (!shown) return;
        const [wx, wy] = UNION_WINDOWS[i], tx = bx + wx + 16, ty = 392 + wy + 24;
        const x = lerp(it.from[0], tx, u), y = lerp(it.from[1], ty, u) - Math.sin(u * Math.PI) * 50;
        const s = lerp(1, 0.42, u);
        ctx.save(); ctx.translate(x, y); ctx.globalAlpha = seg(T, a, a + 0.2); it.draw(s); ctx.restore();
        const la = seg(T, a, a + 0.2) * (1 - seg(T, a + 0.9, a + 1.1));
        if (la > 0) words(ctx, it.name, it.from[0] + (it.from[0] < 320 ? 30 : -30), it.from[1] + 52, 18, { a: la });
      });
      finish(ctx);
    },
  },

  // page 2: keeping things safe. The blind comes down against the sun, and a moth is shooed away
  safe: {
    len: 9, idle: true, still: 8.8,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 79); wall(ctx, 392); floor(ctx, 392);
      // the window, and the sunbeam it lets in
      const blind = ease(seg(T, 0.8, 2.4));
      cut(ctx, rectP(50, 90, 130, 170), '#bcd3dc', { margin: 2.5 });
      stroke(ctx, [[115, 90], [115, 260]], 3, K.woodD); stroke(ctx, [[50, 175], [180, 175]], 3, K.woodD);
      cut(ctx, rectP(50, 90, 130, 8 + blind * 160), '#d8c08a', { margin: 1.5, line: 1.2, shadow: false });
      cut(ctx, rectP(108, 96 + blind * 160, 14, 6), K.woodD, { margin: 1, line: 1, shadow: false });
      ctx.save(); ctx.globalAlpha = 0.35 * (1 - blind); ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.moveTo(60, 260); ctx.lineTo(180, 260); ctx.lineTo(520, 392); ctx.lineTo(330, 392); ctx.closePath(); ctx.fill(); ctx.restore();
      // the bird under glass
      cut(ctx, rectP(420, 300, 90, 92), K.wood, { margin: 2.5 }); cut(ctx, rectP(412, 292, 106, 10), K.woodD, { margin: 2 });
      dome(ctx, 465, 292, 1.35);
      // the archivist pulls the blind, then shoos the moth
      const turn = T > 3.2, shoo = Math.sin(seg(T, 4.6, 6.0) * Math.PI * 3) * seg(T, 4.6, 4.8) * (1 - seg(T, 5.8, 6.0));
      const pull = Math.sin(seg(T, 0.6, 2.6) * Math.PI);
      const raise = seg(T, 3.6, 4.6) * (1 - seg(T, 6.4, 7.2));
      person(ctx, 290, 392, { s: 1.2, face: turn ? 1 : -1, arm: turn ? -0.1 - 1.5 * raise + shoo * 0.5 : -0.2 - pull * 2.0 });
      // the moth: flutters in, bumps the glass, flies away
      if (T > 3.0 && T < 8.4) {
        let x, y;
        if (T < 5.0) { const u = seg(T, 3.0, 5.0); x = lerp(660, 476, u); y = lerp(80, 186, u) + Math.sin(T * 5) * 10; }
        else { const u = ease(seg(T, 5.0, 8.4)); x = lerp(476, 680, u) + Math.sin(u * 5) * 20; y = lerp(186, 40, u) + Math.sin(T * 5) * 8; }
        moth(ctx, x, y, T, 1.1);
      }
      if (T > 4.9 && T < 5.5) words(ctx, 'tap!', 520, 176, 16, { a: 1 - seg(T, 5.2, 5.5) });
      finish(ctx);
    },
  },

  // page 3: a number on the crystal, and the same number in the big book
  number: {
    len: 9, idle: true, still: 9,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 83); wall(ctx, 360);
      cut(ctx, rectP(0, 360, SW, 80), K.wood, { margin: 0, line: 1.4 });
      // the amethyst, with a little white patch for its number
      crystal(ctx, 150, 300, 56);
      const patch = seg(T, 0.4, 0.8);
      ctx.save(); ctx.globalAlpha = patch; cut(ctx, rectP(116, 300, 70, 30), K.sheet, { margin: 1, line: 1.1 }); ctx.restore();
      const n1 = seg(T, 1.0, 2.2);
      writeIn(ctx, 'No. 47', 151, 322, 20, n1);
      // the register: old entries, then the new one
      ctx.save(); ctx.translate(410, 260); ctx.rotate(-0.02);
      cut(ctx, rectP(-176, -110, 352, 200), '#6e2b22', { margin: 2.5 });
      cut(ctx, rectP(-168, -104, 166, 188), K.sheet, { margin: 0, line: 1.1, shadow: false });
      cut(ctx, rectP(2, -104, 166, 188), K.sheet, { margin: 0, line: 1.1, shadow: false });
      words(ctx, 'REGISTER', -85, -76, 18, { caps: true }); words(ctx, 'of the Collection', -85, -54, 14);
      for (let k = 0; k < 3; k++) scribble(ctx, -150, -20 - k * 16, -20 + k * 18, 1, 300 + k);
      for (let k = 0; k < 8; k++) stroke(ctx, [[12, -80 + k * 20], [160, -80 + k * 20]], 0.8, K.sea, 0.6);
      words(ctx, '45 · a fossil fern', 16, -86, 15, { align: 'left' });
      words(ctx, '46 · an agate', 16, -66, 15, { align: 'left' });
      const line = '47 · an amethyst', n2 = seg(T, 3.0, 4.8);
      writeIn(ctx, line, 16, -46, 15, n2, { align: 'left' });
      ctx.restore();
      // the pen, wherever the writing is
      let tip = null;
      if (n1 > 0 && n1 < 1) { const w = textWidth(ctx, 'No. 47', 20); tip = [151 - w / 2 + w * n1, 320]; }
      else if (n2 > 0 && n2 < 1) { const w = textWidth(ctx, line, 15); tip = [410 + 16 + w * n2, 260 - 48]; }
      if (tip) penAt(ctx, tip[0], tip[1] + Math.sin(T * 20) * 1.5);
      else if (T > 4.8) penAt(ctx, 560 + Math.sin(t * 1.2) * 2, 380);
      const m = seg(T, 5.4, 6.0);
      if (m > 0) { stroke(ctx, [[186, 312], [424, 216]], 1.4, K.red, m * 0.7); words(ctx, 'the same number', 150, 196, 17, { a: m, c: K.red }); }
      finish(ctx);
    },
  },

  // page 4: pupils come to look at the real thing
  show: {
    len: 9, idle: true, still: 8.6,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 89); wall(ctx, 392); floor(ctx, 392);
      showCase(ctx, 250, 392, 220, () => {
        rock(ctx, 290, 300, 14, ROCKS[1], 8); crystal(ctx, 350, 302, 14); fossil(ctx, 410, 298, 13);
        card(ctx, 290, 318, 34, 12, 0, 1); card(ctx, 350, 318, 34, 12, 0, 1); card(ctx, 410, 318, 34, 12, 0, 1);
      });
      cut(ctx, rectP(520, 300, 80, 92), K.wood, { margin: 2.5 }); cut(ctx, rectP(512, 292, 96, 10), K.woodD, { margin: 2 });
      dome(ctx, 560, 292, 1.2);
      const a = ease(seg(T, 0.3, 3.0)), b = ease(seg(T, 0.9, 3.8));
      const point = seg(T, 3.8, 4.4);
      person(ctx, lerp(-40, 120, b), 392, { s: 0.85, kind: 'pupil', bow: true, coat: '#7a4a6a', hair: '#a8743c', face: 1, walking: T > 0.9 && T < 3.8, walk: T * 8 + 1, arm: T > 3.8 ? -0.5 + Math.sin(t * 1.3) * 0.05 : undefined });
      person(ctx, lerp(-40, 200, a), 392, { s: 0.9, kind: 'pupil', cap: true, coat: '#3f6b8b', face: 1, walking: T > 0.3 && T < 3.0, walk: T * 8, arm: T > 3.8 ? lerp(-0.1, -2.0, ease(point)) + Math.sin(t * 1.6) * 0.06 : undefined });
      const ex = seg(T, 4.4, 4.9);
      if (ex > 0) words(ctx, '!', 214, 200 - ex * 10, 52, { a: ex, c: K.red });
      finish(ctx);
    },
  },

  // page 5: the label answers four questions
  label: {
    len: 11, idle: true, still: 11,
    draw(ctx, t) {
      const T = Math.min(t, 11);
      ground(ctx, 97); wall(ctx, 392); floor(ctx, 392);
      cut(ctx, rectP(90, 300, 100, 92), K.wood, { margin: 2.5 }); cut(ctx, rectP(82, 292, 116, 10), K.woodD, { margin: 2 });
      crystal(ctx, 140, 270, 34 + Math.sin(t * 1.2) * 0.6);
      stroke(ctx, [[190, 296], [252, 240]], 1.2, K.ink, 0.5);
      ctx.save(); ctx.translate(424, 220); ctx.rotate(0.015);
      cut(ctx, rectP(-180, -150, 360, 300), K.sheet, { margin: 3 });
      pin(ctx, 0, -140);
      const rows = [['WHAT?', 'an amethyst'], ['WHO?', 'collected by Dr. Gesner'], ['WHERE?', 'Nova Scotia'], ['WHEN?', 'by 1842']];
      rows.forEach(([q, ans], k) => {
        const a = 0.6 + k * 2.3, y = -96 + k * 66;
        const qa = seg(T, a, a + 0.3);
        if (qa <= 0) return;
        ctx.save(); ctx.globalAlpha = qa; ctx.translate(-104, y); ctx.scale(1.4 - 0.4 * ease(qa), 1.4 - 0.4 * ease(qa));
        words(ctx, q, 0, 0, 18, { caps: true, c: K.red }); ctx.restore();
        writeIn(ctx, ans, -40, y, 21, seg(T, a + 0.5, a + 1.6), { align: 'left' });
        if (k < 3) stroke(ctx, [[-160, y + 30], [160, y + 30]], 0.8, K.ink, 0.25 * qa);
      });
      ctx.restore();
      finish(ctx);
    },
  },

  // page 6: the label blows away, and nobody knows what the old key is
  mystery: {
    len: 9, idle: true, still: 8.6,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 101, ['rgba(63,107,139,.16)', 'rgba(43,52,72,.14)']); wall(ctx, 392); floor(ctx, 392);
      cut(ctx, rectP(200, 300, 110, 92), K.wood, { margin: 2.5 }); cut(ctx, rectP(192, 292, 126, 10), K.woodD, { margin: 2 });
      // an old iron key
      ctx.save(); ctx.translate(255, 262); ctx.rotate(-0.12);
      cut(ctx, circP(-40, 0, 16), '#5a5a5e', { margin: 2.5 }); cut(ctx, circP(-40, 0, 7), K.page, { margin: 0, line: 1.2, shadow: false });
      cut(ctx, rectP(-26, -4, 76, 8), '#5a5a5e', { margin: 2.5 });
      cut(ctx, polyP([[34, 4], [50, 4], [50, 20], [44, 20], [44, 12], [38, 12], [38, 18], [34, 18]]), '#5a5a5e', { margin: 2 });
      ctx.restore();
      // the breeze, and the label it takes
      const gust = seg(T, 1.2, 4.2);
      if (gust > 0 && gust < 1) for (let k = 0; k < 3; k++) { const x0 = lerp(40, 520, gust) - k * 40, y = 220 + k * 34; const pts = []; for (let i = 0; i < 8; i++) pts.push([x0 + i * 12, y + Math.sin(i * 0.9 + T * 4) * 4]); stroke(ctx, pts, 1.4, K.seaD, 0.5 * Math.sin(gust * Math.PI)); }
      const fly = ease(seg(T, 1.8, 4.6));
      if (fly < 1) {
        const x = lerp(255, 700, fly), y = lerp(306, 120, fly) + Math.sin(fly * 9) * 20;
        ctx.save(); ctx.globalAlpha = 1 - seg(fly, 0.85, 1);
        card(ctx, x, y, 60, 28, fly * 7, 2);
        ctx.restore();
      }
      // a pupil comes to look, and nobody knows
      const walk = ease(seg(T, 3.6, 5.6)), puzzled = seg(T, 5.8, 6.4);
      person(ctx, lerp(700, 430, walk), 392, { s: 0.9, kind: 'pupil', cap: true, coat: '#3f6b8b', face: -1, walking: T > 3.6 && T < 5.6, walk: T * 8, arm: lerp(-0.1, -2.75, ease(puzzled)) + Math.sin(t * 7) * 0.08 * puzzled * (T < 8 ? 1 : 0) });
      for (const [k, x, y] of [[0, 230, 180], [1, 296, 150], [2, 400, 170]]) {
        const q = seg(T, 6.2 + k * 0.5, 6.6 + k * 0.5);
        if (q > 0) words(ctx, '?', x, y + Math.sin(t * 1.5 + k) * 4, 34 + k * 6, { a: q });
      }
      finish(ctx);
    },
  },

  // the last page: keep it, show it, label it
  museumEnd: {
    len: 9, idle: true, still: 9,
    draw(ctx, t) {
      const T = Math.min(t, 9);
      ground(ctx, 107, ['rgba(209,161,75,.2)', 'rgba(63,107,139,.16)']); wall(ctx, 392); floor(ctx, 392);
      // keep: boxes on a shelf
      shelfUnit(ctx, 40, 230, 140, 162, [300, 382]);
      box(ctx, 56, 236, 50, 64, 'A'); box(ctx, 116, 236, 50, 64, 'B'); box(ctx, 56, 318, 50, 64, null); box(ctx, 116, 318, 50, 64, null);
      // show: a bird under glass
      cut(ctx, rectP(276, 300, 90, 92), K.wood, { margin: 2.5 }); cut(ctx, rectP(268, 292, 106, 10), K.woodD, { margin: 2 });
      dome(ctx, 321, 292, 1.3);
      // label: the card
      ctx.save(); ctx.translate(520, 310); ctx.rotate(0.03);
      cut(ctx, rectP(-70, -60, 140, 120), K.sheet, { margin: 3 }); pin(ctx, 0, -52);
      words(ctx, 'WHAT · WHO', 0, -24, 13, { caps: true, c: K.red }); words(ctx, 'WHERE · WHEN', 0, -6, 13, { caps: true, c: K.red });
      for (let k = 0; k < 3; k++) scribble(ctx, -54, 54 - (k === 2 ? 40 : 0), 14 + k * 14, 1, 400 + k);
      ctx.restore();
      for (const [k, w, x] of [[0, 'Keep it.', 110], [1, 'Show it.', 321], [2, 'Label it.', 520]]) {
        const a = seg(T, 0.6 + k * 1.3, 1.2 + k * 1.3);
        if (a > 0) words(ctx, w, x, 200 - (1 - ease(a)) * 14 + Math.sin(t * 1.2 + k) * 2, 30, { a });
      }
      const e = ease(seg(T, 5.4, 7.0));
      if (e > 0) {
        ctx.save(); ctx.globalAlpha = e;
        cut(ctx, rectP(220, 50, 200, 70), K.sheet, { margin: 3 });
        words(ctx, 'The End', 320, 96, 38); stroke(ctx, [[244, 106], [396, 106]], 1.2, K.red);
        ctx.restore();
      }
      finish(ctx);
    },
  },

  // =========================================================================
  // BOOK 4: Was He There? (Primary & Secondary in plain Grade 4 terms)
  // =========================================================================
  thereCover: {
    len: 8, loop: true, still: 2,
    draw(ctx, t) {
      ground(ctx, 113, ['rgba(63,107,139,.22)', 'rgba(209,161,75,.2)']);
      // a harbour horizon with a tall ship and an open diary
      cut(ctx, rectP(0, 290, SW, 150), K.sea, { margin: 0, line: 0, shadow: false });
      for (let i = 0; i < 4; i++) stroke(ctx, [[40 + i * 150, 330 + (i % 2) * 18], [130 + i * 150, 330 + (i % 2) * 18]], 1.6, K.sheet, 0.45);
      // tall ship swaying gently
      const sway = Math.sin(t * 1.1) * 0.04;
      ctx.save(); ctx.translate(450, 296); ctx.rotate(sway);
      cut(ctx, polyP([[-76, -10], [74, -10], [54, 24], [-58, 24]]), K.woodD, { margin: 2.5 });
      stroke(ctx, [[-10, -10], [-10, -135]], 4, K.woodD); stroke(ctx, [[32, -10], [32, -110]], 3.5, K.woodD);
      cut(ctx, polyP([[-10, -128], [-64, -30], [-10, -34]]), K.sheet, { margin: 2 });
      cut(ctx, polyP([[32, -104], [-6, -28], [32, -32]]), K.sheet, { margin: 2 });
      cut(ctx, polyP([[32, -98], [76, -24], [32, -26]]), K.sheet, { margin: 2 });
      ctx.restore();
      // Ben on the wharf watching
      cut(ctx, rectP(0, 316, 250, 124), K.wood, { margin: 2.5 });
      person(ctx, 130, 326, { s: 0.92, kind: 'pupil', cap: true, coat: '#3f6b8b', face: 1, arm: -1.1 + Math.sin(t * 1.4) * 0.1 });
      // title banner
      cut(ctx, rectP(44, 34, 340, 108), K.sheet, { margin: 3.5 });
      words(ctx, 'Was He There?', 214, 92, 36);
      words(ctx, 'PRIMARY & SECONDARY', 214, 122, 14, { caps: true, c: K.red });
      finish(ctx);
    },
  },
  thereSaw: {
    len: 8, idle: true, still: 6,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 117, ['rgba(111,151,173,.25)', 'rgba(209,161,75,.16)']);
      cut(ctx, rectP(0, 286, SW, 154), K.sea, { margin: 0, line: 0, shadow: false });
      const sx = lerp(690, 445, ease(seg(T, 0.3, 4.2)));
      ctx.save(); ctx.translate(sx, 294 + Math.sin(t * 1.8) * 3);
      cut(ctx, polyP([[-80, -8], [78, -8], [58, 26], [-62, 26]]), K.woodD, { margin: 2.5 });
      stroke(ctx, [[-12, -8], [-12, -142]], 4.5, K.woodD); stroke(ctx, [[34, -8], [34, -116]], 3.5, K.woodD);
      cut(ctx, polyP([[-12, -134], [-68, -30], [-12, -34]]), K.sheet, { margin: 2 });
      cut(ctx, polyP([[34, -108], [-6, -28], [34, -32]]), K.sheet, { margin: 2 });
      cut(ctx, polyP([[34, -100], [80, -24], [34, -26]]), K.sheet, { margin: 2 });
      ctx.restore();
      // wharf and Ben pointing in wonder
      cut(ctx, rectP(0, 320, 270, 120), K.wood, { margin: 2.5 });
      person(ctx, 160, 330, { s: 1.0, kind: 'pupil', cap: true, coat: '#3f6b8b', face: 1, arm: lerp(-0.2, -1.35, ease(seg(T, 1.4, 3.0))) + Math.sin(t * 2) * 0.05 });
      if (seg(T, 2.2, 2.8) > 0) {
        cut(ctx, rectP(184, 86, 176, 48), K.sheet, { margin: 2 });
        words(ctx, 'I saw it myself!', 272, 118, 20, { c: K.red });
      }
      finish(ctx);
    },
  },
  therePrimary: {
    len: 8, idle: true, still: 6.5,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 121, ['rgba(209,161,75,.24)', 'rgba(63,107,139,.14)']); wall(ctx, 392); floor(ctx, 392);
      lampGlow(ctx, 140, 140, 210);
      cut(ctx, rectP(80, 286, 260, 106), K.wood, { margin: 2.5 });
      person(ctx, 165, 392, { s: 0.94, kind: 'pupil', cap: true, coat: '#3f6b8b', face: 1, arm: -0.9 + Math.sin(t * 6) * 0.08 * (T < 4 ? 1 : 0) });
      // big open diary with a sketch of the ship
      ctx.save(); ctx.translate(456, 232); ctx.rotate(0.03);
      cut(ctx, rectP(-132, -110, 264, 220), K.woodD, { margin: 3 });
      cut(ctx, rectP(-122, -100, 120, 200), K.sheet, { margin: 0, line: 1.2, shadow: false });
      cut(ctx, rectP(2, -100, 120, 200), K.sheet, { margin: 0, line: 1.2, shadow: false });
      words(ctx, 'Ben’s Diary', -62, -70, 18);
      // tiny drawn ship
      stroke(ctx, [[-98, 20], [-26, 20], [-36, 36], [-88, 36], [-98, 20]], 2, K.ink);
      stroke(ctx, [[-62, 20], [-62, -32], [-90, 12], [-62, 12]], 1.8, K.seaD);
      writeIn(ctx, 16, -64, 92, 4, seg(T, 0.6, 3.6), 501);
      // PRIMARY stamp
      const st = ease(seg(T, 4.0, 4.7));
      if (st > 0) {
        ctx.save(); ctx.translate(60, 46); ctx.rotate(-0.14); ctx.scale(lerp(1.5, 1, st), lerp(1.5, 1, st)); ctx.globalAlpha = st;
        cut(ctx, rectP(-62, -22, 124, 44), K.sheet, { margin: 2, line: 2 });
        words(ctx, 'PRIMARY', 0, 8, 22, { caps: true, c: '#2f6a40' });
        ctx.restore();
      }
      ctx.restore();
      finish(ctx);
    },
  },
  thereHeard: {
    len: 8, idle: true, still: 6,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 125, ['rgba(168,67,47,.14)', 'rgba(63,107,139,.16)']); wall(ctx, 392); floor(ctx, 392);
      // "10 YEARS LATER" banner
      cut(ctx, rectP(200, 32, 240, 44), K.sheet, { margin: 2.5 });
      words(ctx, 'TEN YEARS LATER', 320, 61, 18, { caps: true, c: K.red });
      // storyteller talking to Sam
      person(ctx, 190, 392, { s: 1.0, coat: '#6e5a3a', face: 1, arm: -0.9 + Math.sin(t * 4) * 0.2 });
      person(ctx, 430, 392, { s: 0.96, coat: '#4a3a30', face: -1, arm: -0.3 });
      // thought cloud with a fuzzy ship story
      const b = ease(seg(T, 1.0, 2.2));
      if (b > 0) {
        ctx.save(); ctx.globalAlpha = b;
        cut(ctx, ellP(310, 162, 118, 56), K.sheet, { margin: 2.5 });
        words(ctx, '“I heard it was', 310, 152, 20);
        words(ctx, 'a giant ship!”', 310, 180, 20, { c: K.red });
        ctx.restore();
      }
      finish(ctx);
    },
  },
  thereSecondary: {
    len: 8, idle: true, still: 6.5,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 129, ['rgba(63,107,139,.18)', 'rgba(168,67,47,.14)']); wall(ctx, 392); floor(ctx, 392);
      cut(ctx, rectP(76, 286, 240, 106), K.wood, { margin: 2.5 });
      person(ctx, 170, 392, { s: 0.96, coat: '#4a3a30', face: 1, arm: -0.9 + Math.sin(t * 5) * 0.08 * (T < 3.5 ? 1 : 0) });
      // a printed book cover
      ctx.save(); ctx.translate(454, 232); ctx.rotate(-0.02);
      cut(ctx, rectP(-108, -124, 216, 248), '#3f5a6e', { margin: 3.5 });
      cut(ctx, rectP(-92, -104, 184, 86), K.sheet, { margin: 0, line: 1.4, shadow: false });
      words(ctx, 'Old Ships', 0, -68, 26);
      words(ctx, 'by Sam', 0, -36, 18, { c: K.woodD });
      words(ctx, 'Written 10 years later', 0, 12, 15, { c: K.sheet });
      const st = ease(seg(T, 3.6, 4.4));
      if (st > 0) {
        ctx.save(); ctx.translate(0, 66); ctx.rotate(0.1); ctx.scale(lerp(1.5, 1, st), lerp(1.5, 1, st)); ctx.globalAlpha = st;
        cut(ctx, rectP(-76, -22, 152, 44), K.sheet, { margin: 2, line: 2 });
        words(ctx, 'SECONDARY', 0, 8, 21, { caps: true, c: '#3f5a6e' });
        ctx.restore();
      }
      ctx.restore();
      finish(ctx);
    },
  },
  thereCompare: {
    len: 8, idle: true, still: 6,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 133, ['rgba(209,161,75,.2)', 'rgba(63,107,139,.16)']);
      // side by side comparison cards
      const a = ease(seg(T, 0.3, 1.4)), b = ease(seg(T, 1.8, 2.9));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.translate(174, 224 + Math.sin(t * 1.4) * 3);
        cut(ctx, rectP(-122, -140, 244, 280), K.sheet, { margin: 3 });
        cut(ctx, rectP(-90, -120, 180, 38), '#2f6a40', { margin: 0, line: 1.2, shadow: false });
        words(ctx, 'PRIMARY', 0, -94, 20, { caps: true, c: K.sheet });
        words(ctx, 'Ben’s Diary', 0, -40, 24);
        words(ctx, 'He was THERE', 0, 8, 20, { c: '#2f6a40' });
        words(ctx, 'at the time.', 0, 36, 20);
        ctx.restore();
      }
      if (b > 0) {
        ctx.save(); ctx.globalAlpha = b; ctx.translate(466, 224 + Math.sin(t * 1.4 + 1.2) * 3);
        cut(ctx, rectP(-122, -140, 244, 280), K.sheet, { margin: 3 });
        cut(ctx, rectP(-90, -120, 180, 38), '#3f5a6e', { margin: 0, line: 1.2, shadow: false });
        words(ctx, 'SECONDARY', 0, -94, 20, { caps: true, c: K.sheet });
        words(ctx, 'Sam’s Book', 0, -40, 24);
        words(ctx, 'Written LATER', 0, 8, 20, { c: '#3f5a6e' });
        words(ctx, 'from stories.', 0, 36, 20);
        ctx.restore();
      }
      finish(ctx);
    },
  },
  thereEnd: {
    len: 8, idle: true, still: 7.5,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 137, ['rgba(209,161,75,.22)', 'rgba(63,107,139,.18)']); wall(ctx, 392); floor(ctx, 392);
      person(ctx, 190, 392, { s: 1.0, face: 1, arm: -1.1 + Math.sin(t * 1.6) * 0.08 });
      cut(ctx, rectP(276, 150, 300, 174), K.sheet, { margin: 3.5 }); pin(ctx, 426, 162);
      words(ctx, 'Ask one question:', 426, 202, 20, { c: K.woodD });
      words(ctx, 'Was the writer', 426, 246, 28, { c: K.red });
      words(ctx, 'there at the time?', 426, 282, 28, { c: K.red });
      const e = ease(seg(T, 3.6, 5.0));
      if (e > 0) {
        ctx.save(); ctx.globalAlpha = e;
        cut(ctx, rectP(220, 40, 200, 68), K.sheet, { margin: 3 });
        words(ctx, 'The End', 320, 86, 36); stroke(ctx, [[244, 96], [396, 96]], 1.2, K.red);
        ctx.restore();
      }
      finish(ctx);
    },
  },

  // =========================================================================
  // BOOK 5: Who Says So? (Checking big claims & reading the whole source)
  // =========================================================================
  whoCover: {
    len: 8, loop: true, still: 2,
    draw(ctx, t) {
      ground(ctx, 141, ['rgba(43,52,72,.26)', 'rgba(209,161,75,.2)']);
      // Halley's comet streaking across a night sky
      cut(ctx, rectP(0, 0, SW, 270), K.night, { margin: 0, line: 0, shadow: false });
      ctx.save();
      const tail = ctx.createLinearGradient(490, 86, 120, 146);
      tail.addColorStop(0, 'rgba(255,235,170,.9)'); tail.addColorStop(1, 'rgba(255,235,170,0)');
      ctx.fillStyle = tail;
      ctx.beginPath(); ctx.moveTo(490, 86); ctx.lineTo(130, 120); ctx.lineTo(150, 166); ctx.closePath(); ctx.fill();
      cut(ctx, circP(490, 86, 12 + Math.sin(t * 2) * 1.5), '#fff6d4', { margin: 0, line: 0, shadow: false });
      ctx.restore();
      floor(ctx, 392);
      // magnifying glass over a big "?"
      ctx.save(); ctx.translate(450, 304 + Math.sin(t * 1.5) * 4);
      cut(ctx, circP(0, 0, 56), K.sheet, { margin: 3 });
      words(ctx, '?', 0, 22, 64, { c: K.red });
      stroke(ctx, [[40, 40], [82, 82]], 10, K.woodD);
      ctx.restore();
      cut(ctx, rectP(44, 150, 320, 118), K.sheet, { margin: 3.5 });
      words(ctx, 'Who Says So?', 204, 212, 38);
      words(ctx, 'CHECK THE SOURCE', 204, 244, 14, { caps: true, c: K.red });
      finish(ctx);
    },
  },
  whoClaim: {
    len: 8, idle: true, still: 5.5,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 145, ['rgba(168,67,47,.16)', 'rgba(209,161,75,.2)']); wall(ctx, 392); floor(ctx, 392);
      // loud pill seller on a wooden crate
      cut(ctx, rectP(116, 332, 110, 60), K.wood, { margin: 2 });
      person(ctx, 170, 332, { s: 1.0, coat: '#6a3a52', face: 1, arm: -1.6 + Math.sin(t * 6) * 0.25 });
      // giant sign: MAGIC COMET PILLS!
      cut(ctx, rectP(276, 84, 300, 140), K.sheet, { margin: 3.5 });
      words(ctx, 'MAGIC PILLS!', 426, 140, 34, { c: K.red });
      words(ctx, '“Stops comet gas!”', 426, 184, 22);
      // skeptical pupil looking up
      person(ctx, 450, 392, { s: 0.9, kind: 'pupil', bow: true, coat: '#3f6b8b', face: -1, arm: lerp(-0.1, -2.5, ease(seg(T, 1.5, 3.0))) });
      if (seg(T, 2.4, 3.2) > 0) words(ctx, '?', 406, 250 + Math.sin(t * 2) * 4, 42, { c: K.red });
      finish(ctx);
    },
  },
  whoAsk: {
    len: 8, idle: true, still: 6,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 149, ['rgba(63,107,139,.18)', 'rgba(209,161,75,.2)']); wall(ctx, 392); floor(ctx, 392);
      person(ctx, 160, 392, { s: 0.96, kind: 'pupil', bow: true, coat: '#3f6b8b', face: 1, arm: -1.2 });
      const c1 = ease(seg(T, 0.5, 1.5)), c2 = ease(seg(T, 2.2, 3.2));
      if (c1 > 0) {
        ctx.save(); ctx.globalAlpha = c1;
        cut(ctx, rectP(270, 84, 310, 110), K.sheet, { margin: 3 }); pin(ctx, 425, 96);
        words(ctx, '1. Who says so?', 425, 150, 28, { c: K.red });
        ctx.restore();
      }
      if (c2 > 0) {
        ctx.save(); ctx.globalAlpha = c2;
        cut(ctx, rectP(270, 224, 310, 110), K.sheet, { margin: 3 }); pin(ctx, 425, 236);
        words(ctx, '2. How do they know?', 425, 290, 26, { c: '#3f5a6e' });
        ctx.restore();
      }
      finish(ctx);
    },
  },
  whoHalf: {
    len: 8, idle: true, still: 6,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 153, ['rgba(168,67,47,.16)', 'rgba(43,52,72,.14)']);
      // a newspaper torn right down the middle
      const tear = ease(seg(T, 1.0, 3.2));
      ctx.save(); ctx.translate(210 - tear * 26, 224); ctx.rotate(-tear * 0.08);
      cut(ctx, polyP([[-120, -130], [72, -130], [58, -70], [80, 0], [54, 70], [70, 130], [-120, 130]]), K.sheet, { margin: 3 });
      words(ctx, 'COMET GAS', -26, -68, 22, { caps: true, c: K.red });
      words(ctx, 'COULD', -26, -24, 28, { caps: true, c: K.red });
      words(ctx, 'HARM US!', -26, 16, 26, { caps: true, c: K.red });
      ctx.restore();
      ctx.save(); ctx.translate(430 + tear * 46, 224 + tear * 24); ctx.rotate(tear * 0.14); ctx.globalAlpha = lerp(1, 0.35, tear);
      cut(ctx, polyP([[-72, -130], [120, -130], [120, 130], [-70, 130], [-86, 70], [-60, 0], [-82, -70]]), K.sheet, { margin: 3 });
      words(ctx, '...but it is', 24, -40, 22);
      words(ctx, 'very unlikely!', 24, 2, 22, { c: '#2f6a40' });
      ctx.restore();
      finish(ctx);
    },
  },
  whoFull: {
    len: 8, idle: true, still: 6,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 157, ['rgba(63,107,139,.18)', 'rgba(209,161,75,.2)']);
      // the two halves slide back together!
      const join = ease(seg(T, 0.6, 2.8));
      const gap = lerp(52, 0, join);
      cut(ctx, rectP(110 - gap, 84, 210, 270), K.sheet, { margin: 2.5 });
      cut(ctx, rectP(320 + gap, 84, 210, 270), K.sheet, { margin: 2.5 });
      words(ctx, 'THE WHOLE PAGE', 320, 132, 20, { caps: true, c: K.woodD });
      words(ctx, '“Comet gas could harm us,', 320, 200, 24);
      words(ctx, 'but it is VERY UNLIKELY.”', 320, 242, 25, { c: '#2f6a40' });
      if (seg(T, 3.2, 4.0) > 0) {
        cut(ctx, rectP(210, 286, 220, 44), '#2f6a40', { margin: 2 });
        words(ctx, 'Read ALL of it!', 320, 316, 22, { c: K.sheet });
      }
      finish(ctx);
    },
  },
  whoCheck: {
    len: 8, idle: true, still: 6,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 161, ['rgba(209,161,75,.2)', 'rgba(168,67,47,.14)']); wall(ctx, 392); floor(ctx, 392);
      // seller holding a coin bag on the left, astronomer with a telescope on the right
      person(ctx, 160, 392, { s: 0.96, coat: '#6a3a52', face: 1, arm: -1.1 });
      cut(ctx, circP(220, 260, 20), K.brass, { margin: 2 });
      words(ctx, '$', 220, 270, 26, { c: K.ink });
      words(ctx, 'Wants your money', 180, 114, 20, { c: K.red });
      // astronomer on right
      person(ctx, 480, 392, { s: 0.96, coat: '#2f3d5a', face: -1, arm: -1.2 });
      stroke(ctx, [[370, 220], [450, 260]], 10, K.brass);
      words(ctx, 'Studies the stars', 460, 114, 20, { c: '#2f6a40' });
      if (seg(T, 2.0, 2.8) > 0) words(ctx, 'vs.', 320, 240, 32, { c: K.woodD });
      finish(ctx);
    },
  },
  whoEnd: {
    len: 8, idle: true, still: 7.5,
    draw(ctx, t) {
      const T = Math.min(t, 8);
      ground(ctx, 165, ['rgba(209,161,75,.22)', 'rgba(63,107,139,.18)']); wall(ctx, 392); floor(ctx, 392);
      person(ctx, 160, 392, { s: 1.0, face: 1, arm: -1.2 + Math.sin(t * 1.5) * 0.08 });
      cut(ctx, rectP(256, 134, 336, 200), K.sheet, { margin: 3.5 }); pin(ctx, 424, 146);
      words(ctx, '1. Ask who says so.', 424, 198, 24, { c: K.red });
      words(ctx, '2. Read the whole page.', 424, 244, 24, { c: '#3f5a6e' });
      words(ctx, '3. Check how they know.', 424, 290, 24, { c: '#2f6a40' });
      const e = ease(seg(T, 3.6, 5.0));
      if (e > 0) {
        ctx.save(); ctx.globalAlpha = e;
        cut(ctx, rectP(220, 36, 200, 68), K.sheet, { margin: 3 });
        words(ctx, 'The End', 320, 82, 36); stroke(ctx, [[244, 92], [396, 92]], 1.2, K.red);
        ctx.restore();
      }
      finish(ctx);
    },
  },
};

// The paper-cut toolkit, shared with the Nickel's films (js/desk/filmart.js), which use the same puppets.
export {
  K, FELL, FELL_SC, TAU, clamp01, ease, seg, lerp, rnd, P2, rectP, polyP, circP, ellP, cut, pin, stroke, words, scribble,
  writeIn, grainPattern, person, handAt, sheet, box, envelope, shelfUnit, lampGlow, eyes, horse, wagon, kerosene, card,
  textWidth, institute, stoneChurch, dome, bird, rock,
};

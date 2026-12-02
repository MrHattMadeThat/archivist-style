// The pictures in the Nickel's films (js/desk/films.js has the words, js/desk/film.js plays them). The same
// cut-paper puppets as Miss Lyle's books (js/desk/bookart.js): a pale cut margin, a hard shadow, an ink line and brass
// pins at the joints. Drawn in colour; the viewer turns a film scene into a tinted black-and-white picture (sepia,
// amber for daytime rooms, blue for night), the way 1910 prints were tinted. The song's lantern slides stay in
// colour, like hand-coloured glass.
//
// A scene is { len (seconds), still (the time shown when motion is reduced), tint, say?, draw(ctx, t) } on a
// 640 × 480 frame (4:3). Scenes play once and hold their last moment; nothing flashes.
import {
  K, FELL, TAU, clamp01, ease, seg, lerp, rnd, P2, rectP, polyP, circP, ellP, cut, pin, stroke, words, scribble,
  writeIn, person, handAt, sheet, box, envelope,
} from './bookart.js';

export const FW = 640, FH = 480;

// ---------- the set
function set(ctx, seed = 1, washes = ['rgba(63,107,139,.16)', 'rgba(209,161,75,.2)']) {
  ctx.fillStyle = K.page; ctx.fillRect(0, 0, FW, FH);
  const r = rnd(seed * 97 + 5);
  for (let i = 0; i < 5; i++) {
    const x = r() * FW, y = r() * FH, rad = 150 + r() * 190;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, washes[i % washes.length]); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
  }
}
function floorAt(ctx, y, c = 'rgba(122,82,51,.24)') {
  ctx.save(); ctx.fillStyle = c; ctx.fillRect(0, y, FW, FH - y); ctx.restore();
  stroke(ctx, [[0, y], [FW, y]], 1.4, K.ink, 0.5);
}
function wallAt(ctx, y, c = 'rgba(122,82,51,.12)') {
  ctx.save(); ctx.fillStyle = c; ctx.fillRect(0, 0, FW, y); ctx.restore();
  stroke(ctx, [[0, y - 46], [FW, y - 46]], 2, K.woodD, 0.35);
}
function nightSky(ctx, seed = 3) {
  ctx.fillStyle = '#26304a'; ctx.fillRect(0, 0, FW, FH);
  const r = rnd(seed);
  for (let i = 0; i < 40; i++) {
    const x = r() * FW, y = r() * 260, s = 1 + r() * 2;
    stroke(ctx, [[x - s, y], [x + s, y]], 1, '#f3ead2', 0.8); stroke(ctx, [[x, y - s], [x, y + s]], 1, '#f3ead2', 0.8);
  }
}
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixC = (a, b, u) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp01(u)))).join(',')})`; };

// a little house (left edge x, ground y): o { w, h, roof, wall, sign, door (0..1 open), lit }
function house(ctx, x, y, o = {}) {
  const w = o.w ?? 140, h = o.h ?? 120;
  cut(ctx, rectP(x, y - h, w, h), o.wall || '#d8c7a3', { margin: 3 });
  cut(ctx, polyP([[x - 12, y - h], [x + w / 2, y - h - 62], [x + w + 12, y - h]]), o.roof || '#6e4a3a', { margin: 2.5 });
  cut(ctx, rectP(x + w * 0.62, y - 70, 30, 70), K.woodD, { margin: 2 });
  if (o.door) { ctx.save(); ctx.globalAlpha = o.door; ctx.fillStyle = '#f6dfa6'; ctx.fillRect(x + w * 0.62 + 3, y - 67, 24, 67); ctx.restore(); }
  cut(ctx, rectP(x + 16, y - h + 26, 34, 34), o.lit ? '#f2d58f' : '#55606e', { margin: 1.5, line: 1.2, shadow: false });
  stroke(ctx, [[x + 33, y - h + 26], [x + 33, y - h + 60]], 1, K.ink, 0.6); stroke(ctx, [[x + 16, y - h + 43], [x + 50, y - h + 43]], 1, K.ink, 0.6);
  if (o.sign) { cut(ctx, rectP(x + 10, y - 30, 64, 18), K.sheet, { margin: 1, line: 1, shadow: false }); words(ctx, o.sign, x + 42, y - 17, 11, { caps: true }); }
}
function heart(ctx, x, y, s = 1, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  cut(ctx, P2((p) => { p.moveTo(0, 10); p.bezierCurveTo(-18, -2, -10, -18, 0, -8); p.bezierCurveTo(10, -18, 18, -2, 0, 10); p.closePath(); }), K.red, { margin: 1.5, line: 1.2 });
  ctx.restore();
}
// a speech or thought balloon, centre (x, y), tail toward (tx, ty)
function balloon(ctx, x, y, w, h, tx, ty, think = false) {
  if (think) {
    for (const [k, r] of [[0.35, 4], [0.65, 7]]) cut(ctx, circP(lerp(tx, x, k), lerp(ty, y + h / 2, k), r), K.sheet, { margin: 1.5, line: 1.2 });
    const g = P2((p) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; p.moveTo(x + Math.cos(a) * w * 0.42 + w * 0.2, y + Math.sin(a) * h * 0.38); p.arc(x + Math.cos(a) * w * 0.42, y + Math.sin(a) * h * 0.38, w * 0.2, 0, TAU); } p.moveTo(x + w * 0.44, y); p.ellipse(x, y, w * 0.44, h * 0.42, 0, 0, TAU); });
    cut(ctx, g, K.sheet, { margin: 2, line: 0 });
  } else {
    cut(ctx, P2((p) => { p.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); }), K.sheet, { margin: 2, line: 1.4 });
    cut(ctx, polyP([[x - 10, y + h / 2 - 6], [tx, ty], [x + 8, y + h / 2 - 4]]), K.sheet, { margin: 0, line: 0, shadow: false });
    stroke(ctx, [[x - 10, y + h / 2 - 3], [tx, ty], [x + 8, y + h / 2 - 1]], 1.4);
  }
}
// where someone is when they walk from x0 to x1 between times a and b
function walkTo(t, a, b, x0, x1) {
  const u = seg(t, a, b), x = lerp(x0, x1, u);
  return { x, walking: u > 0 && u < 1, walk: Math.abs(x - x0) * 0.09 };
}

// ---------- the cast: book puppets, with the things that make a film character
// o adds: top (top hat), bowler, peak (a captain's cap), curl (a villain's moustache), beard, specs, cane, bag, sweat
function who(ctx, x, y, o = {}) {
  person(ctx, x, y, o);
  const s = o.s ?? 1, face = o.face ?? 1, hair = o.hair || '#6b5a48';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
  if (o.walking) ctx.translate(0, -Math.abs(Math.sin(o.walk ?? 0)) * 3);
  if (o.beard) cut(ctx, P2((p) => { p.moveTo(-4, -136); p.quadraticCurveTo(10, -128, 18, -134); p.quadraticCurveTo(16, -114, 4, -112); p.quadraticCurveTo(-8, -116, -10, -130); p.closePath(); }), hair, { margin: 1, line: 1.1, shadow: false });
  if (o.curl) {
    stroke(ctx, [[6, -133], [14, -134], [22, -136], [25, -141], [21, -143]], 2.6, hair);
    stroke(ctx, [[6, -133], [0, -134], [-6, -138], [-5, -143]], 2.6, hair);
  }
  if (o.specs) { ctx.save(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(9, -143, 4.4, 0, TAU); ctx.stroke(); ctx.restore(); stroke(ctx, [[5, -143], [-6, -144]], 1.1); }
  if (o.top) {
    const lift = o.lift || 0;
    cut(ctx, ellP(0, -155 - lift, 23, 4), K.hat, { margin: 2, line: 1.3 });
    cut(ctx, polyP([[-13, -156 - lift], [-12, -200 - lift], [13, -200 - lift], [14, -156 - lift]]), K.hat, { margin: 2 });
    cut(ctx, rectP(-13, -165 - lift, 27, 6), o.band || '#8e2a22', { margin: 0, line: 1, shadow: false });
  }
  if (o.bowler) {
    cut(ctx, P2((p) => { p.moveTo(-14, -153); p.quadraticCurveTo(-14, -172, 0, -172); p.quadraticCurveTo(14, -172, 14, -153); p.closePath(); }), o.bowler === true ? '#3a3026' : o.bowler, { margin: 2 });
    cut(ctx, ellP(0, -153, 20, 3.5), o.bowler === true ? '#3a3026' : o.bowler, { margin: 1.5, line: 1.2 });
  }
  if (o.peak) {
    cut(ctx, rectP(-15, -168, 30, 14), o.peak === true ? '#232a3d' : o.peak, { margin: 2 });
    cut(ctx, polyP([[6, -156], [26, -152], [8, -150]]), K.ink, { margin: 1, line: 1, shadow: false });
    stroke(ctx, [[-15, -158], [15, -158]], 2.5, K.brass);
    cut(ctx, circP(4, -163, 2.5), K.brass, { margin: 0, line: 0.8, shadow: false });
  }
  if (o.sweat) for (let k = 0; k < 2; k++) {
    const u = ((o.sweat + k * 0.5) % 1);
    ctx.save(); ctx.globalAlpha *= 1 - u; cut(ctx, ellP(-14 - k * 4, -150 + u * 26, 2.2, 3.4), '#cfe4ee', { margin: 0, line: 0.9, shadow: false }); ctx.restore();
  }
  if (o.bag) { stroke(ctx, [[-14, -124], [10, -70]], 2.5, '#5a3e26'); cut(ctx, rectP(-2, -78, 26, 30), '#7a5236', { margin: 2 }); cut(ctx, rectP(-2, -78, 26, 9), '#5a3e26', { margin: 0, line: 1, shadow: false }); }
  ctx.restore();
  if (o.cane) { const [hx, hy] = handAt(x, y, o); stroke(ctx, [[hx, hy], [hx + 6 * face, y]], 3.5, K.woodD); }
}
// the people of the films
const EDWIN = { kind: 'scholar', coat: '#3f5a6e', hair: '#4a3624' };
const ROSE = { kind: 'pupil', bow: true, coat: '#7a3b52', hair: '#6b4226' };
const GREY = '#dcd8cf';
const DUDLEY = { kind: 'pupil', cap: true, coat: '#6e5a3a', hair: '#7a5a30', s: 0.95 };
const POSTMAN = { kind: 'scholar', cap: true, coat: '#3b4a66', hair: '#5a4a3a', bag: true };
const GADGE = { kind: 'scholar', coat: '#5b2a4a', hair: '#2a2018', top: true, curl: true };
const NELL = { kind: 'pupil', bow: true, coat: '#3f6b8b', hair: '#8a5a2a', s: 0.7 };
const BLUSTER = { kind: 'scholar', coat: '#7a2e26', hair: '#8a6a4a', peak: true, beard: true, s: 1.32 };
const PLUMB = { kind: 'scholar', coat: '#2f3d5a', hair: '#3a3026', peak: '#2f3d5a', specs: true, s: 1.2 };
const FOLK = [
  { kind: 'scholar', coat: '#4a5a3a', hair: '#5a4a3a', bowler: true },
  { kind: 'pupil', bow: true, coat: '#8a4a3a', hair: '#3a2a1e' },
  { kind: 'scholar', coat: '#6a5a7a', hair: '#9a8a7a', beard: true },
  { kind: 'pupil', cap: true, coat: '#5a6a7a', hair: '#7a5a30', s: 0.78 },
  { kind: 'pupil', bow: true, coat: '#5e7a5a', hair: '#a07040' },
];

// ---------- things
// the filing cabinet of little drawers, A to XYZ (left edge x, floor y). open: { D: 0..1, P: 0..1 }
const DRAWERS = 'ABCDEFGHIJKLMNOPQRSTUVW'.split('').concat(['XYZ']);
function drawerCab(ctx, x, y, open = {}) {
  const cw = 46, ch = 40, cols = 6, rows = 4, top = y - 92 - rows * ch;
  cut(ctx, rectP(x, top - 14, cols * cw + 16, rows * ch + 106), K.wood, { margin: 3 });
  cut(ctx, rectP(x - 6, top - 22, cols * cw + 28, 12), K.woodD, { margin: 2 });
  for (let i = 0; i < DRAWERS.length; i++) {
    const L = DRAWERS[i], cx = x + 8 + (i % cols) * cw, cy = top + Math.floor(i / cols) * ch, o = open[L] || 0;
    // an open drawer: a dark hole, and the drawer front pulled out toward us (bigger, a little lower)
    if (o > 0) cut(ctx, rectP(cx + 2, cy + 2, cw - 4, ch - 4), '#2e1d12', { margin: 0, line: 1, shadow: false });
    const k = 1 + o * 0.2;
    ctx.save(); ctx.translate(cx + cw / 2, cy + ch / 2 + o * 7); ctx.scale(k, k); ctx.translate(-(cx + cw / 2), -(cy + ch / 2));
    cut(ctx, rectP(cx + 2, cy + 2, cw - 4, ch - 4), o > 0 ? '#a77a4e' : '#966a42', { margin: 1, line: 1.1, shadow: o > 0 });
    cut(ctx, rectP(cx + 10, cy + 8, cw - 20, 14), K.sheet, { margin: 0, line: 0.9, shadow: false });
    words(ctx, L, cx + cw / 2, cy + 19.5, L.length > 1 ? 10 : 13, { caps: true });
    cut(ctx, rectP(cx + cw / 2 - 6, cy + 27, 12, 4), K.brass, { margin: 0, line: 0.8, shadow: false });
    ctx.restore();
  }
  for (const lx of [x + 6, x + cols * cw - 4]) cut(ctx, rectP(lx, y - 20, 14, 20), K.woodD, { margin: 1.5 });
  return (L) => { const i = DRAWERS.indexOf(L); return [x + 8 + (i % cols) * cw + cw / 2, top + Math.floor(i / cols) * ch + ch / 2]; };
}
// a map on parchment (centre x, y). kind 'round' (Bluster's, with a serpent, spelled ILAND) or 'long' (Plumb's, with
// the fort, spelled ISLAND). o: { rot, s, ring (0..1, a red ring round the spelling) }
function mapSheet(ctx, x, y, kind, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.s ?? 1, o.s ?? 1);
  cut(ctx, rectP(-70, -52, 140, 104), '#efe1bf', { margin: 2.5, line: 1.4 });
  ctx.save(); ctx.fillStyle = 'rgba(111,151,173,.45)'; ctx.fillRect(-64, -46, 128, 92); ctx.restore();
  if (kind === 'round') {
    cut(ctx, P2((p) => p.ellipse(-6, -2, 34, 28, 0, 0, TAU)), K.grass, { margin: 0, line: 1.3, shadow: false });
    for (let k = 0; k < 3; k++) stroke(ctx, [[36 + k * 9, 22], [40 + k * 9, 15], [44 + k * 9, 22]], 2, K.seaD);
    stroke(ctx, [[63, 18], [66, 14]], 2, K.seaD);
  } else {
    cut(ctx, P2((p) => { p.moveTo(-50, 8); p.quadraticCurveTo(-40, -20, 0, -14); p.quadraticCurveTo(46, -10, 52, 4); p.quadraticCurveTo(30, 18, -10, 14); p.quadraticCurveTo(-40, 20, -50, 8); p.closePath(); }), K.grass, { margin: 0, line: 1.3, shadow: false });
    cut(ctx, rectP(10, -10, 14, 12), K.red, { margin: 0, line: 1, shadow: false });
    stroke(ctx, [[10, -10], [24, 2]], 1, K.ink); stroke(ctx, [[24, -10], [10, 2]], 1, K.ink);
  }
  const spell = kind === 'long' ? 'ISLAND' : 'ILAND';
  words(ctx, spell, -6, kind === 'long' ? 40 : 42, 14, { caps: true });
  if (o.ring) {
    ctx.save(); ctx.strokeStyle = K.red; ctx.lineWidth = 3; ctx.beginPath();
    ctx.ellipse(-6, 37, 34, 13, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp01(o.ring)); ctx.stroke(); ctx.restore();
  }
  pin(ctx, -62, -44); pin(ctx, 62, -44);
  ctx.restore();
}
function quill(ctx, x, y, rot = 0, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(ctx, P2((p) => { p.moveTo(0, 0); p.quadraticCurveTo(30, -14, 70, -8); p.quadraticCurveTo(36, 4, 0, 0); p.closePath(); }), '#f1ead8', { margin: 1.5, line: 1.2 });
  stroke(ctx, [[0, 0], [66, -7]], 1, K.ink, 0.6);
  ctx.restore();
}
function comet(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(ctx, polyP([[0, -9], [-190, -46], [-210, -10], [-180, 22], [0, 9]]), 'rgba(236,230,205,.55)', { margin: 0, line: 1, shadow: false });
  cut(ctx, polyP([[0, -6], [-120, -22], [-130, 4], [0, 6]]), 'rgba(250,246,230,.8)', { margin: 0, line: 0, shadow: false });
  cut(ctx, circP(0, 0, 10), '#fbf4dc', { margin: 2, line: 1.2 });
  ctx.restore();
}
function village(ctx, y, lit = 1) {
  house(ctx, -10, y, { w: 120, h: 100, roof: '#5a4a52', wall: '#b8a88c', lit: lit > 0.66 });
  house(ctx, 150, y, { w: 100, h: 84, roof: '#6e4a3a', lit: lit > 0.33 });
  house(ctx, 470, y, { w: 130, h: 110, roof: '#4a5a52', wall: '#c9b891', lit: lit > 0 });
}
function cart(ctx, x, y, o = {}) { // Gadge's pill cart; x = middle, wheels on y
  const tip = o.tip || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tip);
  cut(ctx, rectP(-66, -120, 132, 80), '#7a3a2a', { margin: 2.5 });
  cut(ctx, rectP(-58, -112, 116, 30), K.sheet, { margin: 1, line: 1, shadow: false });
  words(ctx, 'PROF. GADGE’S', 0, -100, 11, { caps: true, c: K.red });
  words(ctx, 'COMET PILLS', 0, -86, 14, { caps: true });
  for (let k = 0; k < 5; k++) cut(ctx, rectP(-52 + k * 22, -74, 16, 22), '#d9c9a1', { margin: 1, line: 1, shadow: false });
  stroke(ctx, [[-66, -60], [-104, -82]], 3, K.woodD); // the handles, on the side you push from
  for (const wx of [-40, 40]) { ctx.save(); ctx.translate(wx, -22); cut(ctx, circP(0, 0, 22), K.woodD, { margin: 2 }); ctx.rotate(o.roll || 0); for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); stroke(ctx, [[-17, 0], [17, 0]], 2, '#c9a57a'); } pin(ctx, 0, 0); ctx.restore(); }
  ctx.restore();
}
function pillBox(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(ctx, rectP(-10, -7, 20, 14), '#d9c9a1', { margin: 1, line: 1 });
  stroke(ctx, [[-6, 0], [6, 0]], 2, K.red);
  ctx.restore();
}
function duck(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(ctx, P2((p) => { p.moveTo(-14, 0); p.quadraticCurveTo(-16, -12, 0, -10); p.quadraticCurveTo(10, -10, 14, -4); p.lineTo(14, 0); p.closePath(); }), '#7a6a4a', { margin: 1.5, line: 1.1 });
  cut(ctx, circP(9, -14, 5.5), '#3f5a3a', { margin: 1, line: 1 });
  cut(ctx, polyP([[13, -15], [20, -13], [13, -12]]), K.brass, { margin: 0, line: 0.8, shadow: false });
  ctx.restore();
}
function sea(ctx, y, t = 0) {
  ctx.save(); ctx.fillStyle = 'rgba(111,151,173,.55)'; ctx.fillRect(0, y, FW, FH - y); ctx.restore();
  for (let k = 0; k < 7; k++) { const wx = ((k * 97 + t * 12) % (FW + 60)) - 30, wy = y + 16 + (k % 3) * 20; stroke(ctx, [[wx, wy], [wx + 10, wy - 4], [wx + 20, wy]], 1.4, K.seaD, 0.7); }
}
function sun(ctx, x, y, r) {
  cut(ctx, P2((p) => { p.arc(x, y, r, Math.PI, TAU); p.closePath(); }), '#f2c879', { margin: 2, line: 1.2 });
  for (let k = 0; k < 7; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 7; stroke(ctx, [[x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8)], [x + Math.cos(a) * (r + 22), y + Math.sin(a) * (r + 22)]], 2, '#d8a24b', 0.8); }
}
function bigMark(ctx, ch, x, y, a = 1, size = 54) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  cut(ctx, circP(x, y - size * 0.32, size * 0.55), K.sheet, { margin: 2, line: 1.4 });
  words(ctx, ch, x, y, size, { caps: true, c: K.red });
  ctx.restore();
}

// ---------- the scenes
export const FILM_SCENES = {
  // ======================= The Misfiled Love Letter
  loveWrite: {
    len: 5, still: 4.5, tint: 'amber',
    draw(ctx, t) {
      set(ctx, 11); wallAt(ctx, 410); floorAt(ctx, 410);
      // a window with the moon
      cut(ctx, rectP(64, 90, 120, 150), '#3a4866', { margin: 3 });
      cut(ctx, circP(140, 140, 16), '#f3ead2', { margin: 0, line: 1, shadow: false });
      stroke(ctx, [[124, 90], [124, 240]], 3, K.woodD); stroke(ctx, [[64, 165], [184, 165]], 3, K.woodD);
      // the clerk's tall desk
      for (const lx of [392, 512]) cut(ctx, rectP(lx, 282, 12, 128), K.woodD, { margin: 2 });
      cut(ctx, polyP([[370, 280], [540, 262], [544, 282], [370, 296]]), K.wood, { margin: 2.5 });
      ctx.save(); ctx.translate(440, 278); ctx.rotate(-0.08);
      cut(ctx, rectP(-34, -16, 76, 26), K.sheet, { margin: 1.5, line: 1.1 });
      for (let i = 0; i < 2; i++) scribble(ctx, -28, 34 - i * 18, -8 + i * 9, seg(t, 0.6 + i * 1.2, 1.8 + i * 1.2), 60 + i);
      ctx.restore();
      const o = { ...EDWIN, s: 1.3, face: 1, arm: t < 3.2 ? -1.05 + Math.sin(t * 9) * 0.06 : lerp(-1.05, -0.2, ease(seg(t, 3.2, 3.8))) };
      who(ctx, 330, 410, o);
      const [hx, hy] = handAt(330, 410, o);
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.9);
      cut(ctx, rectP(0, -2.5, 52, 5), '#6b4931', { margin: 1, line: 1 }); ctx.restore();
      // a sigh of hearts
      for (let k = 0; k < 4; k++) {
        const u = seg(t, 3.4 + k * 0.45, 6);
        if (u > 0) heart(ctx, 340 + Math.sin(u * 5 + k) * 18 + k * 12, 170 - u * 130, 1 + k * 0.15, 1 - u * 0.6);
      }
    },
  },
  loveNote: {
    len: 5.5, still: 5, tint: 'sepia', say: 'Dear Rose, will you marry me? Your Edwin Pike.',
    draw(ctx, t) {
      set(ctx, 13, ['rgba(209,161,75,.25)', 'rgba(122,82,51,.2)']);
      ctx.save(); ctx.translate(320, 240); ctx.rotate(-0.025);
      cut(ctx, rectP(-230, -170, 460, 340), K.sheet, { margin: 4 });
      words(ctx, 'Saint John, May 1870', 196, -132, 17, { align: 'right' });
      writeIn(ctx, 'Dear Rose,', -190, -70, 40, seg(t, 0.3, 1.3), { align: 'left' });
      writeIn(ctx, 'Will you marry me?', -150, 10, 46, seg(t, 1.4, 3.0), { align: 'left' });
      writeIn(ctx, 'Your Edwin Pike', 20, 100, 36, seg(t, 3.2, 4.4), { align: 'left' });
      heart(ctx, 196, 132, 1.1, seg(t, 4.4, 4.9));
      ctx.restore();
    },
  },
  lovePost: {
    len: 5.5, still: 4.6, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 17); floorAt(ctx, 410, 'rgba(150,130,100,.28)');
      house(ctx, 40, 410, { w: 150, h: 128, sign: 'R. ABBOTT' });
      // the Town Hall
      cut(ctx, rectP(380, 170, 236, 240), '#9b5a43', { margin: 3 });
      cut(ctx, polyP([[370, 170], [498, 110], [626, 170]]), '#7a4232', { margin: 2.5 });
      cut(ctx, rectP(410, 186, 176, 26), K.sheet, { margin: 1.5, line: 1.2 }); words(ctx, 'TOWN HALL', 498, 206, 19, { caps: true });
      for (const wx of [404, 556]) cut(ctx, rectP(wx, 232, 34, 52), '#4b5262', { margin: 1.5, line: 1.2, shadow: false });
      cut(ctx, rectP(470, 320, 56, 90), '#3b2a1e', { margin: 2 });
      cut(ctx, rectP(440, 340, 22, 10), K.brass, { margin: 1, line: 1, shadow: false });
      // the sleepy postman
      const w = walkTo(t, 0, 3.8, -40, 400);
      const reach = ease(seg(t, 4.0, 4.6)), o = { ...POSTMAN, s: 1.2, face: 1, ...w, arm: lerp(-0.1, -1.9, reach) };
      who(ctx, w.x, 410, o);
      const [hx, hy] = handAt(w.x, 410, o);
      if (t < 4.7) envelope(ctx, hx + 8, hy - 4, 30, 20, 0, -0.2);
      // Z z z
      for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; words(ctx, k ? 'z' : 'Z', w.x + 20 + u * 30, 200 - u * 60, 18 + k * 4, { a: 1 - u }); }
    },
  },
  loveDrawer: {
    len: 5, still: 3.2, tint: 'amber',
    draw(ctx, t) {
      set(ctx, 19); wallAt(ctx, 410); floorAt(ctx, 410);
      const openD = ease(seg(t, 1.4, 2.0)) * (1 - ease(seg(t, 3.4, 3.7)));
      const at = drawerCab(ctx, 300, 410, { D: openD });
      const reading = t < 1.6;
      const o = { ...DUDLEY, s: 1.25, face: 1, arm: reading ? -2.2 : lerp(-2.2, -1.5, seg(t, 1.6, 2.2)) };
      who(ctx, 200, 410, o);
      const [hx, hy] = handAt(200, 410, o), [dx, dy] = at('D');
      const fly = seg(t, 2.1, 3.0);
      if (fly < 1) {
        const ex = lerp(hx + 10, dx, ease(fly)), ey = lerp(hy - 6, dy + 10, ease(fly)) - Math.sin(fly * Math.PI) * 50;
        envelope(ctx, ex, ey, 32, 22, 0, -0.2 + fly);
      }
      if (reading) { balloon(ctx, 150, 110, 100, 50, 186, 160); words(ctx, 'Dear…', 150, 118, 24); }
      // the slam: a puff of dust, and a whistle
      const puff = seg(t, 3.7, 4.6);
      if (puff > 0 && puff < 1) for (let k = 0; k < 5; k++) { const a = -0.5 + k * 0.6; stroke(ctx, [[dx + Math.cos(a) * (20 + puff * 20), dy + 30 + Math.sin(a) * 12], [dx + Math.cos(a) * (30 + puff * 34), dy + 30 + Math.sin(a) * 18]], 2, K.ink, 1 - puff); }
      if (t > 4) for (let k = 0; k < 2; k++) { const u = ((t - 4) * 0.6 + k * 0.5) % 1; words(ctx, '♪', 230 + u * 30, 220 - u * 70, 24, { a: 1 - u }); }
    },
  },
  loveYears: {
    len: 7, still: 7.5, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 23);
      const age = ease(seg(t, 1, 7));
      // two windows, two waiting people
      for (const [wx, p, face] of [[30, ROSE, 1], [420, EDWIN, -1]]) {
        cut(ctx, rectP(wx, 120, 190, 250), '#c9b891', { margin: 3 });
        cut(ctx, rectP(wx + 20, 140, 150, 170), '#55606e', { margin: 2, line: 1.3, shadow: false });
        ctx.save(); ctx.beginPath(); ctx.rect(wx + 20, 140, 150, 170); ctx.clip();
        who(ctx, wx + 95, 422 + Math.sin(t * 1.3 + wx) * 3, { ...p, s: 1.4, face, hair: mixC(p.hair, GREY, age), arm: -0.2 });
        ctx.restore();
        cut(ctx, rectP(wx + 10, 306, 170, 14), K.woodD, { margin: 2 });
        cut(ctx, rectP(wx, 370, 190, 70), '#b8a88c', { margin: 2 });
      }
      // the calendar: a decade a page
      const pages = [1870, 1880, 1890, 1900, 1910], k = Math.min(4, Math.floor(seg(t, 0.6, 7.2) * 5)), turn = (seg(t, 0.6, 7.2) * 5) % 1;
      cut(ctx, rectP(270, 110, 100, 120), K.sheet, { margin: 3 }); pin(ctx, 320, 118);
      words(ctx, 'YEAR', 320, 142, 13, { caps: true, c: K.red });
      words(ctx, String(pages[k]), 320, 196, 34, { caps: true });
      if (k < 4 && turn > 0.7) { const u = (turn - 0.7) / 0.3; ctx.save(); ctx.translate(320, 120); ctx.rotate(-u * 1.2); ctx.globalAlpha = 1 - u; cut(ctx, rectP(-50, 0, 100, 110), K.sheet, { margin: 1, line: 1 }); ctx.restore(); }
      // leaves drifting down
      for (let i = 0; i < 6; i++) { const u = (t * 0.12 + i / 6) % 1; cut(ctx, ellP(40 + i * 104 + Math.sin(u * 8 + i) * 16, -10 + u * 470, 6, 3), i % 2 ? '#a0603a' : '#c9963a', { margin: 0, line: 0.8, shadow: false }); }
    },
  },
  loveFind: {
    len: 7, still: 3, tint: 'amber',
    draw(ctx, t) {
      set(ctx, 19); wallAt(ctx, 410); floorAt(ctx, 410);
      const openD = ease(seg(t, 0.2, 0.9)), openP = ease(seg(t, 3.6, 4.2));
      const at = drawerCab(ctx, 300, 410, { D: openD, P: openP });
      const [dx, dy] = at('D'), [px, py] = at('P');
      const o = { s: 1.3, face: 1, arm: t < 1.6 ? lerp(-0.1, -2.0, ease(seg(t, 0.8, 1.5))) : t < 3.6 ? -2.3 : lerp(-2.3, -1.4, ease(seg(t, 3.6, 4.4))) };
      who(ctx, 210, 410, o);
      const [hx, hy] = handAt(210, 410, o);
      // the letter: out of D, read, held toward P, pulled back
      const toP = ease(seg(t, 3.8, 4.8)) * (1 - ease(seg(t, 5.2, 5.9)));
      let lx = t < 0.9 ? dx : t < 1.5 ? lerp(dx, hx, ease(seg(t, 0.9, 1.5))) : hx, ly = t < 0.9 ? dy + 14 : t < 1.5 ? lerp(dy + 14, hy - 8, ease(seg(t, 0.9, 1.5))) : hy - 8;
      lx = lerp(lx, px, toP); ly = lerp(ly, py + 10, toP);
      if (t > 0.6) envelope(ctx, lx + 10, ly, 34, 23, 0, -0.15);
      bigMark(ctx, '?', 238, 150, seg(t, 1.8, 2.3) * (1 - seg(t, 3.3, 3.6)));
      words(ctx, 'P', 238, 160, 52, { caps: true, c: K.red, a: seg(t, 3.5, 3.8) * (1 - seg(t, 4.8, 5.1)) });
      bigMark(ctx, '!', 238, 150, seg(t, 5.4, 5.8));
      if (t > 5.8) {
        const u = ease(seg(t, 5.8, 6.6));
        ctx.save(); ctx.globalAlpha = u; ctx.translate(470, 110); ctx.rotate(-0.06);
        cut(ctx, rectP(-120, -50, 240, 100), '#efe2c2', { margin: 3 });
        words(ctx, 'To Miss Rose Abbott', 0, -8, 22); words(ctx, 'NOT DELIVERED', 0, 30, 18, { caps: true, c: K.red });
        ctx.restore();
      }
    },
  },
  loveRun: {
    len: 4, still: 2.5, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 29); floorAt(ctx, 410, 'rgba(150,130,100,.28)');
      // the street rushes past
      const scroll = t * 150;
      for (let k = -1; k < 4; k++) {
        const x = ((k * 230 - scroll) % 920 + 920) % 920 - 230;
        house(ctx, x, 410, { w: 140, h: 110 + (k % 2) * 24, roof: k % 2 ? '#5a4a52' : '#6e4a3a', wall: k % 2 ? '#c9b891' : '#d8c7a3' });
      }
      const x = lerp(140, 380, ease(seg(t, 0, 5))), o = { s: 1.3, face: 1, walking: true, walk: t * 13, arm: -2.6 };
      who(ctx, x, 410, o);
      const [hx, hy] = handAt(x, 410, o);
      envelope(ctx, hx + 6, hy - 10, 34, 23, 0, Math.sin(t * 10) * 0.2);
      for (let k = 0; k < 4; k++) { const u = (t * 2 + k / 4) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - u); cut(ctx, circP(x - 30 - u * 70, 404 - u * 12, 5 + u * 8), '#cdbb98', { margin: 0, line: 0.8, shadow: false }); ctx.restore(); }
    },
  },
  loveYes: {
    len: 6.5, still: 6.5, tint: 'amber',
    draw(ctx, t) {
      set(ctx, 31); floorAt(ctx, 410, 'rgba(150,130,100,.28)');
      house(ctx, 20, 410, { w: 170, h: 140, sign: 'R. ABBOTT', door: 1 });
      // a church bell, swinging gently
      ctx.save(); ctx.translate(560, 70); ctx.rotate(Math.sin(t * 2.2) * 0.35 * seg(t, 4.5, 5));
      cut(ctx, P2((p) => { p.moveTo(-22, 46); p.quadraticCurveTo(-20, 0, 0, 0); p.quadraticCurveTo(20, 0, 22, 46); p.closePath(); }), K.brass, { margin: 2 });
      ctx.restore(); pin(ctx, 560, 70);
      // the archivist, at a polite distance
      who(ctx, 596, 418, { s: 0.95, face: -1, arm: t > 5 ? -2.6 + Math.sin(t * 3) * 0.2 : -0.1 });
      // Rose reads; Edwin comes up the street; they meet
      const meet = ease(seg(t, 4, 5.2));
      const ro = { ...ROSE, hair: GREY, s: 1.25, face: 1, arm: t < 4 ? -1.7 : lerp(-1.7, -1.2, meet), walking: meet > 0 && meet < 1, walk: t * 8, x: lerp(220, 300, meet) };
      who(ctx, ro.x, 410, ro);
      const [hx, hy] = handAt(ro.x, 410, ro);
      if (t < 4.2) envelope(ctx, hx + 6, hy - 10, 40, 27, 1, 0.1);
      const w = walkTo(t, 1.2, 4.8, 700, 400);
      const eo = { ...EDWIN, hair: GREY, s: 1.25, face: -1, ...w, arm: t > 4.8 ? -1.2 : -0.3, cane: t < 4.8 };
      who(ctx, w.x, 410, eo);
      for (let k = 0; k < 5; k++) { const u = seg(t, 5 + k * 0.35, 7.5); if (u > 0) heart(ctx, 350 + Math.sin(u * 6 + k) * 30 + (k - 2) * 14, 230 - u * 160, 1.1, 1 - u * 0.5); }
    },
  },

  // ======================= The Comet Pill Swindle
  cometVillage: {
    len: 5, still: 4, tint: 'blue',
    draw(ctx, t) {
      nightSky(ctx, 5);
      comet(ctx, lerp(380, 460, t / 6), lerp(120, 100, t / 6), 1.1);
      floorAt(ctx, 410, 'rgba(60,70,60,.9)');
      village(ctx, 410, 1);
      const spots = [140, 250, 330, 420, 520];
      spots.forEach((x, i) => {
        const look = seg(t, 0.4 + i * 0.4, 1.0 + i * 0.4);
        who(ctx, x, 418, { ...FOLK[i], s: (FOLK[i].s || 1) * 1.05, face: 1, arm: lerp(-0.1, -2.7, ease(look)) + Math.sin(t * 2 + i) * 0.05 });
      });
    },
  },
  gadgeArrives: {
    len: 6, still: 5, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 37); floorAt(ctx, 410, 'rgba(150,130,100,.28)');
      village(ctx, 410, 0);
      who(ctx, 90, 418, { ...FOLK[0], s: 1.05, face: 1 });
      who(ctx, 150, 418, { ...NELL, face: 1 });
      const w = walkTo(t, 0, 3, 760, 440);
      cart(ctx, w.x + 90, 410, { roll: -w.x / 22 });
      const twirl = seg(t, 3.2, 4.4), lift = seg(t, 4.6, 5.4);
      const o = { ...GADGE, s: 1.3, face: -1, ...w, arm: w.walking ? -1.2 : lift > 0 ? lerp(-2.2, -2.9, ease(lift)) : -2.2 + Math.sin(twirl * 14) * 0.15 * (twirl < 1 ? 1 : 0) };
      who(ctx, w.x, 410, o);
      if (lift > 0) { const [hx, hy] = handAt(w.x, 410, o); cut(ctx, rectP(hx - 8, hy - 30, 16, 26), '#7a9a7a', { margin: 1.5, line: 1.2 }); cut(ctx, rectP(hx - 4, hy - 36, 8, 7), K.woodD, { margin: 1, line: 1 }); }
    },
  },
  gadgeSells: {
    len: 5.5, still: 3.6, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 37); floorAt(ctx, 410, 'rgba(150,130,100,.28)');
      cart(ctx, 560, 410);
      const g = { ...GADGE, s: 1.3, face: -1, arm: -1.5 + Math.sin(t * 3) * 0.1, lift: Math.abs(Math.sin(t * 2)) * 3 };
      who(ctx, 460, 410, g);
      // the queue, and coins flying into his hat
      [330, 250, 170, 90].forEach((x, i) => who(ctx, x + Math.sin(t * 2.4 + i) * 3, 418, { ...FOLK[i], s: (FOLK[i].s || 1) * 1.05, face: 1, arm: i === 0 ? -1.4 : -0.2 }));
      for (let k = 0; k < 6; k++) {
        const u = ((t * 0.9 + k / 6) % 1);
        const x = lerp(380, 445, u), y = 300 - Math.sin(u * Math.PI) * 90;
        ctx.save(); ctx.globalAlpha = u < 0.9 ? 1 : (1 - u) * 10; cut(ctx, circP(x, y, 5), K.brass, { margin: 1, line: 1 }); ctx.restore();
      }
      for (let k = 0; k < 3; k++) { const u = ((t * 0.6 + k / 3) % 1); pillBox(ctx, lerp(430, 360, u), 300 - Math.sin(u * Math.PI) * 60, 1.1, u * 3); }
      balloon(ctx, 430, 110, 210, 70, 470, 175);
      words(ctx, 'POISON GAS!', 430, 120, 26, { caps: true, c: K.red });
    },
  },
  nellAsks: {
    len: 5, still: 4, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 41); floorAt(ctx, 410, 'rgba(150,130,100,.28)');
      cart(ctx, 560, 410);
      const tug = seg(t, 0.4, 2) < 1 ? Math.sin(t * 8) * 0.12 : 0;
      who(ctx, 330, 410, { ...NELL, s: 0.8, face: 1, arm: -1.5 + tug });
      const g = { ...GADGE, s: 1.3, face: -1, arm: -0.3, lift: seg(t, 3, 3.3) * (1 - seg(t, 3.5, 4)) * 14, sweat: t > 2.5 ? t * 0.7 : 0 };
      who(ctx, 420, 410, g);
      const a = ease(seg(t, 1.2, 1.8));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; balloon(ctx, 250, 140, 170, 90, 312, 230); words(ctx, '?', 250, 166, 70, { caps: true, c: K.red }); ctx.restore(); }
    },
  },
  gadgeFlusters: {
    len: 5, still: 2.4, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 43); floorAt(ctx, 410, 'rgba(150,130,100,.28)');
      // signposts: Paris one way, Peoria the other
      stroke(ctx, [[180, 410], [180, 200]], 6, K.woodD);
      for (const [y, txt, d] of [[214, 'PARIS', -1], [254, 'PEORIA', 1]]) {
        cut(ctx, polyP(d > 0 ? [[180, y], [290, y], [306, y + 15], [290, y + 30], [180, y + 30]] : [[180, y], [70, y], [54, y + 15], [70, y + 30], [180, y + 30]]), K.sheet, { margin: 1.5, line: 1.2 });
        words(ctx, txt, 180 + d * 60, y + 22, 16, { caps: true });
      }
      const side = Math.sin(t * 2.4) > 0 ? 1 : -1;
      const g = { ...GADGE, s: 1.3, face: side, arm: -1.6, sweat: t * 0.7 };
      who(ctx, 400, 410, g);
      // pills spilling out of a box in the other hand
      for (let k = 0; k < 10; k++) {
        const u = (t * 0.5 + k / 10) % 1, x = 400 + (k - 5) * 9 + u * 20 * (k % 2 ? 1 : -1), y = 290 + u * u * 120;
        cut(ctx, circP(x, Math.min(y, 404), 3.5), '#efe6cf', { margin: 0, line: 0.8, shadow: false });
      }
      who(ctx, 530, 410, { ...NELL, s: 0.8, face: -1, arm: -0.9, arm2: -0.9 });
    },
  },
  paperInsert: {
    len: 5.5, still: 5, tint: 'sepia', say: 'Comet’s tail harmless. The tail is far too thin to hurt anyone, says an astronomer.',
    draw(ctx, t) {
      set(ctx, 47, ['rgba(122,82,51,.25)', 'rgba(209,161,75,.2)']);
      const u = ease(seg(t, 0, 1.2));
      ctx.save(); ctx.translate(320, 240 + (1 - u) * 60); ctx.rotate(lerp(0.25, -0.02, u)); ctx.scale(lerp(0.7, 1, u), lerp(0.7, 1, u));
      cut(ctx, rectP(-250, -200, 500, 400), '#f1ead8', { margin: 4 });
      words(ctx, 'THE VILLAGE STAR', 0, -152, 34, { caps: true });
      stroke(ctx, [[-230, -138], [230, -138]], 1.5); stroke(ctx, [[-230, -132], [230, -132]], 1);
      words(ctx, 'COMET’S TAIL HARMLESS', 0, -88, 36, { caps: true });
      words(ctx, 'Far too thin to hurt anyone,', 0, -50, 22); words(ctx, 'says the astronomer.', 0, -24, 22);
      // a little engraving of the astronomer at his telescope
      cut(ctx, rectP(-224, 10, 170, 150), '#e6dcc3', { margin: 1.5, line: 1.2 });
      ctx.save(); ctx.beginPath(); ctx.rect(-224, 10, 170, 150); ctx.clip();
      const ast = { kind: 'scholar', coat: '#4a4a52', hair: '#9a9a9a', beard: true, s: 0.72, face: 1, arm: -1.9 };
      who(ctx, -190, 168, ast);
      const [ax, ay] = handAt(-190, 168, ast);
      ctx.save(); ctx.translate(ax - 6, ay + 6); ctx.rotate(-0.55); cut(ctx, rectP(-14, -7, 84, 14), K.brass, { margin: 1.5, line: 1.2 }); ctx.restore();
      stroke(ctx, [[ax + 4, ay + 8], [ax - 8, 160]], 2.5, K.woodD); stroke(ctx, [[ax + 4, ay + 8], [ax + 20, 160]], 2.5, K.woodD);
      ctx.restore();
      for (let i = 0; i < 12; i++) scribble(ctx, i < 6 ? -36 : -36, 224 - (i % 4 === 3 ? 60 : 0), 24 + i * 12, 1, 90 + i);
      ctx.restore();
    },
  },
  gadgeChase: {
    len: 5.5, still: 2.5, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 53);
      // a hill that runs down to the right
      cut(ctx, P2((p) => { p.moveTo(0, 360); p.quadraticCurveTo(360, 360, FW, 470); p.lineTo(FW, FH); p.lineTo(0, FH); p.closePath(); }), '#9aa06e', { margin: 0, line: 1.4, shadow: false });
      const hillY = (x) => { const u = x / FW; return lerp(lerp(360, 360, u), lerp(360, 470, u), u); };
      const scroll = t * 40;
      for (let k = 0; k < 4; k++) { const x = ((k * 200 - scroll) % 800 + 800) % 800 - 100; cut(ctx, ellP(x, 170 + (k % 2) * 30, 50, 16), '#e9e2cf', { margin: 1, line: 1, shadow: false }); }
      // Gadge and his cart: running, then riding it down the hill
      const ride = seg(t, 3.4, 6);
      const gx = lerp(220, 420, seg(t, 0, 3.4)) + ride * ride * 320;
      cart(ctx, gx + 100, hillY(gx + 100) + 4, { roll: t * 6, tip: 0.15 * ride });
      const g = { ...GADGE, s: 1.15, face: 1, walking: ride === 0, walk: t * 14, arm: ride > 0 ? -2.8 : -1.4, sweat: t * 0.9, lift: ride > 0 ? 6 : 0 };
      // riding: standing on top of the cart, surfing it down the hill
      if (ride > 0) who(ctx, gx + 100, hillY(gx + 100) - 116, g); else who(ctx, gx, hillY(gx), g);
      for (let k = 0; k < 6; k++) { const u = (t * 0.8 + k / 6) % 1; cut(ctx, circP(gx + 60 - u * 160, hillY(gx) - 120 + u * u * 110, 3.5), '#efe6cf', { margin: 0, line: 0.8, shadow: false }); }
      // the village, brooms up
      [0, 1, 2].forEach((i) => {
        const x = lerp(-60 - i * 70, 130 - i * 70, seg(t, 0.5, 6)), o = { ...FOLK[i], s: (FOLK[i].s || 1) * 1.05, face: 1, walking: true, walk: t * 12 + i, arm: -2.5 };
        who(ctx, x, hillY(x) + 4, o);
        const [hx, hy] = handAt(x, hillY(x) + 4, o);
        stroke(ctx, [[hx, hy + 20], [hx + 10, hy - 50]], 3, K.woodD);
        cut(ctx, polyP([[hx + 4, hy - 48], [hx + 22, hy - 52], [hx + 20, hy - 80], [hx + 2, hy - 76]]), '#c9a57a', { margin: 1, line: 1 });
      });
    },
  },
  cometNight: {
    len: 5, still: 5.5, tint: 'blue',
    draw(ctx, t) {
      nightSky(ctx, 9);
      comet(ctx, lerp(520, 600, t / 6), 90, 1.2);
      floorAt(ctx, 410, 'rgba(60,70,60,.9)');
      village(ctx, 410, 1 - seg(t, 0.8, 4.2));
      // a cat on the roof
      cut(ctx, P2((p) => { p.ellipse(200, 268, 14, 9, 0, 0, TAU); }), '#2a2a30', { margin: 1, line: 1 });
      cut(ctx, polyP([[206, 256], [210, 248], [214, 258], [218, 250], [220, 262]]), '#2a2a30', { margin: 1, line: 1 });
      for (let k = 0; k < 3; k++) { const u = (t * 0.35 + k / 3) % 1; words(ctx, k ? 'z' : 'Z', 60 + u * 40, 260 - u * 80, 22 + k * 4, { a: (1 - u) * seg(t, 2, 3), c: '#f3ead2' }); }
    },
  },

  // ======================= The Map That Lied
  mapsTwo: {
    len: 5, still: 3, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 59); wallAt(ctx, 410); floorAt(ctx, 410);
      const stompB = Math.max(0, Math.sin(t * 3)) * 4, stompP = Math.max(0, Math.sin(t * 3 + Math.PI)) * 4;
      who(ctx, 150, 410 - stompB, { ...BLUSTER, face: 1, arm: -1.9 });
      who(ctx, 500, 410 - stompP, { ...PLUMB, face: -1, arm: -1.9 });
      mapSheet(ctx, 250, 170 - stompB, 'round', { rot: -0.06 + Math.sin(t * 6) * 0.03 });
      mapSheet(ctx, 400, 170 - stompP, 'long', { rot: 0.06 + Math.sin(t * 6 + 1) * 0.03 });
    },
  },
  mapDuel: {
    len: 7, still: 5.6, tint: 'amber',
    draw(ctx, t) {
      set(ctx, 61, ['rgba(209,161,75,.3)', 'rgba(168,67,47,.15)']);
      sun(ctx, 320, 380, 70 + t * 4);
      floorAt(ctx, 380, 'rgba(124,148,80,.45)');
      const pace = seg(t, 0.6, 3.4), turned = t > 3.8;
      const bx = lerp(300, 150, pace), px = lerp(340, 490, pace);
      const aim = ease(seg(t, 4, 4.6));
      const bo = { ...BLUSTER, s: 1.15, face: turned ? 1 : -1, walking: pace > 0 && pace < 1, walk: t * 6, arm: lerp(-0.1, -1.55, aim) };
      const po = { ...PLUMB, s: 1.05, face: turned ? -1 : 1, walking: pace > 0 && pace < 1, walk: t * 6 + 1, arm: lerp(-0.1, -1.55, aim) };
      who(ctx, bx, 400, bo); who(ctx, px, 400, po);
      if (aim > 0) {
        const [bhx, bhy] = handAt(bx, 400, bo), [phx, phy] = handAt(px, 400, po);
        quill(ctx, bhx, bhy, -0.1, 1.1); quill(ctx, phx, phy, Math.PI + 0.1, 1.1);
      }
      // the archivist runs in, hands up
      const run = seg(t, 5, 6.3);
      if (run > 0) { const x = lerp(-40, 320, ease(run)); who(ctx, x, 430, { s: 1.1, face: 1, walking: run < 1, walk: t * 14, arm: -2.8, arm2: -2.8 }); }
      for (let k = 0; k < 3; k++) words(ctx, String(k + 1), lerp(300, 150, (k + 1) / 3) - 20, 200, 30, { caps: true, a: seg(t, 0.6 + k * 0.93, 1 + k * 0.93) * (1 - seg(t, 3.6, 4)) });
    },
  },
  mapAsk: {
    len: 6, still: 5.5, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 67); floorAt(ctx, 410);
      who(ctx, 120, 410, { ...BLUSTER, face: 1, arm: -0.3 });
      who(ctx, 520, 410, { ...PLUMB, face: -1, arm: -0.3 });
      who(ctx, 320, 410, { s: 1.15, face: Math.sin(t * 1.2) > 0 ? 1 : -1, arm: -1.2 });
      // Bluster's thought: a tavern mug and a whispering sailor
      const a1 = ease(seg(t, 0.6, 1.4));
      if (a1 > 0) {
        ctx.save(); ctx.globalAlpha = a1; balloon(ctx, 150, 100, 200, 140, 130, 210, true);
        cut(ctx, rectP(102, 80, 34, 44), '#c9a57a', { margin: 1.5, line: 1.2 }); stroke(ctx, [[136, 90], [148, 96], [136, 112]], 3, K.woodD);
        cut(ctx, ellP(119, 80, 20, 7), '#f8f3e6', { margin: 0, line: 1, shadow: false });
        words(ctx, '“They say…”', 190, 104, 18); ctx.restore();
      }
      // Plumb's thought: rowing round the island
      const a2 = ease(seg(t, 2.4, 3.2));
      if (a2 > 0) {
        ctx.save(); ctx.globalAlpha = a2; balloon(ctx, 490, 100, 200, 140, 510, 210, true);
        cut(ctx, ellP(490, 102, 46, 20), K.grass, { margin: 1, line: 1.2 });
        const a = (t - 2.4) * 1.4, bx = 490 + Math.cos(a) * 64, by = 102 + Math.sin(a) * 34;
        cut(ctx, P2((p) => { p.moveTo(bx - 12, by); p.lineTo(bx + 12, by); p.lineTo(bx + 8, by + 6); p.lineTo(bx - 8, by + 6); p.closePath(); }), K.woodD, { margin: 1, line: 1 });
        ctx.restore();
      }
    },
  },
  mapThird: {
    len: 6.5, still: 6, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 71); wallAt(ctx, 410); floorAt(ctx, 410);
      const wave = seg(t, 0, 2.4) < 1 ? Math.sin(t * 5) * 0.2 : 0;
      const bo = { ...BLUSTER, face: 1, arm: t < 2.4 ? -2.6 + wave : lerp(-2.6, -0.2, ease(seg(t, 2.4, 3))) };
      who(ctx, 100, 410, bo);
      if (t < 2.6) { const [hx, hy] = handAt(100, 410, bo); mapSheet(ctx, hx + 30, hy - 40, 'round', { s: 0.6, rot: wave }); }
      // the two maps pinned up side by side
      const pinU = ease(seg(t, 2.4, 3.2));
      if (pinU > 0) {
        ctx.save(); ctx.globalAlpha = pinU;
        mapSheet(ctx, 300, 160, 'round', { s: 1.2, ring: seg(t, 4.2, 5) });
        mapSheet(ctx, 480, 160, 'round', { s: 1.2, rot: 0.03, ring: seg(t, 5, 5.8) });
        ctx.restore();
      }
      // the archivist with a magnifying glass
      const look = seg(t, 3.4, 6), mx = look < 0.5 ? lerp(290, 290, look) : lerp(290, 470, ease((look - 0.5) * 2));
      const ao = { s: 1.15, face: 1, arm: -2.2 };
      who(ctx, 380, 430, ao);
      if (look > 0) { const my = 220; stroke(ctx, [[mx + 18, my + 18], [mx + 40, my + 46]], 6, K.woodD); ctx.save(); ctx.fillStyle = 'rgba(220,236,240,.35)'; ctx.beginPath(); ctx.arc(mx, my, 26, 0, TAU); ctx.fill(); ctx.strokeStyle = K.brass; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
    },
  },
  mapDig: {
    len: 7, still: 6.5, tint: 'sepia',
    draw(ctx, t) {
      set(ctx, 73, ['rgba(63,107,139,.2)', 'rgba(124,148,80,.2)']);
      sea(ctx, 300, t);
      cut(ctx, P2((p) => { p.moveTo(-20, 480); p.lineTo(-20, 330); p.quadraticCurveTo(200, 290, 420, 330); p.quadraticCurveTo(460, 400, 440, 480); p.closePath(); }), '#9aa06e', { margin: 2, line: 1.4 });
      // the hole, and the bricks coming up
      cut(ctx, ellP(250, 420, 50, 12), '#5a4030', { margin: 1, line: 1.2, shadow: false });
      const up = ease(seg(t, 3, 5));
      for (let k = 0; k < 4; k++) { const by = 418 - up * (20 + k * 16); if (up > k * 0.2) cut(ctx, rectP(226 + (k % 2) * 12, by - 12, 36, 14), '#a8432f', { margin: 1.5, line: 1.1 }); }
      for (const [x, face, p, ph] of [[160, 1, PLUMB, 0], [340, -1, null, 1.6]]) {
        const dig = t < 3 ? Math.sin(t * 5 + ph) : 0;
        const o = p ? { ...p, s: 1.05, face, arm: -1.0 + dig * 0.4 } : { s: 1.05, face, arm: -1.0 + dig * 0.4 };
        who(ctx, x, 440, o);
        const [hx, hy] = handAt(x, 440, o);
        stroke(ctx, [[hx, hy - 20], [hx + face * 30, hy + 40]], 3, K.woodD);
        cut(ctx, polyP([[hx + face * 26, hy + 36], [hx + face * 42, hy + 40], [hx + face * 38, hy + 60], [hx + face * 24, hy + 54]]), '#8a8a92', { margin: 1, line: 1 });
      }
      for (let k = 0; k < 4; k++) { const u = (t * 0.9 + k / 4) % 1; if (t < 3) cut(ctx, circP(250 + (k - 1.5) * 20 + u * 30 * (k % 2 ? 1 : -1), 400 - Math.sin(u * Math.PI) * 60, 4), '#5a4030', { margin: 0, line: 0.8, shadow: false }); }
      // the sea serpent: six ducks in a row
      for (let k = 0; k < 6; k++) duck(ctx, 470 + k * 28, 352 + Math.sin(t * 2 + k * 0.8) * 3, 1.15);
      const bl = { ...BLUSTER, s: 0.85, face: 1, arm: -1.75 };
      who(ctx, 408, 466, bl);
      const [tx, ty] = handAt(408, 466, bl);
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(-0.12); cut(ctx, rectP(-6, -5, 46, 10), K.brass, { margin: 1.5, line: 1.1 }); ctx.restore();
      bigMark(ctx, '!', 470, 230, seg(t, 5.5, 6));
    },
  },
  mapShake: {
    len: 5.5, still: 5, tint: 'amber',
    draw(ctx, t) {
      set(ctx, 79); wallAt(ctx, 410); floorAt(ctx, 410);
      const shake = Math.sin(t * 7) * 0.12 * (t > 1 && t < 3.6 ? 1 : 0);
      who(ctx, 230, 410, { ...BLUSTER, face: 1, arm: -1.2 + shake });
      who(ctx, 410, 410, { ...PLUMB, face: -1, arm: -1.2 + shake });
      box(ctx, 480, 330, 120, 80, 'MAPS');
      const into = ease(seg(t, 3.6, 5.2));
      mapSheet(ctx, lerp(150, 540, into), lerp(150, 350, into), 'round', { s: lerp(0.8, 0.4, into), rot: into * 0.4 });
      mapSheet(ctx, lerp(320, 540, into), lerp(130, 345, into), 'long', { s: lerp(0.8, 0.4, into), rot: -into * 0.3 });
      // the archivist writes WHO MADE IT on a card for each
      who(ctx, 90, 430, { s: 0.95, face: 1, arm: -2.4 + Math.sin(t * 2) * 0.1 });
    },
  },

  // ======================= The illustrated song: lantern slides, in colour (the words are set by film.js)
  songTitle: {
    len: 7, still: 3, tint: 'none', slide: true,
    draw(ctx, t) {
      set(ctx, 83, ['rgba(124,148,80,.3)', 'rgba(209,161,75,.25)']);
      // a ball park diamond, a crossed bat and ball
      ctx.save(); ctx.translate(320, 170); ctx.rotate(Math.PI / 4);
      cut(ctx, rectP(-70, -70, 140, 140), '#c9a26a', { margin: 2.5, line: 1.4 });
      for (const [x, y] of [[-70, -70], [70, -70], [70, 70], [-70, 70]]) cut(ctx, rectP(x - 7, y - 7, 14, 14), K.sheet, { margin: 1, line: 1 });
      ctx.restore();
      ctx.save(); ctx.translate(320, 170); ctx.rotate(-0.6 + Math.sin(t * 0.8) * 0.05);
      cut(ctx, P2((p) => { p.moveTo(-110, -5); p.lineTo(60, -11); p.quadraticCurveTo(76, 0, 60, 11); p.lineTo(-110, 4); p.closePath(); }), K.wood, { margin: 2 });
      ctx.restore();
      cut(ctx, circP(380, 120 + Math.sin(t * 1.2) * 4, 16), '#fbf7ec', { margin: 2, line: 1.3 });
      stroke(ctx, [[370, 110], [376, 130]], 1, K.red); stroke(ctx, [[390, 110], [384, 130]], 1, K.red);
    },
  },
  songCrowd: {
    len: 8, still: 3, tint: 'none', slide: true,
    draw(ctx, t) {
      set(ctx, 89, ['rgba(63,107,139,.3)', 'rgba(124,148,80,.25)']);
      // the grandstand: rows of heads and hats
      cut(ctx, polyP([[20, 120], [620, 120], [640, 330], [0, 330]]), '#8a5f3a', { margin: 2.5 });
      cut(ctx, polyP([[10, 96], [630, 96], [640, 124], [0, 124]]), '#a8432f', { margin: 2 });
      const r = rnd(4);
      for (let row = 0; row < 4; row++) for (let i = 0; i < 13; i++) {
        const x = 40 + i * 46 + (row % 2) * 22, y = 160 + row * 46 + Math.sin(t * 2 + i + row) * 1.5;
        cut(ctx, circP(x, y, 11), K.skin, { margin: 1, line: 1, shadow: false });
        const hat = r();
        if (hat < 0.4) cut(ctx, rectP(x - 14, y - 12, 28, 5), '#d9c48a', { margin: 0, line: 1, shadow: false });
        else if (hat < 0.7) cut(ctx, ellP(x, y - 9, 11, 6), '#3a3026', { margin: 0, line: 1, shadow: false });
        else cut(ctx, ellP(x, y - 9, 16, 5), ['#7a3b52', '#3f6b8b', '#5e7a5a'][i % 3], { margin: 0, line: 1, shadow: false });
      }
      for (let k = 0; k < 5; k++) { const x = 70 + k * 125, a = Math.sin(t * 2.2 + k) * 0.12; ctx.save(); ctx.translate(x, 96); stroke(ctx, [[0, 0], [0, -50]], 2, K.woodD); ctx.rotate(a); cut(ctx, polyP([[0, -50], [40, -42], [0, -34]]), k % 2 ? '#3f6b8b' : K.red, { margin: 1, line: 1 }); ctx.restore(); }
    },
  },
  songPeanuts: {
    len: 8, still: 3, tint: 'none', slide: true,
    draw(ctx, t) {
      set(ctx, 97, ['rgba(209,161,75,.35)', 'rgba(168,67,47,.15)']);
      floorAt(ctx, 305, 'rgba(124,148,80,.35)');
      const o = { kind: 'pupil', cap: true, coat: '#efe6cf', hair: '#7a5a30', s: 1.25, face: 1, arm: -2.4 + Math.sin(t * 2) * 0.15 };
      who(ctx, 260, 318, o);
      const [hx, hy] = handAt(260, 318, o);
      cut(ctx, polyP([[hx - 14, hy - 40], [hx + 14, hy - 40], [hx + 10, hy], [hx - 10, hy]]), '#d9bb7c', { margin: 1.5, line: 1.2 });
      words(ctx, 'PEANUTS', hx, hy - 16, 9, { caps: true, c: K.red });
      cut(ctx, rectP(190, 178, 140, 20), K.wood, { margin: 2 }); // the tray
      for (let k = 0; k < 6; k++) cut(ctx, ellP(200 + k * 22, 174, 8, 5), '#c9a26a', { margin: 0, line: 1, shadow: false });
      for (let k = 0; k < 5; k++) { const u = (t * 0.4 + k / 5) % 1; cut(ctx, ellP(420 + k * 30, 80 + u * 220, 7, 4.5), '#c9a26a', { margin: 0, line: 1, shadow: false }); }
    },
  },
  songRoot: {
    len: 8, still: 3, tint: 'none', slide: true,
    draw(ctx, t) {
      set(ctx, 101, ['rgba(63,107,139,.3)', 'rgba(209,161,75,.25)']);
      floorAt(ctx, 305, 'rgba(138,95,58,.4)');
      [90, 200, 320, 440, 550].forEach((x, i) => {
        const jump = Math.max(0, Math.sin(t * 3 + i * 1.3)) * 10;
        const o = { ...FOLK[i], s: (FOLK[i].s || 1) * 1.05, face: i % 2 ? -1 : 1, arm: -2.8, arm2: -2.6 };
        who(ctx, x, 320 - jump, o);
        const [hx, hy] = handAt(x, 320 - jump, o);
        if (i % 2 === 0) cut(ctx, ellP(hx, hy - 10, 14, 4), '#d9c48a', { margin: 1, line: 1 });
      });
    },
  },
  songStrikes: {
    len: 8, still: 2, tint: 'none', slide: true,
    draw(ctx, t) {
      set(ctx, 103, ['rgba(124,148,80,.3)', 'rgba(209,161,75,.25)']);
      floorAt(ctx, 305, 'rgba(124,148,80,.45)');
      const cyc = t % 2.6, swing = ease(seg(cyc, 1.0, 1.35));
      const bo = { kind: 'scholar', coat: '#efe6cf', hair: '#3a3026', cap: true, s: 1.15, face: 1, arm: lerp(-2.6, -0.6, swing) };
      who(ctx, 260, 318, bo);
      const [hx, hy] = handAt(260, 318, bo);
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(lerp(-2.2, 0.4, swing));
      cut(ctx, P2((p) => { p.moveTo(0, -4); p.lineTo(90, -8); p.quadraticCurveTo(100, 0, 90, 8); p.lineTo(0, 4); p.closePath(); }), K.wood, { margin: 1.5 });
      ctx.restore();
      const bx = lerp(620, 150, seg(cyc, 0.4, 1.5));
      cut(ctx, circP(bx, 228, 7), '#fbf7ec', { margin: 1.5, line: 1.1 });
      // the umpire
      const um = { kind: 'scholar', coat: '#232a3d', hair: '#5a4a3a', bowler: true, s: 1.1, face: 1, arm: cyc > 1.6 ? -2.9 : -0.2 };
      who(ctx, 110, 320, um);
      words(ctx, 'OUT!', 110, 90, 34, { caps: true, c: K.red, a: seg(cyc, 1.6, 1.8) });
    },
  },
};

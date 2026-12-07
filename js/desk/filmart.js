// The pictures in the Nickel's films (js/desk/films.js has the words, js/desk/film.js plays them). Built from the
// game's own art (js/desk/filmstage.js): the sets are renders of the game's places (img/films/*.jpg), the people are
// drawn by the game's own person painter, and the Archivist is the game's own rig. Props are cut with bookart.js's
// tools in the game look (cel shading, heavy ink). Drawn in colour; the viewer turns a film scene into a tinted
// black-and-white picture (sepia, amber for daytime rooms, blue for night), the way 1910 prints were tinted. The
// song's lantern slides stay in colour, like hand-coloured glass, with the game's people on them.
//
// A scene is { len (seconds), still (the time shown when motion is reduced), tint, say?, draw(ctx, t) } on a
// 640 × 480 frame (4:3). Scenes play once and hold their last moment; nothing flashes.
import {
  K, TAU, clamp01, ease, seg, lerp, rnd, P2, rectP, polyP, circP, ellP, cut, pin, stroke, words, scribble,
  writeIn, box, envelope, setLook,
} from './bookart.js';
import * as S from './filmstage.js';
S.preload(['square-day', 'square-night', 'office-mine', 'office-curator', 'union-day', 'sydney-day', 'burial-day', 'lodge-room', 'lodge-kitchen']);
export const warmSets = () => S.fetchSets(); // the film viewer calls this when it opens

export const FW = 640, FH = 480;

// ---------- light, the desk top for close-ups, and the lantern slides' painted glass
function pool(ctx, x, y, r, a = 0.32) { // a warm pool of gaslight
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,190,100,${a})`); g.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
}
function shade(ctx, a = 0.45) { // the room falls into shadow at its edges
  const g = ctx.createRadialGradient(FW * 0.55, FH * 0.35, FH * 0.25, FW * 0.5, FH * 0.45, FW * 0.75);
  g.addColorStop(0, 'rgba(8,10,16,0)'); g.addColorStop(1, `rgba(8,10,16,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
}
// The still parts of a picture (the desk top) are drawn once per screen size and then copied: drawing them piece
// by piece every frame was too slow on a software canvas. A few are kept, the oldest dropped.
const BACKS = new Map();
function cached(ctx, key, fn) {
  const c = ctx.canvas, m = ctx.getTransform(), k = `${key}|${c.width}x${c.height}|${m.a.toFixed(4)},${m.d.toFixed(4)},${m.e.toFixed(1)},${m.f.toFixed(1)}`;
  let img = BACKS.get(k);
  if (!img) {
    img = document.createElement('canvas'); img.width = c.width; img.height = c.height;
    const g = img.getContext('2d'); g.setTransform(m); fn(g);
    BACKS.set(k, img);
    if (BACKS.size > 4) BACKS.delete(BACKS.keys().next().value);
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, 0, 0); ctx.restore();
}

// a lantern slide's painted ground: soft washes of colour on glass (the song only)
function glass(ctx, seed = 1, washes = ['rgba(63,107,139,.16)', 'rgba(209,161,75,.2)']) {
  ctx.fillStyle = K.page; ctx.fillRect(0, 0, FW, FH);
  const r = rnd(seed * 97 + 5);
  for (let i = 0; i < 5; i++) {
    const x = r() * FW, y = r() * FH, rad = 150 + r() * 190;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, washes[i % washes.length]); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
  }
}
// a lantern slide's ground from y down: a painted wash (the ball field, the stands)
function floorAt(ctx, y, c) {
  ctx.save(); ctx.fillStyle = c; ctx.fillRect(0, y, FW, FH - y); ctx.restore();
  stroke(ctx, [[0, y], [FW, y]], 1.4, K.ink, 0.5);
}
// a desk top under the lamp, for papers seen close up (the game's desk: wood and a green baize blotter)
function tabletop(ctx) {
  ctx.fillStyle = '#4a2f1c'; ctx.fillRect(0, 0, FW, FH);
  for (let y = 0; y < FH; y += 9) stroke(ctx, [[0, y], [FW * 0.3, y + 2], [FW * 0.7, y - 1], [FW, y + 1]], 1, 'rgba(10,6,2,.22)');
  cut(ctx, rectP(48, 30, FW - 96, FH - 60), '#3d5a40', { margin: 0, line: 1.6, shadow: false, cel: false });
  stroke(ctx, [[58, 40], [FW - 58, 40], [FW - 58, FH - 40], [58, FH - 40], [58, 40]], 1, 'rgba(255,230,180,.18)');
  pool(ctx, 320, 220, 330, 0.36); shade(ctx, 0.5);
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
    for (const [k, r] of [[0.35, 4], [0.65, 7]]) cut(ctx, circP(lerp(tx, x, k), lerp(ty, y + h / 2, k), r), K.sheet, { margin: 1.5, line: 1.2, cel: false });
    const g = P2((p) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; p.moveTo(x + Math.cos(a) * w * 0.42 + w * 0.2, y + Math.sin(a) * h * 0.38); p.arc(x + Math.cos(a) * w * 0.42, y + Math.sin(a) * h * 0.38, w * 0.2, 0, TAU); } p.moveTo(x + w * 0.44, y); p.ellipse(x, y, w * 0.44, h * 0.42, 0, 0, TAU); });
    cut(ctx, g, K.sheet, { margin: 2, line: 0, cel: false });
  } else {
    cut(ctx, P2((p) => { p.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); }), K.sheet, { margin: 2, line: 1.4, cel: false });
    cut(ctx, polyP([[x - 10, y + h / 2 - 6], [tx, ty], [x + 8, y + h / 2 - 4]]), K.sheet, { margin: 0, line: 0, shadow: false });
    stroke(ctx, [[x - 10, y + h / 2 - 3], [tx, ty], [x + 8, y + h / 2 - 1]], 1.4);
  }
}
// where someone is when they walk from x0 to x1 between times a and b
function walkTo(t, a, b, x0, x1) {
  const u = seg(t, a, b), x = lerp(x0, x1, u);
  return { x, walking: u > 0 && u < 1, walk: Math.abs(x - x0) * 0.09 };
}
// ---------- slapstick & silent-film theatre helpers (shake, iris mask, comic burst, pop-in word, dust puffs)
function shake(ctx, t, a, b, amp = 8) {
  const u = seg(t, a, b);
  if (u <= 0 || u >= 1) return;
  const k = Math.sin(u * Math.PI) * amp;
  ctx.translate(Math.sin(t * 70) * k, Math.cos(t * 53) * k * 0.7);
}
function iris(ctx, cx, cy, r) {
  ctx.save();
  ctx.fillStyle = '#090807';
  ctx.beginPath(); ctx.rect(0, 0, FW, FH);
  if (r > 0) ctx.arc(cx, cy, r, 0, TAU, true);
  ctx.fill('evenodd');
  ctx.restore();
}
function burst(ctx, x, y, r, n = 10, rot = 0, c = '#f5d278') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * TAU, rr = i % 2 ? r * 0.45 : r;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  cut(ctx, polyP(pts), c, { margin: 2, line: 1.8, cel: false });
  ctx.restore();
}
function comicPop(ctx, text, x, y, t, a, b, { size = 34, c = K.red, bg = '#fbf7ec', rot = -0.08 } = {}) {
  const u = seg(t, a, b);
  if (u <= 0) return;
  const sc = u < 0.25 ? lerp(0.3, 1.18, ease(u / 0.25)) : u < 0.45 ? lerp(1.18, 1, (u - 0.25) / 0.2) : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  const w = Math.max(84, text.length * size * 0.56 + 26), h = size + 20;
  cut(ctx, rectP(-w / 2, -h / 2, w, h), bg, { margin: 2.5, line: 2, cel: false });
  words(ctx, text, 0, size * 0.34, size, { caps: true, c });
  ctx.restore();
}
function dust(ctx, x, y, t, n = 4) {
  for (let i = 0; i < n; i++) {
    const u = (t * 2.2 + i / n) % 1;
    ctx.save(); ctx.globalAlpha = (1 - u) * 0.65;
    cut(ctx, circP(x - u * 46, y - u * 16 - Math.sin(u * Math.PI) * 8, 6 + u * 12), '#e8e0cc', { margin: 0, line: 1, shadow: false, cel: false });
    ctx.restore();
  }
}


// ---------- things
// the filing cabinet of little drawers, A to XYZ (left edge x, floor y). open: { D: 0..1, P: 0..1 }
const DRAWERS = 'ABCDEFGHIJKLMNOPQRSTUVW'.split('').concat(['XYZ']);
function drawerCab(ctx, x, y, open = {}) {
  const cw = 46, ch = 40, cols = 6, rows = 4, top = y - 92 - rows * ch;
  cut(ctx, rectP(x, top - 14, cols * cw + 16, rows * ch + 106), '#4e321e', { margin: 3 });
  cut(ctx, rectP(x + 10, top + rows * ch + 10, cols * cw - 4, 62), '#3e2716', { margin: 0, line: 1.4, shadow: false }); // the cupboard below
  for (const k of [0, 1]) cut(ctx, rectP(x + 16 + k * (cols * cw / 2 - 2), top + rows * ch + 16, cols * cw / 2 - 14, 50), '#4e321e', { margin: 0, line: 1.2, shadow: false });
  cut(ctx, rectP(x - 6, top - 22, cols * cw + 28, 12), '#6e4a2c', { margin: 2 });
  for (let i = 0; i < DRAWERS.length; i++) {
    const L = DRAWERS[i], cx = x + 8 + (i % cols) * cw, cy = top + Math.floor(i / cols) * ch, o = open[L] || 0;
    // an open drawer: a dark hole, and the drawer front pulled out toward us (bigger, a little lower)
    if (o > 0) cut(ctx, rectP(cx + 2, cy + 2, cw - 4, ch - 4), '#140c07', { margin: 0, line: 1, shadow: false });
    const k = 1 + o * 0.2;
    ctx.save(); ctx.translate(cx + cw / 2, cy + ch / 2 + o * 7); ctx.scale(k, k); ctx.translate(-(cx + cw / 2), -(cy + ch / 2));
    cut(ctx, rectP(cx + 2, cy + 2, cw - 4, ch - 4), o > 0 ? '#7a5232' : '#5e3d24', { margin: o > 0 ? 1 : 0, line: 1.3, shadow: o > 0 });
    cut(ctx, rectP(cx + 10, cy + 8, cw - 20, 14), '#e6dfcc', { margin: 0, line: 0.9, shadow: false, cel: false });
    words(ctx, L, cx + cw / 2, cy + 19.5, L.length > 1 ? 10 : 13, { caps: true });
    cut(ctx, circP(cx + cw / 2, cy + 30, 3), K.brass, { margin: 0, line: 0.8, shadow: false, cel: false });
    ctx.restore();
  }
  for (const lx of [x + 6, x + cols * cw - 4]) cut(ctx, rectP(lx, y - 20, 14, 20), '#2e1d12', { margin: 1.5 });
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
function cart(ctx, x, y, o = {}) { // Gadge's pill cart; x = middle, wheels on y
  const tip = o.tip || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tip);
  cut(ctx, rectP(-66, -120, 132, 80), '#5a2228', { margin: 2.5 });
  cut(ctx, rectP(-72, -128, 144, 10), '#3a1a1c', { margin: 1.5 });
  cut(ctx, rectP(-58, -112, 116, 30), '#e6dfcc', { margin: 1, line: 1, shadow: false, cel: false });
  words(ctx, 'PROF. GADGE’S', 0, -100, 11, { caps: true, c: K.red });
  words(ctx, 'COMET PILLS', 0, -86, 14, { caps: true });
  for (let k = 0; k < 5; k++) cut(ctx, rectP(-52 + k * 22, -74, 16, 22), '#d9c9a1', { margin: 1, line: 1, shadow: false });
  stroke(ctx, [[-66, -60], [-104, -82]], 3, K.woodD); // the handles, on the side you push from
  const wheel = window.museum?.art?.tex('wheelF');
  for (const wx of [-40, 40]) { ctx.save(); ctx.translate(wx, -22); ctx.rotate(o.roll || 0); if (wheel) ctx.drawImage(wheel, -25, -25, 50, 50); else cut(ctx, circP(0, 0, 22), K.woodD, { margin: 2 }); ctx.restore(); }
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
function bigMark(ctx, ch, x, y, a = 1, size = 54) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  cut(ctx, circP(x, y - size * 0.32, size * 0.55), K.sheet, { margin: 2, line: 1.4, cel: false });
  words(ctx, ch, x, y, size, { caps: true, c: K.red });
  ctx.restore();
}

// ---------- the scenes: the game's places (S.backdrop: renders of the game, img/films) and the game's people (S.person,
// S.archivist). Feet stand at about y 440 to 456, on the floor or the sidewalk of the picture behind.
const OUT = { zoom: 1.2, ay: 0 }; // street pictures: crop off the cut edge of the world at the bottom
function sweat(ctx, x, y, ph) {
  for (let k = 0; k < 2; k++) { const u = (ph + k * 0.5) % 1; ctx.save(); ctx.globalAlpha *= 1 - u; cut(ctx, ellP(x - k * 6, y + u * 30, 2.6, 4), '#cfe4ee', { margin: 0, line: 1, shadow: false }); ctx.restore(); }
}
function sign(ctx, text, x, y, w, size = 16) { // a painted board, like the game's signs (dark wood, brass letters)
  cut(ctx, rectP(x - w / 2, y - size, w, size * 1.7), '#36210f', { margin: 2, line: 1.6, cel: false });
  ctx.save(); ctx.strokeStyle = K.brass; ctx.lineWidth = 1.2; ctx.strokeRect(x - w / 2 + 4, y - size + 4, w - 8, size * 1.7 - 8); ctx.restore();
  words(ctx, text, x, y + size * 0.38, size, { caps: true, c: K.brass });
}
function zzz(ctx, x, y, t, c = K.ink, a = 1) { for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; words(ctx, k ? 'z' : 'Z', x + u * 30, y - u * 60, 18 + k * 5, { a: (1 - u) * a, c }); } }
function cometSky(ctx, x, y, s = 1, a = 1) { // the game's own comet, drawn with light
  const img = window.museum?.art?.tex('comet'); if (!img) return comet(ctx, x, y, s);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; const w = 360 * s, h = w / 3; ctx.drawImage(img, x - w * 0.86, y - h / 2, w, h); ctx.restore();
}
function telescope(ctx, x, y, rot = -0.5, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(ctx, rectP(-16, -8, 96, 16), K.brass, { margin: 1.5, line: 1.4 }); cut(ctx, rectP(78, -10, 12, 20), '#8a6a30', { margin: 1, line: 1.2 });
  ctx.restore();
}

// the Village Star's comet story, torn across the middle (centre x, y). half: 'top' (the Professor's: the scary
// headline) or 'bottom' (the rest of the sentence, which Nell finds). s scale, rot, dx a sideways nudge
const TEAR = (() => { const r = rnd(41), pts = []; for (let x = -252; x <= 252; x += 21) pts.push([x, 10 + (pts.length % 2 ? 7 : -6) + (r() - 0.5) * 6]); return pts; })();
function torn(ctx, x, y, half, s = 1, rot = 0, dx = 0) {
  ctx.save(); ctx.translate(x + dx, y); ctx.rotate(rot); ctx.scale(s, s);
  const shape = half === 'top' ? [[-250, -200], [250, -200], ...TEAR.slice().reverse()] : [...TEAR, [250, 200], [-250, 200]];
  cut(ctx, polyP(shape), '#f1ead8', { margin: 4 / Math.max(s, 0.3), cel: false });
  ctx.save(); ctx.clip(polyP(shape));
  words(ctx, 'THE VILLAGE STAR', 0, -156, 32, { caps: true });
  stroke(ctx, [[-230, -140], [230, -140]], 1.5); stroke(ctx, [[-230, -134], [230, -134]], 1);
  words(ctx, 'POISON GAS IN THE', 0, -94, 36, { caps: true, c: K.red });
  words(ctx, 'COMET’S TAIL?', 0, -56, 36, { caps: true, c: K.red });
  words(ctx, 'The gas could harm us, says M. Flammarion,', 0, -16, 20);
  words(ctx, 'but he thinks it very unlikely.', 0, 38, 22);
  words(ctx, 'Other astronomers agree: the gas', 0, 78, 20);
  words(ctx, 'is far too thin to hurt anyone.', 0, 104, 20);
  stroke(ctx, [[-230, 126], [230, 126]], 1);
  comet(ctx, 120, 162, 0.5);
  for (let i = 0; i < 3; i++) scribble(ctx, -224, -40, 146 + i * 14, 1, 70 + i);
  ctx.restore(); ctx.restore();
}
// a fish (nose at x, y, facing right), len pixels long
function fish(ctx, x, y, len, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const k = len / 100; ctx.scale(k, k);
  cut(ctx, P2((p) => { p.moveTo(0, 0); p.quadraticCurveTo(-40, -26, -78, -4); p.lineTo(-100, -20); p.lineTo(-96, 0); p.lineTo(-100, 20); p.lineTo(-78, 4); p.quadraticCurveTo(-40, 26, 0, 0); p.closePath(); }), '#8a9a92', { margin: 2 / k, line: 1.3 / Math.sqrt(k) });
  cut(ctx, circP(-14, -4, 3.2), K.ink, { margin: 0, line: 0, shadow: false });
  stroke(ctx, [[-28, -12], [-24, 0], [-28, 12]], 1.2 / Math.sqrt(k), K.ink, 0.7);
  ctx.restore();
}
// a rubber stamp's mark, landing (u 0..1) at (x, y)
function stampMark(ctx, text, x, y, u, rot = -0.12, c = K.red) {
  if (u <= 0) return;
  const k = lerp(1.7, 1, ease(Math.min(1, u * 1.4)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha *= Math.min(1, u * 2.2);
  ctx.font = '28px "IM Fell English SC", Georgia, serif'; const w = ctx.measureText(text).width + 30;
  ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -24, w, 44); ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2 + 5, -19, w - 10, 34);
  words(ctx, text, 0, 8, 26, { caps: true, c });
  ctx.restore();
}
// the rubber stamp coming down at time t0 onto (x, y): the mark stays
function stampDown(ctx, text, x, y, t, t0) {
  const down = ease(seg(t, t0, t0 + 0.35)), up = ease(seg(t, t0 + 0.6, t0 + 1.1));
  if (t > t0 + 0.32) stampMark(ctx, text, x, y, 1, -0.08);
  const hy = y - 140 * (1 - down) - 220 * up - 10;
  if (up < 1 && t > t0 - 0.6) {
    ctx.save(); ctx.globalAlpha *= 1 - up;
    cut(ctx, rectP(x - 60, hy - 14, 120, 18), K.woodD, { margin: 1.5 });
    cut(ctx, rectP(x - 10, hy - 74, 20, 62), K.wood, { margin: 1.5 });
    cut(ctx, circP(x, hy - 84, 18), K.wood, { margin: 1.5 });
    ctx.restore();
  }
}
// a little book (centre x, y): diary or printed book
function bookFlat(ctx, x, y, w, h, c, title = '', rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  cut(ctx, rectP(-w / 2, -h / 2, w, h), c, { margin: 2 });
  cut(ctx, rectP(-w / 2 + 3, h / 2 - 6, w - 6, 4), '#efe6cf', { margin: 0, line: 0.8, shadow: false, cel: false });
  if (title) words(ctx, title, 0, 4, Math.min(14, w / title.length * 1.6), { caps: true, c: K.brass });
  ctx.restore();
}
// the wharf at Saint John: sky, the far shore, the harbour, planks and pilings
function wharf(ctx, t) {
  S.lay(ctx, window.museum?.art?.tex('skyDay'), 0, 0, FW, 330);
  cut(ctx, P2((p) => { p.moveTo(-10, 300); for (let x = -10; x <= 650; x += 16) p.lineTo(x, 280 - Math.abs(Math.sin(x * 0.05)) * 18 - Math.sin(x * 0.011) * 12); p.lineTo(650, 300); p.closePath(); }), '#4a5a48', { margin: 0, line: 1.2, shadow: false });
  sea(ctx, 296, t);
  for (const px of [40, 150, 260, 350]) cut(ctx, rectP(px, 380, 18, 110), '#3e2a1a', { margin: 1.5 });
  cut(ctx, rectP(-10, 360, 390, 26), '#6e4a2c', { margin: 2.5 });
  for (let x = 0; x < 380; x += 36) stroke(ctx, [[x, 362], [x, 384]], 1, K.ink, 0.5);
}

export const FILM_SCENES = {
  // ======================= The Misfiled Love Letter
  loveWrite: {
    len: 5, still: 4.5, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'lodge-room');
      const desk = S.prop(ctx, 'ntable', 430, 458, 120);
      const top = desk ? desk[1] + 8 : 350;
      ctx.save(); ctx.translate(430, top); ctx.rotate(-0.06);
      cut(ctx, rectP(-36, -14, 72, 22), K.sheet, { margin: 1.5, line: 1.1 });
      for (let i = 0; i < 2; i++) scribble(ctx, -30, 30 - i * 18, -6 + i * 8, seg(t, 0.6 + i * 1.2, 1.8 + i * 1.2), 60 + i);
      ctx.restore();
      const o = { face: 1, arm: t < 3.2 ? -0.75 + Math.sin(t * 9) * 0.05 : lerp(-0.75, -0.1, ease(seg(t, 3.2, 3.8))), tilt: t < 3.2 ? 0.08 : -0.04 };
      S.person(ctx, 'edwin', 340, 456, o);
      const [hx, hy] = S.handOf('edwin', 340, 456, o);
      if (t < 3.4) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.9); cut(ctx, rectP(0, -2.5, 46, 5), '#2a2018', { margin: 1, line: 1 }); ctx.restore(); }
      for (let k = 0; k < 4; k++) { const u = seg(t, 3.4 + k * 0.45, 6); if (u > 0) heart(ctx, 330 + Math.sin(u * 5 + k) * 18 + k * 12, 210 - u * 150, 1 + k * 0.15, 1 - u * 0.6); }
    },
  },
  loveNote: {
    len: 5.5, still: 5, tint: 'sepia', say: 'Dear Rose, will you marry me? Your Edwin Pike.',
    draw(ctx, t) {
      cached(ctx, 'table', tabletop);
      ctx.save(); ctx.translate(320, 240); ctx.rotate(-0.025);
      cut(ctx, rectP(-230, -170, 460, 340), K.sheet, { margin: 4, cel: false });
      words(ctx, 'Saint John, May 1870', 196, -132, 17, { align: 'right' });
      writeIn(ctx, 'Dear Rose,', -190, -70, 40, seg(t, 0.3, 1.3), { align: 'left' });
      writeIn(ctx, 'Will you marry me?', -150, 10, 46, seg(t, 1.4, 3.0), { align: 'left' });
      writeIn(ctx, 'Your Edwin Pike', 20, 100, 36, seg(t, 3.2, 4.4), { align: 'left' });
      heart(ctx, 196, 132, 1.1, seg(t, 4.4, 4.9));
      ctx.restore();
    },
  },
  lovePost: {
    len: 5.5, still: 4.6, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'union-day', OUT);
      sign(ctx, 'CITY HALL', 352, 236, 210, 17); // the painted flat over the museum's board: this picture is 1870
      sign(ctx, 'R. ABBOTT', 78, 360, 104, 12);
      const w = walkTo(t, 0, 3.8, -50, 296);
      const reach = ease(seg(t, 4.0, 4.6)), o = { face: 1, ...w, walk: t * 7, arm: lerp(0.05, -1.5, reach), tilt: 0.12 };
      S.person(ctx, 'postman', w.x, 440, o);
      const [hx, hy] = S.handOf('postman', w.x, 440, o);
      if (t < 4.7) envelope(ctx, hx + 4, hy - 2, 30, 20, 0, -0.2);
      zzz(ctx, w.x + 18, 230, t);
    },
  },
  loveDrawer: {
    len: 5, still: 3.2, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-mine');
      const openD = ease(seg(t, 1.4, 2.0)) * (1 - ease(seg(t, 3.4, 3.7)));
      const at = drawerCab(ctx, 330, 448, { D: openD });
      const reading = t < 1.6;
      const o = { face: 1, arm: reading ? -2.3 : lerp(-2.3, -1.5, seg(t, 1.6, 2.2)), tilt: reading ? 0.1 : 0 };
      S.person(ctx, 'dudley', 210, 456, o);
      const [hx, hy] = S.handOf('dudley', 210, 456, o), [dx, dy] = at('D');
      const fly = seg(t, 2.1, 3.0);
      if (fly < 1) { const ex = lerp(hx + 6, dx, ease(fly)), ey = lerp(hy - 6, dy + 10, ease(fly)) - Math.sin(fly * Math.PI) * 50; envelope(ctx, ex, ey, 32, 22, 0, -0.2 + fly); }
      if (reading) { balloon(ctx, 150, 150, 110, 52, 196, 232); words(ctx, 'Dear…', 150, 158, 24); }
      const puff = seg(t, 3.7, 4.6);
      if (puff > 0 && puff < 1) for (let k = 0; k < 5; k++) { const a = -0.5 + k * 0.6; stroke(ctx, [[dx + Math.cos(a) * (20 + puff * 20), dy + 30 + Math.sin(a) * 12], [dx + Math.cos(a) * (30 + puff * 34), dy + 30 + Math.sin(a) * 18]], 2, '#f3ead2', 1 - puff); }
      if (t > 4) for (let k = 0; k < 2; k++) { const u = ((t - 4) * 0.6 + k * 0.5) % 1; words(ctx, '♪', 236 + u * 30, 250 - u * 70, 26, { a: 1 - u, c: '#f3ead2' }); }
    },
  },
  loveIndex: {
    len: 5, still: 4.8, tint: 'amber', say: 'D. Dear. One letter. Filed by Dudley.',
    draw(ctx, t) {
      cached(ctx, 'table', tabletop);
      // looking down into drawer D: the guide card, and Dudley's index card going in
      cut(ctx, rectP(130, 60, 380, 380), '#4e321e', { margin: 3 });
      cut(ctx, rectP(146, 76, 348, 348), '#241509', { margin: 0, line: 1.4, shadow: false });
      for (let k = 0; k < 5; k++) cut(ctx, rectP(160, 300 - k * 4 + k * 22, 320, 70), '#e6dfcc', { margin: 0, line: 0.8, shadow: false, cel: false });
      cut(ctx, rectP(160, 120, 320, 170), '#d9c9a1', { margin: 1, line: 1.2, cel: false });
      cut(ctx, rectP(370, 96, 70, 30), '#d9c9a1', { margin: 1, line: 1.2, cel: false });
      words(ctx, 'D', 405, 120, 26, { caps: true });
      const u = ease(seg(t, 0.2, 1.2));
      ctx.save(); ctx.translate(320, lerp(470, 220, u)); ctx.rotate(lerp(0.2, -0.03, u));
      cut(ctx, rectP(-150, -70, 300, 140), K.sheet, { margin: 3, cel: false });
      stroke(ctx, [[-140, -36], [140, -36]], 1.2, K.red, 0.6);
      writeIn(ctx, 'DEAR', -130, -46, 30, seg(t, 1.3, 2.1), { align: 'left' });
      writeIn(ctx, 'One letter.', -130, 4, 24, seg(t, 2.2, 3.0), { align: 'left' });
      writeIn(ctx, 'Filed by Dudley', -130, 46, 22, seg(t, 3.1, 4.1), { align: 'left' });
      ctx.restore();
    },
  },
  loveYears: {
    len: 7, still: 7.5, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'lodge-kitchen');
      ctx.fillStyle = 'rgba(8,8,12,.45)'; ctx.fillRect(0, 0, FW, FH);
      const age = ease(seg(t, 1.5, 6.5));
      // two windows, two waiting people, forty years
      for (const [wx, young, old, face] of [[40, 'rose', 'roseOld', 1], [410, 'edwin', 'edwinOld', -1]]) {
        cut(ctx, rectP(wx, 110, 190, 250), '#5c3b24', { margin: 3 });
        cut(ctx, rectP(wx + 16, 126, 158, 180), '#2c3c5a', { margin: 0, line: 1.6, shadow: false });
        ctx.save(); ctx.beginPath(); ctx.rect(wx + 16, 126, 158, 180); ctx.clip();
        const y = 420 + Math.sin(t * 1.3 + wx) * 3;
        ctx.save(); ctx.globalAlpha = 1 - age; S.person(ctx, young, wx + 95, y, { s: 1.15, face, arm: 0.05 }); ctx.restore();
        ctx.save(); ctx.globalAlpha = age; S.person(ctx, old, wx + 95, y, { s: 1.15, face, arm: 0.05 }); ctx.restore();
        ctx.restore();
        stroke(ctx, [[wx + 16, 216], [wx + 174, 216]], 4, '#5c3b24');
        cut(ctx, rectP(wx - 8, 300, 206, 16), '#8a5f3a', { margin: 2 });
      }
      const pages = [1870, 1880, 1890, 1900, 1910], k = Math.min(4, Math.floor(seg(t, 0.6, 7.2) * 5)), turn = (seg(t, 0.6, 7.2) * 5) % 1;
      cut(ctx, rectP(270, 110, 100, 120), K.sheet, { margin: 3, cel: false }); pin(ctx, 320, 118);
      words(ctx, 'YEAR', 320, 142, 13, { caps: true, c: K.red });
      words(ctx, String(pages[k]), 320, 196, 34, { caps: true });
      if (k < 4 && turn > 0.7) { const u = (turn - 0.7) / 0.3; ctx.save(); ctx.translate(320, 120); ctx.rotate(-u * 1.2); ctx.globalAlpha = 1 - u; cut(ctx, rectP(-50, 0, 100, 110), K.sheet, { margin: 1, line: 1, cel: false }); ctx.restore(); }
    },
  },
  loveFind: {
    len: 7, still: 3, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-mine');
      const openD = ease(seg(t, 0.2, 0.9)), openP = ease(seg(t, 3.6, 4.2));
      const at = drawerCab(ctx, 330, 448, { D: openD, P: openP });
      const [dx, dy] = at('D'), [px, py] = at('P');
      const o = { face: 1, arm: t < 1.6 ? lerp(-0.1, -2.0, ease(seg(t, 0.8, 1.5))) : t < 3.6 ? -2.3 : lerp(-2.3, -1.4, ease(seg(t, 3.6, 4.4))), tilt: t > 1.8 && t < 3.4 ? 0.08 : 0 };
      S.archivist(ctx, 200, 460, o);
      const [hx, hy] = S.archivistHand(200, 460, o);
      const toP = ease(seg(t, 3.8, 4.8)) * (1 - ease(seg(t, 5.2, 5.9)));
      let lx = t < 0.9 ? dx : t < 1.5 ? lerp(dx, hx, ease(seg(t, 0.9, 1.5))) : hx, ly = t < 0.9 ? dy + 14 : t < 1.5 ? lerp(dy + 14, hy - 8, ease(seg(t, 0.9, 1.5))) : hy - 8;
      lx = lerp(lx, px, toP); ly = lerp(ly, py + 10, toP);
      if (t > 0.6) envelope(ctx, lx + 10, ly, 34, 23, 0, -0.15);
      bigMark(ctx, '?', 250, 110, seg(t, 1.8, 2.3) * (1 - seg(t, 3.3, 3.6)));
      words(ctx, 'P', 250, 120, 52, { caps: true, c: K.red, a: seg(t, 3.5, 3.8) * (1 - seg(t, 4.8, 5.1)) });
      bigMark(ctx, '!', 250, 110, seg(t, 5.4, 5.8));
      if (t > 5.8) {
        const u = ease(seg(t, 5.8, 6.6));
        ctx.save(); ctx.globalAlpha = u; ctx.translate(470, 110); ctx.rotate(-0.06);
        cut(ctx, rectP(-120, -50, 240, 100), '#efe2c2', { margin: 3, cel: false });
        words(ctx, 'To Miss Rose Abbott', 0, -8, 22); words(ctx, 'NOT DELIVERED', 0, 30, 18, { caps: true, c: K.red });
        ctx.restore();
      }
    },
  },
  loveRun: {
    len: 4, still: 2.5, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'sydney-day', { zoom: 1.5, ay: 0.62, dx: lerp(200, -200, t / 4) }); // the street rushes past
      const x = lerp(150, 370, ease(seg(t, 0, 4))), o = { face: 1, walking: true, walk: t * 13, arm: -2.6, arm2: 0.6 };
      S.archivist(ctx, x, 452, o);
      const [hx, hy] = S.archivistHand(x, 452, o);
      envelope(ctx, hx + 4, hy - 12, 34, 23, 0, Math.sin(t * 10) * 0.2);
      for (let k = 0; k < 4; k++) { const u = (t * 2 + k / 4) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - u); cut(ctx, circP(x - 30 - u * 70, 446 - u * 12, 5 + u * 8), '#cdbb98', { margin: 0, line: 0.8, shadow: false }); ctx.restore(); }
    },
  },
  loveYes: {
    len: 6.5, still: 6.5, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'sydney-day', OUT);
      sign(ctx, 'R. ABBOTT', 236, 198, 110, 12);
      // the archivist, at a polite distance
      S.archivist(ctx, 580, 452, { s: 0.92, face: -1, arm: t > 5 ? -2.6 + Math.sin(t * 3) * 0.2 : 0.08 });
      const meet = ease(seg(t, 4, 5.2)), rx = lerp(230, 300, meet);
      const ro = { face: 1, arm: t < 4 ? -1.6 : lerp(-1.6, -1.1, meet), walking: meet > 0 && meet < 1, walk: t * 8, tilt: t < 4 ? 0.1 : 0 };
      S.person(ctx, 'roseOld', rx, 452, ro);
      const [hx, hy] = S.handOf('roseOld', rx, 452, ro);
      if (t < 4.2) envelope(ctx, hx + 4, hy - 10, 40, 27, 1, 0.1);
      const w = walkTo(t, 1.2, 4.8, 700, 400);
      S.person(ctx, 'edwinOld', w.x, 452, { face: -1, ...w, walk: t * 7, arm: t > 4.8 ? -1.1 : 0.05 });
      for (let k = 0; k < 5; k++) { const u = seg(t, 5 + k * 0.35, 7.5); if (u > 0) heart(ctx, 350 + Math.sin(u * 6 + k) * 30 + (k - 2) * 14, 250 - u * 170, 1.1, 1 - u * 0.5); }
    },
  },

  loveWalk: {
    len: 6.5, still: 5, tint: 'sepia', stage: true,
    draw(ctx, t) {
      // the same street the sleepy postman walked in 1870: Rose and Edwin, arm in arm at last
      S.backdrop(ctx, 'union-day', OUT);
      sign(ctx, 'CITY HALL', 352, 236, 210, 17);
      const o = { face: 1, s: 0.98 };
      S.person(ctx, 'postmanOld', 560, 440, { ...o, face: -1, tilt: 0.18 }); // forty years on, still asleep on his feet
      zzz(ctx, 548, 250, t);
      const x = lerp(60, 330, seg(t, 0, 6.5)), w = { walking: true, walk: t * 6 };
      S.person(ctx, 'roseOld', x, 446, { face: 1, ...w, arm: -0.5 });
      S.person(ctx, 'edwinOld', x + 46, 446, { face: 1, ...w, walk: t * 6 + 1, arm: 0.4 });
      for (let k = 0; k < 3; k++) { const u = ((t * 0.35 + k / 3) % 1); heart(ctx, x + 24 + Math.sin(u * 6 + k) * 10, 230 - u * 120, 0.9, 1 - u); }
    },
  },

  // ======================= The Comet Pill Swindle
  cometVillage: {
    len: 5, still: 4, tint: 'blue', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'square-night');
      cometSky(ctx, lerp(470, 540, t / 6), lerp(90, 76, t / 6), 1.1);
      [[100, 2], [210, 1], [320, 4], [430, 0], [540, 3]].forEach(([x, f], i) => {
        const look = ease(seg(t, 0.4 + i * 0.4, 1.0 + i * 0.4));
        S.person(ctx, 'folk:' + f, x, 456, { face: i % 2 ? -1 : 1, up: look > 0.5, arm: lerp(0.05, -2.6, look) + Math.sin(t * 2 + i) * 0.05 });
      });
    },
  },
  gadgeArrives: {
    len: 6, still: 5, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'square-day');
      S.person(ctx, 'folk:0', 80, 456, { face: 1 });
      S.person(ctx, 'nell', 150, 456, { face: 1 });
      const w = walkTo(t, 0, 3, 760, 430);
      cart(ctx, w.x + 110, 452, { roll: -w.x / 22 });
      const twirl = seg(t, 3.2, 4.4), lift = seg(t, 4.6, 5.4);
      const o = { face: -1, ...w, walk: t * 7, arm: w.walking ? -0.9 : lift > 0 ? lerp(-2.2, -2.9, ease(lift)) : -2.2 + Math.sin(twirl * 14) * 0.15 * (twirl < 1 ? 1 : 0) };
      S.person(ctx, 'gadge', w.x, 452, o);
      if (lift > 0) { const [hx, hy] = S.handOf('gadge', w.x, 452, o); cut(ctx, rectP(hx - 8, hy - 30, 16, 26), '#7a9a7a', { margin: 1.5, line: 1.2 }); cut(ctx, rectP(hx - 4, hy - 36, 8, 7), K.woodD, { margin: 1, line: 1 }); }
    },
  },
  gadgeSells: {
    len: 5.5, still: 3.6, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'square-day');
      cart(ctx, 572, 448);
      S.person(ctx, 'gadge', 470, 452, { face: -1, arm: -1.6 + Math.sin(t * 3) * 0.12, bob: Math.abs(Math.sin(t * 2)) * 3 });
      [330, 250, 170, 90].forEach((x, i) => S.person(ctx, 'folk:' + [2, 1, 4, 0][i], x + Math.sin(t * 2.4 + i) * 2, 456, { face: 1, arm: i === 0 ? -1.3 : 0.05 }));
      for (let k = 0; k < 6; k++) {
        const u = ((t * 0.9 + k / 6) % 1), x = lerp(360, 452, u), y = 250 - Math.sin(u * Math.PI) * 90;
        ctx.save(); ctx.globalAlpha = u < 0.9 ? 1 : (1 - u) * 10; cut(ctx, circP(x, y, 5), K.brass, { margin: 1, line: 1 }); ctx.restore();
      }
      for (let k = 0; k < 3; k++) { const u = ((t * 0.6 + k / 3) % 1); pillBox(ctx, lerp(430, 350, u), 262 - Math.sin(u * Math.PI) * 60, 1.1, u * 3); }
      balloon(ctx, 430, 70, 210, 70, 462, 128);
      words(ctx, 'POISON GAS!', 430, 80, 26, { caps: true, c: K.red });
    },
  },
  nellAsks: {
    len: 5, still: 4, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'square-day', { zoom: 1.25, ay: 0.7, dx: -60 });
      cart(ctx, 560, 452);
      const tug = seg(t, 0.4, 2) < 1 ? Math.sin(t * 8) * 0.12 : 0;
      S.person(ctx, 'nell', 300, 458, { s: 1.1, face: 1, arm: -1.3 + tug, up: true });
      S.person(ctx, 'gadge', 420, 456, { s: 1.1, face: -1, arm: 0.1, bob: seg(t, 3, 3.3) * (1 - seg(t, 3.5, 4)) * 14 });
      if (t > 2.5) sweat(ctx, 402, 196, t * 0.7);
      const a = ease(seg(t, 1.2, 1.8));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; balloon(ctx, 200, 150, 170, 90, 270, 250); words(ctx, '?', 200, 176, 70, { caps: true, c: K.red }); ctx.restore(); }
    },
  },
  gadgeFlusters: {
    len: 6, still: 5.6, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'square-day');
      cart(ctx, 130, 452);
      // the Professor waves the half he kept: the scary half
      const wave = Math.sin(t * 5) * 0.12, o = { face: 1, arm: -2.3 + wave };
      S.person(ctx, 'gadge', 300, 452, o);
      const [hx, hy] = S.handOf('gadge', 300, 452, o);
      torn(ctx, hx + 20, hy - 46, 'top', 0.34, -0.08 + wave * 0.5);
      sweat(ctx, 284, 196, t * 0.7);
      // the other half, on the ground, until Nell picks it up
      const w = walkTo(t, 0.6, 2.6, 680, 540), stoop = seg(t, 2.8, 3.4) * (1 - seg(t, 3.8, 4.4));
      const no = { face: -1, ...w, walk: t * 8, arm: lerp(0.05, -0.6, stoop) + (t > 4.4 ? -1.9 : 0), tilt: stoop * 0.25 };
      S.person(ctx, 'nell', w.x, 458, no);
      if (t < 3.6) torn(ctx, 500, 452, 'bottom', 0.17, 0.12);
      else { const [nx, ny] = S.handOf('nell', w.x, 458, no); torn(ctx, nx - 10, ny - 34, 'bottom', 0.17, -0.05); }
      bigMark(ctx, '!', w.x, 150, seg(t, 4.6, 5.0));
    },
  },
  paperInsert: {
    len: 7, still: 6.6, tint: 'sepia', say: 'Poison gas in the comet’s tail? The gas could harm us, says Monsieur Flammarion, the famous astronomer. But he thinks it very unlikely. Other astronomers agree: the gas is far too thin to hurt anyone.',
    draw(ctx, t) {
      cached(ctx, 'table', tabletop);
      const u = ease(seg(t, 0.2, 1.8));
      torn(ctx, 320, 240 - lerp(150, 0, u), 'top', 1, lerp(-0.12, -0.02, u), lerp(-40, 0, u));
      torn(ctx, 320, 240 + lerp(170, 0, u), 'bottom', 1, lerp(0.1, -0.02, u), lerp(60, 0, u));
      // the part the Professor left out, underlined in red
      const r = seg(t, 2.6, 3.6);
      if (r > 0) { ctx.save(); ctx.translate(320, 240); ctx.rotate(-0.02); stroke(ctx, [[-170, 44], [lerp(-170, 170, r), 44]], 3.5, K.red); ctx.restore(); }
    },
  },
  gadgeChase: {
    len: 5.5, still: 2.5, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'sydney-day', { zoom: 1.35, ay: 0, dx: lerp(120, -120, t / 5.5) });
      // Gadge and his cart: running, then riding it away down the street
      const ride = seg(t, 3.4, 6), gx = lerp(220, 400, seg(t, 0, 3.4)) + ride * ride * 360;
      cart(ctx, gx + 110, 452, { roll: t * 6, tip: 0.06 * ride });
      const g = { face: 1, walking: ride === 0, walk: t * 14, arm: ride > 0 ? -2.8 : -1.2 };
      if (ride > 0) S.person(ctx, 'gadge', gx + 110, 452 - 118, g); else S.person(ctx, 'gadge', gx, 452, g);
      sweat(ctx, (ride > 0 ? gx + 110 : gx) - 16, ride > 0 ? 80 : 198, t * 0.9);
      for (let k = 0; k < 6; k++) { const u = (t * 0.8 + k / 6) % 1; cut(ctx, circP(gx + 60 - u * 160, 330 + u * u * 120, 3.5), '#efe6cf', { margin: 0, line: 0.8, shadow: false }); }
      // the town, brooms up
      [4, 2, 1].forEach((f, i) => {
        const x = lerp(-60 - i * 80, 140 - i * 80, seg(t, 0.5, 6)), o = { face: 1, walking: true, walk: t * 12 + i, arm: -2.5 };
        S.person(ctx, 'folk:' + f, x, 456, o);
        const [hx, hy] = S.handOf('folk:' + f, x, 456, o);
        stroke(ctx, [[hx, hy + 20], [hx + 10, hy - 50]], 3.5, K.woodD);
        cut(ctx, polyP([[hx + 4, hy - 48], [hx + 22, hy - 52], [hx + 20, hy - 80], [hx + 2, hy - 76]]), '#c9a57a', { margin: 1, line: 1 });
      });
    },
  },
  cometNight: {
    len: 5, still: 5.5, tint: 'blue', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'square-night');
      cometSky(ctx, lerp(560, 620, t / 6), 80, 1.2);
      ctx.fillStyle = `rgba(4,6,14,${0.35 * seg(t, 0.8, 4.2)})`; ctx.fillRect(0, 0, FW, FH); // the town goes to bed
      zzz(ctx, 150, 250, t * 0.7, '#f3ead2', seg(t, 2, 3));
      zzz(ctx, 470, 240, t * 0.7 + 0.4, '#f3ead2', seg(t, 2.4, 3.4));
    },
  },
  cometTonight: {
    len: 5.5, still: 5, tint: 'blue', stage: true,
    draw(ctx, t) {
      // King Square this very week: the real comet, and you, looking up at it
      S.backdrop(ctx, 'square-night');
      cometSky(ctx, lerp(470, 500, t / 6), 86, 1.25, ease(seg(t, 0, 1.5)));
      S.archivist(ctx, 300, 462, { face: 1, arm: 0.08, tilt: -0.08 });
      S.person(ctx, 'nell', 400, 458, { face: -1, up: true, arm: -2.5 });
    },
  },

  // ======================= The Map That Lied
  mapsTwo: {
    len: 5, still: 3, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-curator');
      const sb = Math.max(0, Math.sin(t * 3)) * 4, sp = Math.max(0, Math.sin(t * 3 + Math.PI)) * 4;
      S.person(ctx, 'bluster', 150, 458, { face: 1, arm: -1.9, bob: sb });
      S.person(ctx, 'plumb', 500, 458, { face: -1, arm: -1.9, bob: sp });
      mapSheet(ctx, 250, 200 - sb, 'round', { rot: -0.06 + Math.sin(t * 6) * 0.03 });
      mapSheet(ctx, 400, 200 - sp, 'long', { rot: 0.06 + Math.sin(t * 6 + 1) * 0.03 });
    },
  },
  mapDuel: {
    len: 7, still: 6.8, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'burial-day');
      const dawn = ctx.createLinearGradient(0, 0, 0, FH); dawn.addColorStop(0, 'rgba(255,170,90,.32)'); dawn.addColorStop(1, 'rgba(255,170,90,0)');
      ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = dawn; ctx.fillRect(0, 0, FW, FH); ctx.restore();
      const pace = seg(t, 0.6, 3.4), turned = t > 3.8, aim = ease(seg(t, 4, 4.6));
      const bx = lerp(290, 140, pace), px = lerp(350, 500, pace);
      const bo = { face: turned ? 1 : -1, walking: pace > 0 && pace < 1, walk: t * 6, arm: lerp(0.05, -1.55, aim) };
      const po = { face: turned ? -1 : 1, walking: pace > 0 && pace < 1, walk: t * 6 + 1, arm: lerp(0.05, -1.55, aim) };
      S.person(ctx, 'bluster', bx, 452, bo); S.person(ctx, 'plumb', px, 452, po);
      if (aim > 0) { const [bhx, bhy] = S.handOf('bluster', bx, 452, bo), [phx, phy] = S.handOf('plumb', px, 452, po); quill(ctx, bhx, bhy, -0.1, 1.1); quill(ctx, phx, phy, Math.PI + 0.1, 1.1); }
      const run = seg(t, 5, 6.3);
      if (run > 0) S.archivist(ctx, lerp(-40, 320, ease(run)), 462, { face: 1, walking: run < 1, walk: t * 14, arm: -2.8, arm2: -2.8 });
      for (let k = 0; k < 3; k++) words(ctx, String(k + 1), 320, 150, 54, { caps: true, c: '#f3ead2', a: seg(t, 0.6 + k * 0.93, 1 + k * 0.93) * (1 - seg(t, 1.4 + k * 0.93, 1.55 + k * 0.93)) });
    },
  },
  mapAsk: {
    len: 6, still: 5.5, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-curator');
      S.person(ctx, 'bluster', 120, 458, { face: 1, arm: 0.05 });
      S.person(ctx, 'plumb', 520, 458, { face: -1, arm: 0.05 });
      S.archivist(ctx, 320, 462, { face: Math.sin(t * 1.2) > 0 ? 1 : -1, arm: -1.2 });
      const a1 = ease(seg(t, 0.6, 1.4));
      if (a1 > 0) {
        ctx.save(); ctx.globalAlpha = a1; balloon(ctx, 150, 110, 200, 140, 130, 230, true);
        cut(ctx, rectP(102, 90, 34, 44), '#c9a57a', { margin: 1.5, line: 1.2 }); stroke(ctx, [[136, 100], [148, 106], [136, 122]], 3, K.woodD);
        cut(ctx, ellP(119, 90, 20, 7), '#f8f3e6', { margin: 0, line: 1, shadow: false });
        words(ctx, '“They say…”', 190, 114, 18); ctx.restore();
      }
      const a2 = ease(seg(t, 2.4, 3.2));
      if (a2 > 0) {
        ctx.save(); ctx.globalAlpha = a2; balloon(ctx, 490, 110, 200, 140, 510, 230, true);
        cut(ctx, ellP(490, 112, 46, 20), K.grass, { margin: 1, line: 1.2 });
        const a = (t - 2.4) * 1.4, bx = 490 + Math.cos(a) * 64, by = 112 + Math.sin(a) * 34;
        cut(ctx, P2((p) => { p.moveTo(bx - 12, by); p.lineTo(bx + 12, by); p.lineTo(bx + 8, by + 6); p.lineTo(bx - 8, by + 6); p.closePath(); }), K.woodD, { margin: 1, line: 1 });
        ctx.restore();
      }
    },
  },
  mapTavern: {
    len: 6, still: 4.6, tint: 'sepia', stage: true,
    draw(ctx, t) {
      // the flashback: a tavern, years ago. The sailor's tale grows as he tells it
      S.backdrop(ctx, 'lodge-kitchen');
      ctx.fillStyle = 'rgba(20,12,6,.35)'; ctx.fillRect(0, 0, FW, FH);
      const big = ease(seg(t, 0.8, 4.2)), so = { face: 1, arm: lerp(-1.2, -2.7, big) + Math.sin(t * 4) * 0.08 };
      S.person(ctx, 'sailor', 200, 456, so);
      const lean = seg(t, 0.5, 3) * 0.12;
      S.person(ctx, 'bluster', 450, 456, { face: -1, arm: 0.05, tilt: -lean, bob: Math.max(0, Math.sin(t * 4)) * 2 });
      ctx.save(); ctx.globalAlpha = ease(seg(t, 0.4, 1.0)); balloon(ctx, 240, 110, 300, 130, 230, 230);
      // the serpent: humps that get longer, and longer
      const n = 2 + Math.floor(big * 5);
      for (let k = 0; k < n; k++) cut(ctx, P2((p) => { const x0 = 120 + k * 34; p.moveTo(x0, 130); p.quadraticCurveTo(x0 + 15, 80, x0 + 30, 130); p.closePath(); }), '#5e7a5a', { margin: 1, line: 1.2, shadow: false });
      cut(ctx, circP(130 + n * 34, 104, 12), '#5e7a5a', { margin: 1, line: 1.2 });
      ctx.restore();
      // the edges of a memory: a soft wavering frame
      const g = ctx.createRadialGradient(FW / 2, FH / 2, FH * 0.3, FW / 2, FH / 2, FW * 0.6 + Math.sin(t * 2) * 6);
      g.addColorStop(0, 'rgba(240,230,205,0)'); g.addColorStop(1, 'rgba(240,230,205,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
    },
  },
  mapThird: {
    len: 6.5, still: 6, tint: 'sepia', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-curator');
      const wave = seg(t, 0, 2.4) < 1 ? Math.sin(t * 5) * 0.2 : 0;
      const bo = { face: 1, arm: t < 2.4 ? -2.6 + wave : lerp(-2.6, 0.05, ease(seg(t, 2.4, 3))) };
      S.person(ctx, 'bluster', 100, 458, bo);
      if (t < 2.6) { const [hx, hy] = S.handOf('bluster', 100, 458, bo); mapSheet(ctx, hx + 30, hy - 40, 'round', { s: 0.6, rot: wave }); }
      const pinU = ease(seg(t, 2.4, 3.2));
      if (pinU > 0) {
        ctx.save(); ctx.globalAlpha = pinU;
        mapSheet(ctx, 300, 180, 'round', { s: 1.2, ring: seg(t, 4.2, 5) });
        mapSheet(ctx, 480, 180, 'round', { s: 1.2, rot: 0.03, ring: seg(t, 5, 5.8) });
        ctx.restore();
      }
      const look = seg(t, 3.4, 6), mx = look < 0.5 ? 290 : lerp(290, 470, ease((look - 0.5) * 2));
      S.archivist(ctx, 390, 466, { face: 1, arm: -2.2 });
      if (look > 0) { const my = 244; stroke(ctx, [[mx + 18, my + 18], [mx + 40, my + 46]], 6, K.woodD); ctx.save(); ctx.fillStyle = 'rgba(220,236,240,.35)'; ctx.beginPath(); ctx.arc(mx, my, 26, 0, TAU); ctx.fill(); ctx.strokeStyle = K.brass; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
    },
  },
  mapTrace: {
    len: 6.5, still: 6.2, tint: 'sepia',
    draw(ctx, t) {
      // close up: somebody lays thin paper over Bluster's map and traces it, mistakes and all
      cached(ctx, 'table', tabletop);
      const slide = ease(seg(t, 4.8, 5.8)), S1 = 2.4;
      mapSheet(ctx, lerp(320, 190, slide), 240, 'round', { s: lerp(S1, 1.6, slide), ring: seg(t, 5.8, 6.4) });
      const over = ease(seg(t, 0.2, 1.0));
      ctx.save(); ctx.translate(lerp(320, 450, slide), lerp(240 - (1 - over) * 300, 240, over)); ctx.rotate(0.03); ctx.scale(lerp(S1, 1.6, slide), lerp(S1, 1.6, slide));
      ctx.fillStyle = slide > 0.5 ? '#f3ead4' : 'rgba(250,246,232,.62)'; ctx.fillRect(-70, -52, 140, 104);
      ctx.strokeStyle = K.ink; ctx.lineWidth = 0.8; ctx.strokeRect(-70, -52, 140, 104);
      const tr = seg(t, 1.2, 3.4), a0 = -Math.PI / 2;
      ctx.strokeStyle = K.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(-6, -2, 34, 28, 0, a0, a0 + TAU * tr); ctx.stroke();
      if (t > 3.4) for (let k = 0; k < 3; k++) stroke(ctx, [[36 + k * 9, 22], [40 + k * 9, 15], [44 + k * 9, 22]], 1.2, K.ink);
      writeIn(ctx, 'ILAND', -32, 42, 14, seg(t, 3.6, 4.6), { align: 'left' });
      if (slide > 0.9) { ctx.save(); ctx.strokeStyle = K.red; ctx.lineWidth = 3 / 1.6; ctx.beginPath(); ctx.ellipse(-6, 37, 34, 13, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp01(seg(t, 6.0, 6.5))); ctx.stroke(); ctx.restore(); }
      ctx.restore();
      if (t < 4.7) { const a = a0 + TAU * tr, qx = lerp(320, 320, slide) + Math.cos(a) * 34 * S1 - 6 * S1, qy = 240 - 2 * S1 + Math.sin(a) * 28 * S1; quill(ctx, t < 3.6 ? qx : 260 + seg(t, 3.6, 4.6) * 80, t < 3.6 ? qy : 340, -0.9, 1.2); }
      words(ctx, 'COPY', 450, 360, 22, { caps: true, c: K.red, a: seg(t, 5.8, 6.2) });
    },
  },
  mapDig: {
    len: 7, still: 6.5, tint: 'sepia', stage: true,
    draw(ctx, t) {
      const A = window.museum?.art;
      S.lay(ctx, A?.tex('skyDay'), 0, 0, FW, 330);
      cut(ctx, P2((p) => { p.moveTo(-10, 306); for (let x = -10; x <= 650; x += 16) p.lineTo(x, 286 - Math.abs(Math.sin(x * 0.07)) * 14 - Math.sin(x * 0.013) * 10); p.lineTo(650, 306); p.closePath(); }), '#4a5a48', { margin: 0, line: 1.2, shadow: false }); // the far shore
      sea(ctx, 300, t);
      cut(ctx, P2((p) => { p.moveTo(-20, 480); p.lineTo(-20, 330); p.quadraticCurveTo(200, 290, 420, 330); p.quadraticCurveTo(460, 400, 440, 480); p.closePath(); }), '#6d7a4a', { margin: 3, line: 2 });
      const grass = A?.tex('grassG'); if (grass) { ctx.save(); ctx.clip(P2((p) => { p.moveTo(-20, 480); p.lineTo(-20, 330); p.quadraticCurveTo(200, 290, 420, 330); p.quadraticCurveTo(460, 400, 440, 480); p.closePath(); })); ctx.globalAlpha = 0.6; for (let x = -20; x < 460; x += 128) for (let y = 300; y < 480; y += 128) ctx.drawImage(grass, x, y, 128, 128); ctx.restore(); }
      cut(ctx, ellP(250, 430, 50, 12), '#3a2a1e', { margin: 1, line: 1.4, shadow: false });
      const up = ease(seg(t, 3, 5));
      for (let k = 0; k < 4; k++) { const by = 428 - up * (20 + k * 16); if (up > k * 0.2) cut(ctx, rectP(226 + (k % 2) * 12, by - 12, 36, 14), '#a8432f', { margin: 1.5, line: 1.1 }); }
      for (const [x, face, who, ph] of [[160, 1, 'plumb', 0], [340, -1, null, 1.6]]) {
        const dig = t < 3 ? Math.sin(t * 5 + ph) : 0, o = { face, arm: -1.0 + dig * 0.4, s: 0.95 };
        let hx, hy;
        if (who) { S.person(ctx, who, x, 452, o); [hx, hy] = S.handOf(who, x, 452, o); } else { S.archivist(ctx, x, 456, o); [hx, hy] = S.archivistHand(x, 456, o); }
        stroke(ctx, [[hx, hy - 20], [hx + face * 30, hy + 40]], 3.5, K.woodD);
        cut(ctx, polyP([[hx + face * 26, hy + 36], [hx + face * 42, hy + 40], [hx + face * 38, hy + 60], [hx + face * 24, hy + 54]]), '#8a8a92', { margin: 1, line: 1 });
      }
      for (let k = 0; k < 4; k++) { const u = (t * 0.9 + k / 4) % 1; if (t < 3) cut(ctx, circP(250 + (k - 1.5) * 20 + u * 30 * (k % 2 ? 1 : -1), 410 - Math.sin(u * Math.PI) * 60, 4), '#3a2a1e', { margin: 0, line: 0.8, shadow: false }); }
      for (let k = 0; k < 6; k++) duck(ctx, 470 + k * 28, 352 + Math.sin(t * 2 + k * 0.8) * 3, 1.15); // the sea serpent: six ducks
      const bl = { s: 0.8, face: 1, arm: -1.7 };
      S.person(ctx, 'bluster', 410, 476, bl);
      const [tx, ty] = S.handOf('bluster', 410, 476, bl);
      telescope(ctx, tx - 6, ty, -0.12, 0.6);
      bigMark(ctx, '!', 470, 230, seg(t, 5.5, 6));
    },
  },
  mapShake: {
    len: 5.5, still: 5, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-curator');
      const shake = Math.sin(t * 7) * 0.12 * (t > 1 && t < 3.6 ? 1 : 0);
      S.person(ctx, 'bluster', 250, 458, { face: 1, arm: -1.25 + shake });
      S.person(ctx, 'plumb', 400, 458, { face: -1, arm: -1.25 + shake });
      box(ctx, 480, 372, 120, 80, 'MAPS');
      const into = ease(seg(t, 3.6, 5.2));
      mapSheet(ctx, lerp(170, 540, into), lerp(170, 390, into), 'round', { s: lerp(0.8, 0.4, into), rot: into * 0.4 });
      mapSheet(ctx, lerp(330, 540, into), lerp(150, 385, into), 'long', { s: lerp(0.8, 0.4, into), rot: -into * 0.3 });
      S.archivist(ctx, 90, 466, { face: 1, arm: -2.3 + Math.sin(t * 2) * 0.1, s: 0.95 });
    },
  },

  // ======================= The Fish That Grew
  fishCatch: {
    len: 6, still: 5.5, tint: 'sepia', stage: true,
    draw(ctx, t) {
      wharf(ctx, t);
      const bite = seg(t, 2.6, 3.0), up = ease(seg(t, 3.0, 4.2));
      const o = { face: 1, arm: lerp(-1.1, -2.2, up) + (bite > 0 && bite < 1 ? Math.sin(t * 30) * 0.06 : 0) };
      S.person(ctx, 'eli', 300, 364, o);
      const [hx, hy] = S.handOf('eli', 300, 364, o), tip = [hx + lerp(160, 120, up), hy - lerp(60, 140, up)];
      stroke(ctx, [[hx, hy], tip], 3, K.woodD);
      const end = [lerp(tip[0] + 10, tip[0], up), lerp(330, tip[1] + 60, up)];
      stroke(ctx, [tip, end], 1, K.ink, 0.8);
      if (t < 2.6) zzz(ctx, 330, 190, t * 0.8, K.ink, 0.8);
      if (up > 0) fish(ctx, end[0] + 4, end[1] + 22, 36, Math.PI / 2 + Math.sin(t * 9) * 0.3);
      bigMark(ctx, '!', 250, 140, seg(t, 4.2, 4.6));
    },
  },
  fishDiary: {
    len: 6, still: 5.8, tint: 'sepia', say: 'June the third, 1880. Caught one fish. It was small. Ate it for supper. E. Lunt.',
    draw(ctx, t) {
      cached(ctx, 'table', tabletop);
      cut(ctx, rectP(90, 60, 460, 360), '#5a2f2a', { margin: 3 });
      cut(ctx, rectP(104, 70, 214, 340), K.sheet, { margin: 0, line: 1.2, shadow: false, cel: false });
      cut(ctx, rectP(322, 70, 214, 340), K.sheet, { margin: 0, line: 1.2, shadow: false, cel: false });
      for (let y = 120; y < 400; y += 30) { stroke(ctx, [[112, y], [310, y]], 0.8, '#9fb4c4', 0.6); stroke(ctx, [[330, y], [528, y]], 0.8, '#9fb4c4', 0.6); }
      writeIn(ctx, 'June 3rd, 1880', 116, 110, 22, seg(t, 0.2, 0.9), { align: 'left' });
      writeIn(ctx, 'Caught one fish.', 116, 170, 22, seg(t, 1.0, 1.9), { align: 'left' });
      writeIn(ctx, 'It was small.', 116, 230, 22, seg(t, 2.0, 2.8), { align: 'left' });
      writeIn(ctx, 'Ate it for supper.', 116, 290, 22, seg(t, 2.9, 3.8), { align: 'left' });
      writeIn(ctx, '— E. Lunt', 180, 370, 22, seg(t, 3.9, 4.5), { align: 'left' });
      const d = seg(t, 4.6, 5.4);
      if (d > 0) { ctx.save(); ctx.globalAlpha = d; fish(ctx, 470, 220, 70); stroke(ctx, [[400, 260], [470, 260]], 1.4); stroke(ctx, [[400, 254], [400, 266]], 1.4); stroke(ctx, [[470, 254], [470, 266]], 1.4); words(ctx, 'this long', 435, 290, 16); ctx.restore(); }
    },
  },
  fishTell: {
    len: 6, still: 5.6, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'lodge-kitchen');
      const grow = ease(seg(t, 0.6, 5.4)), o = { face: 1, arm: lerp(-1.0, -1.7, grow) + Math.sin(t * 3) * 0.06 };
      S.person(ctx, 'eliOld', 200, 456, o);
      [[400, 2, 0], [500, 4, 1]].forEach(([x, f, i]) => S.person(ctx, 'folk:' + f, x, 456, { face: -1, arm: 0.05, tilt: Math.sin(t * 2 + i) * 0.03 }));
      S.person(ctx, 'boy', 330, 458, { face: -1, arm: 0.05, up: grow > 0.6 });
      balloon(ctx, 330, 120, 420, 150, 230, 230);
      const len = lerp(50, 520, grow);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, FW, FH); ctx.clip(); fish(ctx, 330 + len / 2, 128, len); ctx.restore();
    },
  },
  fishGrow: {
    len: 5.8, still: 5.4, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'lodge-kitchen');
      const s1 = seg(t, 0.8, 1.3), s2 = seg(t, 2.2, 2.7), s3 = seg(t, 3.6, 4.1);
      const step = t < 1.0 ? 0 : t < 2.4 ? 1 : t < 3.8 ? 2 : 3;
      const lens = [64, 150, 290, 460];
      const len = step === 0 ? lens[0] : step === 1 ? lerp(lens[0], lens[1], ease(s1)) : step === 2 ? lerp(lens[1], lens[2], ease(s2)) : lerp(lens[2], lens[3], ease(s3));
      const wide = lerp(-0.8, -1.9, ease(seg(t, 0.4, 4.2)));
      S.person(ctx, 'eliOld', 160, 456, { face: 1, arm: wide + Math.sin(t * 5) * 0.08, bob: step > 0 ? Math.abs(Math.sin(t * 7)) * 4 : 0 });
      S.person(ctx, 'boy', 490, 458, { face: -1, arm: step >= 2 ? -2.4 : -0.1, up: step >= 2 });
      // escalating fish in a giant comic cloud
      if (step >= 1 && seg(t, 1.0, 1.5) < 1) burst(ctx, 320, 160, 74, 10, t * 2);
      if (step >= 2 && seg(t, 2.4, 2.9) < 1) burst(ctx, 320, 150, 118, 12, -t * 2);
      if (step >= 3 && seg(t, 3.8, 4.3) < 1) burst(ctx, 320, 145, 168, 14, t * 2);
      fish(ctx, 320 + len / 2, 165, len, Math.sin(t * 4) * 0.04);
      const tags = ['BOOT-SIZED!', 'ROWBOAT-SIZED!', 'MUSEUM-SIZED!!'];
      if (step >= 1) comicPop(ctx, tags[step - 1], 320, 62, t, [0, 1.0, 2.4, 3.8][step], 5.8, { size: step === 3 ? 32 : 24, rot: step % 2 ? -0.05 : 0.05 });
    },
  },
  fishStampP: {
    len: 5.5, still: 5.2, tint: 'amber', say: 'Eli Lunt’s diary, 1880. Made at the time, by Eli, who was there.',
    draw(ctx, t) {
      // close up on the archivist's desk: the diary, its index card, and the stamp
      cached(ctx, 'table', tabletop);
      bookFlat(ctx, 190, 250, 150, 200, '#5a2f2a', '', -0.06);
      words(ctx, 'DIARY', 190, 250, 22, { caps: true, c: K.brass });
      ctx.save(); ctx.translate(440, 220); ctx.rotate(0.03);
      cut(ctx, rectP(-150, -100, 300, 200), K.sheet, { margin: 3, cel: false });
      stroke(ctx, [[-140, -62], [140, -62]], 1.2, K.red, 0.6);
      words(ctx, 'Eli Lunt’s diary, 1880', -134, -72, 22, { align: 'left' });
      writeIn(ctx, 'made at the time', -134, -20, 22, seg(t, 0.4, 1.4), { align: 'left' });
      writeIn(ctx, 'by Eli, who was there', -134, 16, 22, seg(t, 1.4, 2.4), { align: 'left' });
      ctx.restore();
      stampDown(ctx, 'PRIMARY', 440, 300, t, 2.6);
    },
  },
  fishStampS: {
    len: 5.5, still: 5.2, tint: 'amber', say: 'The newspaper, 1895, and the book, 1910. Made later, by people who only heard about it.',
    draw(ctx, t) {
      cached(ctx, 'table', tabletop);
      ctx.save(); ctx.translate(180, 150); ctx.rotate(-0.06); cut(ctx, rectP(-110, -70, 220, 140), '#f1ead8', { margin: 2.5, cel: false });
      words(ctx, 'MONSTER FISH!', 0, -36, 22, { caps: true }); fish(ctx, 80, 20, 140); ctx.restore();
      bookFlat(ctx, 460, 150, 180, 120, '#3f5a6e', 'WONDERS', 0.05);
      for (const [x, y, r, who, when] of [[180, 330, -0.03, 'a newspaper man, 1895', 'made later'], [460, 330, 0.03, 'a book, 1910', 'made later']]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(r);
        cut(ctx, rectP(-130, -70, 260, 140), K.sheet, { margin: 3, cel: false });
        words(ctx, who, 0, -34, 18); words(ctx, when, 0, -4, 18, { c: K.ink });
        ctx.restore();
      }
      stampDown(ctx, 'SECONDARY', 180, 370, t, 1.2);
      stampDown(ctx, 'SECONDARY', 460, 370, t, 2.8);
    },
  },
  fishEnd: {
    len: 6, still: 5.5, tint: 'amber', stage: true, say: 'Well… it FELT that big.',
    draw(ctx, t) {
      S.backdrop(ctx, 'office-mine');
      S.archivist(ctx, 520, 462, { face: -1, arm: 0.08 });
      const o = { face: 1, arm: -1.5 + Math.sin(t * 2) * 0.05, tilt: -0.06 };
      S.person(ctx, 'eliOld', 230, 456, o);
      S.person(ctx, 'boy', 380, 458, { face: -1, arm: 0.05, bob: Math.max(0, Math.sin(t * 9)) * (t > 3 ? 4 : 0) });
      const a = ease(seg(t, 0.6, 1.2)); ctx.save(); ctx.globalAlpha = a; balloon(ctx, 170, 120, 180, 90, 220, 220); fish(ctx, 200, 124, 50); ctx.restore();
      const b = ease(seg(t, 2.2, 2.8)); if (b > 0) { ctx.save(); ctx.globalAlpha = b; balloon(ctx, 150, 120, 250, 100, 220, 220); words(ctx, '“Well… it FELT', 150, 112, 22); words(ctx, 'that big.”', 150, 140, 22); ctx.restore(); }
      if (t > 3) for (let k = 0; k < 2; k++) { const u = ((t - 3) * 0.7 + k * 0.5) % 1; words(ctx, 'HA!', 390 + k * 30 + u * 20, 230 - u * 60, 24, { caps: true, a: 1 - u, c: '#f3ead2' }); }
    },
  },

  // ======================= The illustrated song: lantern slides, in colour (the words are set by film.js)
  songTitle: {
    len: 7, still: 3, tint: 'none', slide: true,
    draw(ctx, t) {
      glass(ctx, 83, ['rgba(124,148,80,.3)', 'rgba(209,161,75,.25)']);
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
      glass(ctx, 89, ['rgba(63,107,139,.3)', 'rgba(124,148,80,.25)']);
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
      glass(ctx, 97, ['rgba(209,161,75,.35)', 'rgba(168,67,47,.15)']);
      floorAt(ctx, 305, 'rgba(124,148,80,.35)');
      const o = { s: 1.2, face: 1, arm: -2.4 + Math.sin(t * 2) * 0.15 };
      S.person(ctx, 'vendor', 260, 322, o);
      const [hx, hy] = S.handOf('vendor', 260, 322, o);
      cut(ctx, polyP([[hx - 14, hy - 40], [hx + 14, hy - 40], [hx + 10, hy], [hx - 10, hy]]), '#d9bb7c', { margin: 1.5, line: 1.2 });
      words(ctx, 'PEANUTS', hx, hy - 16, 9, { caps: true, c: K.red });
      cut(ctx, rectP(196, 226, 128, 18), K.wood, { margin: 2 }); // the tray, on a strap
      stroke(ctx, [[204, 228], [246, 180]], 2.5, K.woodD); stroke(ctx, [[316, 228], [274, 180]], 2.5, K.woodD);
      for (let k = 0; k < 6; k++) cut(ctx, ellP(206 + k * 21, 222, 8, 5), '#c9a26a', { margin: 0, line: 1, shadow: false });
      for (let k = 0; k < 5; k++) { const u = (t * 0.4 + k / 5) % 1; cut(ctx, ellP(420 + k * 30, 80 + u * 220, 7, 4.5), '#c9a26a', { margin: 0, line: 1, shadow: false }); }
    },
  },
  songHall: {
    len: 8, still: 3, tint: 'none', slide: true,
    draw(ctx, t) {
      // the Nickel itself: the audience, lit by the screen, singing along
      ctx.fillStyle = '#2a1812'; ctx.fillRect(0, 0, FW, FH);
      pool(ctx, 320, 120, 420, 0.42);
      for (const x of [70, 570]) { cut(ctx, rectP(x - 6, 40, 12, 40), K.brass, { margin: 1, line: 1 }); pool(ctx, x, 60, 90, 0.4); }
      const rows = [{ y: 300, s: 0.92, back: 250, ids: ['folk:0', 'folk:3', 'boy', 'folk:1', 'folk:4', 'folk:2'], x0: 60, dx: 104 },
        { y: 430, s: 1.2, back: 318, ids: ['folk:2', 'nell', 'folk:4', 'folk:0', 'folk:1'], x0: 40, dx: 140 }];
      rows.forEach((r, ri) => {
        r.ids.forEach((id, i) => {
          const x = r.x0 + i * r.dx + (ri ? 30 : 0), sway = Math.sin(t * 2.2 + i * 0.9) * 0.05, wave = (i + ri) % 3 === 0;
          const o = { s: r.s, face: i % 2 ? -1 : 1, up: true, tilt: sway, arm: wave ? -2.7 + Math.sin(t * 3 + i) * 0.2 : 0.05, bob: Math.max(0, Math.sin(t * 3 + i)) * 2 };
          S.person(ctx, id, x, r.y, o);
          if (wave) { const [hx, hy] = S.handOf(id, x, r.y, o); cut(ctx, ellP(hx, hy - 8, 13 * r.s, 4 * r.s), '#d9c48a', { margin: 1, line: 1 }); }
        });
        cut(ctx, rectP(-10, r.back, FW + 20, 26), '#7a2a2e', { margin: 2 }); // the seat backs, red plush
        for (let x = 30; x < FW; x += 90) cut(ctx, rectP(x, r.back + 6, 4, 14), K.brass, { margin: 0, line: 0.6, shadow: false });
        ctx.fillStyle = '#20120e'; ctx.fillRect(0, r.back + 26, FW, ri ? FH : r.y + 40 - r.back);
      });
      for (let k = 0; k < 5; k++) { const u = (t * 0.4 + k / 5) % 1; words(ctx, k % 2 ? '♪' : '♫', 80 + k * 120 + Math.sin(u * 6) * 10, 230 - u * 180, 28, { a: 1 - u, c: '#f3ead2' }); }
    },
  },
  songStrikes: {
    len: 8, still: 2, tint: 'none', slide: true,
    draw(ctx, t) {
      glass(ctx, 103, ['rgba(124,148,80,.3)', 'rgba(209,161,75,.25)']);
      floorAt(ctx, 305, 'rgba(124,148,80,.45)');
      const cyc = t % 2.6, swing = ease(seg(cyc, 1.0, 1.35));
      const bo = { s: 1.1, face: 1, arm: lerp(-2.6, -0.6, swing) };
      S.person(ctx, 'batter', 270, 322, bo);
      const [hx, hy] = S.handOf('batter', 270, 322, bo);
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(lerp(-2.2, 0.4, swing));
      cut(ctx, P2((p) => { p.moveTo(0, -4); p.lineTo(90, -8); p.quadraticCurveTo(100, 0, 90, 8); p.lineTo(0, 4); p.closePath(); }), K.wood, { margin: 1.5 });
      ctx.restore();
      const bx = lerp(620, 150, seg(cyc, 0.4, 1.5));
      cut(ctx, circP(bx, 236, 7), '#fbf7ec', { margin: 1.5, line: 1.1 });
      S.person(ctx, 'umpire', 110, 322, { s: 1.05, face: 1, arm: cyc > 1.6 ? -2.9 : -0.2 }); // the umpire
      words(ctx, 'OUT!', 110, 90, 34, { caps: true, c: K.red, a: seg(cyc, 1.6, 1.8) });
    },
  },

  // ======================= The Night the Labels Blew Away
  labQuiet: {
    len: 4.8, still: 3.2, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-curator');
      // three museum display pedestals: whale bone, fern fossil, old iron key
      const drawCases = (withLabels = true) => {
        const xs = [150, 320, 490];
        xs.forEach((x, i) => {
          cut(ctx, rectP(x - 52, 316, 104, 140), K.wood, { margin: 2 });
          cut(ctx, rectP(x - 58, 306, 116, 14), K.woodD, { margin: 1.5 });
          // glass case top
          ctx.save(); ctx.globalAlpha = 0.28; cut(ctx, rectP(x - 44, 210, 88, 96), '#c8e0ee', { margin: 0, line: 1.5, shadow: false, cel: false }); ctx.restore();
          stroke(ctx, [[x - 44, 306], [x - 44, 210], [x + 44, 210], [x + 44, 306]], 1.8, '#e8f2f8', 0.7);
          if (i === 0) { // whale bone (curved white arc)
            cut(ctx, polyP([[x - 32, 286], [x - 16, 250], [x + 18, 240], [x + 34, 260], [x + 22, 272], [x - 8, 268], [x - 20, 294]]), '#efe9d8', { margin: 1.5 });
          } else if (i === 1) { // fern fossil on flat rock
            cut(ctx, ellP(x, 276, 30, 18), '#7a756b', { margin: 1.5 });
            stroke(ctx, [[x - 18, 278], [x + 18, 270]], 2, '#2d3a28');
            for (let k = -2; k <= 2; k++) stroke(ctx, [[x + k * 7, 275], [x + k * 7 - 3, 265]], 1.4, '#2d3a28');
          } else { // old iron key
            cut(ctx, circP(x - 18, 272, 11), '#4a4a50', { margin: 1.2 });
            cut(ctx, rectP(x - 8, 268, 38, 7), '#4a4a50', { margin: 1 });
            cut(ctx, rectP(x + 20, 275, 8, 10), '#4a4a50', { margin: 0.8 });
          }
          if (withLabels) {
            cut(ctx, rectP(x - 36, 336, 72, 34), K.sheet, { margin: 1.5, cel: false });
            words(ctx, ['#42 BONE', '#43 FOSSIL', '#44 KEY'][i], x, 358, 11, { caps: true, c: K.ink });
          }
        });
      };
      drawCases(true);
      const w = walkTo(t, 0.2, 3.6, 80, 560);
      S.archivist(ctx, w.x, 456, { s: 0.9, face: 1, walking: w.walking, walk: w.walk, arm: -0.9 });
      iris(ctx, 320, 240, lerp(40, 520, ease(seg(t, 0, 0.8))));
    },
  },
  labSneeze: {
    len: 4.5, still: 2.2, tint: 'amber', stage: true,
    draw(ctx, t) {
      ctx.save();
      shake(ctx, t, 0.9, 2.2, 12);
      S.backdrop(ctx, 'office-curator');
      // janitor inhales, then giant comic ACHOO blows all 3 labels into the air!
      const blast = ease(seg(t, 0.9, 2.8));
      const xs = [260, 410, 540];
      xs.forEach((x, i) => {
        cut(ctx, rectP(x - 42, 326, 84, 130), K.wood, { margin: 2 });
        cut(ctx, rectP(x - 48, 316, 96, 12), K.woodD, { margin: 1.5 });
      });
      // janitor on left
      S.person(ctx, 'dudley', 110, 456, { s: 1.1, face: 1, tilt: t < 0.9 ? -0.35 * seg(t, 0, 0.8) : 0.35 * (1 - seg(t, 1.4, 2.2)), arm: -1.8 });
      // giant wind lines + flying labels
      if (blast > 0) {
        burst(ctx, 175, 250, 56 * Math.sin(Math.min(1, blast * 1.4) * Math.PI), 10, t * 4, '#fff4d2');
        for (let k = 0; k < 4; k++) {
          const x0 = lerp(170, 620, blast) - k * 36, y = 210 + k * 42;
          stroke(ctx, [[x0 - 60, y], [x0, y + Math.sin(t * 14 + k) * 10]], 3, '#f8f3e6', 0.75 * (1 - blast * 0.6));
        }
        xs.forEach((x, i) => {
          const lx = lerp(x, 700 + i * 40, blast), ly = lerp(350, 60 + i * 50, blast) + Math.sin(blast * 10 + i) * 32;
          ctx.save(); ctx.translate(lx, ly); ctx.rotate(blast * (6 + i * 2));
          cut(ctx, rectP(-34, -16, 68, 32), K.sheet, { margin: 1.5, cel: false });
          words(ctx, ['#42', '#43', '#44'][i], 0, 6, 12, { caps: true });
          ctx.restore();
        });
        comicPop(ctx, 'ACHOO!!', 340, 118, t, 0.9, 4.5, { size: 46, rot: -0.09 });
      }
      ctx.restore();
    },
  },
  labChaos: {
    len: 5.0, still: 3.4, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-curator');
      // two pedestals with NO labels; confused visitors guess silly things!
      for (const x of [200, 440]) {
        cut(ctx, rectP(x - 50, 324, 100, 132), K.wood, { margin: 2 });
        cut(ctx, rectP(x - 56, 314, 112, 12), K.woodD, { margin: 1.5 });
      }
      // bone on left, fossil on right
      cut(ctx, polyP([[168, 298], [184, 262], [218, 252], [234, 272], [222, 284], [192, 280], [180, 304]]), '#efe9d8', { margin: 1.5 });
      cut(ctx, ellP(440, 294, 34, 18), '#7a756b', { margin: 1.5 });
      S.person(ctx, 'folk:0', 110, 456, { face: 1, arm: -2.2 + Math.sin(t * 4) * 0.15 });
      S.person(ctx, 'folk:2', 536, 456, { face: -1, arm: -2.1 + Math.cos(t * 4) * 0.15 });
      // funny thought bubbles: GIANT BANANA? / OLD PANCAKE?
      if (t > 0.6) {
        balloon(ctx, 185, 118, 220, 108, 125, 240, true);
        words(ctx, 'A GIANT', 185, 108, 20, { caps: true, c: K.red });
        words(ctx, 'BANANA?!', 185, 138, 24, { caps: true, c: K.red });
      }
      if (t > 1.8) {
        balloon(ctx, 455, 118, 220, 108, 515, 240, true);
        words(ctx, 'AN OLD', 455, 108, 20, { caps: true, c: K.red });
        words(ctx, 'PANCAKE?!', 455, 138, 24, { caps: true, c: K.red });
      }
      comicPop(ctx, '?!', 320, 210, t, 2.4, 5.0, { size: 42, rot: 0.08 });
    },
  },
  labBook: {
    len: 4.8, still: 4.2, tint: 'amber', say: 'Catalogue Book. Number 42: Whale Bone, Bay of Fundy, 1888.',
    draw(ctx, t) {
      cached(ctx, 'table', tabletop);
      cut(ctx, rectP(82, 54, 476, 372), '#4e2b20', { margin: 3 });
      cut(ctx, rectP(98, 66, 220, 348), K.sheet, { margin: 0, line: 1.2, shadow: false, cel: false });
      cut(ctx, rectP(322, 66, 220, 348), K.sheet, { margin: 0, line: 1.2, shadow: false, cel: false });
      words(ctx, 'CATALOGUE', 208, 108, 22, { caps: true, c: K.red });
      words(ctx, '#42 · WHALE BONE', 208, 168, 17, { caps: true });
      words(ctx, 'Bay of Fundy, 1888', 208, 198, 18, { c: '#2f6a40' });
      words(ctx, '#43 · FERN FOSSIL', 208, 258, 17, { caps: true });
      words(ctx, 'Saint John, 1865', 208, 288, 18, { c: '#2f6a40' });
      words(ctx, '#44 · HARBOUR KEY', 208, 348, 17, { caps: true });
      // right page: fresh label being written
      cut(ctx, rectP(350, 140, 166, 128), '#fbf7ec', { margin: 2, line: 2, cel: false });
      words(ctx, 'NEW LABEL', 433, 172, 15, { caps: true, c: K.red });
      writeIn(ctx, 'Whale Bone', 433, 212, 22, seg(t, 0.8, 2.0));
      writeIn(ctx, 'Bay of Fundy, 1888', 433, 244, 17, seg(t, 2.0, 3.2));
      if (t > 3.2) comicPop(ctx, 'FOUND IT!', 433, 336, t, 3.2, 4.8, { size: 26, c: '#2f6a40', rot: -0.06 });
    },
  },
  labFixed: {
    len: 5.0, still: 3.4, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-curator');
      const xs = [160, 320, 480];
      const ax = lerp(60, 560, ease(seg(t, 0.2, 3.0)));
      xs.forEach((x, i) => {
        cut(ctx, rectP(x - 48, 320, 96, 136), K.wood, { margin: 2 });
        cut(ctx, rectP(x - 54, 310, 108, 12), K.woodD, { margin: 1.5 });
        if (ax >= x - 10) {
          cut(ctx, rectP(x - 38, 342, 76, 36), K.sheet, { margin: 1.5, cel: false });
          words(ctx, ['WHALE BONE', 'FERN FOSSIL', 'OLD KEY'][i], x, 364, 10, { caps: true, c: '#2f6a40' });
        }
      });
      S.archivist(ctx, ax, 456, { s: 0.92, face: 1, walking: t < 3.0, walk: t * 14, arm: -1.4 });
      if (t < 3.0) dust(ctx, ax - 30, 450, t);
      if (t > 3.1) {
        S.person(ctx, 'folk:0', 96, 456, { face: 1, arm: -2.4 + Math.sin(t * 10) * 0.25 });
        comicPop(ctx, 'BRAVO!', 320, 120, t, 3.2, 5.0, { size: 38, c: '#2f6a40', rot: -0.04 });
      }
      if (t > 4.1) iris(ctx, 320, 240, lerp(440, 0, ease(seg(t, 4.1, 4.9))));
    },
  },

  // ======================= The Great Paper Avalanche
  avaDump: {
    len: 4.8, still: 3.6, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-mine');
      // desk on right with a growing mountain of messy paper
      cut(ctx, rectP(270, 340, 290, 116), K.wood, { margin: 2.5 });
      const count = Math.min(18, Math.floor(t * 4.5) + 3);
      const r = rnd(77);
      for (let i = 0; i < count; i++) {
        const px = 310 + r() * 210, py = 334 - i * 11 - r() * 8;
        ctx.save(); ctx.translate(px, py); ctx.rotate((r() - 0.5) * 0.8);
        cut(ctx, rectP(-32, -20, 64, 40), K.sheet, { margin: 1, line: 1.2, cel: false });
        ctx.restore();
      }
      // Dudley tossing papers over his shoulder without looking!
      const toss = (t * 1.4) % 1;
      S.person(ctx, 'dudley', 156, 456, { s: 1.05, face: 1, arm: lerp(-0.4, -2.6, Math.sin(toss * Math.PI)) });
      const fx = lerp(190, 400, toss), fy = lerp(290, 150, Math.sin(toss * Math.PI));
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(toss * 6);
      cut(ctx, rectP(-26, -16, 52, 32), K.sheet, { margin: 1.2, cel: false });
      ctx.restore();
      iris(ctx, 320, 240, lerp(40, 520, ease(seg(t, 0, 0.7))));
    },
  },
  avaMayor: {
    len: 4.2, still: 2.8, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-mine');
      // giant paper mountain looming on right
      cut(ctx, rectP(340, 344, 240, 112), K.wood, { margin: 2 });
      const r = rnd(77);
      for (let i = 0; i < 18; i++) {
        const px = 380 + r() * 170, py = 338 - i * 11;
        ctx.save(); ctx.translate(px, py); ctx.rotate((r() - 0.5) * 0.7);
        cut(ctx, rectP(-34, -20, 68, 40), K.sheet, { margin: 1, line: 1.2, cel: false });
        ctx.restore();
      }
      const w = walkTo(t, 0.1, 1.4, -40, 150);
      S.person(ctx, 'bluster', w.x, 456, { s: 1.08, face: 1, walking: w.walking, walk: w.walk * 2, arm: -2.2 + Math.sin(t * 10) * 0.25 });
      if (t < 1.4) dust(ctx, w.x - 30, 450, t);
      S.person(ctx, 'dudley', 286, 456, { s: 1.0, face: -1, arm: -1.4 });
      comicPop(ctx, 'BRIDGE MAP!', 210, 130, t, 1.2, 4.2, { size: 30, rot: -0.06 });
    },
  },
  avaCrash: {
    len: 4.8, still: 3.4, tint: 'amber', stage: true,
    draw(ctx, t) {
      ctx.save();
      shake(ctx, t, 0.8, 2.2, 14);
      S.backdrop(ctx, 'office-mine');
      const fall = ease(seg(t, 0.8, 2.0));
      // Mayor and Dudley get buried up to their hats!
      S.person(ctx, 'bluster', 200, lerp(456, 540, fall), { s: 1.05, face: 1, arm: -2.5 });
      S.person(ctx, 'dudley', 360, lerp(456, 540, fall), { s: 1.0, face: -1, arm: -2.5 });
      const r = rnd(91);
      for (let i = 0; i < 34; i++) {
        const x0 = 360 + r() * 200, y0 = 120 + r() * 210;
        const x1 = 70 + r() * 500, y1 = 270 + r() * 190;
        ctx.save(); ctx.translate(lerp(x0, x1, fall), lerp(y0, y1, fall)); ctx.rotate(r() * 6 + fall * 3);
        cut(ctx, rectP(-36, -24, 72, 48), K.sheet, { margin: 1.2, line: 1.2, cel: false });
        ctx.restore();
      }
      if (t > 0.9) comicPop(ctx, 'CRASH!!', 320, 124, t, 0.9, 4.8, { size: 46, rot: 0.08 });
      ctx.restore();
    },
  },
  avaSort: {
    len: 4.8, still: 3.2, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-mine');
      const openKey = ['A', 'H', 'P', 'H'][Math.floor(t * 2) % 4];
      drawerCab(ctx, 300, 456, { [openKey]: 0.9 });
      // fast-motion Archivist zipping back and forth sorting papers into A-Z!
      const zip = 180 + Math.sin(t * 7) * 90;
      S.archivist(ctx, zip, 456, { s: 0.95, face: Math.cos(t * 7) >= 0 ? 1 : -1, walking: true, walk: t * 18, arm: -1.8 });
      dust(ctx, zip, 450, t * 1.6);
      // flying neat papers zooming into cabinet
      for (let i = 0; i < 3; i++) {
        const u = (t * 1.8 + i / 3) % 1;
        ctx.save(); ctx.translate(lerp(zip + 20, 390, u), lerp(280, 220 + i * 40, u)); ctx.rotate(u * 3);
        cut(ctx, rectP(-22, -14, 44, 28), K.sheet, { margin: 1, cel: false });
        ctx.restore();
      }
      comicPop(ctx, 'A TO Z!', 150, 118, t, 0.6, 4.8, { size: 32, c: '#2f6a40', rot: -0.07 });
    },
  },
  avaSave: {
    len: 5.0, still: 3.0, tint: 'amber', stage: true,
    draw(ctx, t) {
      S.backdrop(ctx, 'office-mine');
      drawerCab(ctx, 326, 456, { H: ease(seg(t, 0.2, 1.0)) });
      S.archivist(ctx, 250, 456, { s: 0.95, face: -1, arm: -1.3 });
      S.person(ctx, 'bluster', 120, 456, { s: 1.06, face: 1, arm: -1.6 + Math.sin(t * 8) * 0.2, bob: Math.abs(Math.sin(t * 6)) * 5 });
      // glowing map handed over
      const u = ease(seg(t, 0.9, 2.0));
      ctx.save(); ctx.translate(lerp(360, 186, u), lerp(250, 278, u));
      cut(ctx, rectP(-36, -24, 72, 48), '#efe2c2', { margin: 2, cel: false });
      words(ctx, 'HILL MAP', 0, 5, 11, { caps: true, c: '#2f6a40' });
      ctx.restore();
      if (t > 1.6) comicPop(ctx, 'SAVED!', 210, 114, t, 1.6, 5.0, { size: 38, c: '#2f6a40', rot: -0.05 });
      if (t > 4.1) iris(ctx, 220, 260, lerp(440, 0, ease(seg(t, 4.1, 4.9))));
    },
  },
};

// Film scenes are cut in the game's style (cel shading, heavier ink: see setLook in bookart.js); the lantern slides
// stay flat, like painted glass. Miss Lyle's books keep their own flat look.
for (const sc of Object.values(FILM_SCENES)) {
  const draw = sc.draw;
  sc.draw = function (ctx, t) {
    const was = setLook(sc.slide ? 'book' : 'game');
    try { draw.call(this, ctx, t); if (!sc.slide && !sc.stage) shade(ctx, 0.38); } finally { setLook(was); }
  };
}

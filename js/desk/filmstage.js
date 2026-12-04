// The Nickel's films, drawn with the game's own art: js/world.js hands over its drawings as plain canvases
// (window.museum.art), so the people in the films are cut from the same paper as the people in the town, and the
// rooms and streets are the game's own walls, floors, skies and buildings. js/desk/filmart.js stages the scenes.
//
// Units: a world unit (one step of floor in the game) is U film pixels at s = 1. The game's people are drawn at
// 215 px a unit and scaled 0.95; the Archivist at 220 px a unit and scaled 0.82 (see makePerson and buildRig).
const ART = () => window.museum?.art;
export const U = 74;
export const FW = 640, FH = 480;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const lerp = (a, b, u) => a + (b - a) * u;

// ---------- the cast of the films: invented people, dressed like the town (descriptions as in world.js's makePerson)
export const CAST = {
  gadge: { scale: 1.06, body: { lower: 'trousers', trou: '#6a3a52', check: '#2a1420', coat: '#6a3a52', hem: 336, vest: '#d1a14b', chain: true, tie: '#a8402f' },
    head: { hair: 'slick', hairC: '#1a120c', must: 'waxed', grin: true, hat: 'top', hatC: '#1b1c24', blush: 0.3 }, arm: { sleeve: '#6a3a52', check: '#2a1420' } },
  nell: { scale: 0.66, body: { lower: 'skirt', skirt: '#3f6b8b', blouse: '#e2dccb', stripe: '#3f6b8b', cameo: false },
    head: { hair: 'bun', hairC: '#8a5a2a', fw: 48, blush: 0.34, bow: '#a8432f' }, arm: { sleeve: '#e2dccb', stripe: '#3f6b8b' } },
  edwin: { scale: 1.0, body: { lower: 'trousers', trou: '#2f3340', coat: '#3f5a6e', hem: 300, shirt: '#e2dccb', tie: '#7a2f3a' },
    head: { hair: 'slick', hairC: '#4a3624', blush: 0.3 }, arm: { sleeve: '#3f5a6e' } },
  edwinOld: { scale: 0.98, body: { lower: 'trousers', trou: '#2f3340', coat: '#3f5a6e', hem: 300, shirt: '#e2dccb', tie: '#7a2f3a' },
    head: { hair: 'grey', must: 'walrus', mustC: '#c9c2b0', blush: 0.24 }, arm: { sleeve: '#3f5a6e' } },
  rose: { scale: 0.95, body: { lower: 'skirt', skirt: '#5a2f42', blouse: '#e8dfcc', stripe: '#7a3b52' },
    head: { hair: 'pomp', hairC: '#6b4226', blush: 0.32 }, arm: { sleeve: '#e8dfcc', stripe: '#7a3b52' } },
  roseOld: { scale: 0.93, body: { lower: 'skirt', skirt: '#3b3340', blouse: '#d8d2c2', stripe: '#5a4a5a' },
    head: { hair: 'grey', fw: 46, blush: 0.26, specs: true }, arm: { sleeve: '#d8d2c2', stripe: '#5a4a5a' } },
  dudley: { scale: 0.76, body: { lower: 'knickers', trou: '#4a4030', coat: '#6e5a3a', hem: 250 },
    head: { hair: 'slick', hairC: '#7a5a30', hat: 'cap', hatC: '#4a4438', fw: 42, blush: 0.34 }, arm: { sleeve: '#6e5a3a' } },
  postman: { scale: 1.0, body: { lower: 'trousers', trou: '#2a3148', coat: '#3b4a66', hem: 320, shirt: '#c9c2b0', tie: '#2a2a30' },
    head: { hair: 'slick', hairC: '#5a4a3a', must: 'walrus', hat: 'cap', hatC: '#2a3148' }, arm: { sleeve: '#3b4a66' } },
  bluster: { scale: 1.14, body: { lower: 'trousers', trou: '#2a2a30', coat: '#7a2e26', hem: 330, vest: '#d1a14b', chain: true },
    head: { hair: 'slick', hairC: '#8a6a4a', must: 'walrus', mustC: '#8a6a4a', beard: true, hat: 'cap', hatC: '#1e2436', fw: 50, blush: 0.4 }, arm: { sleeve: '#7a2e26' } },
  plumb: { scale: 1.04, body: { lower: 'trousers', trou: '#232a3d', coat: '#2f3d5a', hem: 330, shirt: '#e2dccb', tie: '#232a3d' },
    head: { hair: 'slick', hairC: '#3a3026', specs: true, hat: 'cap', hatC: '#2f3d5a', fw: 42 }, arm: { sleeve: '#2f3d5a' } },
  vendor: { scale: 0.9, body: { lower: 'trousers', trou: '#2f3340', coat: '#efe6cf', hem: 300, shirt: '#e2dccb', tie: '#a8432f' },
    head: { hair: 'slick', hairC: '#7a5a30', hat: 'cap', hatC: '#2f3340', fw: 44, blush: 0.36 }, arm: { sleeve: '#efe6cf' } },
  batter: { scale: 1.0, body: { lower: 'knickers', trou: '#efe6cf', coat: '#efe6cf', hem: 270, shirt: '#efe6cf', tie: '#3f5a6e' },
    head: { hair: 'slick', hairC: '#3a3026', hat: 'cap', hatC: '#3f5a6e', must: 'walrus', blush: 0.3 }, arm: { sleeve: '#efe6cf' } },
  umpire: { scale: 1.02, body: { lower: 'trousers', trou: '#232a3d', coat: '#232a3d', hem: 330, shirt: '#e2dccb', tie: '#2a2a30' },
    head: { hair: 'slick', hairC: '#5a4a3a', must: 'walrus', hat: 'bowler', hatC: '#1b1c24' }, arm: { sleeve: '#232a3d' } },
  postmanOld: { scale: 0.97, body: { lower: 'trousers', trou: '#2a3148', coat: '#3b4a66', hem: 320, shirt: '#c9c2b0', tie: '#2a2a30' },
    head: { hair: 'grey', must: 'walrus', mustC: '#d8d2c2', hat: 'cap', hatC: '#2a3148', blush: 0.22 }, arm: { sleeve: '#3b4a66' } },
  sailor: { scale: 1.08, body: { lower: 'trousers', trou: '#232a3d', coat: '#1e2436', hem: 300, shirt: '#e2dccb', tie: '#a8432f' },
    head: { hair: 'slick', hairC: '#3a2a1a', must: 'walrus', mustC: '#3a2a1a', beard: true, hat: 'cap', hatC: '#1e2436', blush: 0.5 }, arm: { sleeve: '#1e2436' } },
  eli: { scale: 0.98, body: { lower: 'trousers', trou: '#4a4030', coat: '#7a5a30', hem: 290, shirt: '#e2dccb', tie: '#3f5a6e' },
    head: { hair: 'slick', hairC: '#5a3a1e', hat: 'cap', hatC: '#4a4438', blush: 0.34 }, arm: { sleeve: '#7a5a30' } },
  eliOld: { scale: 0.96, body: { lower: 'trousers', trou: '#4a4030', coat: '#7a5a30', hem: 290, shirt: '#e2dccb', tie: '#3f5a6e' },
    head: { hair: 'grey', must: 'walrus', mustC: '#e0dacb', beard: true, hat: 'cap', hatC: '#4a4438', blush: 0.4 }, arm: { sleeve: '#7a5a30' } },
  boy: { scale: 0.7, body: { lower: 'knickers', trou: '#3a3a44', coat: '#3f6b8b', hem: 250 },
    head: { hair: 'slick', hairC: '#2a1a10', hat: 'cap', hatC: '#5a2f2a', fw: 42, blush: 0.36 }, arm: { sleeve: '#3f6b8b' } },
  astronomer: { scale: 1.0, body: { lower: 'trousers', trou: '#2f3340', coat: '#4a4a52', hem: 340, shirt: '#e2dccb', tie: '#2a2a30' },
    head: { hair: 'grey', must: 'walrus', mustC: '#d8d2c2', specs: true }, arm: { sleeve: '#4a4a52' } },
};
// the town's folk, as the game draws them, each given an arm that can wave (the game's folk hang both arms)
const folkSpec = (f) => ({ ...f, body: { ...f.body, both: false, hold: null, bag: false }, arm: { sleeve: f.body.coat || f.body.blouse, stripe: f.body.stripe } });
const made = {};
export function pieces(id) {
  if (made[id]) return made[id];
  const A = ART(); if (!A) return null;
  let spec = CAST[id];
  if (!spec && id === 'gage') spec = A.cast.gage;
  if (!spec && id.startsWith('folk:')) spec = folkSpec(A.cast.folk[+id.slice(5)]);
  return (made[id] = A.person(spec, 'film-' + id));
}

// ---------- a townsperson. Feet at (x, y). o: { s, face (1 right, -1 left), arm (radians, 0 hangs down, negative
// swings forward and up), walking, walk (phase), up (looking up), tilt (head), bob }
function frame(P, x, y, o) {
  const k = (U * (o.s ?? 1) * 0.95 * P.scale) / 215, face = o.face ?? 1;
  const bob = (o.walking ? Math.abs(Math.sin(o.walk ?? 0)) * 5 : 0) + (o.bob || 0);
  return { k, face, bob };
}
export function person(ctx, id, x, y, o = {}) {
  const P = pieces(id); if (!P) return;
  const { k, face, bob } = frame(P, x, y, o);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(k * face, k);
  if (o.walking) ctx.rotate(Math.sin(o.walk ?? 0) * 0.035);
  ctx.translate(-120, -474);
  ctx.save(); ctx.translate(120, 92); ctx.scale(1.12, 1.12); ctx.rotate(o.tilt || 0); ctx.drawImage(o.up ? P.up : P.head, -100, -212); ctx.restore();
  ctx.drawImage(P.body, 0, 0);
  if (P.arm) { ctx.save(); ctx.translate(176, 92); ctx.rotate(o.arm ?? 0.05); ctx.drawImage(P.arm, -40, -10); ctx.restore(); }
  ctx.restore();
}
// where that person's moving hand is (for something held in it)
export function handOf(id, x, y, o = {}) {
  const P = pieces(id); if (!P) return [x, y];
  const { k, face, bob } = frame(P, x, y, o), a = o.arm ?? 0.05;
  const px = 176 + 2 * Math.cos(a) - 188 * Math.sin(a), py = 92 + 2 * Math.sin(a) + 188 * Math.cos(a);
  return [x + face * k * (px - 120), y - bob + k * (py - 474)];
}

// ---------- the Archivist, from the front (the game's own rig drawings). o as for person, plus arm2 (the other arm),
// bend (the forearm), hatLift
export function archivist(ctx, x, y, o = {}) {
  const A = ART(); if (!A) return;
  const P = A.archivist(), k = (U * (o.s ?? 1) * 0.82) / 220, face = o.face ?? 1;
  const bob = (o.walking ? Math.abs(Math.sin(o.walk ?? 0)) * 5 : 0) + (o.bob || 0), hip = -218;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(k * face, k);
  for (const [dx, sx, ph] of [[24, 1, 0], [-24, -1, Math.PI]]) {
    ctx.save(); ctx.translate(dx, hip); ctx.scale(sx, 1); if (o.walking) ctx.rotate(Math.sin((o.walk ?? 0) + ph) * 0.12 * sx);
    ctx.drawImage(P.leg, -52, -12); ctx.restore();
  }
  ctx.save(); ctx.translate(0, hip - 238); ctx.rotate(o.tilt || 0);
  ctx.drawImage(P.neck, -110, -250); ctx.drawImage(P.head, -110, -250);
  ctx.save(); ctx.translate(0, -188 - (o.hatLift || 0)); ctx.drawImage(P.hat, -90, -204); ctx.restore();
  ctx.restore();
  ctx.drawImage(P.coat, -150, hip - 300);
  const sw = o.walking ? Math.sin(o.walk ?? 0) * 0.25 : 0;
  for (const [dx, a, sx] of [[73, o.arm ?? 0.08 + sw, 1], [-73, o.arm2 ?? -0.08 - sw, -1]]) {
    ctx.save(); ctx.translate(dx, hip - 229); ctx.scale(sx, 1); ctx.rotate(a * sx);
    ctx.drawImage(P.up, -45, -8); ctx.translate(0, 104); ctx.rotate((sx > 0 ? o.bend : o.bend2) || 0); ctx.drawImage(P.fore, -48, -6);
    ctx.restore();
  }
  ctx.restore();
}
export function archivistHand(x, y, o = {}) {
  const k = (U * (o.s ?? 1) * 0.82) / 220, face = o.face ?? 1, a = o.arm ?? 0.08, b = o.bend || 0;
  const bob = (o.walking ? Math.abs(Math.sin(o.walk ?? 0)) * 5 : 0) + (o.bob || 0);
  const ex = 73 - 104 * Math.sin(a), ey = -447 + 104 * Math.cos(a), hx = ex - 120 * Math.sin(a + b), hy = ey + 120 * Math.cos(a + b);
  return [x + face * k * hx, y - bob + k * hy];
}

// ---------- the sets
// Backdrops are pictures of the game's own places, rendered by the game itself (img/films/*.jpg; how to remake them:
// docs/BOOKS_AND_PICTURES.md, "The films in the game's style"), 1280 x 960 each. The game loads this module at
// start, so the pictures are only named here and fetched, all together, the first time a film shows one.
const SETS = {}, NAMES = [];
export function preload(names) { NAMES.push(...names); }
export function fetchSets() {
  for (const n of NAMES) if (!SETS[n]) { const im = new Image(); im.src = new URL(`../../img/films/${n}.jpg`, import.meta.url).href; SETS[n] = im; }
}
export function backdrop(ctx, name, o = {}) {
  if (!SETS[name]) fetchSets();
  const im = SETS[name];
  if (!im || !im.complete || !im.naturalWidth) { ctx.fillStyle = '#1a1612'; ctx.fillRect(0, 0, FW, FH); return false; }
  const z = o.zoom ?? 1, w = FW * z, h = FH * z;
  ctx.drawImage(im, (FW - w) / 2 + (o.dx || 0), (FH - h) * (o.ay ?? 0.5) + (o.dy || 0), w, h);
  return true;
}
// an image laid across [x0, x1] x [y0, y1], keeping its shape (cover) or squeezed (fill)
export function lay(ctx, img, x, y, w, h) { if (img) ctx.drawImage(img, x, y, w, h); }
// a floor seen from above and in front, receding to the wall: the game's floor texture in perspective strips
export function floor(ctx, name = 'floor', y0 = 396, y1 = FH, o = {}) {
  const img = ART()?.tex(name); if (!img) return;
  const N = 36, tw = o.tile ?? 150;
  for (let i = 0; i < N; i++) {
    const v0 = i / N, v1 = (i + 1) / N, near = lerp(0.42, 1, v0);
    const dy0 = lerp(y0, y1, v0), dy1 = lerp(y0, y1, v1) + 0.6;
    const sy = (v0 * img.height * 0.9) % img.height, sh = Math.max(1, img.height * 0.9 / N);
    const w = tw * near * 2;
    for (let x = FW / 2 - Math.ceil(FW / w / 2 + 1) * w; x < FW; x += w) ctx.drawImage(img, 0, sy, img.width, sh, x, dy0, w, dy1 - dy0);
  }
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 40); g.addColorStop(0, 'rgba(6,8,14,.55)'); g.addColorStop(1, 'rgba(6,8,14,0)');
  ctx.fillStyle = g; ctx.fillRect(0, y0, FW, 40);
}
// a room of the game: its back wall (area, room index), its floor, and the lamplight
export function room(ctx, area, i = 0, o = {}) {
  const wall = ART()?.wall(area, i), y0 = o.floorY ?? 396;
  ctx.fillStyle = '#120e0b'; ctx.fillRect(0, 0, FW, FH);
  if (wall) { const h = y0 + 8, w = h * wall.width / wall.height; ctx.drawImage(wall, (FW - w) / 2 + (o.dx || 0), 0, w, h); }
  floor(ctx, o.floor || 'floor', y0);
  lampLight(ctx);
}
export function lampLight(ctx, x = FW * 0.55, y = 120, a = 0.22) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, 420); g.addColorStop(0, `rgba(255,179,75,${a})`); g.addColorStop(1, 'rgba(255,179,75,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH); ctx.restore();
  const v = ctx.createRadialGradient(FW / 2, FH * 0.42, FH * 0.3, FW / 2, FH / 2, FW * 0.72); v.addColorStop(0, 'rgba(6,8,14,0)'); v.addColorStop(1, 'rgba(6,8,14,.5)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, FW, FH);
}
// a street of the town: the sky, the far roofs, buildings (each { tex, x, w } standing on the sidewalk), the flagstone
// sidewalk, the curb and the road. o.night for the Gaslight night.
export function street(ctx, o = {}) {
  const A = ART(); if (!A) return;
  const gy = o.ground ?? 392;
  lay(ctx, A.tex(o.night ? 'sky' : 'skyDay'), 0, 0, FW, gy + 40);
  const sl = A.tex('skyline'); if (sl) { const h = o.skylineH ?? 150, w = h * sl.width / sl.height; ctx.drawImage(sl, -(o.skyX || 80), gy - h + 6, w, h); }
  for (const b of o.buildings || []) {
    const img = b.img || (b.tex ? A.tex(b.tex) : A.neighbour(b.nb)); if (!img) continue;
    const w = b.w, h = w * img.height / img.width; ctx.drawImage(img, b.x, gy - h + (b.sink || 0), w, h);
  }
  const walk = A.tex('walk'), curb = A.tex('curb'), road = A.tex('road');
  if (walk) for (let x = 0; x < FW; x += 300) ctx.drawImage(walk, x, gy, 300, 46);
  if (curb) for (let x = 0; x < FW; x += 400) ctx.drawImage(curb, x, gy + 44, 400, 12);
  if (road) for (let x = 0; x < FW; x += 320) ctx.drawImage(road, 0, 0, road.width, road.height * 0.5, x, gy + 56, 320, FH - gy - 56);
  if (!o.night) { const f = ctx.createLinearGradient(0, gy - 140, 0, gy); f.addColorStop(0, 'rgba(200,204,206,0)'); f.addColorStop(1, 'rgba(200,204,206,.35)'); ctx.fillStyle = f; ctx.fillRect(0, gy - 140, FW, 140); }
}
// a gas lamp of the town (foot at x, y), and its glow at night
export function lampPost(ctx, x, y, h = 210, lit = 0) {
  const img = ART()?.tex('lampPost'); if (!img) return;
  const w = h * img.width / img.height;
  if (lit) { const g = ctx.createRadialGradient(x, y - h * 0.9, 0, x, y - h * 0.9, 110); g.addColorStop(0, `rgba(255,179,75,${0.5 * lit})`); g.addColorStop(1, 'rgba(255,179,75,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 110, y - h * 0.9 - 110, 220, 220); ctx.restore(); }
  ctx.drawImage(img, x - w / 2, y - h, w, h);
}
export function prop(ctx, name, x, y, h) { // any game texture standing on (x, y), h tall
  const img = ART()?.tex(name); if (!img) return null;
  const w = h * img.width / img.height; ctx.drawImage(img, x - w / 2, y - h, w, h); return [x - w / 2, y - h, w, h];
}
export const ready = () => !!ART();
export { clamp01 };

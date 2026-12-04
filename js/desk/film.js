// The Nickel picture theatre, open over the world (plan: docs/BOOKS_AND_PICTURES.md, section 2; words: films.js;
// pictures: filmart.js). A screen in a dark hall: stage curtains round it, the audience's heads at the bottom, the
// beam from the booth. First a mourning card for King Edward, then the bill for tonight: pick a film, or play the
// whole programme (two films, the illustrated song, two more films).
//
// openFilms(root, { filmId, onClose }). With no filmId it opens on the bill; with one ('letter', 'pills', 'map',
// 'fish', 'song', or 'programme') it plays that, and leaving closes everything. Space plays and pauses, → skips to the next
// card, ← goes back one, Esc goes back to the bill (on the bill, Esc leaves). Title cards are read aloud in the
// narrator's voice unless voices are off in Options. The flicker is gentle (never more than ~2 changes a second)
// and can be switched off in Options ("Old-film flicker", localStorage archivist:flicker); reduced motion turns it
// off and shows each scene as one still picture.
import { el, button } from './dom.js';
import { FILMS, SONG, BILL, THEATRE, programmeItem } from './films.js';
import { FILM_SCENES, FW, FH, warmSets } from './filmart.js';

// the viewer's styles (index.html's <head> is left alone): loaded once, when the activities load
if (!document.querySelector('link[data-films-css]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../../css/films.css', import.meta.url).href;
  link.dataset.filmsCss = '';
  document.head.append(link);
}

const still = matchMedia('(prefers-reduced-motion: reduce)');
const FLICKER = 'archivist:flicker';
export function flickerOn() { try { return localStorage.getItem(FLICKER) !== '0'; } catch { return true; } }
// the switch in the Options dialog (index.html): on unless it was switched off
{
  const box = document.getElementById('opt-flicker');
  if (box) {
    box.checked = flickerOn();
    box.addEventListener('change', () => { try { localStorage.setItem(FLICKER, box.checked ? '1' : '0'); } catch {} });
  }
}

const FELL = '"IM Fell English", Georgia, serif', FELL_SC = '"IM Fell English SC", Georgia, serif';
const TINTS = { sepia: '#8a6a44', amber: '#a8783a', blue: '#4a6a96' };
const words = (s) => s.trim().split(/\s+/).length;
const TAU = Math.PI * 2;

// how long each shot stays up (seconds): long enough to read at a Grade 6 pace
function lengthOf(shot) {
  if (shot.memorial) return 6;
  if (shot.title) return 5;
  if (shot.big) return 3;
  if (shot.card) return Math.max(3.5, Math.min(9, 1.8 + words(shot.card) * 0.36));
  if (shot.end) return shot.credit ? 6 : 3;
  if (shot.credit) return 6;
  const sc = FILM_SCENES[shot.scene || shot.slide];
  return shot.len || sc?.len || 5;
}
const textOf = (shot) => shot.memorial ? THEATRE.memorial.join(', ')
  : shot.title ? `${shot.title}. ${shot.sub}.` : shot.end ? `The End. ${shot.credit || ''}`.trim() : shot.big || shot.card || shot.credit
  || (shot.lines ? shot.lines.join(' ') : FILM_SCENES[shot.scene]?.say || '');

// grain: three noise tiles, stepped three times a second at most
let grains = null;
function grainTiles(ctx) {
  if (grains) return grains;
  grains = [1, 2, 3].map((seed) => {
    const c = document.createElement('canvas'); c.width = c.height = 160;
    const g = c.getContext('2d'), d = g.createImageData(160, 160);
    let s = seed * 9973;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < d.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 30; }
    g.putImageData(d, 0, 0);
    return ctx.createPattern(c, 'repeat');
  });
  return grains;
}

// wrap text into lines that fit width w at the current font
function wrap(ctx, text, w) {
  const out = []; let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > w && line) { out.push(line); line = word; } else line = test;
  }
  if (line) out.push(line);
  return out;
}
function centred(ctx, lines, y, lh) { lines.forEach((l, i) => ctx.fillText(l, FW / 2, y + i * lh)); }

// an intertitle: white on black, a double border with little diamonds at the corners
function drawCard(ctx, shot) {
  ctx.fillStyle = '#0b0a09'; ctx.fillRect(0, 0, FW, FH);
  ctx.strokeStyle = '#e9e1cc'; ctx.lineWidth = 2.5; ctx.strokeRect(24, 24, FW - 48, FH - 48);
  ctx.lineWidth = 1; ctx.strokeRect(34, 34, FW - 68, FH - 68);
  ctx.fillStyle = '#e9e1cc';
  for (const [x, y] of [[24, 24], [FW - 24, 24], [24, FH - 24], [FW - 24, FH - 24]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#f1ead8';
  const rule = (y, w = 120) => { ctx.fillRect(FW / 2 - w / 2, y, w, 1.5); };
  if (shot.memorial) {
    const [a, b, c] = THEATRE.memorial;
    ctx.lineWidth = 7; ctx.strokeStyle = '#f1ead8'; ctx.strokeRect(70, 90, FW - 140, FH - 180);
    ctx.fillStyle = '#0b0a09'; ctx.fillRect(80, 100, FW - 160, FH - 200); ctx.fillStyle = '#f1ead8';
    ctx.font = `italic 30px ${FELL}`; ctx.fillText(a, FW / 2, 180);
    ctx.font = `34px ${FELL_SC}`; centred(ctx, wrap(ctx, b, 470), 238, 44);
    rule(300, 160);
    ctx.font = `30px ${FELL}`; ctx.fillText(c, FW / 2, 348);
    return;
  }
  if (shot.title) {
    ctx.font = `18px ${FELL_SC}`; ctx.fillText('THE NICKEL PRESENTS', FW / 2, 96); rule(110, 160);
    ctx.font = `54px ${FELL}`;
    const lines = wrap(ctx, shot.title, 500);
    centred(ctx, lines, 240 - (lines.length - 1) * 30, 62);
    rule(300 + (lines.length > 1 ? 10 : 0), 200);
    ctx.font = `italic 24px ${FELL}`; centred(ctx, wrap(ctx, shot.sub, 480), 350, 30);
    ctx.font = `15px ${FELL_SC}`; ctx.fillText('SAINT JOHN · 1910', FW / 2, 410);
    return;
  }
  if (shot.end) {
    ctx.font = `italic 72px ${FELL}`; ctx.fillText('The End', FW / 2, shot.credit ? 210 : 262); rule(shot.credit ? 238 : 290, 180);
    if (shot.credit) { ctx.font = `italic 22px ${FELL}`; centred(ctx, wrap(ctx, shot.credit, 470), 316, 30); }
    return;
  }
  if (shot.big) { ctx.font = `68px ${FELL}`; centred(ctx, wrap(ctx, shot.big, 520), 262, 76); return; }
  const text = shot.card || shot.credit, size = shot.credit ? 27 : 36;
  ctx.font = `${shot.credit ? 'italic ' : ''}${size}px ${FELL}`;
  const lines = wrap(ctx, text, 500), lh = size * 1.32;
  centred(ctx, lines, FH / 2 - ((lines.length - 1) * lh) / 2 + size * 0.35, lh);
  if (!shot.credit && /^“/.test(text)) { rule(70, 50); rule(FH - 72, 50); } // a spoken line: little rules above and below
}

// a lantern slide's words, in a cream band at the foot of the glass
function drawSlideWords(ctx, shot) {
  const L = shot.lines;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  if (shot.slide === 'songTitle') {
    ctx.save(); ctx.fillStyle = 'rgba(248,243,230,.92)'; ctx.fillRect(40, 280, FW - 80, 170); ctx.strokeStyle = '#a8432f'; ctx.lineWidth = 3; ctx.strokeRect(46, 286, FW - 92, 158); ctx.restore();
    ctx.fillStyle = '#a8432f'; ctx.font = `20px ${FELL_SC}`; ctx.fillText(L[0].toUpperCase(), FW / 2, 318);
    ctx.fillStyle = '#1d1a16'; ctx.font = `34px ${FELL}`; ctx.fillText(L[1], FW / 2, 362);
    ctx.font = `italic 17px ${FELL}`; ctx.fillText(L[2], FW / 2, 394);
    ctx.fillStyle = '#a8432f'; ctx.font = `22px ${FELL_SC}`; ctx.fillText(L[3], FW / 2, 428);
    return;
  }
  ctx.save(); ctx.fillStyle = 'rgba(248,243,230,.93)'; ctx.fillRect(28, 336, FW - 56, 118); ctx.strokeStyle = '#3f6b8b'; ctx.lineWidth = 3; ctx.strokeRect(34, 342, FW - 68, 106); ctx.restore();
  ctx.fillStyle = '#1d1a16';
  let size = 31; ctx.font = `${size}px ${FELL}`;
  while (Math.max(...L.map((l) => ctx.measureText(l).width)) > FW - 90 && size > 20) { size -= 1; ctx.font = `${size}px ${FELL}`; }
  L.forEach((l, i) => ctx.fillText(l, FW / 2, 386 + i * 44));
}

export function openFilms(root, { filmId, onClose } = {}) {
  warmSets(); // the films' backdrops (img/films), fetched now so they are ready by the first scene
  const direct = !!filmId;
  let list = [], at = 0, shotT = 0, playing = true, raf = 0, last = 0, item = null, mode = 'bill', onEnd = null;
  const flicker = () => flickerOn() && !still.matches;

  const wrapEl = el('div', 'filmroom');
  wrapEl.setAttribute('role', 'dialog');
  wrapEl.setAttribute('aria-label', 'The Nickel, a picture theatre');
  const bar = el('header', 'film-bar');
  const kicker = el('div', 'film-kicker');
  kicker.append(el('b', '', THEATRE.name), document.createTextNode(` · ${THEATRE.where.split(' · ')[0]}`));
  const shut = button('film-leave', 'Leave the theatre');
  shut.onclick = close;
  bar.append(kicker, shut);

  const hall = el('div', 'film-hall');
  const beam = el('div', 'film-beam');
  const valance = el('div', 'film-valance');
  const curtL = el('div', 'film-curtain left'), curtR = el('div', 'film-curtain right');
  const screen = el('div', 'film-screen');
  const canvas = el('canvas', 'film-canvas');
  canvas.setAttribute('role', 'img');
  screen.append(canvas);
  const heads = el('div', 'film-heads');
  heads.innerHTML = headsSVG();
  hall.append(beam, valance, curtL, curtR, screen, heads);

  // the bill: the programme, printed on a poster in the screen's place
  const bill = el('div', 'film-bill');
  const mourn = el('p', 'bill-mourn', 'In memory of His Majesty King Edward VII');
  const head = el('div', 'bill-head');
  head.append(el('p', 'bill-house', THEATRE.name.toUpperCase()), el('p', 'bill-where', THEATRE.where), el('p', 'bill-week', `${THEATRE.week} · To-night’s Programme`));
  const items = el('ol', 'bill-items');
  const tiles = BILL.map((id) => {
    const it = programmeItem(id), li = el('li', id === 'song' ? 'wide' : ''), b = button('bill-item', '');
    b.append(el('span', 'bill-title', it.title), el('span', 'bill-kind', it.kind));
    if (it.skill) b.append(el('span', 'bill-skill', it.skill));
    b.onclick = () => play(id);
    li.append(b); items.append(li);
    return b;
  });
  const all = button('bill-all', 'Play the whole programme ▸');
  all.onclick = () => play('programme');
  const foot = el('div', 'bill-foot');
  foot.append(el('span', '', THEATRE.price), el('span', '', THEATRE.pianist), el('span', 'bill-note', 'The pictures are invented. The Nickel was real.'));
  bill.append(mourn, head, items, all, foot);

  const nav = el('nav', 'film-controls');
  const back = button('film-btn', '◂ Back');
  const pause = button('film-btn film-play', '❚❚ Pause');
  const next = button('film-btn film-next', 'Next card ▸');
  const count = el('span', 'film-count');
  const toBill = button('film-btn film-tobill', 'Back to the bill');
  back.onclick = () => step(-1);
  next.onclick = () => step(1);
  pause.onclick = () => setPlaying(!playing);
  toBill.onclick = showBill;
  canvas.onclick = () => { if (mode === 'play') setPlaying(!playing); };
  nav.append(back, pause, next, count, toBill);
  const live = el('div', 'film-live');
  live.setAttribute('aria-live', 'polite');

  wrapEl.append(bar, hall, nav, live);
  root.append(wrapEl);
  document.body.dataset.overlay = 'films';
  window.MuseumAudio?.music?.('nickel_piano');

  const ctx = canvas.getContext('2d');
  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(w / FW, 0, 0, h / FH, 0, 0);
  }

  // one frame of the current shot at time t (seconds into the shot); clock = seconds since the viewer opened
  let clock = 0;
  function draw(t = shotT) {
    if (mode !== 'play' || !list[at]) return;
    size();
    const shot = list[at], name = shot.scene || shot.slide, sc = name && FILM_SCENES[name];
    ctx.save();
    if (sc) {
      const tt = still.matches ? sc.still : t;
      ctx.save(); sc.draw(ctx, tt); ctx.restore();
      if (shot.slide) drawSlideWords(ctx, shot);
      if (sc.tint && sc.tint !== 'none') {
        // a tinted black-and-white print: the picture's light and dark, in one colour
        ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.88; ctx.fillStyle = TINTS[sc.tint] || TINTS.sepia; ctx.fillRect(0, 0, FW, FH); ctx.restore();
      }
    } else drawCard(ctx, shot);
    const slide = !!shot.slide;
    if (slide) {
      // the lantern's round light: soft dark corners
      const g = ctx.createRadialGradient(FW / 2, FH / 2, FH * 0.42, FW / 2, FH / 2, FW * 0.62);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,6,.55)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
    } else {
      const g = ctx.createRadialGradient(FW / 2, FH / 2, FH * 0.36, FW / 2, FH / 2, FW * 0.66);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,6,4,.5)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
      const tiles = grainTiles(ctx);
      if (flicker()) {
        // the gentle flicker: a slow wobble in brightness (0.7 and 1.9 cycles a second), grain stepped 3 times a
        // second, and now and then one faint scratch drifting across
        const k = 0.06 + 0.03 * Math.sin(clock * TAU * 0.7) + 0.02 * Math.sin(clock * TAU * 1.9 + 1);
        ctx.fillStyle = `rgba(0,0,0,${k.toFixed(3)})`; ctx.fillRect(0, 0, FW, FH);
        const step = Math.floor(clock * 3);
        ctx.save(); ctx.globalAlpha = 0.5; ctx.translate((step * 53) % 160, (step * 31) % 160); ctx.fillStyle = tiles[step % 3]; ctx.fillRect(-160, -160, FW + 160, FH + 160); ctx.restore();
        const sx = (clock * 23) % (FW * 3);
        if (sx < FW) { ctx.fillStyle = 'rgba(240,232,210,.13)'; ctx.fillRect(sx, 0, 1.4, FH); }
      } else {
        ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = tiles[0]; ctx.fillRect(0, 0, FW, FH); ctx.restore();
      }
    }
    ctx.restore();
  }
  function loop(now) {
    const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    clock += dt;
    if (playing && mode === 'play') {
      shotT += dt;
      if (shotT >= lengthOf(list[at])) advance();
    }
    draw(shotT);
    raf = requestAnimationFrame(loop);
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }

  function advance() {
    if (at < list.length - 1) { at++; show(); return; }
    // the end of the reel
    if (onEnd) { const f = onEnd; onEnd = null; f(); return; }
    if (direct) { setPlaying(false); shotT = lengthOf(list[at]); next.textContent = 'Leave ▸'; return; }
    showBill();
  }
  function step(d) {
    if (mode !== 'play') return;
    if (d > 0 && at === list.length - 1) { if (onEnd) { const f = onEnd; onEnd = null; f(); } else if (direct) close(); else showBill(); return; }
    const n = Math.max(0, Math.min(list.length - 1, at + d));
    if (n === at) { shotT = 0; draw(0); return; }
    at = n; show();
  }
  function setPlaying(on) {
    playing = on;
    pause.textContent = on ? '❚❚ Pause' : '▶ Play';
    pause.setAttribute('aria-pressed', String(!on));
  }

  // a new shot: reset its clock, pick the music, say its words
  function show() {
    const shot = list[at];
    shotT = 0;
    const sc = FILM_SCENES[shot.scene || shot.slide];
    window.MuseumAudio?.music?.(shot.memorial ? 'hush' : shot.music === 'agitato' ? 'nickel_agitato' : 'nickel_piano');
    const text = textOf(shot);
    canvas.setAttribute('aria-label', text || `A moving picture: ${item?.title || ''}`);
    live.textContent = text;
    const name = item ? item.title : '';
    count.textContent = shot.memorial ? '' : `${name} · ${at + 1} / ${list.length}`;
    back.disabled = at === 0;
    next.textContent = shot.slide ? 'Next slide ▸' : at === list.length - 1 && !onEnd ? (direct ? 'Leave ▸' : 'Back to the bill ▸') : 'Next card ▸';
    if (shot.memorial) next.textContent = 'To the bill ▸';
    window.MuseumAudio?.stopVoice?.();
    if (!shot.slide && !sc && text) window.MuseumAudio?.speak?.('narrator', text);
    else if (sc?.say) window.MuseumAudio?.speak?.('narrator', sc.say);
    draw(0);
  }

  function setList(shots, it, then) {
    list = shots; item = it; at = 0; onEnd = then || null;
    mode = 'play';
    bill.remove();
    hall.classList.remove('billing');
    if (!screen.contains(canvas)) screen.append(canvas);
    nav.hidden = false;
    toBill.hidden = direct;
    setPlaying(true);
    show();
    startLoop();
    next.focus({ preventScroll: true });
  }
  // play one item, or the whole programme in order
  function play(id) {
    if (id === 'programme') {
      const shots = [], marks = [];
      for (const bid of BILL) { const it = programmeItem(bid); marks.push([shots.length, it]); shots.push(...it.shots); }
      // the count names the item that is playing
      setList(shots, { get title() { let t = ''; for (const [i, it] of marks) if (at >= i) t = it.title; return t; } });
      return;
    }
    const it = programmeItem(id) || FILMS[0];
    setList(it.shots, it);
  }
  function showBill() {
    if (direct) { close(); return; }
    mode = 'bill';
    window.MuseumAudio?.stopVoice?.();
    window.MuseumAudio?.music?.('nickel_piano');
    canvas.remove();
    hall.classList.add('billing');
    screen.append(bill);
    nav.hidden = true;
    live.textContent = 'To-night’s programme at the Nickel.';
    const was = item ? BILL.findIndex((b) => programmeItem(b) === item) : 0;
    (tiles[was >= 0 ? was : 0] || all).focus({ preventScroll: true });
    item = null;
  }

  function onKey(e) {
    // stopPropagation: the world listens on window, and once the theatre is closed it would take this Esc as "pause"
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (mode === 'play' && !direct) showBill(); else close(); return; }
    if (mode === 'bill') {
      const i = [...tiles, all].indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const els = [...tiles, all], d = e.key === 'ArrowDown' ? 1 : -1;
        els[(Math.max(0, i) + d + els.length) % els.length].focus();
      }
      return;
    }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); setPlaying(!playing); }
  }
  document.addEventListener('keydown', onKey);
  const onResize = () => draw();
  addEventListener('resize', onResize);
  const onMotion = () => draw();
  still.addEventListener?.('change', onMotion);

  function close() {
    cancelAnimationFrame(raf); raf = 0;
    document.removeEventListener('keydown', onKey);
    removeEventListener('resize', onResize);
    still.removeEventListener?.('change', onMotion);
    window.MuseumAudio?.stopVoice?.();
    window.MuseumAudio?.music?.('');
    delete document.body.dataset.overlay;
    wrapEl.remove();
    delete window.film;
    onClose?.();
  }

  // test hooks: film.play(id), film.bill(), film.go(n), film.draw(t) (for a hidden pane, where animation frames stop),
  // film.shot (the current shot), film.at, film.mode
  window.film = {
    close, play, bill: showBill, draw: (t) => { shotT = t ?? shotT; draw(shotT); },
    go(n) { if (mode !== 'play') return; at = Math.max(0, Math.min(list.length - 1, n)); show(); },
    pause: () => setPlaying(false), resume: () => setPlaying(true),
    get shot() { return list[at]; }, get at() { return at; }, get shots() { return list.length; }, get mode() { return mode; },
    get playing() { return playing; }, lengthOf, FILMS, SONG,
  };

  if (direct) play(filmId);
  else {
    // the house is in mourning: one card before the bill
    setList([{ memorial: true }], null, showBill);
    toBill.hidden = true;
  }
}

// the audience, in silhouette: heads, shoulders and hats along the bottom of the hall
function headsSVG() {
  let s = 9, d = '';
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let x = 10; x < 1000; x += 58 + r() * 30) {
    const y = 58 + r() * 14, hr = 15 + r() * 4;
    d += `M${x - 44},120 Q${x - 40},${y + 22} ${x},${y + 20} Q${x + 40},${y + 22} ${x + 44},120 Z `;
    d += `M${x + hr},${y} A${hr},${hr * 1.15} 0 1 0 ${x - hr},${y} A${hr},${hr * 1.15} 0 1 0 ${x + hr},${y} Z `;
    const hat = r();
    if (hat < 0.25) d += `M${x - 24},${y - 10} L${x + 24},${y - 10} L${x + 22},${y - 15} L${x + 14},${y - 15} L${x + 13},${y - 28} L${x - 13},${y - 28} L${x - 14},${y - 15} L${x - 22},${y - 15} Z `; // a boater
    else if (hat < 0.45) d += `M${x - 34},${y - 8} Q${x},${y - 22} ${x + 34},${y - 8} Q${x + 20},${y - 40} ${x - 6},${y - 36} Q${x - 30},${y - 30} ${x - 34},${y - 8} Z `; // a big hat
    else if (hat < 0.6) d += `M${x - 20},${y - 9} L${x + 20},${y - 9} Q${x + 15},${y - 30} ${x},${y - 30} Q${x - 15},${y - 30} ${x - 20},${y - 9} Z `; // a bowler
  }
  return `<svg viewBox="0 0 1000 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${d}" fill="#050405"/></svg>`;
}

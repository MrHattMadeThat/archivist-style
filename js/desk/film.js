// The Nickel picture theatre, open over the world (plan: docs/BOOKS_AND_PICTURES.md; words: films.js;
// pictures: filmart.js). A screen in a dark hall: stage curtains round it, the audience's heads at the bottom, the
// beam from the booth. Features:
// - 4 slapstick silent comedies + 1908 illustrated song
// - "HOLD THE REEL!" interactive cliffhangers inside every film
// - Synthesized theatrical foley SFX (sneeze, crash, boing, pop, ding, horn, applause)
// - "Wait on cards" pacing toggle so Grade 4 / accommodated readers never feel rushed
// - Saved Programme Card ticket punches on the bill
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
const WAIT_KEY = 'archivist:film-wait';
const DONE_KEY = 'archivist:films-done';

export function flickerOn() { try { return localStorage.getItem(FLICKER) !== '0'; } catch { return true; } }
function waitOn() { try { return localStorage.getItem(WAIT_KEY) === '1'; } catch { return false; } }
function setWaitOn(v) { try { localStorage.setItem(WAIT_KEY, v ? '1' : '0'); } catch {} }
function loadLocalDone() { try { return new Set(JSON.parse(localStorage.getItem(DONE_KEY) || '[]')); } catch { return new Set(); } }
function saveLocalDone(set) { try { localStorage.setItem(DONE_KEY, JSON.stringify([...set])); } catch {} }

{
  const box = document.getElementById('opt-flicker');
  if (box) {
    box.checked = flickerOn();
    box.addEventListener('change', () => { try { localStorage.setItem(FLICKER, box.checked ? '1' : '0'); } catch {} });
  }
}

// ---------- lightweight synthesized silent-film foley SFX (no external audio files required)
let sfxCtx = null;
function getSfxCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!sfxCtx) sfxCtx = new AC();
  if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
  return sfxCtx;
}
function playSfx(name) {
  if (name === 'stamp' || name === 'whoosh' || name === 'page') {
    if (window.MuseumAudio?.play) { window.MuseumAudio.play(name, name === 'stamp' ? 0.35 : 0.25); return; }
  }
  const ac = getSfxCtx();
  if (!ac) return;
  const now = ac.currentTime;
  const noise = (dur, freq, q = 1, vol = 0.16, start = now) => {
    const buf = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * dur)), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, start); g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(f).connect(g).connect(ac.destination); src.start(start);
  };
  const tone = (type, f0, f1, dur, vol = 0.14, start = now) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, start);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), start + dur);
    g.gain.setValueAtTime(vol, start); g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    o.connect(g).connect(ac.destination); o.start(start); o.stop(start + dur + 0.02);
  };
  if (name === 'sneeze') { noise(0.18, 900, 1.2, 0.08, now); noise(0.35, 1800, 0.8, 0.22, now + 0.16); tone('triangle', 520, 160, 0.25, 0.12, now + 0.16); }
  else if (name === 'crash') { tone('sawtooth', 140, 42, 0.32, 0.2, now); noise(0.55, 650, 0.6, 0.24, now); }
  else if (name === 'boing') { tone('triangle', 170, 460, 0.22, 0.16, now); tone('sine', 460, 210, 0.2, 0.12, now + 0.18); }
  else if (name === 'pop') { tone('sine', 240, 720, 0.1, 0.18, now); }
  else if (name === 'ding') { tone('sine', 880, 880, 0.45, 0.14, now); tone('sine', 1320, 1320, 0.35, 0.08, now + 0.03); }
  else if (name === 'horn') { tone('sawtooth', 310, 305, 0.16, 0.11, now); tone('sawtooth', 392, 388, 0.22, 0.12, now + 0.18); }
  else if (name === 'applause') { for (let i = 0; i < 6; i++) noise(0.09, 1400 + i * 120, 0.9, 0.09, now + i * 0.075); }
}

const FELL = '"IM Fell English", Georgia, serif', FELL_SC = '"IM Fell English SC", Georgia, serif';
const TINTS = { sepia: '#8a6a44', amber: '#a8783a', blue: '#4a6a96' };
const words = (s) => s.trim().split(/\s+/).length;
const TAU = Math.PI * 2;

// how long each shot stays up (seconds): comfortable Grade 4 reading pace
function lengthOf(shot) {
  if (shot.choice) return 9999; // interactive cliffhanger waits for the student
  if (shot.memorial) return 4.5;
  if (shot.title) return 4.5;
  if (shot.big) return 2.8;
  if (shot.card) return Math.max(3.6, Math.min(8.5, 2.0 + words(shot.card) * 0.38));
  if (shot.end) return shot.credit ? 5 : 3;
  if (shot.credit) return 5;
  const sc = FILM_SCENES[shot.scene || shot.slide];
  return shot.len || sc?.len || 5;
}
const textOf = (shot) => shot.memorial ? THEATRE.memorial.join(', ')
  : shot.choice ? shot.ask
  : shot.title ? `${shot.title}. ${shot.sub}.` : shot.end ? `The End. ${shot.credit || ''}`.trim() : shot.big || shot.card || shot.credit
  || (shot.lines ? shot.lines.join(' ') : FILM_SCENES[shot.scene]?.say || '');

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
    ctx.font = `52px ${FELL}`;
    const lines = wrap(ctx, shot.title, 500);
    centred(ctx, lines, 238 - (lines.length - 1) * 30, 60);
    rule(304 + (lines.length > 1 ? 10 : 0), 200);
    ctx.font = `italic 24px ${FELL}`; centred(ctx, wrap(ctx, shot.sub, 480), 352, 30);
    ctx.font = `15px ${FELL_SC}`; ctx.fillText('SAINT JOHN · 1910', FW / 2, 412);
    return;
  }
  if (shot.end) {
    ctx.font = `italic 72px ${FELL}`; ctx.fillText('The End', FW / 2, shot.credit ? 210 : 262); rule(shot.credit ? 238 : 290, 180);
    if (shot.credit) { ctx.font = `italic 22px ${FELL}`; centred(ctx, wrap(ctx, shot.credit, 470), 316, 30); }
    return;
  }
  if (shot.big) { ctx.font = `62px ${FELL}`; centred(ctx, wrap(ctx, shot.big, 520), 258, 70); return; }
  const text = shot.card || shot.credit, size = shot.credit ? 27 : 38;
  ctx.font = `${shot.credit ? 'italic ' : ''}${size}px ${FELL}`;
  const lines = wrap(ctx, text, 500), lh = size * 1.34;
  centred(ctx, lines, FH / 2 - ((lines.length - 1) * lh) / 2 + size * 0.35, lh);
  if (!shot.credit && /^“/.test(text)) { rule(70, 50); rule(FH - 72, 50); }
}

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

export function openFilms(root, { filmId, flags, persist, onClose } = {}) {
  warmSets();
  const direct = !!filmId;
  const localDone = loadLocalDone();
  const isDone = (id) => Boolean(flags?.[`film-${id}`] || localDone.has(id));
  const markDone = (id) => {
    if (!id || id === 'song' || id === 'programme') return;
    localDone.add(id);
    saveLocalDone(localDone);
    if (flags) { flags[`film-${id}`] = true; persist?.(); }
    refreshBillPunches();
  };

  let list = [], at = 0, shotT = 0, playing = true, raf = 0, last = 0, item = null, mode = 'bill', onEnd = null;
  let waitCards = waitOn();
  let firedSfx = new Set();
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
  const choiceBox = el('div', 'film-choice');
  choiceBox.hidden = true;
  screen.append(canvas, choiceBox);
  const heads = el('div', 'film-heads');
  heads.innerHTML = headsSVG();
  hall.append(beam, valance, curtL, curtR, screen, heads);

  // the bill: printed poster with Programme Card ticket punches
  const bill = el('div', 'film-bill');
  const mourn = el('p', 'bill-mourn', 'In memory of His Majesty King Edward VII');
  const head = el('div', 'bill-head');
  const billProg = el('span', 'bill-prog');
  head.append(el('p', 'bill-house', THEATRE.name.toUpperCase()), el('p', 'bill-where', THEATRE.where), el('p', 'bill-week', `${THEATRE.week} · To-night’s Programme`), billProg);
  const items = el('ol', 'bill-items');
  const tiles = BILL.map((id) => {
    const it = programmeItem(id), li = el('li', id === 'song' ? 'wide' : ''), b = button('bill-item', '');
    b.dataset.filmId = id;
    const punch = el('span', 'bill-punch', '✓ Watched');
    punch.hidden = !isDone(id);
    b.append(punch, el('span', 'bill-title', it.title), el('span', 'bill-kind', it.kind));
    if (it.skill) b.append(el('span', 'bill-skill', it.skill));
    b.onclick = () => play(id);
    li.append(b); items.append(li);
    return b;
  });
  function refreshBillPunches() {
    let n = 0;
    for (const tile of tiles) {
      const id = tile.dataset.filmId;
      if (id === 'song') continue;
      const done = isDone(id);
      if (done) n++;
      tile.classList.toggle('watched', done);
      const p = tile.querySelector('.bill-punch');
      if (p) p.hidden = !done;
    }
    billProg.textContent = `Programme Card: ${n} of ${FILMS.length} reels watched`;
  }
  refreshBillPunches();

  const all = button('bill-all', 'Play the whole programme ▸');
  all.onclick = () => play('programme');
  const foot = el('div', 'bill-foot');
  foot.append(el('span', '', THEATRE.price), el('span', '', THEATRE.pianist), el('span', 'bill-note', 'Interactive 1910 comedies · The Nickel was real.'));
  bill.append(mourn, head, items, all, foot);

  const nav = el('nav', 'film-controls');
  const back = button('film-btn', '◂ Back');
  const pause = button('film-btn film-play', '❚❚ Pause');
  const waitBtn = button('film-btn film-wait', '');
  const next = button('film-btn film-next', 'Next ▸');
  const count = el('span', 'film-count');
  const toBill = button('film-btn film-tobill', 'Back to the bill');
  function syncWaitBtn() {
    waitBtn.textContent = waitCards ? 'Wait on cards: ON' : 'Wait on cards: OFF';
    waitBtn.setAttribute('aria-pressed', String(waitCards));
    waitBtn.classList.toggle('on', waitCards);
  }
  syncWaitBtn();
  waitBtn.onclick = () => { waitCards = !waitCards; setWaitOn(waitCards); syncWaitBtn(); };
  back.onclick = () => step(-1);
  next.onclick = () => step(1);
  pause.onclick = () => setPlaying(!playing);
  toBill.onclick = showBill;
  canvas.onclick = () => { if (mode === 'play' && !list[at]?.choice) setPlaying(!playing); };
  nav.append(back, pause, waitBtn, next, count, toBill);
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

  let clock = 0;
  function draw(t = shotT) {
    if (mode !== 'play' || !list[at]) return;
    size();
    const shot = list[at], name = shot.scene || shot.slide, sc = name && FILM_SCENES[name];
    ctx.save();
    if (sc) {
      const tt = still.matches || shot.choice ? sc.still : t;
      ctx.save(); sc.draw(ctx, tt); ctx.restore();
      if (shot.slide) drawSlideWords(ctx, shot);
      if (sc.tint && sc.tint !== 'none') {
        ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.88; ctx.fillStyle = TINTS[sc.tint] || TINTS.sepia; ctx.fillRect(0, 0, FW, FH); ctx.restore();
      }
    } else drawCard(ctx, shot);
    const slide = !!shot.slide;
    if (slide) {
      const g = ctx.createRadialGradient(FW / 2, FH / 2, FH * 0.42, FW / 2, FH / 2, FW * 0.62);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,6,.55)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
    } else {
      const g = ctx.createRadialGradient(FW / 2, FH / 2, FH * 0.36, FW / 2, FH / 2, FW * 0.66);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,6,4,.5)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, FW, FH);
      const tiles = grainTiles(ctx);
      if (flicker()) {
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
  function isCardShot(shot) {
    return Boolean(shot && (shot.card || shot.big || shot.title) && !shot.scene && !shot.slide && !shot.choice);
  }
  function loop(now) {
    const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    clock += dt;
    const shot = list[at];
    if (playing && mode === 'play' && shot && !shot.choice) {
      shotT += dt;
      if (shot.sfx) {
        shot.sfx.forEach(([when, sfxName], i) => {
          if (shotT >= when && !firedSfx.has(i)) { firedSfx.add(i); playSfx(sfxName); }
        });
      }
      const holdForReader = waitCards && isCardShot(shot);
      if (!holdForReader && shotT >= lengthOf(shot)) advance();
    }
    draw(shotT);
    raf = requestAnimationFrame(loop);
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }

  function advance() {
    if (at < list.length - 1) { at++; show(); return; }
    if (item?.id) markDone(item.id);
    if (onEnd) { const f = onEnd; onEnd = null; f(); return; }
    if (direct) { setPlaying(false); shotT = lengthOf(list[at]); next.textContent = 'Leave ▸'; return; }
    showBill();
  }
  function step(d) {
    if (mode !== 'play') return;
    if (d > 0 && at === list.length - 1) {
      if (item?.id) markDone(item.id);
      if (onEnd) { const f = onEnd; onEnd = null; f(); } else if (direct) close(); else showBill();
      return;
    }
    const n = Math.max(0, Math.min(list.length - 1, at + d));
    if (n === at) { shotT = 0; firedSfx.clear(); draw(0); return; }
    at = n; show();
  }
  function setPlaying(on) {
    playing = on;
    pause.textContent = on ? '❚❚ Pause' : '▶ Play';
    pause.setAttribute('aria-pressed', String(!on));
  }

  function renderChoice(shot) {
    choiceBox.replaceChildren();
    choiceBox.hidden = false;
    const kicker = el('div', 'choice-kicker', '★ HOLD THE REEL! ★');
    const ask = el('p', 'choice-ask', shot.ask);
    window.ReadAloud?.attach(ask, 'narrator', { play: true });
    const opts = el('div', 'choice-opts');
    const fb = el('p', 'choice-fb');
    fb.hidden = true;
    const go = button('choice-go', 'Roll the reel! ▸');
    go.hidden = true;
    go.onclick = () => step(1);

    shot.options.forEach((label, idx) => {
      const b = button('choice-opt', '');
      b.append(el('span', 'choice-let', String.fromCharCode(65 + idx)), el('span', 'choice-lbl', label));
      b.onclick = () => {
        if (idx === shot.answer) {
          playSfx('ding');
          setTimeout(() => playSfx('applause'), 220);
          b.classList.add('right');
          for (const other of opts.querySelectorAll('button')) other.disabled = true;
          fb.hidden = false; fb.className = 'choice-fb ok'; fb.textContent = shot.right;
          go.hidden = false;
          window.MuseumAudio?.speak?.('narrator', shot.right);
          go.focus({ preventScroll: true });
        } else {
          playSfx('boing');
          b.classList.add('wrong');
          fb.hidden = false; fb.className = 'choice-fb no'; fb.textContent = shot.wrong;
          window.MuseumAudio?.speak?.('narrator', shot.wrong);
        }
      };
      opts.append(b);
    });
    choiceBox.append(kicker, ask, opts, fb, go);
  }

  function show() {
    const shot = list[at];
    shotT = 0;
    firedSfx = new Set();
    if (shot.end && item?.id) markDone(item.id);
    if (shot.filmId && shot.end) markDone(shot.filmId);
    const sc = FILM_SCENES[shot.scene || shot.slide];
    window.MuseumAudio?.music?.(shot.memorial ? 'hush' : shot.music === 'agitato' ? 'nickel_agitato' : 'nickel_piano');
    const text = textOf(shot);
    canvas.setAttribute('aria-label', text || `A moving picture: ${item?.title || ''}`);
    live.textContent = text;
    const name = item ? item.title : '';
    count.textContent = shot.memorial ? '' : `${name} · ${at + 1} / ${list.length}`;
    back.disabled = at === 0;
    if (shot.choice) {
      renderChoice(shot);
      next.textContent = 'Skip ▸';
    } else {
      choiceBox.hidden = true;
      choiceBox.replaceChildren();
      next.textContent = shot.slide ? 'Next slide ▸' : at === list.length - 1 && !onEnd ? (direct ? 'Leave ▸' : 'Back to the bill ▸') : 'Next ▸';
      if (shot.memorial) next.textContent = 'To the bill ▸';
    }
    window.MuseumAudio?.stopVoice?.();
    if (shot.choice) window.MuseumAudio?.speak?.('narrator', shot.ask);
    else if (!shot.slide && !sc && text) window.MuseumAudio?.speak?.('narrator', text);
    else if (sc?.say) window.MuseumAudio?.speak?.('narrator', sc.say);
    draw(0);
  }

  function setList(shots, it, then) {
    list = shots; item = it; at = 0; onEnd = then || null;
    mode = 'play';
    bill.remove();
    hall.classList.remove('billing');
    if (!screen.contains(canvas)) screen.prepend(canvas);
    nav.hidden = false;
    toBill.hidden = direct;
    setPlaying(true);
    show();
    startLoop();
    if (!list[0]?.choice) next.focus({ preventScroll: true });
  }
  function play(id) {
    if (id === 'programme') {
      const shots = [], marks = [];
      for (const bid of BILL) {
        const it = programmeItem(bid);
        marks.push([shots.length, it]);
        shots.push(...it.shots.map((s) => (s.end ? { ...s, filmId: it.id } : s)));
      }
      setList(shots, { get title() { let t = ''; for (const [i, it] of marks) if (at >= i) t = it.title; return t; } });
      return;
    }
    const it = programmeItem(id) || FILMS[0];
    setList(it.shots, it);
  }
  function showBill() {
    if (direct) { close(); return; }
    mode = 'bill';
    choiceBox.hidden = true;
    choiceBox.replaceChildren();
    window.MuseumAudio?.stopVoice?.();
    window.MuseumAudio?.music?.('nickel_piano');
    canvas.remove();
    hall.classList.add('billing');
    refreshBillPunches();
    screen.append(bill);
    nav.hidden = true;
    live.textContent = 'To-night’s programme at the Nickel.';
    const was = item ? BILL.findIndex((b) => programmeItem(b) === item) : 0;
    (tiles[was >= 0 ? was : 0] || all).focus({ preventScroll: true });
    item = null;
  }

  function onKey(e) {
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
    if (e.target.closest?.('.hear-word')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement) && !list[at]?.choice) { e.preventDefault(); setPlaying(!playing); }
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

  window.film = {
    close, play, bill: showBill, draw: (t) => { shotT = t ?? shotT; draw(shotT); },
    go(n) { if (mode !== 'play') return; at = Math.max(0, Math.min(list.length - 1, n)); show(); },
    pause: () => setPlaying(false), resume: () => setPlaying(true),
    get shot() { return list[at]; }, get at() { return at; }, get shots() { return list.length; }, get mode() { return mode; },
    get playing() { return playing; }, lengthOf, FILMS, SONG,
  };

  if (direct) play(filmId);
  else {
    setList([{ memorial: true }], null, showBill);
    toBill.hidden = true;
  }
}

function headsSVG() {
  let s = 9, d = '';
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let x = 10; x < 1000; x += 58 + r() * 30) {
    const y = 58 + r() * 14, hr = 15 + r() * 4;
    d += `M${x - 44},120 Q${x - 40},${y + 22} ${x},${y + 20} Q${x + 40},${y + 22} ${x + 44},120 Z `;
    d += `M${x + hr},${y} A${hr},${hr * 1.15} 0 1 0 ${x - hr},${y} A${hr},${hr * 1.15} 0 1 0 ${x + hr},${y} Z `;
    const hat = r();
    if (hat < 0.25) d += `M${x - 24},${y - 10} L${x + 24},${y - 10} L${x + 22},${y - 15} L${x + 14},${y - 15} L${x + 13},${y - 28} L${x - 13},${y - 28} L${x - 14},${y - 15} L${x - 22},${y - 15} Z `;
    else if (hat < 0.45) d += `M${x - 34},${y - 8} Q${x},${y - 22} ${x + 34},${y - 8} Q${x + 20},${y - 40} ${x - 6},${y - 36} Q${x - 30},${y - 30} ${x - 34},${y - 8} Z `;
    else if (hat < 0.6) d += `M${x - 20},${y - 9} L${x + 20},${y - 9} Q${x + 15},${y - 30} ${x},${y - 30} Q${x - 15},${y - 30} ${x - 20},${y - 9} Z `;
  }
  return `<svg viewBox="0 0 1000 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${d}" fill="#050405"/></svg>`;
}

// The Archivist's Curio Shelf & hidden 1910 Saint John collectibles (Pass 3).
// Every curio is historically grounded in 1910 Saint John / New Brunswick, drawn in Gaslight cut-paper style,
// pokable on your office shelf for a tactile quirk, and paired with a "See the real thing" primary-source photograph.
import { el, button } from './dom.js';

if (!document.querySelector('link[data-curios-css]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../../css/curios.css', import.meta.url).href;
  link.dataset.curiosCss = '';
  document.head.append(link);
}

const WIKI = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=640`;
const WIKI_PAGE = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;

// Small Gaslight cut-paper drawing helpers for the 220x180 curio plates
function ink(ctx, w = 3) { ctx.strokeStyle = '#151820'; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }

function drawCometTin(ctx) {
  ctx.save(); ctx.translate(110, 96); ctx.rotate(-0.08);
  ctx.fillStyle = '#a8432f'; ctx.beginPath(); ctx.roundRect(-64, -44, 128, 86, 10); ctx.fill(); ink(ctx, 3.5);
  ctx.fillStyle = '#d1a14b'; ctx.beginPath(); ctx.roundRect(-66, -50, 132, 18, 6); ctx.fill(); ink(ctx, 3);
  ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-52, -22, 104, 52); ctx.strokeStyle = '#151820'; ctx.lineWidth = 2; ctx.strokeRect(-52, -22, 104, 52);
  ctx.fillStyle = '#151820'; ctx.font = '700 13px "Special Elite", monospace'; ctx.textAlign = 'center';
  ctx.fillText('GAGE’S', 0, -6); ctx.fillStyle = '#a8432f'; ctx.fillText('COMET PILLS', 0, 12);
  ctx.fillStyle = '#5a5448'; ctx.font = '10px "Special Elite", monospace'; ctx.fillText('25¢ · SUGAR COATED', 0, 25);
  ctx.restore();
}

function drawFoghornReed(ctx) {
  ctx.save(); ctx.translate(110, 96); ctx.rotate(-0.14);
  ctx.fillStyle = '#d1a14b'; ctx.beginPath();
  ctx.moveTo(-66, -18); ctx.lineTo(34, -26); ctx.lineTo(68, -44); ctx.lineTo(68, 44); ctx.lineTo(34, 26); ctx.lineTo(-66, 18); ctx.closePath();
  ctx.fill(); ink(ctx, 3.5);
  ctx.fillStyle = '#8b6326'; ctx.beginPath(); ctx.ellipse(68, 0, 12, 44, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
  ctx.fillStyle = '#f2d085'; ctx.fillRect(-44, -10, 56, 20); ctx.strokeStyle = '#151820'; ctx.lineWidth = 2; ctx.strokeRect(-44, -10, 56, 20);
  ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(4, 0); ink(ctx, 2.5);
  ctx.restore();
}

function drawFernFossil(ctx) {
  ctx.save(); ctx.translate(110, 94);
  ctx.fillStyle = '#565a62'; ctx.beginPath();
  ctx.moveTo(-68, 22); ctx.lineTo(-56, -42); ctx.lineTo(14, -56); ctx.lineTo(70, -20); ctx.lineTo(60, 44); ctx.lineTo(-18, 54); ctx.closePath();
  ctx.fill(); ink(ctx, 3.5);
  ctx.strokeStyle = '#dfd5bc'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-40, 26); ctx.quadraticCurveTo(0, -4, 42, -28); ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    const x = i * 11, y = -i * 7;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y - 16); ctx.moveTo(x, y); ctx.lineTo(x + 15, y + 8); ctx.stroke();
  }
  ctx.restore();
}

function drawClayPipe(ctx) {
  ctx.save(); ctx.translate(106, 98); ctx.rotate(-0.12);
  ctx.fillStyle = '#e8dfc9'; ctx.beginPath();
  ctx.moveTo(-66, 16); ctx.lineTo(14, 6); ctx.lineTo(20, -34); ctx.lineTo(54, -30); ctx.lineTo(44, 22); ctx.quadraticCurveTo(32, 34, 14, 24); ctx.lineTo(-66, 26); ctx.closePath();
  ctx.fill(); ink(ctx, 3.5);
  ctx.fillStyle = '#3b332c'; ctx.beginPath(); ctx.ellipse(37, -32, 17, 6, 0.1, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2);
  ctx.fillStyle = '#c8bda4'; ctx.beginPath(); ctx.arc(28, 28, 6, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2);
  ctx.restore();
}

function drawScallop(ctx) {
  ctx.save(); ctx.translate(110, 102);
  ctx.fillStyle = '#d7b892'; ctx.beginPath();
  ctx.moveTo(-22, 42); ctx.lineTo(-34, 52); ctx.lineTo(34, 52); ctx.lineTo(22, 42);
  ctx.quadraticCurveTo(72, 16, 62, -26); ctx.quadraticCurveTo(0, -68, -62, -26); ctx.quadraticCurveTo(-72, 16, -22, 42); ctx.closePath();
  ctx.fill(); ink(ctx, 3.5);
  ctx.strokeStyle = 'rgba(21,24,32,.48)'; ctx.lineWidth = 2;
  for (let a = -0.9; a <= 0.91; a += 0.22) {
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(Math.sin(a) * 62, -46 + Math.abs(a) * 20); ctx.stroke();
  }
  ctx.restore();
}

function drawNickelStub(ctx) {
  ctx.save(); ctx.translate(110, 94); ctx.rotate(0.08);
  ctx.fillStyle = '#e8c46a'; ctx.beginPath(); ctx.roundRect(-68, -36, 136, 72, 4); ctx.fill(); ink(ctx, 3.5);
  ctx.strokeStyle = '#a8432f'; ctx.lineWidth = 2; ctx.strokeRect(-58, -26, 116, 52);
  ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(32, -34); ctx.lineTo(32, 34); ink(ctx, 2); ctx.setLineDash([]);
  ctx.fillStyle = '#151820'; ctx.font = '700 16px "IM Fell English SC", serif'; ctx.textAlign = 'center';
  ctx.fillText('THE NICKEL', -12, -4);
  ctx.fillStyle = '#a8432f'; ctx.font = '700 13px "Special Elite", monospace'; ctx.fillText('ADMIT ONE · 5¢', -12, 16);
  ctx.fillStyle = '#151820'; ctx.font = '10px "Special Elite", monospace'; ctx.fillText('1907', 48, 4);
  ctx.restore();
}

function drawTullTag(ctx) {
  ctx.save(); ctx.translate(110, 96); ctx.rotate(0.12);
  ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -48, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d1a14b'; ctx.beginPath();
  ctx.moveTo(-28, -36); ctx.lineTo(28, -36); ctx.lineTo(44, -14); ctx.lineTo(44, 52); ctx.lineTo(-44, 52); ctx.lineTo(-44, -14); ctx.closePath();
  ctx.fill(); ink(ctx, 3.5);
  ctx.fillStyle = '#151820'; ctx.beginPath(); ctx.arc(0, -24, 5, 0, Math.PI * 2); ctx.fill();
  ctx.font = '700 16px "Special Elite", monospace'; ctx.textAlign = 'center';
  ctx.fillText('BOX 17', 0, 12);
  ctx.fillStyle = '#6e2b22'; ctx.font = '11px "Special Elite", monospace'; ctx.fillText('BOTTOM SHELF', 0, 32);
  ctx.restore();
}

export const CURIOS = [
  {
    id: 'comet-tin',
    name: 'Percy Gage’s Comet Pill Tin',
    short: 'Comet Pill Tin',
    area: 'square',
    at: [314.8, -2.5],
    y: 0.3,
    riddle: 'Something that rattles, dropped near the King Square bandstand.',
    fact: 'In May 1910, con men across North America really sold sugar “comet pills” to frightened crowds before Earth passed through Halley’s Comet’s tail. Saint John’s Standard joked they would find a ready sale here.',
    quirkLabel: 'Shake the tin',
    quirkLine: 'Rattle-rattle-rattle! Pure chalk and sugar. Guaranteed against absolutely nothing.',
    quirkAnim: 'shake',
    quirkSfx: 'box',
    draw: drawCometTin,
    photo: {
      src: WIKI("Halley's Comet - May 29 1910.jpg"),
      title: 'Halley’s Comet, 29 May 1910',
      date: '1910 · Yerkes Observatory (Prof. E. E. Barnard)',
      credit: 'Public domain photograph via Wikimedia Commons',
      link: WIKI_PAGE("Halley's Comet - May 29 1910.jpg"),
    },
  },
  {
    id: 'foghorn-reed',
    name: 'Partridge Island Foghorn Reed',
    short: 'Foghorn Reed',
    area: 'street',
    at: [189.2, -1.6],
    y: 0.25,
    riddle: 'A scrap of brass near the Union Street kerb—built for harbour fog.',
    fact: 'In 1859, Saint John inventor Robert Foulis built the world’s first steam-powered foghorn on Partridge Island, after hearing his daughter’s piano notes carry through the Bay of Fundy fog.',
    quirkLabel: 'Tap the brass reed',
    quirkLine: 'BWWWWOOO—! Even a spare reed vibrates your teeth.',
    quirkAnim: 'honk',
    quirkSfx: 'stamp',
    draw: drawFoghornReed,
    photo: {
      src: WIKI('Partridge Island and Bell Buoy.jpg'),
      title: 'Partridge Island and Bell Buoy, Saint John Harbour',
      date: 'c. 1905 archival postcard',
      credit: 'Public domain via Wikimedia Commons',
      link: WIKI_PAGE('Partridge Island and Bell Buoy.jpg'),
    },
  },
  {
    id: 'fern-fossil',
    name: 'Fern Ledges Shale Fragment',
    short: 'Fern Fossil',
    area: 'museum',
    at: [5.2, -3.6],
    y: 0.25,
    riddle: 'A dark sliver of ancient shale resting in the Fossils gallery.',
    fact: 'Victorian geologists at the Society argued for decades over the age of Saint John’s Fern Ledges. They called them Devonian; we now know these fossil ferns are Carboniferous—about 315 million years old.',
    quirkLabel: 'Brush off the dust',
    quirkLine: 'A puff of grey shale dust lifts, and the 315-million-year-old frond catches the gaslight.',
    quirkAnim: 'glint',
    quirkSfx: 'page',
    draw: drawFernFossil,
    photo: {
      src: WIKI('Pecopteris arborescens.jpg'),
      title: 'Upper Carboniferous fossil fern (Pecopteris arborescens)',
      date: 'c. 300–315 million years old · museum specimen',
      credit: 'Wikimedia Commons',
      link: WIKI_PAGE('Pecopteris arborescens.jpg'),
    },
  },
  {
    id: 'clay-pipe',
    name: 'Loyalist-Era Clay Pipe Bowl',
    short: 'Clay Pipe Bowl',
    area: 'square',
    at: [355.5, -1.8],
    y: 0.25,
    riddle: 'White kaolin clay, turned up by the iron railing of the old burial ground.',
    fact: 'Before matches or cigarettes, 18th- and 19th-century Saint John residents smoked cheap white clay pipes—and snapped the stems off when they clogged, leaving thousands in the soil.',
    quirkLabel: 'Turn the bowl over',
    quirkLine: 'Tiny stamped initials on the heel—the maker’s mark historians use to date it!',
    quirkAnim: 'spin',
    quirkSfx: 'stone_0',
    draw: drawClayPipe,
    photo: {
      src: WIKI('Early modern undecorated clay pipe bowl (FindID 418747).jpg'),
      title: '18th/19th-century white clay pipe bowl',
      date: 'Archaeological specimen (Portable Antiquities Scheme)',
      credit: 'Wikimedia Commons (CC BY)',
      link: WIKI_PAGE('Early modern undecorated clay pipe bowl (FindID 418747).jpg'),
    },
  },
  {
    id: 'scallop-shell',
    name: 'Giant Bay of Fundy Scallop',
    short: 'Giant Scallop',
    area: 'hall',
    at: [776.2, -1.4],
    y: 0.25,
    riddle: 'A ribbed sea shell left beside the chart in the Lecture Hall.',
    fact: 'Atlantic sea scallops (Placopecten magellanicus) thrive in the cold Fundy tides—and live ones have dozens of tiny bright-blue eyes lining the rim of their shell!',
    quirkLabel: 'Clack the shell',
    quirkLine: 'CLACK! Hollow as a castanet, and still faintly salty.',
    quirkAnim: 'clack',
    quirkSfx: 'wood_1',
    draw: drawScallop,
    photo: {
      src: WIKI('Placopecten magellanicus.jpg'),
      title: 'Atlantic giant sea scallop (Placopecten magellanicus)',
      date: 'Real marine specimen showing mantle & blue eyes',
      credit: 'Wikimedia Commons',
      link: WIKI_PAGE('Placopecten magellanicus.jpg'),
    },
  },
  {
    id: 'nickel-stub',
    name: '1907 Nickel Theatre Ticket Stub',
    short: 'Nickel Stub',
    area: 'nickel',
    at: [663.6, -2.2],
    y: 0.25,
    riddle: 'A stiff 5¢ pasteboard stub dropped in the lobby of the Nickel.',
    fact: 'When the Nickel opened in the old Mechanics’ Institute on 15 April 1907, five cents bought five silent one-reel films plus an illustrated sing-along with live piano.',
    quirkLabel: 'Flick the pasteboard',
    quirkLine: 'SNAP! Stiff 1907 ticket card—admit one, hats off please.',
    quirkAnim: 'snap',
    quirkSfx: 'page',
    draw: drawNickelStub,
    photo: {
      src: WIKI('ComiqueTheatre.jpg'),
      title: 'Canadian Nickelodeon storefront, c. 1910 (Comique Theatre, Toronto)',
      date: 'November 1910 · City of Toronto Archives',
      credit: 'Public domain via Wikimedia Commons',
      link: WIKI_PAGE('ComiqueTheatre.jpg'),
    },
  },
  {
    id: 'tull-tag',
    name: 'Mr. Tull’s Bent Brass Tag',
    short: 'Box 17 Tag',
    area: 'basement',
    at: [136.4, -3.5],
    y: 0.25,
    riddle: 'A bent brass tag glinting in a dark corner at the foot of the cellar stairs.',
    fact: 'Archival boxes in 1910 were tied with cotton tape and brass tags. Someone tore this one off Box 17 in a hurry—and scratched “DO NOT FILE” across the back.',
    quirkLabel: 'Flip the brass tag',
    quirkLine: 'Clink! Scratched on the back in Mr. Tull’s tight hand: “17 — DO NOT FILE.”',
    quirkAnim: 'swing',
    quirkSfx: 'nib',
    draw: drawTullTag,
    photo: {
      src: 'sources/standard-1910-05-18-p1.jpg',
      title: 'The Standard, Saint John, Wednesday 18 May 1910',
      date: '18 May 1910 · Library and Archives Canada (via Canadiana)',
      credit: 'Real front page from the week Mr. Tull’s mystery begins',
      link: 'https://www.canadiana.ca/view/oocihm.N_00384_19100518',
    },
  },
];

export const curioById = (id) => CURIOS.find((c) => c.id === id);

function makeOverlay(root, onClose) {
  const wrap = el('div', 'curio-wrap');
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };
  function close() {
    document.removeEventListener('keydown', onKey);
    delete document.body.dataset.overlay;
    wrap.remove();
    onClose?.();
  }
  document.addEventListener('keydown', onKey);
  document.body.dataset.overlay = 'curio';
  wrap.onclick = (e) => { if (e.target === wrap) close(); };
  root.append(wrap);
  return { wrap, close };
}

function renderCurioCanvas(c, w = 220, h = 180) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.save();
  ctx.scale(w / 220, h / 180);
  c.draw(ctx);
  ctx.restore();
  return cv;
}

// Open the Specimen Inspector (either right when a curio is discovered, or when clicked on your office Curio Shelf)
export function openCurioInspect(root, { id, found = [], fresh = false, onBack, onClose } = {}) {
  const c = curioById(id);
  if (!c) { onClose?.(); return; }
  const o = makeOverlay(root, () => { delete window.curio; onClose?.(); });
  if (fresh) window.MuseumAudio?.play?.('box', 0.36);

  const card = el('article', 'curio-card');
  const head = el('header', 'curio-head');
  const titleBox = el('div');
  titleBox.append(
    el('span', 'curio-kicker', fresh ? 'Curio found · Added to your office shelf' : 'From your office curio shelf'),
    el('h2', null, c.name),
  );
  const shut = button('curio-close', onBack ? '◀ Back to shelf' : 'Keep it');
  shut.onclick = () => { o.close(); if (onBack) onBack(); };
  head.append(titleBox, shut);

  const stage = el('div', 'curio-stage');
  const cv = renderCurioCanvas(c, 220, 180);
  cv.className = 'curio-canvas';
  cv.title = c.quirkLabel;
  stage.append(cv);

  const fact = el('p', 'curio-fact', c.fact);
  const quirkSay = el('p', 'curio-quirk-say');
  quirkSay.setAttribute('aria-live', 'polite');

  const actions = el('div', 'curio-actions');
  const pokeBtn = button('curio-btn primary', `✦ ${c.quirkLabel}`);
  const realBtn = button('curio-btn real', '📷 See the real thing');
  realBtn.setAttribute('aria-pressed', 'false');
  const count = el('span', 'curio-count', `${found.length} of ${CURIOS.length} curios collected`);
  actions.append(pokeBtn, realBtn, count);

  let showingReal = false;
  function poke() {
    if (showingReal) toggleReal(false);
    cv.classList.remove(`anim-${c.quirkAnim}`);
    void cv.offsetWidth;
    cv.classList.add(`anim-${c.quirkAnim}`);
    quirkSay.textContent = c.quirkLine;
    window.MuseumAudio?.play?.(c.quirkSfx || 'whoosh', 0.34);
  }
  cv.onclick = poke;
  pokeBtn.onclick = poke;

  function toggleReal(force) {
    showingReal = typeof force === 'boolean' ? force : !showingReal;
    realBtn.classList.toggle('on', showingReal);
    realBtn.setAttribute('aria-pressed', String(showingReal));
    realBtn.textContent = showingReal ? '← Back to drawing' : '📷 See the real thing';
    window.MuseumAudio?.play?.('page', 0.24);
    stage.replaceChildren();
    if (!showingReal) {
      stage.append(cv);
      return;
    }
    const box = el('figure', 'curio-photo-box');
    const img = document.createElement('img');
    img.className = 'curio-photo';
    img.src = c.photo.src;
    img.alt = c.photo.title;
    img.onerror = () => {
      img.remove();
      box.prepend(el('p', 'curio-photo-err', 'The archival photograph could not load offline right now—you can still open the primary source link below when connected.'));
    };
    const cap = el('figcaption', 'curio-photo-cap');
    cap.append(el('b', null, c.photo.title), ` — ${c.photo.date}. ${c.photo.credit}. `);
    if (c.photo.link) {
      const a = el('a', null, 'Open source ↗');
      a.href = c.photo.link; a.target = '_blank'; a.rel = 'noopener';
      cap.append(a);
    }
    box.append(img, cap);
    stage.append(box);
  }
  realBtn.onclick = () => toggleReal();

  card.append(head, stage, fact, quirkSay, actions);
  o.wrap.append(card);
  pokeBtn.focus({ preventScroll: true });
  window.curio = { close: o.close, poke, toggleReal };
}

// Open the Office Curio Shelf (all 7 cubbies: chalk silhouettes + riddles for unfound, clickable specimens for found)
export function openCurioShelf(root, { found = [], onClose } = {}) {
  const o = makeOverlay(root, () => { delete window.curioShelf; onClose?.(); });
  window.MuseumAudio?.play?.('whoosh', 0.22);

  const panel = el('section', 'shelf-modal');
  const head = el('header', 'curio-head');
  const titleBox = el('div');
  titleBox.append(
    el('span', 'curio-kicker', `Your office · ${found.length} of ${CURIOS.length} found`),
    el('h2', null, 'The Archivist’s Curio Shelf'),
  );
  const shut = button('curio-close', 'Step back');
  shut.onclick = o.close;
  head.append(titleBox, shut);

  const sub = el('p', 'shelf-sub', found.length
    ? 'Click any curio you’ve found to poke it or reveal its real primary-source photograph. Empty cubbies hold clues to the rest.'
    : 'Strange, true odds and ends from 1910 Saint John are tucked around the museum and town. Follow the clues to fill your shelf.');

  const grid = el('div', 'cubbies');
  for (const c of CURIOS) {
    const has = found.includes(c.id);
    const tile = has ? button('cubby found') : el('div', 'cubby missing');
    const cv = renderCurioCanvas(c, 136, 110);
    cv.className = 'cubby-art';
    tile.append(cv);
    if (has) {
      tile.append(el('span', 'cubby-name', c.short), el('span', 'cubby-tag', 'Inspect & real photo'));
      tile.onclick = () => {
        o.close();
        openCurioInspect(root, {
          id: c.id, found, fresh: false,
          onBack: () => openCurioShelf(root, { found, onClose }),
          onClose,
        });
      };
    } else {
      tile.append(el('span', 'cubby-name', 'Empty cubby'), el('p', 'cubby-riddle', c.riddle));
    }
    grid.append(tile);
  }

  panel.append(head, sub, grid);
  o.wrap.append(panel);
  (panel.querySelector('.cubby.found') || shut).focus({ preventScroll: true });
  window.curioShelf = { close: o.close };
}

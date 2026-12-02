// The morning paper: The Standard, Saint John, Wednesday 18 May 1910, page 1. A real newspaper (public domain), from
// the Library and Archives Canada microfilm on Canadiana. The day the Earth passed through the tail of Halley's comet.
//
// Two tabs: "The front page" sets a few of the page's articles in type, word for word (only spelling of the scan's
// smudges fixed; […] marks what is left out), and "The real page" shows the scan, with the two comet stories marked.
// Left out on purpose: grim accidents, and one paragraph in the Portland story written in the racist language of the
// day. The scan is the whole page, as printed. Sources: docs/SOURCES.md.
//
// openPaper(root, { onClose(read) }): read = the set of article ids the student opened (they all start folded shut on
// a phone-sized screen; on the lab PCs every article is open, so read lists them all).
//
// The real page (user, 2026-11-28: the old 2.2x "Zoom in" jump was not friendly, and the outlines clipped words): the
// whole page fits the screen, or "Fit the width" makes it as wide as the screen (it scrolls down, never sideways). A
// reading glass follows the mouse over the page (or a finger held on it). Each comet story has a button that opens it
// close up, as big as it reads well. The outlines sit OUTSIDE the story's column, measured on the scan.
import { el, button } from './dom.js';

const SCAN = 'sources/standard-1910-05-18-p1.jpg';
const LINK = 'https://www.canadiana.ca/view/oocihm.N_00384_19100518';
const CREDIT = 'The Standard (Saint John, N.B.), Vol. II, No. 47, Wednesday, May 18, 1910, page 1. Library and Archives Canada microfilm, via Canadiana. Public domain.';

// [id, headline lines, decks, paragraphs, scan box (% of the page: x, y, w, h) or null]
const ARTICLES = [
  {
    id: 'blake', big: true, name: 'Prof. Blake on the comet',
    head: ['PROF. BLAKE', 'ON THE COMET'],
    decks: ['Chief Of The Toronto Observatory Staff Says Earth Will Be Immersed In Tail For Several Hours.'],
    body: [
      'Special to The Standard.',
      'Toronto, May 17.—“We will go through the tail of the comet and will be immersed in it for several hours,” said Prof. Blake of the observatory today.',
      'This, according to Prof. Blake, will occur tomorrow night between nine and eleven o’clock. “While we are passing through the tail I don’t expect any great change,” said Prof. Blake. “We are going to travel right through the thin part of it and it is so much less dense than the atmosphere on the earth that it will scarcely be noticed. There may be magnetic charges. These will be noted at our station at Agincourt. There may be a faint glow in the air but we really cannot tell just what will happen.”',
      'The comet will be nearest to the earth on Thursday night, when it will approach within 14,000,000 miles.',
    ],
    scan: [57.6, 54.1, 13.7, 22.5], // the headline down to "…14,000,000 miles."
  },
  {
    id: 'portland', big: true, name: 'Comet works destruction at Portland',
    head: ['COMET WORKS', 'DESTRUCTION', 'AT PORTLAND'],
    decks: ['Many Serious Mishaps Recorded In One Day—One Man Crushed To Death—Want Comet Pills.'],
    body: [
      'Portland, Me., May 17—The approach of the comet’s tail was noted by strange happenings in Portland today. George Tufts hired a truckman and hauled from a house on Morning street a couple of chests of carpenter’s tools belonging to some workmen. He sold the tools to the truckman, but was arrested later.',
      'Mrs. Carrie Buell fell backwards from a piazza of a cottage at Peak’s Island, a distance of eight feet and struck a rock. She will recover.',
      'The two year old daughter of Daniel Herrick fell from a second story window and escaped with a few scratches. […]',
      'Comet pills would find a ready sale here. […]',
      'SHOWER OF METEORS. Des Moines, Iowa, May 17.—Prof. D. F. Morehouse, astronomer at Drake university tonight reported that he saw a brilliant and beautiful meteor shower at 2.30 this morning in the east. He stated that the shower was due to Halley’s comet.',
    ],
    scan: [71.3, 17.7, 13.5, 36.5], // the headline down to "…due to Halley’s comet."
  },
  {
    id: 'king',
    head: ['LONDON WRAPPED', 'IN SILENT GRIEF'],
    decks: ['Signs of Mourning Among All Classes The Feature of Funeral March Through Streets.', 'Royalties Arriving in London as King’s Body Lies in State at Westminster.'],
    body: ['London, May 17.—Simple ceremonies marked the removal today of the body of Edward VII from Buckingham Palace to Westminster Hall […]'],
    scan: null,
  },
  {
    id: 'cpr',
    head: ['ALL WORK ON', 'C.P.R. CEASES'],
    decks: ['For Three Minutes On Friday Not a Wheel Will Turn Out Of Respect To The Late King.'],
    body: [],
    scan: null,
  },
  {
    id: 'cook',
    head: ['DR. COOK SAID TO', 'HAVE BEEN IN', 'NEW YORK'],
    decks: ['A. S. Cheeseborough In St. John Last Week In Communication With Long Missing Explorer.', 'THOUGHT TO BE AT BROTHER’S HOME'],
    body: [
      'New York, May 17.—A rumor is going the rounds that won’t be downed to the effect that Dr. Frederick A. Cook, the Bushwick explorer who said he went to the north pole, is back in town. He mysteriously disappeared from the Gramatan Inn, Bronxville, Nov. 24 last, and was not located until several months later, when he was discovered in Chile by an American tourist, who said the explorer was registering at South American hotels as “F. Craig.” […]',
    ],
    scan: null,
  },
  {
    id: 'peary',
    head: ['COMMANDER PEARY', 'HONORED IN VIENNA'],
    decks: [],
    body: [],
    scan: null,
  },
];

export function openPaper(root, { onClose } = {}) {
  const read = new Set(ARTICLES.map((a) => a.id));
  // the real page: 'whole' (fits the screen), 'wide' (fits the width) or a story's id (close up)
  let tab = 'type', view = 'whole';
  const wrap = el('div', 'newsroom');
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-label', 'The Standard, Wednesday, May 18, 1910');
  root.append(wrap);
  document.body.dataset.overlay = 'paper';

  function render() {
    wrap.replaceChildren();
    const bar = el('header', 'news-bar');
    const tabs = el('div', 'news-tabs');
    for (const [k, name] of [['type', 'The front page'], ['scan', 'The real page, 1910']]) {
      const b = button(`news-tab${tab === k ? ' on' : ''}`, name);
      b.setAttribute('aria-pressed', tab === k);
      b.onclick = () => { tab = k; render(); };
      tabs.append(b);
    }
    const shut = button('leave', 'Fold up the paper');
    shut.onclick = close;
    bar.append(el('div', 'news-kicker', 'Your morning paper'), tabs, shut);
    wrap.append(bar);
    const body = el('div', `news-body ${tab}`);
    body.append(tab === 'type' ? frontPage() : scanPage());
    const foot = el('footer', 'news-credit');
    foot.append(CREDIT, ' ');
    const a = el('a', null, 'See it on Canadiana');
    a.href = LINK; a.target = '_blank'; a.rel = 'noopener';
    foot.append(a);
    body.append(foot);
    wrap.append(body);
    wrap.querySelector('.news-tab.on')?.focus({ preventScroll: true });
  }

  function frontPage() {
    const page = el('article', 'sheet-news');
    const mast = el('div', 'mast');
    mast.append(el('div', 'ear', 'Latest Morning Edition'), el('h1', 'mast-title', 'The Standard.'), el('div', 'ear', 'The World’s News'));
    const date = el('div', 'dateline');
    date.append(el('span', null, 'VOL. II. NO. 47.'), el('span', null, 'THE WEATHER: Fair.'), el('span', null, 'SAINT JOHN, CANADA, WEDNESDAY, MAY 18, 1910.'), el('span', null, 'SINGLE COPY TWO CENTS'));
    page.append(mast, date);
    const cols = el('div', 'news-cols');
    for (const a of ARTICLES) {
      const s = el('section', `story${a.big ? ' big' : ''}`);
      const h = el('h2', 'head');
      a.head.forEach((ln, i) => { if (i) h.append(el('br')); h.append(ln); });
      s.append(h);
      for (const d of a.decks) s.append(el('p', 'deck', d));
      for (const p of a.body) s.append(el('p', p === 'Special to The Standard.' ? 'special' : null, p));
      if (!a.body.length) s.append(el('p', 'more', 'The rest of this story is on the real page.'));
      cols.append(s);
    }
    page.append(cols, el('p', 'news-note', '[…] marks parts left out here. Some stories are cut short. The whole page, as it was printed in 1910, is in the next tab.'));
    return page;
  }

  const PAGE = { w: 2000, h: 2750 }; // the scan, in pixels
  const MARKED = ARTICLES.filter((x) => x.scan);
  const title = (a) => a.name;

  function scanPage() {
    const box = el('div', 'scanbox');
    const tools = el('div', 'scan-tools');
    const viewBtn = (k, name) => {
      const b = button(`news-tab${view === k ? ' on' : ''}`, name);
      b.setAttribute('aria-pressed', view === k);
      b.onclick = () => { view = k; render(); };
      return b;
    };
    tools.append(viewBtn('whole', 'Whole page'), viewBtn('wide', 'Fit the width'));
    const stories = el('div', 'scan-stories');
    stories.append(el('span', 'small', 'The comet stories:'));
    MARKED.forEach((a, i) => {
      const b = viewBtn(a.id, title(a));
      b.prepend(el('span', 'mark-n', String(i + 1)));
      stories.append(b);
    });
    tools.append(stories);
    const story = MARKED.find((a) => a.id === view);
    const holder = el('div', `scan-holder ${story ? 'story' : view}`);
    if (!story) box.append(tools, el('p', 'glass-hint', 'Move the mouse over the page: the reading glass makes the words bigger. Click a numbered story to read it close up.'), holder);
    else box.append(tools, holder);
    if (story) holder.append(closeUp(story));
    else holder.append(wholePage());
    return box;
  }

  // the page, with the comet stories outlined and a reading glass under the mouse
  function wholePage() {
    const fig = el('div', 'scan-page');
    // whole: the page fits the height of the screen; wide: as wide as the holder (it scrolls down)
    fig.style.width = view === 'whole' ? `min(100%, calc((100vh - 190px) * ${PAGE.w / PAGE.h}))` : '100%';
    const img = el('img');
    img.src = SCAN;
    img.alt = 'The front page of The Standard, Saint John, Wednesday, May 18, 1910';
    img.draggable = false;
    fig.append(img);
    MARKED.forEach((a, i) => {
      const [x, y, w, h] = a.scan;
      const m = button('scan-mark');
      m.title = `${title(a)}: click to read it close up`;
      m.setAttribute('aria-label', `Read ${title(a)} close up`);
      Object.assign(m.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
      m.append(el('span', 'mark-n', String(i + 1)));
      m.onclick = () => { view = a.id; render(); };
      fig.append(m);
    });
    // the reading glass: about one and a half times the scan's own size, whatever size the page is shown at
    const glass = el('div', 'glass');
    glass.hidden = true;
    glass.style.backgroundImage = `url("${SCAN}")`;
    fig.append(glass);
    const move = (e) => {
      const r = fig.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { glass.hidden = true; return; }
      const z = Math.max(1.6, (PAGE.w * 1.1) / r.width), d = glass.clientWidth || 300;
      glass.hidden = false;
      glass.style.left = `${x}px`;
      glass.style.top = `${y}px`;
      glass.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
      glass.style.backgroundPosition = `${d / 2 - x * z}px ${d / 2 - y * z}px`;
    };
    fig.addEventListener('pointermove', move);
    fig.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') move(e); });
    fig.addEventListener('pointerleave', () => { glass.hidden = true; });
    fig.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') glass.hidden = true; });
    return fig;
  }

  // one story, cut out of the scan, big enough to read (it scrolls down)
  function closeUp(a) {
    const [x, y, w, h] = a.scan;
    const wrap = el('div', 'closeup');
    const sw = (w / 100) * PAGE.w, sh = (h / 100) * PAGE.h;
    // one and a half times the scan's own size, but never wider than the holder
    wrap.style.width = `min(100%, ${Math.round(sw * 1.5)}px)`;
    wrap.style.aspectRatio = `${sw} / ${sh}`;
    const img = el('img');
    img.src = SCAN;
    img.alt = `${title(a)}, cut from the front page`;
    img.draggable = false;
    Object.assign(img.style, { width: `${(100 * 100) / w}%`, left: `${(-x * 100) / w}%`, top: `${(-y * 100) / h}%` });
    wrap.append(img);
    const head = el('p', 'closeup-head');
    head.append(`${title(a)}. `, el('span', null, 'The words of this story are set in type in “The front page” tab.'));
    const back = button('news-tab', '← The whole page');
    back.onclick = () => { view = 'whole'; render(); };
    head.append(' ', back);
    const out = el('div', 'closeup-box');
    out.append(head, wrap);
    return out;
  }

  // stopPropagation: otherwise the world (listening on window) takes the same Esc as "pause" once the paper is gone
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
  document.addEventListener('keydown', onKey);
  function close() {
    document.removeEventListener('keydown', onKey);
    delete document.body.dataset.overlay;
    wrap.remove();
    delete window.paper;
    onClose?.(read);
  }
  window.paper = { close, get tab() { return tab; } };
  render();
}

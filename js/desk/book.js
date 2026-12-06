// Miss Lyle's picture books, open over the museum (plan: docs/BOOKS_AND_PICTURES.md; words: books.js; pictures:
// bookart.js). First the shelf: the books' covers, to pick one. Then an open book: the moving picture on the left
// page, the words on the right, read aloud.
//
// openBook(root, { bookId, onClose }). With no bookId it opens at the shelf; with one it opens that book, and closing
// the book closes everything. ← → turn the pages. Esc puts the book back on the shelf, and on the shelf Esc leaves.
// Every page is read aloud when it opens (unless voices are switched off in Options); ▶ and the words read on request.
import { el, button } from './dom.js';
import { BOOKS } from './books.js';
import { SCENES, SW, SH } from './bookart.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');

export function openBook(root, { bookId, onClose } = {}) {
  const direct = !!bookId;
  let book = null, pages = [], at = 0, t0 = performance.now(), raf = 0, shownAt = -1;

  const wrap = el('div', 'bookroom');
  wrap.setAttribute('role', 'dialog');
  const bar = el('header', 'book-bar');
  const shut = button('leave', 'Leave the shelf');
  shut.onclick = () => (book && !direct ? toShelf() : close());
  bar.append(el('div', 'book-kicker', 'Miss Lyle’s picture books'), shut);

  // the shelf: one cover for each book
  const shelf = el('div', 'book-shelf');
  const tiles = BOOKS.map((b) => {
    const tile = button('book-tile', '');
    tile.setAttribute('aria-label', `${b.title}, by ${b.by}`);
    const c = el('canvas', 'book-tile-pic');
    c.width = SW; c.height = SH;
    const paint = () => { const g = c.getContext('2d'), sc = SCENES[b.cover]; if (sc) { g.save(); sc.draw(g, sc.still); g.restore(); } };
    paint();
    document.fonts?.ready.then(paint); // the covers have lettering in IM Fell
    tile.append(c, el('span', 'book-tile-title', b.title), el('span', 'book-tile-by', `by ${b.by}`));
    tile.onclick = () => openOne(b.id);
    return tile;
  });
  shelf.append(el('p', 'book-shelf-note', 'Pick a book.'), el('div', 'book-tiles'));
  shelf.lastChild.append(...tiles);

  // the open book
  const spread = el('div', 'book-spread');
  const left = el('div', 'bpage pic');
  const canvas = el('canvas', 'book-pic');
  canvas.setAttribute('role', 'img');
  left.append(canvas);
  const right = el('div', 'bpage words');
  const text = el('div', 'book-text');
  const nav = el('nav', 'book-nav');
  const back = button('quiet book-back', '◂ Back');
  const count = el('span', 'book-count');
  const next = button('go book-next', 'Next ▸');
  back.onclick = () => turn(-1);
  next.onclick = () => (at === pages.length - 1 ? (direct ? close() : toShelf()) : turn(1));
  nav.append(back, count, next);
  right.append(text, nav);
  spread.append(left, right);

  wrap.append(bar);
  root.append(wrap);
  document.body.dataset.overlay = 'book';

  const ctx = canvas.getContext('2d');
  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(w / SW, 0, 0, h / SH, 0, 0);
  }
  function draw(t) {
    if (!book) return;
    const sc = SCENES[pages[at].scene];
    if (!sc) return;
    size();
    const tt = still.matches ? sc.still : sc.loop ? t % sc.len : sc.idle ? t : Math.min(t, sc.len);
    ctx.save(); sc.draw(ctx, tt); ctx.restore();
  }
  function loop(now) {
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  }

  function toShelf() {
    cancelAnimationFrame(raf); raf = 0;
    window.MuseumAudio?.stopVoice?.();
    const was = book;
    book = null;
    spread.remove();
    wrap.append(shelf);
    shut.textContent = 'Leave the shelf';
    wrap.setAttribute('aria-label', 'Miss Lyle’s picture books');
    const tile = tiles[BOOKS.indexOf(was)] || tiles[0];
    tile.focus({ preventScroll: true });
  }
  function openOne(id) {
    book = BOOKS.find((b) => b.id === id) || BOOKS[0];
    pages = [{ cover: true, scene: book.cover }, ...book.pages];
    at = 0; shownAt = -1;
    shelf.remove();
    wrap.append(spread);
    shut.textContent = direct ? 'Put the book back' : 'Back to the shelf';
    wrap.setAttribute('aria-label', `${book.title}, a picture book by ${book.by}`);
    window.MuseumAudio?.play?.('whoosh', 0.15);
    show();
    next.focus({ preventScroll: true });
    if (!still.matches && !raf) raf = requestAnimationFrame(loop);
  }

  function show() {
    const p = pages[at];
    text.replaceChildren();
    if (p.cover) {
      text.append(el('h2', 'book-title', book.title), el('p', 'book-by', `by ${book.by}`), el('p', 'book-sub', book.sub));
      text.append(el('p', 'book-note', book.note));
      canvas.setAttribute('aria-label', `The cover of ${book.title}.`);
    } else {
      const para = el('p', 'book-para', p.text);
      text.append(para);
      window.ReadAloud?.attach(para, 'lyle', { play: true });
      // keep a word and the punctuation after it together (a "?" alone on the last line looked lost)
      for (const b of para.querySelectorAll('.hear-word')) {
        const n = b.nextSibling;
        if (n?.nodeType !== 3 || !/^[?!.,;:’”)]/.test(n.data)) continue;
        const [, mark, rest] = n.data.match(/^([?!.,;:’”)]+)([\s\S]*)$/);
        const glue = el('span', 'book-glue');
        b.replaceWith(glue);
        glue.append(b, mark);
        n.data = rest;
      }
      canvas.setAttribute('aria-label', `Picture for page ${at}: ${p.text}`);
    }
    count.textContent = p.cover ? 'Cover' : `Page ${at} of ${pages.length - 1}`;
    back.disabled = at === 0;
    next.textContent = p.cover ? 'Open the book ▸' : at === pages.length - 1 ? 'Put it back ▸' : 'Next ▸';
    right.scrollTop = 0;
    t0 = performance.now();
    draw(0);
    // read the page aloud when it opens (the voice switch in Options turns this off; ▶ still works)
    if (shownAt !== at) {
      shownAt = at;
      const say = p.cover ? `${book.title}. By ${book.by}.` : p.text;
      window.MuseumAudio?.speak('lyle', say);
    }
  }
  function turn(d) {
    const n = Math.max(0, Math.min(pages.length - 1, at + d));
    if (n === at) return;
    at = n;
    window.MuseumAudio?.play?.('whoosh', 0.15);
    show();
    if (!wrap.contains(document.activeElement)) next.focus({ preventScroll: true });
  }

  function onKey(e) {
    // stopPropagation: the world listens on window, and once the book is closed it would take this Esc as "pause"
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (book && !direct) toShelf(); else close(); return; }
    if (!book) {
      // on the shelf, ← → move between the covers
      const i = tiles.indexOf(document.activeElement);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const d = e.key === 'ArrowRight' ? 1 : -1;
        tiles[(Math.max(0, i) + d + tiles.length) % tiles.length].focus(); // may scroll: on a small screen the covers stack
      }
      return;
    }
    if (e.target.closest?.('.hear-word')) return; // the word buttons use ← → themselves
    if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
  }
  document.addEventListener('keydown', onKey);
  const onResize = () => draw((performance.now() - t0) / 1000);
  addEventListener('resize', onResize);

  function close() {
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey);
    removeEventListener('resize', onResize);
    window.MuseumAudio?.stopVoice?.();
    delete document.body.dataset.overlay;
    wrap.remove();
    delete window.book;
    onClose?.();
  }
  // test hooks: book.open(id), book.shelf(), book.go(n), book.draw(t) (for a hidden pane, where animation frames stop)
  window.book = {
    close, open: openOne, shelf: toShelf, draw,
    go(n) { if (!book) return; at = Math.max(0, Math.min(pages.length - 1, n)); show(); },
    get page() { return at; }, get pages() { return pages.length; }, get id() { return book?.id || null; },
  };
  if (direct) openOne(bookId);
  else { wrap.append(shelf); wrap.setAttribute('aria-label', 'Miss Lyle’s picture books'); tiles[0].focus({ preventScroll: true }); }
}

// Miss Lyle's picture books, open over the museum (plan: docs/BOOKS_AND_PICTURES.md; words: books.js; pictures:
// bookart.js). First the shelf: the books' covers, to pick one, with completion stamps for Miss Lyle's Reading Card.
// Then an open book: the moving picture on the left page, the words (or back-of-book practice sheet) on the right.
//
// openBook(root, { bookId, flags, persist, onClose }). With no bookId it opens at the shelf; with one it opens that
// book, and closing the book closes everything. ← → turn the pages. Esc puts the book back on the shelf, and on the
// shelf Esc leaves. Every page is read aloud when it opens (unless voices are switched off in Options); ▶ and clicking
// any word reads on request.
import { el, button } from './dom.js';
import { BOOKS } from './books.js';
import { SCENES, SW, SH } from './bookart.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const STORE_KEY = 'archivist:books-done';

function loadLocalDone() {
  try { return new Set(JSON.parse(localStorage.getItem(STORE_KEY) || '[]')); } catch { return new Set(); }
}
function saveLocalDone(set) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify([...set])); } catch {}
}

export function openBook(root, { bookId, flags, persist, onClose } = {}) {
  const direct = !!bookId;
  const localDone = loadLocalDone();
  const isDone = (id) => Boolean(flags?.[`book-${id}`] || localDone.has(id));
  const markDone = (id) => {
    localDone.add(id);
    saveLocalDone(localDone);
    if (flags) { flags[`book-${id}`] = true; persist?.(); }
    refreshShelfStamps();
  };

  let book = null, pages = [], at = 0, t0 = performance.now(), raf = 0, shownAt = -1;
  let sheetState = new Map(); // pageIndex -> { solved: bool, tried: Set<number>, msg: string, ok: bool }

  const wrap = el('div', 'bookroom');
  wrap.setAttribute('role', 'dialog');
  const bar = el('header', 'book-bar');
  const shut = button('leave', 'Leave the shelf');
  shut.onclick = () => (book && !direct ? toShelf() : close());
  bar.append(el('div', 'book-kicker', 'Miss Lyle’s picture books'), shut);

  // the shelf: one cover for each book + a reading card counter
  const shelf = el('div', 'book-shelf');
  const shelfHead = el('div', 'book-shelf-head');
  const shelfNote = el('p', 'book-shelf-note', 'Pick a book to read, then try the practice sheet at the back!');
  const shelfProg = el('span', 'book-shelf-prog');
  shelfHead.append(shelfNote, shelfProg);

  const tiles = BOOKS.map((b) => {
    const tile = button('book-tile', '');
    tile.dataset.bookId = b.id;
    tile.setAttribute('aria-label', `${b.title}, by ${b.by}`);
    const c = el('canvas', 'book-tile-pic');
    c.width = SW; c.height = SH;
    const paint = () => { const g = c.getContext('2d'), sc = SCENES[b.cover]; if (sc) { g.save(); sc.draw(g, sc.still); g.restore(); } };
    paint();
    document.fonts?.ready.then(paint); // the covers have lettering in IM Fell
    const badge = el('span', 'book-stamp', '✓ Stamped');
    badge.hidden = !isDone(b.id);
    tile.append(c, badge, el('span', 'book-tile-title', b.title), el('span', 'book-tile-by', b.sub));
    tile.onclick = () => openOne(b.id);
    return tile;
  });

  function refreshShelfStamps() {
    let n = 0;
    for (const tile of tiles) {
      const done = isDone(tile.dataset.bookId);
      if (done) n++;
      tile.classList.toggle('done', done);
      const b = tile.querySelector('.book-stamp');
      if (b) b.hidden = !done;
    }
    shelfProg.textContent = `Reading Card: ${n} of ${BOOKS.length} stamped`;
  }
  refreshShelfStamps();

  shelf.append(shelfHead, el('div', 'book-tiles'));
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
  next.onclick = () => {
    if (at === pages.length - 1) {
      if (book?.sheet?.length && allSheetSolved()) markDone(book.id);
      if (direct) close(); else toShelf();
    } else turn(1);
  };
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

  function allSheetSolved() {
    if (!book?.sheet?.length) return true;
    const start = 1 + book.pages.length;
    for (let i = 0; i < book.sheet.length; i++) {
      if (!sheetState.get(start + i)?.solved) return false;
    }
    return true;
  }

  function glueWords(container) {
    // keep a word and the punctuation after it together (a "?" alone on the last line looked lost)
    for (const b of container.querySelectorAll('.hear-word')) {
      const n = b.nextSibling;
      if (n?.nodeType !== 3 || !/^[?!.,;:’”)]/.test(n.data)) continue;
      const [, mark, rest] = n.data.match(/^([?!.,;:’”)]+)([\s\S]*)$/);
      const glue = el('span', 'book-glue');
      b.replaceWith(glue);
      glue.append(b, mark);
      n.data = rest;
    }
  }

  function toShelf() {
    cancelAnimationFrame(raf); raf = 0;
    window.MuseumAudio?.stopVoice?.();
    const was = book;
    book = null;
    spread.remove();
    refreshShelfStamps();
    wrap.append(shelf);
    shut.textContent = 'Leave the shelf';
    wrap.setAttribute('aria-label', 'Miss Lyle’s picture books');
    const tile = tiles[BOOKS.indexOf(was)] || tiles[0];
    tile.focus({ preventScroll: true });
  }

  function openOne(id) {
    book = BOOKS.find((b) => b.id === id) || BOOKS[0];
    const sheetPages = (book.sheet || []).map((q, i) => ({ sheet: q, index: i, total: book.sheet.length, scene: q.scene }));
    pages = [{ cover: true, scene: book.cover }, ...book.pages, ...sheetPages];
    at = 0; shownAt = -1;
    sheetState = new Map();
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
    const storyEnd = book.pages.length; // index of last story page
    const hasSheet = Boolean(book.sheet?.length);
    text.replaceChildren();
    spread.classList.toggle('on-sheet', !!p.sheet);

    if (p.cover) {
      text.append(el('h2', 'book-title', book.title), el('p', 'book-by', `by ${book.by}`), el('p', 'book-sub', book.sub));
      if (isDone(book.id)) text.append(el('p', 'book-done-note', '✓ Practice sheet stamped!'));
      text.append(el('p', 'book-note', book.note));
      canvas.setAttribute('aria-label', `The cover of ${book.title}.`);
    } else if (p.sheet) {
      const q = p.sheet;
      const st = sheetState.get(at) || { solved: false, tried: new Set(), msg: '', ok: false };
      sheetState.set(at, st);

      const head = el('div', 'sheet-head', `Miss Lyle’s Practice Sheet · Question ${p.index + 1} of ${p.total}`);
      const ask = el('p', 'sheet-ask', q.ask);
      window.ReadAloud?.attach(ask, 'lyle', { play: true });
      glueWords(ask);

      const opts = el('div', 'sheet-opts');
      q.options.forEach((label, idx) => {
        const b = button('sheet-opt', '');
        const letter = el('span', 'sheet-let', String.fromCharCode(65 + idx));
        const span = el('span', 'sheet-lbl', label);
        b.append(letter, span);
        if (st.solved && idx === q.answer) b.classList.add('right');
        else if (st.tried.has(idx) && idx !== q.answer) b.classList.add('wrong');
        b.onclick = () => {
          if (idx === q.answer) {
            st.solved = true; st.ok = true; st.msg = q.right;
            window.MuseumAudio?.play?.('stamp', 0.35);
            if (allSheetSolved()) markDone(book.id);
          } else {
            st.tried.add(idx); st.ok = false; st.msg = q.wrong;
            window.MuseumAudio?.play?.('creak', 0.25);
          }
          window.MuseumAudio?.speak?.('lyle', st.msg);
          show();
        };
        opts.append(b);
      });

      text.append(head, ask, opts);
      if (st.msg) {
        const fb = el('p', `sheet-fb ${st.ok ? 'ok' : 'no'}`, st.msg);
        text.append(fb);
      }
      if (st.solved && p.index === p.total - 1 && allSheetSolved()) {
        text.append(el('div', 'sheet-stamp-win', '★ Book Stamped! Great work!'));
      }
      canvas.setAttribute('aria-label', `Practice question ${p.index + 1}: ${q.ask}`);
    } else {
      const para = el('p', 'book-para', p.text);
      text.append(para);
      window.ReadAloud?.attach(para, 'lyle', { play: true });
      glueWords(para);
      canvas.setAttribute('aria-label', `Picture for page ${at}: ${p.text}`);
    }

    if (p.cover) count.textContent = 'Cover';
    else if (p.sheet) count.textContent = `Practice ${p.index + 1} of ${p.total}`;
    else count.textContent = `Page ${at} of ${storyEnd}`;

    back.disabled = at === 0;
    if (p.cover) next.textContent = 'Open the book ▸';
    else if (hasSheet && at === storyEnd) next.textContent = 'Practice sheet ▸';
    else if (p.sheet && at < pages.length - 1) next.textContent = 'Next question ▸';
    else if (at === pages.length - 1) next.textContent = allSheetSolved() ? 'Stamp & put back ▸' : 'Put it back ▸';
    else next.textContent = 'Next ▸';

    right.scrollTop = 0;
    if (shownAt !== at) {
      t0 = performance.now();
      draw(0);
      shownAt = at;
      const say = p.cover ? `${book.title}. By ${book.by}.` : p.sheet ? p.sheet.ask : p.text;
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
        tiles[(Math.max(0, i) + d + tiles.length) % tiles.length].focus();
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

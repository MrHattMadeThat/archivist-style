// Patrons (docs/PATRONS.md): the notebook of quote cards, and the answer card you hand a patron.
//
// QUOTE CARDS are not stored anywhere new. They are read from the desk's own saved results: every proof line the
// desk accepted (or showed) is a card. So the notebook only ever holds CHECKED facts: a student can't carry a wrong
// fact back to a patron (user, 2026-12-04: wrong facts would clutter the notebook and frustrate).
//
// openNotebook(root, { desk, onClose })                  desk = the save's G.desk ({ caseId: progress })
// openAnswer(root, { caseId, save, persist, face, onDone }) save = G.desk[caseId]; onDone() after the right answer.
//   The fact is the proof of task answer.fact. The one choice is PRIMARY or SECONDARY for the patron's question.
//   A wrong choice gets the patron's push-back and a second try; save.answer = { first, done } keeps the first answer.
// Esc in either overlay stops there (CLAUDE.md: the world's keydown is on window).
import { el, button } from './dom.js';
import { SOURCES } from './sources.js';
import { CASES } from './cases.js';
import { prepareAll, lookup, matches } from './text.js';

if (!document.querySelector('link[data-patron-css]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../../css/patron.css', import.meta.url).href;
  link.dataset.patronCss = '';
  document.head.append(link);
}

let DOCS = null;
const docs = () => DOCS || (DOCS = prepareAll(SOURCES));
const keysOf = (proof) => (Array.isArray(proof) ? proof : [proof]).filter((k) => typeof k === 'string');
const rqOf = (c, i) => { let rq = c.rq; c.tasks.slice(0, i + 1).forEach((t) => { if (t.rq) rq = t.rq; }); return rq; };

// one card: the line, who made it and when, and what it proved
function quote(key, { stamp, rq, shown } = {}) {
  const hit = lookup(docs(), key);
  if (!hit) return null;
  const meta = hit.doc.src.meta || {};
  const card = el('figure', `quote${shown ? ' shown' : ''}`);
  card.append(el('blockquote', null, hit.meta ? `${hit.meta.label}: ${hit.text}` : `“${hit.text}”`));
  const cap = el('figcaption');
  // a label line already says who or when: don't say it twice
  if (meta.by && hit.meta?.k !== 'by') cap.append(el('span', 'q-by', meta.by));
  if (meta.when && hit.meta?.k !== 'when') cap.append(el('span', 'q-when', meta.when));
  card.append(cap);
  if (stamp) card.append(el('span', `q-stamp ${stamp}`, `${stamp.toUpperCase()} for ${rq.short}`));
  if (shown) card.append(el('span', 'q-shown', 'You were shown this one'));
  return card;
}

// every card a case has earned, in task order
function cardsOf(c, progress) {
  const out = [];
  c.tasks.forEach((t, i) => {
    const r = progress?.results?.[i];
    if (!r || t.type === 'readq') return;
    const rq = rqOf(c, i);
    for (const key of keysOf(r.proof)) {
      const q = quote(key, { stamp: t.type === 'stamp' ? t.answer : null, rq, shown: r.shown });
      if (q) out.push(q);
    }
  });
  return out;
}

function overlay(root, cls, name, close) {
  const wrap = el('div', `patron-wrap ${cls}`);
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };
  document.addEventListener('keydown', onKey);
  document.body.dataset.overlay = name;
  root.append(wrap);
  return {
    wrap,
    done() { document.removeEventListener('keydown', onKey); delete document.body.dataset.overlay; wrap.remove(); },
  };
}

export function openNotebook(root, { desk = {}, onClose } = {}) {
  const o = overlay(root, 'notebook', 'notebook', () => close());
  function close() { o.done(); delete window.notebook; onClose?.(); }
  document.getElementById('notebtn')?.classList.remove('has-new');
  window.MuseumAudio?.play?.('page', 0.28);

  const book = el('div', 'nb-book');
  const head = el('header', 'nb-head');
  const shut = button('nb-close', 'Close');
  shut.onclick = close;
  const pages = el('div', 'nb-pages');
  let any = 0;
  let sections = 0;
  for (const c of CASES) {
    const progress = desk[c.id];
    const cards = cardsOf(c, progress);
    if (!cards.length) continue;
    any += cards.length;
    sections++;
    const page = el('section', 'nb-page');
    const who = c.patron ? `For ${c.patron.name}` : c.title;
    const top = el('div', 'nb-slip');
    top.append(el('span', 'nb-who', who));
    if (c.patron && progress?.answer?.done) top.append(el('span', 'nb-answered', 'Answered ✓'));
    top.append(el('p', 'nb-rq', c.rq.text));
    page.append(top, ...cards);
    pages.append(page);
  }
  const title = el('div', 'nb-title');
  const kicker = any ? `${any} checked ${any === 1 ? 'card' : 'cards'} · ${sections} ${sections === 1 ? 'enquiry' : 'enquiries'}` : 'Archivist’s field notebook · 72 Union Street';
  title.append(el('span', 'nb-kicker', kicker), el('h2', null, 'Your notebook'));
  head.append(title, shut);
  if (!any) pages.append(el('p', 'nb-empty', 'Nothing here yet. Every line you prove at your desk is copied in here, so you can show it to the person who asked.'));
  book.append(head, pages);
  o.wrap.append(book);
  o.wrap.onclick = (e) => { if (e.target === o.wrap) close(); };
  shut.focus({ preventScroll: true });
  window.notebook = { close, cards: () => [...pages.querySelectorAll('.quote')].map((q) => q.querySelector('blockquote').textContent) };
}

// what the patron says about each line you handed over (an evidence task's items[].say), in the order you chose them
export function reactionsOf(caseId, save) {
  const c = CASES.find((x) => x.id === caseId);
  const t = c?.answer && c.tasks[c.answer.fact];
  if (!t?.items) return [];
  return keysOf(save?.results?.[c.answer.fact]?.proof)
    .map((k) => t.items.find((it) => matches(docs(), it.ref).includes(k))?.say)
    .filter(Boolean);
}

export function openAnswer(root, { caseId, save, persist, face, onDone } = {}) {
  const c = CASES.find((x) => x.id === caseId);
  const a = c?.answer;
  const keys = a ? keysOf(save?.results?.[a.fact]?.proof) : [];
  if (!c || !a || !keys.length) { onDone?.(); return; }
  const o = overlay(root, 'answer', 'answer', () => {}); // Esc does nothing: the patron is waiting for an answer
  const rq = c.rq;
  const sheet = el('div', 'ans-sheet');
  const who = el('div', 'ans-who');
  if (face) { const img = el('img', 'ans-face'); img.src = face; img.alt = ''; who.append(img); }
  who.append(el('span', 'ans-name', c.patron.name));
  const slip = el('div', 'ans-slip');
  slip.append(el('span', 'ans-tag', `${c.patron.name}’s question`), el('p', 'ans-rq', rq.text));
  const fact = el('div', 'ans-fact');
  // several lines from one paper-maker: say who made them once, under the last card (the card must fit 1366 × 650)
  const cards = keys.map((k) => quote(k)).filter(Boolean);
  const caps = cards.map((q) => q.querySelector('figcaption')?.textContent);
  cards.forEach((q, i) => { if (i < cards.length - 1 && caps[i] === caps[cards.length - 1]) q.querySelector('figcaption')?.remove(); });
  fact.append(el('span', 'ans-tag', keys.length > 1 ? 'The evidence you found' : 'The fact you found'), ...cards);
  const ask = el('p', 'ans-ask', a.ask);
  const pads = el('div', 'ans-pads');
  const say = el('p', 'ans-say');
  say.setAttribute('aria-live', 'polite');
  const foot = el('div', 'ans-foot');
  const give = button('ans-give', `Hand it to ${c.patron.name} ▸`);
  give.hidden = true;
  foot.append(give);
  for (const ps of ['primary', 'secondary']) {
    const b = button(`ans-pad ${ps}`);
    b.append(el('b', null, ps.toUpperCase()), el('span', null, rq[ps]));
    b.onclick = () => choose(ps, b);
    pads.append(b);
  }
  function choose(ps, b) {
    if (!save.answer) { save.answer = { first: ps }; persist?.(); }
    if (ps !== a.ps) {
      b.classList.add('no');
      b.disabled = true;
      say.className = 'ans-say push';
      say.textContent = a.wrong;
      window.MuseumAudio?.play?.('whoosh', 0.15);
      return;
    }
    save.answer.done = true;
    persist?.();
    for (const x of pads.querySelectorAll('button')) x.disabled = true;
    b.classList.add('yes');
    say.className = 'ans-say ok';
    say.textContent = a.right;
    window.MuseumAudio?.play?.('stamp', 0.34);
    give.hidden = false;
    give.focus({ preventScroll: true });
    give.scrollIntoView({ block: 'nearest' });
  }
  give.onclick = () => { o.done(); delete window.answer; onDone?.(save.answer.first === a.ps); };
  sheet.append(who, slip, fact, ask, pads, say, foot);
  o.wrap.append(sheet);
  pads.querySelector('button').focus({ preventScroll: true });
  window.answer = { pick: (ps) => choose(ps, pads.querySelector(`.${ps}`)), give: () => give.click() };
}

// The task types. Each is make(task, ctx) -> {
//   docs       the papers on the desk for this task (the first one opens)
//   pointing   true while lines can be clicked as proof
//   rqWords    true while the research question's words can be clicked (readq)
//   word(i)    a word of the research question was clicked
//   card()     the work card on the right, rebuilt on every refresh
//   stamp()    the ink on the open paper, or null
//   solve()    the right answer (for testing: desk.solve() in the console)
//   point(key) optional: the task handles a click on a line itself (compare, sort) instead of the one proof box
//   selected   optional: the line(s) to underline, instead of the one proof box's line
//   hide       optional: label lines to show blank (catalogue: the student writes them)
//   want       optional: { ref, exact } the proof still wanted, so the desk's idle hand can point at where to look
//              (exact: at the line itself, for teaching tasks; otherwise at its paragraph or the label)
// }
//
// The types: readq (read the question), stamp (primary or secondary), question (choose an answer), compare (find the
// same thing in two papers, then say whether they agree), sort (put lines into two bins, e.g. a claim you can check
// or an opinion), order (put events in order), catalogue (write a paper's blank label from what the paper says).
//
// Every card is built the same way (docs/WRITING_TASKS.md): numbered steps, one thing to do in each. WHERE TO LOOK and
// WHAT THE PROOF MUST SHOW are behind the hint button, not printed (user, 2026-11-28: the card had far too much text;
// the idle hand points at where to look instead). A wrong line never makes the card longer: its hint replaces the
// line in the proof box. Clicking the chosen line again lets go of it.
//
// Seals: gold = right first time, no hints; silver = got there with another try or a hint; red = the wrong stamp or
// answer first (the student still finds the proof before moving on).
import { el, button } from './dom.js';
import { paraOf } from './text.js';

const docOf = (key) => key && key.split(/[@:]/)[0];
const GENERIC = 'That line doesn’t prove it. Try the label at the top: who made it, and when?';
const MARK_HINT = { WHEN: 'Look for a year, or a time.', WHERE: 'Look for the name of a place.', WHO: 'Look for the people the question is about.' };
export const MARK_ASK = { WHEN: 'WHEN', WHERE: 'WHERE', WHO: 'WHO it is about' };

// One step of a card. Only the step being done now and the steps already done are shown: a step still to come is
// left out (kids read greyed-out steps as things to do). The desk lifts the current step's title into the card's
// Now line (desk.js, renderWork).
function step(n, state, title, ...content) {
  if (state === 'later') return document.createDocumentFragment();
  const s = el('section', `step ${state}`);
  const head = el('div', 'step-head');
  head.append(el('span', 'step-n', state === 'done' ? '✓' : String(n)), el('h3', 'step-title', title));
  s.append(head);
  if (state !== 'later') for (const c of content) if (c) s.append(c);
  return s;
}

function message(st) {
  if (!st.msg) return null;
  const m = el('div', `msg ${st.tone || ''}`);
  for (const l of [].concat(st.msg)) m.append(el('p', null, l));
  return m;
}

// where to look / what the proof must show: only once the hint button is pressed (or after a wrong answer)
function guidance(t, st) {
  if (st.phase === 'done') return null;
  const out = el('div', 'guide');
  const showLook = st.hints >= 1 || st.phase === 'fix';
  const showShows = st.hints >= 2;
  if (showLook) { const p = el('p', 'g-look'); p.append(el('b', null, 'Where to look: '), t.look); out.append(p); }
  if (showShows) { const p = el('p', 'g-shows'); p.append(el('b', null, 'Your proof should show: '), t.shows); out.append(p); }
  return out.childElementCount ? out : null;
}

function proofSlot(ctx, st) {
  const slot = el('div', 'proof');
  const q = ctx.sel && ctx.quote(ctx.sel);
  if (q) {
    const b = el('blockquote', null, `“${q.text}”`);
    b.title = q.text;
    slot.append(el('div', 'proof-label', q.meta ? `Your proof · the label, ${q.meta.label}` : 'Your proof'), b);
    slot.classList.add('filled');
  } else {
    slot.append(el('div', 'proof-label', 'Your proof'));
    if (st.hint) slot.classList.add('hinted');
    slot.append(el('p', st.hint ? 'proof-hint' : 'proof-empty', st.hint || 'Click a line in the paper. It will appear here.'));
  }
  return slot;
}

// stuck: two wrong lines, or both hints and a wrong line
const stuck = (st) => st.tries >= 2 || (st.hints >= 2 && st.tries >= 1);
const SHOWN = 'Here is a line that proves it. It is underlined in the paper. Read it, then press Check.';
function showProof(ctx, st, ref) {
  const key = ctx.resolve(ref);
  if (!key) return;
  Object.assign(st, { shown: true, hint: null, msg: SHOWN, tone: 'warn' });
  ctx.show(docOf(key));
  ctx.setSel(key, true);
  ctx.refresh();
  ctx.reveal();
}

function actions(t, ctx, st, { ready, why, onCheck, zoneRef, always, onShow }) {
  const row = el('div', 'actions');
  if (st.phase === 'done') return null;
  const moreHints = st.hints < 2;
  if (st.phase !== 'choose' || st.pickedOnce || always) {
    const h = button('quiet hintbtn', st.hints === 0 ? 'Need a hint?' : 'Another hint');
    h.disabled = !moreHints;
    h.onclick = () => {
      st.hints++;
      // the first hint also outlines the part of the paper where the proof is
      if (st.hints === 1) {
        const key = ctx.resolve(zoneRef || t.proof[0]);
        if (key) ctx.setZone(key.split(/[@:]/)[0], paraOf(key) || 'label');
      }
      ctx.refresh();
    };
    row.append(h);
  }
  if (onShow && stuck(st) && !st.shown) {
    const sh = button('quiet showbtn', 'Stuck? Show me');
    sh.title = 'Show me a line that proves it';
    sh.onclick = onShow;
    row.append(sh);
  }
  const go = button('go', st.phase === 'fix' ? 'Check my proof' : 'Check');
  go.disabled = !ready;
  go.title = ready ? '' : why;
  go.onclick = onCheck;
  row.append(go);
  return row;
}

// a stamp or bin button: its name only; what it means shows in a box on hover or focus (desk.js, data-tip)
function pad(cls, name, means) {
  const b = button(`pad ${cls}`);
  b.append(el('span', 'pad-name', name), el('span', 'pad-q', '?'));
  b.dataset.tip = means;
  b.dataset.tipHead = name;
  b.setAttribute('aria-description', means);
  return b;
}

// the proof still wanted, for the idle hand
const want = (ref, t) => (ref ? { ref, exact: t.guide === 'show' } : null);

const gradeOf = (st, t) => (st.wrongFirst != null || st.shown ? 'red' : st.tries || (t.guide === 'hint' && st.hints) ? 'silver' : 'gold');

// ------------------------------------------------------------------ readq: read the research question first
function readq(t, ctx) {
  const marks = () => ctx.rq.marks;
  // pick up where the student left off: words already marked stay marked
  const st = { i: Math.max(0, marks().findIndex((m) => !ctx.markedTags().includes(m.tag))), phase: 'mark', msg: null, tone: null };
  function done() {
    st.phase = 'done';
    ctx.finish({ grade: 'gold' });
  }
  return {
    docs: [],
    pointing: false,
    get rqWords() { return st.phase !== 'done'; },
    word(markIndex) {
      if (st.phase === 'done') return;
      const want = marks()[st.i];
      if (markIndex === st.i) {
        ctx.markRq(want.tag);
        st.i++;
        st.msg = null;
        if (st.i >= marks().length) return done();
      } else if (markIndex >= 0) {
        st.msg = `Those words are the ${marks()[markIndex].tag}. First find the ${MARK_ASK[want.tag]}.`;
        st.tone = 'warn';
      } else {
        st.msg = `Not those words. ${MARK_HINT[want.tag]}`;
        st.tone = 'warn';
      }
      ctx.refresh();
    },
    card() {
      const c = el('div', 'task task-readq');
      c.append(el('p', 'lead', 'Before you sort anything, read your research question.'));
      marks().forEach((m, i) => {
        const state = i < st.i || st.phase === 'done' ? 'done' : i === st.i ? 'now' : 'later';
        c.append(step(i + 1, state, `Click the words that say ${MARK_ASK[m.tag]}.`, state === 'now' ? el('p', 'small', 'Click them in your question.') : null));
      });
      const m = message(st);
      if (m) c.append(m);
      if (st.phase === 'done') {
        const rule = el('div', 'rule-now');
        rule.append(el('p', 'rule-lead', 'So, for THIS question:'));
        const p = el('p', 'rule-p'); p.append(el('b', null, 'PRIMARY '), ctx.rq.primary); rule.append(p);
        const s = el('p', 'rule-s'); s.append(el('b', null, 'SECONDARY '), ctx.rq.secondary); rule.append(s);
        c.append(rule);
      }
      return c;
    },
    solve() { while (st.phase !== 'done') this.word(st.i); },
  };
}

// ------------------------------------------------------------------ stamp: primary or secondary, then proof
function stamp(t, ctx) {
  const st = { pick: null, phase: 'choose', tries: 0, hints: 0, wrongFirst: null, fresh: false };

  function check() {
    const hit = ctx.hits(ctx.sel, t.proof);
    if (st.phase === 'choose' && st.pick !== t.answer) {
      st.wrongFirst = st.pick;
      st.pick = t.answer;
      st.fresh = true;
      if (hit) return done('red', [t.wrong]);
      st.phase = 'fix';
      st.msg = `${t.wrong} Now find a line that proves it.`;
      st.tone = 'bad';
      st.hint = null;
      ctx.setSel(null, true);
      return ctx.refresh();
    }
    if (hit) return done(gradeOf(st, t), [t.right]);
    st.tries++;
    st.hint = ctx.nearHint(ctx.sel, t.near) || GENERIC;
    ctx.setSel(null);
  }

  function done(grade, msg) {
    st.phase = 'done';
    st.msg = msg;
    st.tone = st.wrongFirst != null ? 'bad' : 'good';
    ctx.setZone(null);
    ctx.finish({ grade, mail: st.wrongFirst != null ? t.mail : null, stamp: t.answer, first: st.wrongFirst, shown: !!st.shown });
  }

  return {
    docs: [t.doc],
    get pick() { return st.pick; },
    get pointing() { return st.phase !== 'done' && st.pick != null; },
    get want() { return this.pointing && !ctx.sel ? want(t.proof[0], t) : null; },
    stamp: () => (st.pick ? { kind: st.pick, fresh: st.fresh && !(st.fresh = false) } : null),
    card() {
      const c = el('div', 'task task-stamp');
      const pads = el('div', 'pads');
      for (const k of ['primary', 'secondary']) {
        const b = pad(`pad-${k}${st.pick === k ? ' on' : ''}${st.wrongFirst === k ? ' was-wrong' : ''}`, k.toUpperCase(), ctx.rq[k]);
        b.disabled = st.phase !== 'choose';
        b.setAttribute('aria-pressed', st.pick === k);
        b.onclick = () => { st.pick = k; st.pickedOnce = true; st.fresh = true; ctx.refresh(); };
        pads.append(b);
      }
      if (st.phase !== 'choose') {
        const got = el('p', `stamped-as ${t.answer}`);
        got.append(el('b', null, t.answer.toUpperCase()), ` for ${ctx.rq.short}`);
        if (st.wrongFirst) got.append(el('span', 'small', ` (you first chose ${st.wrongFirst})`));
        c.append(step(1, 'done', 'Your stamp', got));
      } else c.append(step(1, st.phase !== 'choose' ? 'done' : 'now', 'Is this paper primary or secondary for your question?', pads));
      const s2 = st.phase === 'done' ? 'done' : st.pick ? 'now' : 'later';
      c.append(step(2, s2, 'Prove it. Click the line in the paper that shows it.', guidance(t, st), proofSlot(ctx, st)));
      const a = actions(t, ctx, st, { ready: !!(st.pick && ctx.sel), why: st.pick ? 'Click a line in the paper first' : 'Choose a stamp first', onCheck: check, onShow: () => showProof(ctx, st, t.proof[0]) });
      if (a) c.append(a);
      const m = message(st);
      if (m) c.append(m);
      return c;
    },
    solve() {
      if (st.phase === 'done') return;
      st.pick = t.answer;
      ctx.setSel(ctx.resolve(t.proof[0]), true);
      check();
    },
  };
}

// ------------------------------------------------------------------ question: pick an answer, then proof
function question(t, ctx) {
  const st = { pick: null, phase: 'choose', tries: 0, hints: 0, wrongFirst: null };
  const L = 'ABCD';

  function check() {
    const hit = ctx.hits(ctx.sel, t.proof);
    if (st.phase === 'choose' && st.pick !== t.answer) {
      st.wrongFirst = st.pick;
      st.pick = t.answer;
      if (hit) return done('red');
      st.phase = 'fix';
      st.msg = `Not quite. The right answer is ${L[t.answer]}, in green. Now find the line that proves it.`;
      st.tone = 'bad';
      st.hint = null;
      ctx.setSel(null, true);
      return ctx.refresh();
    }
    if (hit) return done(gradeOf(st, t));
    st.tries++;
    st.hint = ctx.nearHint(ctx.sel, t.near) || (st.phase === 'fix' ? 'Not that line. Keep looking.' : 'Good answer, but that line doesn’t prove it. Find one that does.');
    ctx.setSel(null);
  }

  function done(grade) {
    st.phase = 'done';
    st.msg = [t.right];
    st.tone = st.wrongFirst != null ? 'bad' : 'good';
    ctx.setZone(null);
    ctx.finish({ grade, mail: st.wrongFirst != null ? t.mail : null, first: st.wrongFirst, shown: !!st.shown });
  }

  return {
    docs: t.docs,
    get pick() { return st.pick; },
    get pointing() { return st.phase !== 'done' && st.pick != null; },
    get want() { return this.pointing && !ctx.sel ? want(t.proof[0], t) : null; },
    card() {
      const c = el('div', 'task task-question');
      c.append(el('p', 'ask', t.ask));
      const opts = el('div', 'options');
      t.options.forEach((o, i) => {
        // once answered, only the right answer (and a wrong first pick) stay, so the card never has to scroll
        if (st.phase !== 'choose' && i !== t.answer && i !== st.wrongFirst) return;
        const b = button(`option${st.pick === i ? ' on' : ''}${st.phase !== 'choose' && i === t.answer ? ' right' : ''}${i === st.wrongFirst ? ' wrong' : ''}`);
        b.append(el('span', 'opt-letter', L[i]), el('span', null, o));
        b.disabled = st.phase !== 'choose';
        b.setAttribute('aria-pressed', st.pick === i);
        b.onclick = () => { st.pick = i; st.pickedOnce = true; ctx.refresh(); };
        opts.append(b);
      });
      c.append(step(1, st.pick != null && st.phase !== 'choose' ? 'done' : 'now', 'Choose your answer.', opts));
      const s2 = st.phase === 'done' ? 'done' : st.pick != null ? 'now' : 'later';
      c.append(step(2, s2, t.prove || 'Prove it. Click the line in the papers that shows it.', guidance(t, st), proofSlot(ctx, st)));
      const a = actions(t, ctx, st, { ready: st.pick != null && !!ctx.sel, why: st.pick == null ? 'Choose an answer first' : 'Click a line in the paper first', onCheck: check, onShow: () => showProof(ctx, st, t.proof[0]) });
      if (a) c.append(a);
      const m = message(st);
      if (m) c.append(m);
      return c;
    },
    solve() {
      if (st.phase === 'done') return;
      st.pick = t.answer;
      ctx.setSel(ctx.resolve(t.proof[0]), true);
      check();
    },
  };
}

// a proof box that belongs to one paper (compare: one box per paper)
// empty, it can open its paper
function slotView(ctx, label, key, hint, doc) {
  const slot = el('div', 'proof');
  slot.classList.add('paper-col');
  slot.style.setProperty('--fc', ctx.colourOf(doc));
  const q = key && ctx.quote(key);
  slot.append(el('div', 'proof-label', label));
  if (q) {
    const b = el('blockquote', null, `“${q.text}”`);
    b.title = q.text;
    slot.append(b);
    slot.classList.add('filled');
  } else {
    if (hint) slot.classList.add('hinted');
    const here = ctx.shown === doc;
    if (hint || here) slot.append(el('p', hint ? 'proof-hint' : 'proof-empty', hint || 'Click a line in this paper.'));
    if (!here) {
      const o = button('slot-open', 'Open this paper →');
      o.onclick = () => ctx.open(doc);
      slot.append(o);
    }
  }
  return slot;
}

// answer buttons A–D; once answered, only the right one (and a wrong first pick) stay, so the card never scrolls
function optionList(t, st, L, onPick) {
  const opts = el('div', 'options');
  t.options.forEach((o, i) => {
    if (st.phase !== 'choose' && i !== t.answer && i !== st.wrongFirst) return;
    const b = button(`option${st.pick === i ? ' on' : ''}${st.phase !== 'choose' && i === t.answer ? ' right' : ''}${i === st.wrongFirst ? ' wrong' : ''}`);
    b.append(el('span', 'opt-letter', L[i]), el('span', null, o));
    b.disabled = st.phase !== 'choose';
    b.setAttribute('aria-pressed', st.pick === i);
    b.onclick = () => onPick(i);
    opts.append(b);
  });
  return opts;
}


// ------------------------------------------------------------------ compare: the same thing in two papers
// t.find = [{ doc, proof, near }, { doc, proof, near }]; then t.options / t.answer: do they agree?
function compare(t, ctx) {
  const ids = t.find.map((f) => f.doc);
  const st = { slot: {}, hint: {}, pick: null, phase: 'choose', tries: 0, hints: 0, wrongFirst: null };
  const L = 'ABCD';
  const ok = (f) => ctx.hits(st.slot[f.doc], f.proof);
  const miss = (f, fallback) => { st.hint[f.doc] = ctx.nearHint(st.slot[f.doc], f.near) || fallback; st.slot[f.doc] = null; };

  function check() {
    const bad = t.find.filter((f) => !ok(f));
    if (st.phase === 'choose' && st.pick !== t.answer) {
      st.wrongFirst = st.pick;
      st.pick = t.answer;
      if (!bad.length) return done('red');
      st.phase = 'fix';
      for (const f of bad) miss(f, 'Not that line. Keep looking.');
      st.msg = 'Not quite: the right answer is in green. Now find the proof.';
      st.tone = 'bad';
      return ctx.refresh();
    }
    if (!bad.length) return done(gradeOf(st, t));
    st.tries++;
    for (const f of bad) miss(f, 'That line doesn’t show it. Try another.');
    st.msg = bad.length === 2 ? 'Neither line shows it yet.' : `The line from ${ctx.whoOf(bad[0].doc)} doesn’t show it yet. The other one is right.`;
    st.tone = 'warn';
    ctx.show(bad[0].doc);
    ctx.refresh();
  }

  function done(grade) {
    st.phase = 'done';
    st.msg = [t.right];
    st.tone = st.wrongFirst != null ? 'bad' : 'good';
    ctx.setZone(null);
    ctx.finish({ grade, mail: st.wrongFirst != null ? t.mail : null, first: st.wrongFirst, proof: ids.map((d) => st.slot[d]), shown: !!st.shown });
  }

  return {
    docs: ids,
    get pick() { return st.pick; },
    get pointing() { return st.phase !== 'done'; },
    get selected() { return ids.map((d) => st.slot[d]).filter(Boolean); },
    get want() {
      const f = st.phase !== 'done' && t.find.find((x) => !st.slot[x.doc]);
      return f ? want(f.proof[0], t) : null;
    },
    point(key) {
      const d = docOf(key);
      if (!ids.includes(d) || st.phase === 'done') return;
      // the same line again lets go of it. The paper stays open: the card says which paper is next (user, 2026-11-28:
      // jumping to the other paper by itself was confusing)
      st.slot[d] = st.slot[d] === key ? null : key;
      st.hint[d] = null;
      st.msg = null;
      ctx.refresh();
    },
    card() {
      const c = el('div', 'task task-compare');
      c.append(el('p', 'ask', t.ask));
      // the two proof boxes side by side, one per paper: the card stays short enough not to scroll
      const all = ids.every((d) => st.slot[d]);
      const slots = el('div', 'slots');
      for (const f of t.find) slots.append(slotView(ctx, `${ctx.whoOf(f.doc)} says`, st.slot[f.doc], st.hint[f.doc], f.doc));
      const left = ids.filter((d) => !st.slot[d]);
      const short = (d) => ctx.whoOf(d).split(' ').pop(); // Champlain, Parkman
      const s1 = all || st.phase === 'done' ? 'Find it in each paper.'
        : left.length === 1 ? `Now find it in ${short(left[0])}’s paper.`
        : `Find it in ${short(ids[0])}’s paper, then in ${short(ids[1])}’s.`;
      c.append(step(1, st.phase === 'done' || all ? 'done' : 'now', s1, guidance(t, st), slots));
      const s3 = st.phase === 'done' ? 'done' : all || st.pick != null ? 'now' : 'later';
      c.append(step(2, s3, t.verdict || 'Put them side by side. What do you see?',
        optionList(t, st, L, (i) => { st.pick = i; st.pickedOnce = true; ctx.refresh(); })));
      const a = actions(t, ctx, st, {
        ready: all && st.pick != null, why: all ? 'Choose an answer first' : 'Find a line in each paper first', onCheck: check, always: true,
        onShow: () => {
          for (const f of t.find) if (!ok(f)) { st.slot[f.doc] = ctx.resolve(f.proof[0]); st.hint[f.doc] = null; }
          Object.assign(st, { shown: true, msg: 'Here are lines that prove it, one in each paper. Read them, then press Check.', tone: 'warn' });
          ctx.show(ids[0]);
          ctx.refresh();
          ctx.reveal();
        },
        zoneRef: (t.find.find((f) => !st.slot[f.doc]) || t.find[0]).proof[0],
      });
      if (a) c.append(a);
      const m = message(st);
      if (m) c.append(m);
      return c;
    },
    solve() {
      if (st.phase === 'done') return;
      for (const f of t.find) st.slot[f.doc] = ctx.resolve(f.proof[0]);
      st.pick = t.answer;
      check();
    },
  };
}

// ------------------------------------------------------------------ sort: lines into two bins, one at a time
// t.bins = [{ id, name, means }, { ... }]; t.items = [{ ref, bin, why, text? }]. The lines come one at a time (user,
// 2026-11-28: a list of every line looked like a multiple-choice question): the line, underlined in its paper, then
// the two bins. A wrong bin is put right at once, with why; then Next line.
function sort(t, ctx) {
  const st = { placed: {}, wrong: new Set(), cur: 0, last: null, mistakes: 0, phase: 'sort', msg: null, tone: null };
  const key = (i) => ctx.resolve(t.items[i].ref);
  const textOf = (i) => t.items[i].text || ctx.quote(key(i))?.text || '';
  const left = () => t.items.map((_, i) => i).filter((i) => st.placed[i] == null);
  const binName = (id) => t.bins.find((b) => b.id === id).name;
  const done = () => Object.keys(st.placed).length;
  const first = docOf(key(0));

  function choose(i) {
    st.cur = i;
    st.last = null;
    st.msg = null;
    ctx.show(docOf(key(i)));
    ctx.refresh();
    ctx.reveal();
  }
  function put(bin) {
    const it = t.items[st.cur];
    const ok = it.bin === bin;
    st.placed[st.cur] = it.bin;
    if (!ok) { st.mistakes++; st.wrong.add(st.cur); }
    st.last = { i: st.cur, ok };
    st.msg = ok ? [`Yes: ${binName(it.bin)}.`, it.why] : [`Not this time: it goes under ${binName(it.bin)}.`, it.why];
    st.tone = ok ? 'good' : 'bad';
    st.cur = null;
    if (!left().length) {
      st.phase = 'done';
      st.msg = [...st.msg, t.right];
      st.tone = 'good';
      const grade = st.mistakes === 0 ? 'gold' : st.mistakes === 1 ? 'silver' : 'red';
      ctx.finish({ grade, mail: grade === 'red' ? t.mail : null, proof: null, sorted: { ...st.placed }, wrong: [...st.wrong] });
      return;
    }
    ctx.refresh();
  }
  const quoteOf = (i) => {
    const q = el('blockquote', 'sort-line', `“${textOf(i)}”`);
    const from = el('p', 'sort-from', `${ctx.whoOf(docOf(key(i)))} · underlined in the paper`);
    const w = el('div', 'sort-card');
    w.append(q, from);
    return w;
  };

  return {
    docs: [first, ...t.docs.filter((d) => d !== first)],
    pointing: false,
    get selected() { return st.cur != null ? key(st.cur) : st.last ? key(st.last.i) : null; },
    card() {
      const c = el('div', 'task task-sort');
      c.append(el('p', 'ask', t.ask));
      const n = done(), all = t.items.length;
      if (st.cur != null) {
        const pads = el('div', 'pads');
        t.bins.forEach((bn, j) => {
          const b = pad(`pad-${j ? 'b' : 'a'}`, bn.name, bn.means);
          b.onclick = () => put(bn.id);
          pads.append(b);
        });
        c.append(step(n + 1, 'now', `Line ${n + 1} of ${all}. Where does it go?`, quoteOf(st.cur), pads));
      } else if (st.last && st.phase !== 'done') {
        c.append(step(n, 'now', 'Read why. Then go on to the next line.', quoteOf(st.last.i), message(st)));
        const row = el('div', 'actions');
        const go = button('go', 'Next line →');
        go.onclick = () => choose(left()[0]);
        row.append(go);
        c.append(row);
      }
      // what is sorted so far, small
      if (n) {
        const tally = el('div', 'tally');
        t.bins.forEach((bn, j) => {
          const col = el('div', `tally-col tally-${j ? 'b' : 'a'}`);
          col.append(el('b', null, bn.name));
          t.items.forEach((_, i) => { if (st.placed[i] === bn.id) col.append(el('span', `tally-item${st.wrong.has(i) ? ' fixed' : ''}`, textOf(i))); });
          tally.append(col);
        });
        c.append(tally);
      }
      if (st.phase === 'done') { const m = message(st); if (m) c.append(m); }
      return c;
    },
    solve() { while (left().length) { st.cur = left()[0]; put(t.items[st.cur].bin); } },
  };
}

// ------------------------------------------------------------------ order: events, earliest first
// t.items in the right order: [{ text, when }]; t.shuffle: the order they are shown in. The dates show once placed.
function order(t, ctx) {
  const st = { n: 0, mistakes: 0, run: 0, phase: 'order', msg: null, tone: null };
  const shown = t.shuffle || t.items.map((_, i) => i);
  function pick(i) {
    if (st.phase === 'done') return;
    if (i === st.n) {
      st.n++;
      st.run = 0;
      st.msg = null;
      if (st.n === t.items.length) {
        st.phase = 'done';
        st.msg = [t.right];
        st.tone = 'good';
        const grade = st.mistakes === 0 ? 'gold' : st.mistakes <= 2 ? 'silver' : 'red';
        ctx.finish({ grade, mail: grade === 'red' ? t.mail : null, proof: null });
        return;
      }
    } else {
      st.mistakes++;
      st.run++;
      st.msg = st.run >= 2 && t.look ? `Not yet. ${t.look}` : 'Not yet: something else on the list happened before that.';
      st.tone = 'warn';
    }
    ctx.refresh();
  }
  return {
    docs: t.docs || [],
    pointing: false,
    card() {
      const c = el('div', 'task task-order');
      c.append(el('p', 'ask', t.ask));
      if (st.n) {
        const ol = el('ol', 'ordered');
        for (let k = 0; k < st.n; k++) {
          const li = el('li');
          if (t.items[k].when) li.append(el('b', 'when', t.items[k].when));
          li.append(el('span', null, t.items[k].text));
          ol.append(li);
        }
        c.append(ol);
      }
      if (st.phase !== 'done') {
        const rest = el('div', 'orderitems');
        for (const i of shown) {
          if (i < st.n) continue;
          const b = button('orderitem', t.items[i].text);
          b.onclick = () => pick(i);
          rest.append(b);
        }
        c.append(step(st.n + 1, 'now', st.n ? 'What happened next? Click it.' : 'What happened first? Click it.', rest));
      }
      const m = message(st);
      if (m) c.append(m);
      return c;
    },
    solve() { while (st.phase !== 'done') pick(st.n); },
  };
}

// ------------------------------------------------------------------ catalogue: write the paper's blank label
// t.doc; t.fields = [{ k: 'by' | 'when', ask, options, answer, proof, near, look, shows, right }], one at a time.
// The label lines being written are blank on the paper, so the proof has to come from what the paper itself says.
function catalogue(t, ctx) {
  const L = 'ABCD';
  const NAME = { by: 'MADE BY', when: 'WHEN', what: 'WHAT IT IS' };
  const st = { f: 0, pick: null, phase: 'choose', tries: 0, hints: 0, wrongFirst: null, grades: [], proofs: [], firsts: [] };
  const F = () => t.fields[st.f];
  const fieldT = () => ({ guide: t.guide, ...F() });

  function check() {
    const f = F();
    const hit = ctx.hits(ctx.sel, f.proof);
    if (st.phase === 'choose' && st.pick !== f.answer) {
      st.wrongFirst = st.pick;
      st.pick = f.answer;
      if (hit) return fieldDone('red');
      st.phase = 'fix';
      st.msg = `Not quite. The right answer is ${L[f.answer]}, in green. Now find the line in the paper that proves it.`;
      st.tone = 'bad';
      st.hint = null;
      ctx.setSel(null, true);
      return ctx.refresh();
    }
    if (hit) return fieldDone(gradeOf(st, fieldT()));
    st.tries++;
    st.hint = ctx.nearHint(ctx.sel, f.near) || 'That line doesn’t prove it. Read the paper again.';
    ctx.setSel(null);
  }

  function fieldDone(grade) {
    st.grades.push(grade);
    st.proofs.push(ctx.sel);
    st.firsts.push(st.wrongFirst);
    const said = [F().right];
    ctx.setZone(null);
    st.f++;
    Object.assign(st, { pick: null, phase: 'choose', tries: 0, hints: 0, wrongFirst: null, hint: null, pickedOnce: false, shown: false });
    st.msg = said;
    st.tone = st.firsts[st.firsts.length - 1] != null ? 'bad' : 'good';
    if (st.f >= t.fields.length) {
      st.phase = 'done';
      st.msg = [...said, t.right];
      const grade2 = st.grades.includes('red') ? 'red' : st.grades.includes('silver') ? 'silver' : 'gold';
      ctx.finish({ grade: grade2, mail: grade2 === 'red' ? t.mail : null, proof: st.proofs, firsts: st.firsts });
      return;
    }
    ctx.setSel(null);
  }

  return {
    docs: [t.doc],
    get pick() { return st.pick; },
    get pointing() { return st.phase !== 'done' && (st.pick != null || st.phase === 'fix'); },
    get want() { return this.pointing && !ctx.sel ? want(F().proof[0], fieldT()) : null; },
    get hide() { return st.phase === 'done' ? [] : t.fields.slice(st.f).map((f) => f.k); },
    card() {
      const c = el('div', 'task task-catalogue');
      c.append(el('p', 'ask', t.ask));
      t.fields.forEach((f, i) => {
        const name = NAME[f.k] || f.k.toUpperCase();
        if (i < st.f || st.phase === 'done') {
          const got = el('p', 'filled-line');
          got.append(el('b', null, `${name}  `), f.options[f.answer]);
          c.append(step(i + 1, 'done', `The label, line ${name}`, got));
        } else if (i > st.f) c.append(step(i + 1, 'later', f.ask));
        else {
          const opts = optionList(f, st, L, (j) => { st.pick = j; st.pickedOnce = true; st.msg = null; ctx.refresh(); });
          const box = (st.pick != null || st.phase === 'fix') ? [guidance(fieldT(), st), proofSlot(ctx, st)] : [];
          c.append(step(i + 1, 'now', f.ask, opts, ...box));
          const a = actions(fieldT(), ctx, st, { ready: st.pick != null && !!ctx.sel, why: st.pick == null ? 'Choose an answer first' : 'Click a line in the paper first', onCheck: check, onShow: () => showProof(ctx, st, F().proof[0]) });
          if (a) c.append(a);
        }
      });
      const m = message(st);
      if (m) c.append(m);
      return c;
    },
    solve() {
      while (st.phase !== 'done') { st.pick = F().answer; ctx.setSel(ctx.resolve(F().proof[0]), true); check(); }
    },
  };
}

// ------------------------------------------------------------------ evidence: pick N lines that show something
// (user, 2026-12-04: Tom's question wants "two pieces of evidence that show how bad things were", not one fact.)
// t.docs = the papers; t.need = how many lines (default 2); t.items = [{ ref, say }]: every line that counts, each
// with what the patron says about it later (js/desk/patron.js reads `say`); t.near = { ref: hint } for lines kids
// are likely to pick by mistake. Click lines to fill the evidence boxes (click again to let go), then Check: a line
// that isn't evidence empties its box and shows a hint. Proof = the chosen keys, in order.
function evidence(t, ctx) {
  const need = t.need || 2;
  const st = { picks: [], hint: null, phase: 'pick', tries: 0, hints: 0, wrongFirst: null };
  const good = (key) => t.items.some((it) => ctx.hits(key, [it.ref]));
  const unpicked = () => t.items.map((it) => it.ref).filter((r) => !st.picks.some((k) => ctx.hits(k, [r])));

  function check() {
    const bad = st.picks.filter((k) => !good(k));
    if (!bad.length) return done(gradeOf(st, t));
    st.tries++;
    st.hint = ctx.nearHint(bad[0], t.near) || 'That line is true, but it doesn’t show how hard things were. Find one that does.';
    st.picks = st.picks.filter(good);
    st.msg = st.picks.length ? `${st.picks.length === 1 ? 'One line is' : 'Those lines are'} good evidence. Find ${need - st.picks.length} more.` : null;
    st.tone = 'warn';
    ctx.refresh();
  }
  function done(grade) {
    st.phase = 'done';
    st.hint = null;
    st.msg = [t.right];
    st.tone = 'good';
    ctx.setZone(null);
    ctx.finish({ grade, proof: st.picks.slice(), shown: !!st.shown });
  }
  const slot = (i) => {
    const key = st.picks[i], q = key && ctx.quote(key);
    const s = el('div', `proof${q ? ' filled' : ''}`);
    s.append(el('div', 'proof-label', `Evidence ${i + 1}`));
    if (q) { const b = el('blockquote', null, `“${q.text}”`); b.title = q.text; s.append(b); }
    else if (i === st.picks.length && st.hint) { s.classList.add('hinted'); s.append(el('p', 'proof-hint', st.hint)); }
    else s.append(el('p', 'proof-empty', 'Click a line in the paper.'));
    return s;
  };

  return {
    docs: t.docs,
    get pointing() { return st.phase !== 'done'; },
    get selected() { return st.picks.slice(); },
    get want() { return st.phase === 'done' ? null : want(unpicked()[0], t); },
    point(key) {
      if (st.phase === 'done') return;
      if (st.picks.includes(key)) st.picks = st.picks.filter((k) => k !== key);
      else if (st.picks.length < need) st.picks.push(key);
      else st.picks[need - 1] = key;
      st.hint = null;
      st.msg = null;
      ctx.refresh();
    },
    card() {
      const c = el('div', 'task task-evidence');
      c.append(el('p', 'ask', t.ask));
      const slots = el('div', 'slots');
      for (let i = 0; i < need; i++) slots.append(slot(i));
      const full = st.picks.length === need;
      c.append(step(1, st.phase === 'done' ? 'done' : 'now', t.prove || `Click ${need} lines in the papers.`, guidance(t, st), slots));
      const a = actions(t, ctx, st, {
        ready: full, why: `Choose ${need} lines first`, onCheck: check, always: true, zoneRef: unpicked()[0],
        onShow: () => {
          st.picks = st.picks.filter(good);
          for (const r of unpicked()) { if (st.picks.length >= need) break; st.picks.push(ctx.resolve(r)); }
          Object.assign(st, { shown: true, hint: null, msg: 'Here is good evidence. It is underlined in the paper. Read it, then press Check.', tone: 'warn' });
          ctx.show(docOf(st.picks[st.picks.length - 1]));
          ctx.refresh();
          ctx.reveal();
        },
      });
      if (a) c.append(a);
      const m = message(st);
      if (m) c.append(m);
      return c;
    },
    solve() {
      if (st.phase === 'done') return;
      st.picks = t.items.slice(0, need).map((it) => ctx.resolve(it.ref));
      check();
    },
  };
}

export const TASKS = { readq, stamp, question, compare, sort, order, catalogue, evidence };

// The papers a task uses, whatever its type: everything here goes back to the stacks when the case is done.
export const papersOf = (t) => t.docs || (t.find ? t.find.map((f) => f.doc) : t.doc ? [t.doc] : []);

// Mr. Harrow coaching inside the desk or the stacks: a speech bubble with Back and Next, and the pointing hand moving
// to whatever he is talking about. Used by the guided sample (js/desk/tutorial.js).
//
// The coach LOCKS the page to the current step, so a student can't run ahead of him:
//   - while he is talking (a step without `until`), only his bubble works: Next, Back
//   - on a "Your turn" step, only the thing the step allows works (`allow`, or else `point`)
//   - "Leave the desk" always works
// A click anywhere else is stopped, and the bubble says what to do instead.
//
// A step: { say, point, allow, until, wrong, wrongSay }
//   say       his words (two short sentences at most)
//   point     a CSS selector, an element, or a function returning one: where the hand points
//   allow     optional: a CSS selector for what may be clicked on a "Your turn" step (defaults to `point`)
//   until     optional: a function; while it returns false the step waits for the student ("Your turn")
//             and moves on by itself the first time it becomes true
//   wrong     optional: a function; while it returns true, `wrongSay` replaces his words
// Back always works. Going back to a step the student already did never undoes it.
//
// His bubble moves out of the way (user, 2026-11-28): it sits in whichever corner of the screen doesn't cover what he
// is pointing at, starting from its usual corner (bottom left on the desk, bottom right in the stacks).
import { el, button } from './dom.js';

// start / onStep: resume where the student left off (the desk saves the step)
export function startCoach(root, steps, { face, name = 'Mr. Harrow', onEnd, start = 0, onStep } = {}) {
  let i = Math.min(start, steps.length - 1), alive = true, fuss = 0;
  const fired = new Set();
  const box = el('aside', 'coach');
  box.setAttribute('aria-live', 'polite');
  const img = el('img', 'coach-face');
  img.alt = '';
  if (face) img.src = face;
  const who = el('div', 'coach-who', name);
  // one Listen button reads his words (js/read-aloud.js); words can still be clicked one at a time
  const listen = window.ReadAloud.listen(() => text.textContent, 'harrow');
  const text = el('p', 'coach-text');
  const tell = el('p', 'coach-tell');
  const back = button('coach-back', '◂ Back');
  const next = button('coach-next', 'Next ▸');
  const turn = el('span', 'coach-turn', 'Your turn');
  const nav = el('div', 'coach-nav');
  nav.append(back, turn, next);
  const col = el('div');
  col.append(listen, who, text, tell, nav);
  box.append(img, col);
  root.append(box);
  root.classList.add('coached');
  const hand = window.HAND.make(root, 'coach-hand');

  const pick = (p) => (typeof p === 'function' ? p() : p);
  let shownStep = -1, shownLine;
  const waiting = (s) => !!(s?.until && !s.until());
  function render() {
    const s = steps[i];
    if (!s) return end();
    const w = waiting(s);
    const line = s.wrong && s.wrong() ? s.wrongSay : s.say;
    if (shownLine !== line) {
      shownLine = line;
      text.textContent = line;
      window.ReadAloud.attach(text, 'harrow');
      window.MuseumAudio.speak('harrow', line);
    }
    back.disabled = i === 0;
    next.hidden = w;
    turn.hidden = !w;
    next.textContent = i === steps.length - 1 ? 'Done ✓' : 'Next ▸';
    tell.hidden = Date.now() > fuss;
    const target = pick(s.point);
    // once per step: scroll what he is talking about into view (the paper and the card scroll inside themselves)
    if (shownStep !== i) {
      shownStep = i;
      const t = typeof target === 'string' ? root.querySelector(target) : target;
      if (t && t.closest('.paperarea, .card-body')) t.scrollIntoView({ block: 'nearest' });
    }
    place(typeof target === 'string' ? root.querySelector(target) : target);
    hand.beside(target); // beside what he means, never over its words (the hand also keeps off the bubble)
  }

  // ------------------------------------------------------------------ where the bubble sits
  let home = null, corner = null;
  function place(t) {
    const m = 14, W = box.offsetWidth, H = box.offsetHeight;
    if (!home) { // its usual corner, from the stylesheet
      const r = box.getBoundingClientRect();
      home = { x: r.left + W / 2 < innerWidth / 2 ? 'l' : 'r' };
    }
    const top = root.querySelector('.desk-top')?.getBoundingClientRect().bottom ?? 0;
    const other = home.x === 'l' ? 'r' : 'l';
    const spots = [`b${home.x}`, `t${home.x}`, `b${other}`, `t${other}`].map((k) => ({
      k, x: k[1] === 'l' ? m : innerWidth - m - W, y: k[0] === 'b' ? innerHeight - m - H : top + 8,
    }));
    const r = t?.getClientRects().length ? t.getBoundingClientRect() : null;
    const overlap = (p) => (r ? Math.max(0, Math.min(p.x + W, r.right + 10) - Math.max(p.x, r.left - 10)) * Math.max(0, Math.min(p.y + H, r.bottom + 10) - Math.max(p.y, r.top - 10)) : 0);
    // the first corner (in that order) that doesn't cover the target, or the one that covers least
    const best = spots.find((p) => !overlap(p)) || spots.reduce((a, p) => (overlap(p) < overlap(a) ? p : a), spots[0]);
    if (best.k === corner) return;
    corner = best.k;
    Object.assign(box.style, { left: `${best.x}px`, top: `${best.y}px`, right: 'auto', bottom: 'auto' });
    box.dataset.corner = corner;
  }
  const onResize = () => { if (alive) { corner = null; render(); } };
  addEventListener('resize', onResize);
  function go(d) { i = Math.max(0, Math.min(steps.length, i + d)); fuss = 0; onStep?.(i); render(); }
  back.onclick = () => go(-1);
  next.onclick = () => { if (!waiting(steps[i])) go(1); }; // never past a step the student hasn't done

  // ------------------------------------------------------------------ the lock
  const fits = (s, target) => {
    const a = s.allow || pick(s.point);
    if (!a) return false;
    if (typeof a === 'string') return !!target.closest(a);
    return a.contains(target);
  };
  // the next "Your turn" step from here, if he is only talking until then
  function ahead() {
    for (let j = i + 1; j < steps.length; j++) if (waiting(steps[j])) return j;
    return -1;
  }
  function allowed(target) {
    if (box.contains(target)) return true;
    if (target.closest('.desk-top .leave')) return true;
    const s = steps[i];
    if (waiting(s)) return fits(s, target);
    // he is talking, but the student already knows what comes next (user, 2026-12-04): a click on the thing his next
    // "Your turn" step wants skips his talk to that step and goes through, so nobody clicks Next five times to catch up
    const j = ahead();
    if (j < 0 || !fits(steps[j], target)) return false;
    i = j; fuss = 0; onStep?.(i); render();
    return true;
  }
  function complain() {
    const s = steps[i];
    tell.textContent = waiting(s) ? 'Click where the hand is pointing.' : 'Read what Mr. Harrow says, then click Next ▸.';
    fuss = Date.now() + 2500;
    box.classList.remove('fuss');
    void box.offsetWidth; // restart the shake
    box.classList.add('fuss');
    render();
  }
  const guard = (e) => {
    if (!alive || allowed(e.target)) return;
    if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return; // arrows, Tab and Escape still work
    e.preventDefault();
    e.stopPropagation();
    if (e.type !== 'pointerdown') complain();
  };
  for (const t of ['pointerdown', 'click', 'keydown']) root.addEventListener(t, guard, true);

  // keys: left and right arrows step through his words
  const onKey = (e) => {
    if (!alive || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
    if (e.target.closest?.('.hear-word,.hear-sentence')) return;
    if (e.key === 'ArrowLeft' && !back.disabled) { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight' && !next.hidden) { e.preventDefault(); go(1); }
  };
  document.addEventListener('keydown', onKey);
  // the page re-renders as the student works, so look again often: re-point the hand, and move on when they've done it
  const tick = setInterval(() => {
    if (!alive) return;
    const s = steps[i];
    if (s?.until && !fired.has(i) && s.until()) { fired.add(i); setTimeout(() => { if (alive && steps[i] === s) go(1); }, 450); }
    render();
  }, 200);
  function end() { stop(); onEnd?.(); }
  function stop() {
    window.MuseumAudio.stopVoice();
    alive = false;
    clearInterval(tick);
    document.removeEventListener('keydown', onKey);
    removeEventListener('resize', onResize);
    for (const t of ['pointerdown', 'click', 'keydown']) root.removeEventListener(t, guard, true);
    root.classList.remove('coached');
    box.remove();
    hand.remove();
  }
  render();
  next.focus({ preventScroll: true });
  return { stop, get step() { return i; } };
}

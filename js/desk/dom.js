export const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

export const button = (cls, text) => {
  const b = el('button', cls, text);
  b.type = 'button';
  return b;
};

// A check mark written with a fountain pen, on a folder tab whose paper holds the proof: drawn left to right the
// first time a key is seen, then just there (the desk rebuilds on every click, so the ink must not redraw each time).
const drawn = new Set();
const NS = 'http://www.w3.org/2000/svg';
export function tick(key, cls = '') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 34 30');
  svg.setAttribute('class', `inktick ${cls}${key && !drawn.has(key) ? ' draw' : ''}`);
  svg.setAttribute('aria-hidden', 'true');
  if (key) drawn.add(key);
  // the nib touches down (a little pool of ink), comes down to the corner, then a long, thinning upstroke
  const blot = document.createElementNS(NS, 'circle');
  blot.setAttribute('cx', '5'); blot.setAttribute('cy', '16'); blot.setAttribute('r', '2.6');
  const down = document.createElementNS(NS, 'path');
  down.setAttribute('d', 'M5 16 C8 18.5 10.5 22 12.5 26.5');
  down.setAttribute('pathLength', '1');
  down.setAttribute('class', 'down');
  const up = document.createElementNS(NS, 'path');
  up.setAttribute('d', 'M12.5 26.5 C16 17 22 9 31.5 3');
  up.setAttribute('pathLength', '1');
  up.setAttribute('class', 'up');
  svg.append(blot, down, up);
  return svg;
}

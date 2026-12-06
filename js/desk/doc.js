// One paper on the desk: the label (a typed archive tag), then the easy words, with tabs for the original words and
// the page scans. Ported from ../archive-desk/src/engine/doc.js and restyled for the 1910 office.
//
// renderDoc(p, opts) returns a fresh element. opts:
//   pointing   true while a task wants proof: every line can be clicked
//   selected   the key of the chosen line, or a list of keys (comparing two papers)
//   hide       label keys to show blank (the student is writing the label: task type `catalogue`)
//   stamp      { kind: 'primary'|'secondary', q: 'question 1', fresh } the ink on this paper for this task
//   version    which tab is open
//   zone       third hint: 'label' or a paragraph number to outline
//   onPoint(key), onVersion(v)
import { el, button } from './dom.js';

const TAB = {
  plain: 'Easy words',
  orig: 'His own words',
  en: 'English, 1878',
  fr: 'French, 1613',
  page: (src) => (src.look === 'map' ? 'The map' : src.pages?.length > 1 ? 'The 1613 pages' : 'The 1613 page'),
};

export function versionsOf(src) {
  const v = ['plain'];
  if (src.pages?.length && src.pageFirst) v.unshift('page');
  if (src.orig) v.push('orig');
  if (src.en) v.push('en');
  if (src.fr) v.push('fr');
  if (src.pages?.length && !src.pageFirst) v.push('page');
  return v;
}

function line(span, opts, tag = 'span') {
  const s = el(tag, 'line', span.text);
  s.dataset.key = span.key;
  if (opts.pointing) {
    s.classList.add('pointable');
    s.tabIndex = 0;
    s.setAttribute('role', 'button');
    s.title = 'Use this line as your proof';
    s.addEventListener('click', () => opts.onPoint?.(span.key));
    s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.onPoint?.(span.key); } });
  }
  if ([].concat(opts.selected).includes(span.key)) {
    s.classList.add('chosen');
    s.setAttribute('aria-pressed', 'true');
  }
  return s;
}

export function renderDoc(p, opts = {}) {
  const src = p.src;
  const versions = versionsOf(src);
  const version = versions.includes(opts.version) ? opts.version : versions[0];
  const sheet = el('article', `sheet look-${src.look}${opts.pointing ? ' pointing' : ''}${opts.stamp ? ' stamped' : ''}`);

  sheet.append(el('h2', 'sheet-title', src.title));

  // the label: who made it, when, what it is. Always pointable, whatever tab is open.
  const label = el('dl', `tag${opts.zone === 'label' ? ' zone' : ''}`);
  for (const m of p.meta) {
    const row = el('div', 'tag-row');
    row.append(el('dt', null, m.label));
    const dd = el('dd');
    if (opts.hide?.includes(m.k)) dd.append(el('span', 'blank', '?  You write this line.'));
    else dd.append(line(m, opts));
    row.append(dd);
    label.append(row);
  }
  sheet.append(label);

  // while proof is wanted, a pencil note says so (lines also get a faint underline: they look clickable before a hover)
  const hasMapSpots = version === 'page' && src.pages?.some((pg) => pg.spots?.length);
  if (opts.pointing) {
    const note = el('p', 'pencil');
    if (version === 'plain') note.append('✎ Click any line, in the label or the words below, to use it as your proof.');
    else if (hasMapSpots) {
      const back = button('linkish', 'Easy words');
      back.onclick = () => opts.onVersion?.('plain');
      note.append('✎ Sweep the magnifying glass over the map and click a lettered landmark as your proof, or switch to ', back, '.');
    } else {
      const back = button('linkish', 'Easy words');
      back.onclick = () => opts.onVersion?.('plain');
      note.append('✎ To use a line of the text as proof, go back to ', back, '. The label works from any tab.');
    }
    sheet.append(note);
  }

  // the versions of the paper, as one switch: "Read it in: Easy words · His own words · The 1613 page"
  if (versions.length > 1) {
    const row = el('div', 'readin');
    row.append(el('span', 'readin-label', 'Read it in:'));
    const tabs = el('div', 'tabs');
    row.append(tabs);
    tabs.setAttribute('role', 'tablist');
    for (const v of versions) {
      // a paper can name its own tabs (src.tabs), e.g. { orig: 'In English, 1902' }
      const name = src.tabs?.[v] || (typeof TAB[v] === 'function' ? TAB[v](src) : TAB[v]);
      const b = button(`tab${v === version ? ' on' : ''}`, name);
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', v === version);
      b.dataset.v = v;
      b.onclick = () => opts.onVersion?.(v);
      tabs.append(b);
    }
    sheet.append(row);
  }

  const body = el('div', `body v-${version}`);
  if (version === 'plain') {
    p.paras.forEach((para, i) => {
      const pe = el('p', opts.zone === i + 1 ? 'zone' : null);
      pe.dataset.n = i + 1;
      para.forEach((s, j) => { if (j) pe.append(' '); pe.append(line(s, opts)); });
      body.append(pe);
    });
  } else if (version === 'page') {
    const chosen = [].concat(opts.selected).filter(Boolean);
    for (const pg of src.pages) {
      const fig = el('figure', `scan${pg.spots?.length ? ' scan-map' : ''}`);
      const wrap = el('div', 'scan-wrap');
      const img = el('img');
      img.src = pg.src;
      img.alt = `${src.title}: ${pg.label}`;
      img.loading = 'lazy';
      wrap.append(img);
      for (const [a, b] of pg.marks || []) {
        const band = el('div', 'band');
        band.style.top = `${a}%`;
        band.style.height = `${b - a}%`;
        wrap.append(band);
      }
      if (pg.spots?.length) {
        // Brass magnifying glass + clickable landmarks on the real 1613 engraving
        let lensOn = true;
        const bar = el('div', 'map-bar');
        const toggle = button('map-toggle on', '🔍 Magnifying glass: On');
        toggle.setAttribute('aria-pressed', 'true');
        const tip = el('span', 'map-hint', 'Move over the engraving to inspect details; click a lettered spot.');
        bar.append(toggle, tip);
        fig.append(bar);

        const glass = el('div', 'map-glass');
        glass.hidden = true;
        glass.style.backgroundImage = `url("${pg.src}")`;
        wrap.append(glass);

        const noteEl = el('p', 'map-note');
        noteEl.setAttribute('aria-live', 'polite');

        const moveGlass = (e) => {
          if (!lensOn) { glass.hidden = true; return; }
          const r = img.getBoundingClientRect();
          if (!r.width || !r.height) return;
          const x = e.clientX - r.left, y = e.clientY - r.top;
          if (x < 0 || y < 0 || x > r.width || y > r.height) { glass.hidden = true; return; }
          const zoom = 2.25;
          const bw = r.width * zoom, bh = r.height * zoom;
          const rad = glass.offsetWidth / 2 || 82;
          glass.hidden = false;
          glass.style.left = `${x}px`;
          glass.style.top = `${y}px`;
          glass.style.backgroundSize = `${bw}px ${bh}px`;
          glass.style.backgroundPosition = `${rad - x * zoom}px ${rad - y * zoom}px`;
        };
        wrap.addEventListener('pointermove', moveGlass);
        wrap.addEventListener('pointerdown', moveGlass);
        wrap.addEventListener('pointerleave', () => { glass.hidden = true; });
        toggle.onclick = () => {
          lensOn = !lensOn;
          toggle.classList.toggle('on', lensOn);
          toggle.setAttribute('aria-pressed', String(lensOn));
          toggle.textContent = lensOn ? '🔍 Magnifying glass: On' : '🔍 Magnifying glass: Off';
          if (!lensOn) glass.hidden = true;
        };

        for (const sp of pg.spots) {
          const hit = chosen.includes(sp.key);
          const b = button(`map-spot${hit ? ' chosen' : ''}${opts.pointing ? ' pointable' : ''}`, sp.id === 'depths' ? '10' : sp.id);
          b.style.left = `${sp.x}%`;
          b.style.top = `${sp.y}%`;
          b.title = sp.label;
          b.setAttribute('aria-label', `${sp.label}${opts.pointing ? ' — use as proof' : ''}`);
          if (hit) b.setAttribute('aria-pressed', 'true');
          b.addEventListener('pointerenter', () => { noteEl.textContent = sp.note; });
          b.addEventListener('focus', () => { noteEl.textContent = sp.note; });
          b.onclick = (e) => {
            e.stopPropagation();
            noteEl.textContent = sp.note;
            window.MuseumAudio?.play?.('page', 0.18);
            if (opts.pointing && sp.key) opts.onPoint?.(sp.key);
          };
          wrap.append(b);
        }
        fig.append(wrap, noteEl, el('figcaption', null, pg.label + ' · 1613 copperplate engraving'));
      } else {
        fig.append(wrap, el('figcaption', null, pg.label + (pg.marks?.length ? ' · the shaded bands mark the passage' : '')));
      }
      body.append(fig);
    }
  } else {
    for (const par of src[version]) body.append(el('p', 'orig', par));
  }
  sheet.append(body);

  const foot = el('footer', 'credit');
  foot.append(src.credit || '');
  if (src.link) {
    foot.append(' ');
    const a = el('a', null, 'See the original');
    a.href = src.link;
    a.target = '_blank';
    a.rel = 'noopener';
    foot.append(a);
  }
  sheet.append(foot);

  if (opts.stamp) {
    const ink = el('div', `ink ink-${opts.stamp.kind}${opts.stamp.fresh ? ' fresh' : ''}`);
    ink.append(el('b', null, opts.stamp.kind === 'primary' ? 'PRIMARY' : 'SECONDARY'), el('small', null, `for ${opts.stamp.q}`));
    sheet.append(ink);
  }
  return sheet;
}

// Read-aloud help, two ways (user, 2026-12-05: the ▶ in front of every paragraph and choice changed the dialogue box
// and was too much to look at):
// - attach(root, speaker): every word in the paragraph becomes a button that says it. The words look like plain text
//   until the pointer or keyboard reaches them. Emphasis, punctuation and the wording survive.
// - listen(getText, speaker): ONE small "Listen" button for a whole box (a dialogue line with its card and choices,
//   Mr. Harrow's bubble, a catalogue card). It says "Stop" while the voice is talking (the `museum:voice` event from
//   js/audio.js), so it also shows when a line is being read by itself.
// Miss Lyle's picture books still put a ▶ before each paragraph: attach(root, speaker, { play: true }).
// Every control carries the class `hear-sentence` or `hear-word`, because the world's and the coach's key handlers
// leave Enter, Space, E and the arrows to them.
(() => {
  const words = /[\p{L}\p{M}\p{N}]+(?:[’'‑-][\p{L}\p{M}\p{N}]+)*/gu;
  const help = 'Listen (L) reads this aloud. Click any word to hear just that word.';
  let speaking = false;
  const buttons = new Set();

  function attach(root, speaker, { play = false } = {}) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const text = root.textContent.trim();
    if (!text) return;
    const list = [];
    function word(label) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hear-word';
      b.textContent = label;
      b.tabIndex = list.length ? -1 : 0;
      list.push(b);
      b.onkeydown = event => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        event.preventDefault();
        event.stopPropagation();
        const target = list[list.indexOf(b) + step];
        if (target) { b.tabIndex = -1; target.tabIndex = 0; target.focus(); }
      };
      b.onfocus = () => {
        for (const other of list) other.tabIndex = other === b ? 0 : -1;
      };
      b.onclick = event => {
        event.stopPropagation();
        window.MuseumAudio.speak(speaker, label, { requested: true });
      };
      return b;
    }
    for (const node of nodes) {
      const value = node.data;
      const fragment = document.createDocumentFragment();
      let i = 0;
      for (const match of value.matchAll(words)) {
        fragment.append(value.slice(i, match.index), word(match[0]));
        i = match.index + match[0].length;
      }
      fragment.append(value.slice(i));
      node.replaceWith(fragment);
    }
    if (play) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hear-sentence hear-para';
      b.textContent = '▶';
      b.setAttribute('aria-label', 'Read aloud: ' + text);
      b.title = 'Read this aloud';
      b.onclick = event => {
        event.stopPropagation();
        window.MuseumAudio.speak(speaker, text, { requested: true });
      };
      root.prepend(b);
    }
  }

  // a speaker, drawn in two strokes: the box and the horn, then the sound waves (hidden while it is a Stop button)
  const icon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="horn" d="M3 7.5h3l4.5-3.5v12L6 12.5H3z"/>'
    + '<path class="waves" d="M13.5 7.2a4 4 0 0 1 0 5.6M15.8 5a7 7 0 0 1 0 10"/><rect class="stopsq" x="12.5" y="7" width="6" height="6" rx="1"/></svg>';

  function show(b) {
    b.classList.toggle('on', speaking);
    b.setAttribute('aria-pressed', String(speaking));
    b.querySelector('.listen-word').textContent = speaking ? 'Stop' : 'Listen';
  }

  // getText() is asked each time, so the button always reads what the box shows now
  function listen(getText, speaker) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'listen hear-sentence';
    b.title = help;
    b.setAttribute('aria-keyshortcuts', 'L');
    b.innerHTML = icon + '<span class="listen-word">Listen</span>';
    b.onclick = event => {
      event.stopPropagation();
      if (speaking) return window.MuseumAudio.stopVoice();
      const who = typeof speaker === 'function' ? speaker() : speaker;
      window.MuseumAudio.speak(who, getText(), { requested: true });
    };
    buttons.add(b);
    show(b);
    return b;
  }

  window.addEventListener('museum:voice', event => {
    speaking = !!event.detail?.on;
    for (const b of buttons) show(b);
  });

  // the text of a box for Listen: its paragraphs in order, without the ▶ marks
  // (innerText keeps the line breaks between a card's heading and its words; a line with no stop of its own gets one,
  // so PRIMARY is said as a heading, not run into the next sentence)
  function textOf(...roots) {
    return roots.filter(r => r && !r.hidden).flatMap(r => (r.innerText || r.textContent).replace(/▶/g, '').split(/\n+/))
      .map(line => line.replace(/\s+/g, ' ').trim()).filter(Boolean)
      .map(line => /[.!?:;,…’”"')]$/.test(line) ? line : line + '.').join(' ');
  }

  window.ReadAloud = { attach, listen, textOf, help };
})();

// Enhance a paragraph in place so emphasis, punctuation and the original wording survive: every word becomes a button
// that says it, and ONE ▶ at the start reads the whole paragraph (user, 2026-11-28: a ▶ after every sentence was too
// much to look at). The ▶ keeps the class `hear-sentence` too, because the world's and the coach's key handlers
// look for it.
(() => {
  const words = /[\p{L}\p{M}\p{N}]+(?:[’'‑-][\p{L}\p{M}\p{N}]+)*/gu;
  const help = 'Select a word to hear it. Use ▶ to hear the whole paragraph.';

  function attach(root, speaker) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const text = root.textContent.trim();
    if (!text) return;
    const buttons = [];
    function control(label, spoken, kind) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = kind === 'paragraph' ? 'hear-sentence hear-para' : 'hear-word';
      b.textContent = label;
      if (kind === 'paragraph') {
        b.setAttribute('aria-label', 'Read aloud: ' + spoken);
        b.title = 'Read this aloud';
      } else {
        b.tabIndex = buttons.length ? -1 : 0;
        buttons.push(b);
        b.onkeydown = event => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
          if (!step) return;
          event.preventDefault();
          event.stopPropagation();
          const target = buttons[buttons.indexOf(b) + step];
          if (target) { b.tabIndex = -1; target.tabIndex = 0; target.focus(); }
        };
        b.onfocus = () => {
          for (const word of buttons) word.tabIndex = word === b ? 0 : -1;
        };
      }
      b.onclick = event => {
        event.stopPropagation();
        window.MuseumAudio.speak(speaker, spoken, { requested: true });
      };
      return b;
    }
    for (const node of nodes) {
      const value = node.data;
      const fragment = document.createDocumentFragment();
      let i = 0;
      for (const word of value.matchAll(words)) {
        fragment.append(value.slice(i, word.index), control(word[0], word[0], 'word'));
        i = word.index + word[0].length;
      }
      fragment.append(value.slice(i));
      node.replaceWith(fragment);
    }
    root.prepend(control('▶', text, 'paragraph'));
  }
  window.ReadAloud = { attach, help };
})();

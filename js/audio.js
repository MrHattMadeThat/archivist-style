// Mixer and physically modelled samples adapted from Props Not Included.
(() => {
  const key = 'archivist:audio-v1';
  const levels = { master: 0.85, music: 0.7, effects: 0.85, voices: 0.9 };
  const muted = { voices: false }; // a switch of its own, so turning voices back on restores the slider's level
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const bus of Object.keys(levels)) {
      if (Number.isFinite(saved?.[bus])) levels[bus] = Math.max(0, Math.min(1, saved[bus]));
    }
    for (const bus of Object.keys(muted)) muted[bus] = saved?.muted?.[bus] === true;
  } catch {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify({ ...levels, muted })); } catch {} };
  const busLevel = bus => levels[bus] ** 2;

  let context, scene = '', revision = 0;
  const buses = {}, buffers = new Map(), loops = new Map();
  // sounds rendered by scripts/render_audio.mjs; footsteps and hooves come in four takes each
  const effects = ['wood', 'stone', 'hoof'].flatMap(n => [0, 1, 2, 3].map(i => n + '_' + i))
    .concat(['creak', 'whoosh', 'page', 'nib', 'stamp', 'box', 'title_phrase']);
  function load(name) {
    if (!buffers.has(name)) {
      buffers.set(name, fetch('audio/' + name + '.wav')
        .then(response => {
          if (!response.ok) throw Error(response.status);
          return response.arrayBuffer();
        })
        .then(bytes => context.decodeAudioData(bytes))
        .catch(() => { buffers.delete(name); return null; }));
    }
    return buffers.get(name);
  }

  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!context) {
      context = new Audio();
      for (const bus of Object.keys(levels)) {
        buses[bus] = context.createGain();
        buses[bus].gain.value = busLevel(bus);
        buses[bus].connect(bus === 'master' ? context.destination : buses.master);
      }
      for (const name of effects) load(name);
      mix();
    }
    if (context.state !== 'running') context.resume().catch(() => {});
  }
  for (const event of ['click', 'keydown']) window.addEventListener(event, unlock, true);

  function source(buffer, bus, volume, rate, loop, at = 0) {
    const node = context.createBufferSource(), gain = context.createGain();
    node.buffer = buffer;
    node.playbackRate.value = rate;
    node.loop = loop;
    gain.gain.value = volume;
    node.connect(gain).connect(buses[bus]);
    node.onended = () => { node.disconnect(); gain.disconnect(); };
    if (loop) {
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(volume, context.currentTime + 0.45);
    }
    node.start(at);
    return { node, gain };
  }

  const scores = ['street', 'train', 'entrance', 'gesner', 'fossils', 'birds', 'office', 'stacks', 'bench_keys', 'nickel_piano', 'nickel_agitato'];
  // an overlay can choose the music itself (the Nickel's pianist, js/desk/film.js): it wins over the area's score
  let override = '';
  const cast = {
    narrator:  { f0: 147, rate: 1.02, female: 0.45, child: 0,    breathiness: 0.20, tension: 0.43 },
    conductor: { f0: 125, rate: 1.12, female: 0.05, child: 0,    breathiness: 0.08, tension: 0.68 },
    harrow:    { f0: 102, rate: 0.97, female: 0.03, child: 0,    breathiness: 0.18, tension: 0.46 },
    lyle:      { f0: 210, rate: 0.94, female: 0.95, child: 0,    breathiness: 0.20, tension: 0.46 }, // reads her picture books, slowly
    attendant: { f0: 190, rate: 1.04, female: 0.95, child: 0,    breathiness: 0.17, tension: 0.52 },
    gage:      { f0: 138, rate: 1.16, female: 0.05, child: 0,    breathiness: 0.09, tension: 0.72 }, // brisk, theatrical pill salesman
    hanlon:    { f0: 184, rate: 1.01, female: 0.92, child: 0,    breathiness: 0.19, tension: 0.48 }, // warm, brisk landlady
    cabman:    { f0: 108, rate: 0.96, female: 0.02, child: 0,    breathiness: 0.24, tension: 0.58 }, // gruff Saint John cabbie
    tom:       { f0: 245, rate: 1.09, female: 0.35, child: 0.72, breathiness: 0.12, tension: 0.56 }, // eager schoolboy
    newsboy:   { f0: 255, rate: 1.18, female: 0.30, child: 0.68, breathiness: 0.10, tension: 0.65 }, // bright street boy
    rowe:      { f0: 94,  rate: 0.95, female: 0.02, child: 0,    breathiness: 0.22, tension: 0.60 }, // weathered sea captain
    keeper:    { f0: 112, rate: 0.94, female: 0.04, child: 0,    breathiness: 0.26, tension: 0.44 }, // fussy cellar collections keeper
    ticket:    { f0: 175, rate: 1.08, female: 0.70, child: 0,    breathiness: 0.14, tension: 0.54 },
    usher:     { f0: 132, rate: 1.00, female: 0.10, child: 0,    breathiness: 0.18, tension: 0.48 },
    folk:      { f0: 162, rate: 1.05, female: 0.55, child: 0,    breathiness: 0.16, tension: 0.52 },
    you:       { f0: 156, rate: 1.09, female: 0.49, child: 0,    breathiness: 0.14, tension: 0.50 }
  };
  let dialogue;

  function stopVoice() {
    dialogue?.stop();
  }

  function speak(who, text, { requested = false } = {}) {
    if (!context || !levels.voices || (muted.voices && !requested) || !text || document.hidden) {
      stopVoice();
      return;
    }
    dialogue ??= window.GameSoundDialogue?.createPlayer({
      context, destination: buses.voices, volume: 1.6, readAloud: true,
      // the Listen buttons (js/read-aloud.js) show Stop while the voice talks
      onState: on => window.dispatchEvent(new CustomEvent('museum:voice', { detail: { on } })),
      onError: error => console.warn('Dialogue synthesis failed', error)
    });
    const { f0, rate, female, child = 0, breathiness, tension } = Object.hasOwn(cast, who) ? cast[who] : cast.you;
    dialogue?.speak(text, {
      f0, rate, body: { female, child }, source: { breathiness, tension }
    });
  }

  function mix() {
    const current = ++revision;
    if (!context) return;
    const active = scene && !document.hidden;
    buses.master.gain.setTargetAtTime(active ? levels.master ** 2 : 0, context.currentTime, 0.015);
    if (!active) stopVoice();
    const score = override || (scene === 'desk' ? 'bench_keys' : scene);
    const beds = ['rail_wheels', 'street_air', 'cellar_air'];
    const bed = override ? null : scene === 'train' ? 'rail_wheels' : scene === 'street' ? 'street_air' : scene === 'stacks' ? 'cellar_air' : null;
    for (const name of [...beds, ...scores]) {
      const ambience = beds.includes(name);
      const wanted = ambience ? name === bed : name === score;
      const bus = ambience ? 'effects' : 'music';
      const volume = name === 'street_air' ? 0.34 : name === 'cellar_air' ? 0.28 : ambience ? 0.27 : 0.48;
      if (active && wanted && !loops.has(name)) {
        load(name).then(buffer => {
          if (buffer && current === revision) loops.set(name, source(buffer, bus, volume, 1, true));
        });
      } else if ((!active || !wanted) && loops.has(name)) {
        const { node, gain } = loops.get(name);
        const now = context.currentTime;
        const level = gain.gain.value;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(level, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.35);
        node.stop(now + 0.35);
        loops.delete(name);
      }
    }
  }
  document.addEventListener('visibilitychange', mix);

  for (const slider of document.querySelectorAll('[data-audio-bus]')) {
    const bus = slider.dataset.audioBus;
    slider.value = levels[bus] * 100;
    slider.oninput = () => {
      levels[bus] = Number(slider.value) / 100;
      if (context) {
        if (bus === 'master') mix();
        else buses[bus].gain.setTargetAtTime(busLevel(bus), context.currentTime, 0.015);
      }
      save();
    };
  }
  // The switch controls automatic narration. Students can still request speech at the chosen volume.
  const switches = [...document.querySelectorAll('[data-audio-on]')];
  function setOn(bus, on) {
    muted[bus] = !on;
    for (const box of switches) if (box.dataset.audioOn === bus) box.checked = on;
    if (bus === 'voices' && !on) stopVoice();
    if (context) buses[bus].gain.setTargetAtTime(busLevel(bus), context.currentTime, 0.015);
    save();
  }
  for (const box of switches) box.onchange = () => setOn(box.dataset.audioOn, box.checked);
  for (const bus of Object.keys(muted)) setOn(bus, !muted[bus]);

  // a loop held at a level that follows the game (the cab's wheels with its speed); level 0 lets it go
  const driven = new Map();
  function drive(name, level) {
    if (!context || context.state !== 'running') return;
    const now = context.currentTime, held = driven.get(name);
    if (level > 0.001 && scene && !document.hidden) {
      if (!held) {
        const entry = { level, node: null };
        driven.set(name, entry);
        load(name).then(buffer => {
          if (!buffer || driven.get(name) !== entry) return;
          entry.node = source(buffer, 'effects', entry.level, 1, true);
        });
      } else if (Math.abs(held.level - level) > 0.005) {
        held.level = level;
        if (held.node) { held.node.gain.gain.cancelScheduledValues(now); held.node.gain.gain.setTargetAtTime(level, now, 0.08); }
      }
    } else if (held) {
      driven.delete(name);
      if (held.node) {
        held.node.gain.gain.cancelScheduledValues(now);
        held.node.gain.gain.setTargetAtTime(0, now, 0.08);
        held.node.node.stop(now + 0.6);
      }
    }
  }

  window.MuseumAudio = {
    speak, stopVoice, drive,
    // music('nickel_piano') plays that score instead of the area's until music('') (or music(null)) gives it back
    music(name) {
      if ((name || '') !== override) { override = name || ''; mix(); }
    },
    scene(next) {
      if (scene !== next) { scene = next; mix(); }
    },
    async play(name, volume = 0.4, rate = 1) {
      if (!context || context.state !== 'running' || !scene || document.hidden) return;
      const current = revision;
      const buffer = await load(name);
      if (buffer && current === revision) source(buffer, name === 'title_phrase' ? 'music' : 'effects', volume, rate, false);
    }
  };
})();

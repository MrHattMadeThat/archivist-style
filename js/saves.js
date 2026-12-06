'use strict';
window.ArchivistSaves = (() => {
  const slots = [1, 2, 3];
  const format = 'archivist-save';
  const legacyKey = 'archivist:save-v1';
  const slotKey = slot => `archivist:slot-${slot}`;
  const newGame = () => ({ v: 1, stage: 'arrive', have: [], carrying: [], desk: {}, clips: [], flags: {}, curios: [] });
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

  // stages that no longer exist, and where such a save picks up now
  // 2026-12-04: case 1 became patrons 2 and 3; later that day day 2 was cut to one patron (Tom), so a save anywhere in
  // Mr. Fiske's visit goes on to filing Tom's papers. Captain Rowe moved to the start of chapter 3, so his stages are
  // real again: a save in them from BEFORE chapter 2 is finished (`beforeChapter3`) is an old day-2 save, and goes on
  // to filing too. Rowe's visit comes back in chapter 3.
  const visit = p => ['ask', 'fetch', 'desk', 'answer'].map(k => p + k);
  const STAGE_NOW = Object.fromEntries(['case1', ...visit('p2')].map(st => [st, 'file1']));
  // 'mott' is only a moment (the comet night's end, in Mr. Harrow's office: js/story.js) and not a real stage; a file saved
  // in it picks up at the fetch that follows (found 2026-12-06: it made the file unreadable).
  STAGE_NOW.mott = 'fetch4';
  const C4_TASKS = 7; // case c4 (chapter 2) in js/desk/cases.js
  const beforeChapter3 = desk => !(record(desk?.c4) && desk.c4.task >= C4_TASKS);
  const stageNow = game => STAGE_NOW[game.stage] ||
    (visit('p3').includes(game.stage) && beforeChapter3(game.desk) ? 'file1' : game.stage);

  function validate(game) {
    const stage = record(game) && stageNow(game);
    if (!record(game) || game.v !== 1 || typeof stage !== 'string' || !Object.hasOwn(window.STORY.stages, stage))
      throw new Error('This file is not a save from The Bottom Shelf.');

    const { have = [], carrying = [], opening, readPaper } = game;
    const desk = migrateOnePatron(migratePatrons(migrateDesk(game.desk ?? {}), game.stage), stage);
    const activities = window.Activities;
    const validIds = (ids, data) => Array.isArray(ids) && ids.every(id =>
      typeof id === 'string' && (data ? Object.hasOwn(data, id) : /^[\w-]+$/.test(id)));
    const validDesk = record(desk) && Object.entries(desk).every(([id, progress]) => {
      const storyCase = activities?.caseById(id);
      if (!/^[cp]\d+$/.test(id) || (activities && !storyCase) || !record(progress)) return false;
      if (!Object.keys(progress).length) return true;
      return Number.isInteger(progress.task) && progress.task >= 0 &&
        (!storyCase || progress.task <= storyCase.tasks.length) &&
        (progress.coachStep === undefined || (Number.isInteger(progress.coachStep) && progress.coachStep >= 0)) &&
        record(progress.results) && Object.values(progress.results).every(result =>
          record(result) && (result.proof == null || typeof result.proof === 'string' ||
            (Array.isArray(result.proof) && result.proof.every(key => key == null || typeof key === 'string'))) &&
          (result.wrong == null || Array.isArray(result.wrong))) &&
        record(progress.marked) && Object.values(progress.marked).every(Array.isArray);
    });
    if (!validIds(have, activities?.BOXES) || !validIds(carrying, activities?.SOURCES) || !validDesk ||
        [opening, readPaper].some(flag => flag !== undefined && typeof flag !== 'boolean'))
      throw new Error('This save file has progress the game can’t read.');

    // a save moved on past a visit that is gone holds no boxes for it
    // where the Archivist's things are (the HANDS system in world.js): in a hand, on his head, or set down somewhere.
    // Lenient: anything unreadable is dropped and that thing goes back to where it starts.
    const items = {};
    if (record(game.items)) for (const [id, at] of Object.entries(game.items)) {
      if (!/^[\w-]+$/.test(id) || !record(at)) continue;
      if (at.hand === 'L' || at.hand === 'R' || at.head === true || at.worn === true) items[id] = at.head ? { head: true } : at.worn ? { worn: true } : { hand: at.hand };
      else if (typeof at.area === 'string' && Array.isArray(at.pos) && at.pos.length === 3 && at.pos.every(Number.isFinite))
        items[id] = { area: at.area, pos: at.pos, ...(typeof at.place === 'string' ? { place: at.place } : {}) };
    }
    // newspaper clippings you kept (e.g. 'blake') and story flags (e.g. gage: the pill seller answered). Added
    // 2026-12-06 (docs/POLISH_PLAN.md, pass 1). Lenient like items: older saves have neither, and anything unreadable is dropped.
    const clips = Array.isArray(game.clips) ? [...new Set(game.clips.filter(c => typeof c === 'string' && /^[\w-]+$/.test(c)))] : [];
    const flags = {};
    if (record(game.flags)) for (const [k, v] of Object.entries(game.flags)) if (/^[\w-]+$/.test(k) && typeof v === 'boolean') flags[k] = v;
    const curios = Array.isArray(game.curios) ? [...new Set(game.curios.filter(c => typeof c === 'string' && /^[\w-]+$/.test(c)))] : [];
    return { ...newGame(), stage, have: stage === game.stage ? have : [], carrying, desk, opening, readPaper, items, clips, flags, curios };
  }

  // 2026-12-04 (docs/PATRONS.md): Champlain's cider stamp moved out of case 1 into Tom's visit (p1). In a save made
  // before that, c1's task 1 is the cider stamp. Give that stamp (and the question) to p1, already finished, and
  // shift the rest of c1 down by one, so its place and its proofs still line up.
  function migrateDesk(desk) {
    const c1 = desk?.c1;
    if (!record(desk) || desk.p1 || !record(c1) || !record(c1.results) || !Number.isInteger(c1.task)) return desk;
    const old = c1.results[1];
    if (!(c1.task >= 2 || (record(old) && String(old.proof || '').startsWith('ch-cider')))) return desk;
    const results = {};
    for (const [k, r] of Object.entries(c1.results)) { const i = Number(k); if (i === 0) results[0] = r; else if (i >= 2) results[i - 1] = r; }
    const p1 = { task: 3, results: { 0: c1.results[0] || { proof: null, grade: 'gold' } }, marked: c1.marked || {}, introSeen: true };
    if (record(old)) p1.results[1] = old;
    return { ...desk, p1, c1: { ...c1, task: c1.task >= 2 ? c1.task - 1 : c1.task, results } };
  }

  // 2026-12-04, later: case 1 (readq, Parkman stamp, map question) became patrons 2 (Mr. Fiske: Parkman) and 3
  // (Captain Rowe: the map), and Miss Lyle's case 2 lost its "where did Parkman get his facts?" question to patron 2.
  // A finished case 1 becomes two finished patrons (their proofs stay in the notebook); one half done is dropped
  // (STAGE_NOW sends that save back to patron 2). Case 2's results shift down past the question that left.
  function migratePatrons(desk, oldStage) {
    if (!record(desk)) return desk;
    const out = { ...desk };
    const c1 = out.c1;
    delete out.c1;
    if (record(c1) && record(c1.results) && oldStage !== 'case1' && !out.p2 && !out.p3) {
      const r = c1.results, base = { marked: c1.marked || {}, introSeen: true };
      out.p2 = { ...base, task: 3, results: { 0: r[0] || { proof: null, grade: 'gold' }, ...(r[1] ? { 1: r[1] } : {}) } };
      out.p3 = { ...base, task: 3, results: { 0: r[0] || { proof: null, grade: 'gold' }, ...(r[2] ? { 1: r[2] } : {}) } };
    }
    const c2 = out.c2;
    // (case 2 as it is now opens readq, Parkman stamp: its task 1 proof is Parkman's, the old one's was the compare)
    const old2 = record(c2) && record(c2.results) && !String(keyOf(c2.results[1]?.proof)).startsWith('parkman') &&
      (Object.hasOwn(c2.results, '3') || c2.task === 4 || String(keyOf(c2.results[2]?.proof)).startsWith('parkman'));
    if (old2) {
      const r = c2.results, results = {};
      for (const [k, v] of Object.entries(r)) { const i = Number(k); if (i < 2) results[i] = v; else if (i > 2) results[i - 1] = v; }
      out.c2 = { ...c2, task: c2.task > 2 ? c2.task - 1 : c2.task, results };
      if (r[2] && record(out.p2) && !out.p2.results[2]) out.p2 = { ...out.p2, results: { ...out.p2.results, 2: r[2] } };
    }
    return out;
  }
  const keyOf = (proof) => (Array.isArray(proof) ? proof[0] : proof);

  // 2026-12-04, last: one patron a day. Mr. Fiske's visit (p2: readq, Parkman stamp, "where did Parkman get his facts?")
  // folded into Miss Lyle's case 2, right after its readq; Captain Rowe's (p3) moved to chapter 3, so a save that has
  // not reached his visit yet (its stage, already moved on, comes before p3ask) drops what was done with him on day 2. Case 2 grows from
  // (readq, compare, Ganong) to (readq, stamp, question, compare, Ganong): p2's answers move in at 1 and 2 (or, where p2
  // was never finished, stand-ins showing the proof, so a case 2 under way keeps its place); p2 and p3 go.
  function migrateOnePatron(desk, stage) {
    const order = Object.keys(window.STORY.stages);
    const oldRowe = record(desk) && desk.p3 && order.indexOf(stage) < order.indexOf('p3ask');
    if (!record(desk) || !(desk.p2 || oldRowe)) return desk;
    const out = { ...desk }, p2 = record(out.p2) && record(out.p2.results) ? out.p2 : null;
    delete out.p2; if (oldRowe) delete out.p3;
    const done = p2 && p2.task >= 3;
    const fiske = [1, 2].map((i, n) => (done && p2.results[i]) ||
      { proof: n ? 'parkman#showed all of this in plans' : 'parkman@when', grade: 'gold', shown: true });
    const c2 = out.c2;
    if (record(c2) && record(c2.results) && Number.isInteger(c2.task) && c2.task > 0) {
      const results = {};
      for (const [k, v] of Object.entries(c2.results)) { const i = Number(k); results[i === 0 ? 0 : i + 2] = v; }
      out.c2 = { ...c2, task: c2.task + 2, results: { ...results, 1: fiske[0], 2: fiske[1] } };
    } else if (done && !record(c2)) {
      out.c2 = { task: 3, results: { 0: p2.results[0] || { proof: null, grade: 'gold' }, 1: fiske[0], 2: fiske[1] }, marked: p2.marked || {} };
    }
    return out;
  }

  function storedFile(slot) {
    const stored = localStorage.getItem(slotKey(slot));
    const legacy = stored === null && slot === 1;
    const raw = legacy ? localStorage.getItem(legacyKey) : stored;
    return { raw, legacy };
  }

  function read(slot) {
    const { raw, legacy } = storedFile(slot);
    if (raw === null) return { raw, entry: null };
    try {
      const entry = legacy ? { game: validate(JSON.parse(raw)), savedAt: null } : parse(raw);
      return { raw, entry };
    } catch {
      return { raw, entry: null };
    }
  }

  function parse(raw) {
    const entry = JSON.parse(raw);
    if (!record(entry) || entry.format !== format || entry.version !== 1 ||
        (entry.savedAt !== null && (typeof entry.savedAt !== 'string' || !Number.isFinite(Date.parse(entry.savedAt)))))
      throw new Error('This file is not a save from The Bottom Shelf.');
    return { game: validate(entry.game), savedAt: entry.savedAt };
  }

  function serialize(game, savedAt) {
    return JSON.stringify({ format, version: 1, savedAt, game });
  }

  function write(slot, game, expected) {
    if (storedFile(slot).raw !== expected)
      throw new Error('This file changed in another tab. Return to the main menu to see the current save.');
    const raw = serialize(game, new Date().toISOString());
    localStorage.setItem(slotKey(slot), raw);
    return raw;
  }

  function download(slot, { game, savedAt }) {
    const url = URL.createObjectURL(new Blob([serialize(game, savedAt)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `the-bottom-shelf-file-${slot}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // The file played last, for Continue on the title screen.
  const lastKey = 'archivist:last-file';
  function lastUsed() {
    try { return Number(localStorage.getItem(lastKey)) || null; } catch { return null; }
  }
  function setLastUsed(slot) {
    try { localStorage.setItem(lastKey, String(slot)); } catch { /* Continue falls back to the newest save */ }
  }

  return { slots, newGame, read, parse, write, download, lastUsed, setLastUsed };
})();

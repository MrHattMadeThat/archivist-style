'use strict';
window.ArchivistSaves = (() => {
  const slots = [1, 2, 3];
  const format = 'archivist-save';
  const legacyKey = 'archivist:save-v1';
  const slotKey = slot => `archivist:slot-${slot}`;
  const newGame = () => ({ v: 1, stage: 'arrive', have: [], carrying: [], desk: {} });
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

  function validate(game) {
    if (!record(game) || game.v !== 1 || typeof game.stage !== 'string' || !Object.hasOwn(window.STORY.stages, game.stage))
      throw new Error('This file is not a save from The Bottom Shelf.');

    const { have = [], carrying = [], opening, readPaper } = game;
    const desk = migrateDesk(game.desk ?? {});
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

    return { ...newGame(), stage: game.stage, have, carrying, desk, opening, readPaper };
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

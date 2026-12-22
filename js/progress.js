/* Moving progress between devices with a file: Export packs everything the learner has earned on this
   device, Import merges a file into it. The app has no server and no accounts, so the file is the only
   thing that travels. A merge never removes anything: the better score wins and marks are added up. */
window.DPS = window.DPS || {};

(function () {
  const APP = 'design-patterns-school';
  const FORMAT = 1; // raise it only when an older version of the app could no longer read the file
  const LAB = 'dps-lab-'; // + sprint id: the self-check boxes of a lab sprint, saved by js/labs.js
  const PASS = 0.8;
  const MAX_BYTES = 1e6; // a full export is about 30 KB

  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const entries = x => (isObj(x) ? Object.entries(x).filter(([id]) => /^[a-z0-9][a-z0-9-]*$/.test(id)) : []);
  const score = x => (typeof x === 'number' && x >= 0 && x <= 1 ? x : null);
  const own = (o, id) => (Object.hasOwn(o, id) ? o[id] : undefined);

  function labs() {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key.startsWith(LAB)) continue;
      try { out[key.slice(LAB.length)] = JSON.parse(localStorage.getItem(key)); } catch { /* unreadable: leave it out */ }
    }
    return out;
  }

  function pack(progress) {
    return JSON.stringify({ app: APP, format: FORMAT, version: DPS.appInfo.version, exported: new Date().toISOString(), progress, labs: labs() }, null, 1);
  }

  /* The content of a file, or an Error whose message can be shown to the learner. */
  function read(text) {
    let data;
    try { data = text.length <= MAX_BYTES ? JSON.parse(text) : null; } catch { data = null; }
    if (!isObj(data) || data.app !== APP || !isObj(data.progress)) throw new Error('This is not a progress file of Design Patterns School. Choose the file you got from Export progress.');
    if (!(data.format <= FORMAT)) throw new Error('This file comes from a newer version of the app. Go online, reload this page to update it, then import the file again.');
    return data;
  }

  /* Merges a file into `progress` (changed in place) and the lab boxes. Returns what was gained. */
  function merge(progress, data) {
    const gained = { completed: 0, better: 0, other: 0 };
    const from = data.progress;

    for (const [id, seen] of entries(from.visited)) if (seen && !own(progress.visited, id)) { progress.visited[id] = true; gained.other++; }

    // Quizzes, mixed tests and the rounds of "Which pattern fits?": { best, last, at }. The best is the higher one; last and at describe the latest attempt.
    for (const kind of ['quiz', 'tests', 'rounds']) for (const [id, theirs] of entries(from[kind])) {
      const best = isObj(theirs) ? score(theirs.best) : null;
      if (best === null) continue;
      const mine = own(progress[kind], id), had = mine ? mine.best : -1;
      const next = { ...mine, best: Math.max(had, best) };
      if (typeof theirs.at === 'number' && theirs.at > ((mine && mine.at) || 0) && score(theirs.last) !== null) { next.last = theirs.last; next.at = theirs.at; }
      progress[kind][id] = next;
      if (best > had) gained[kind === 'quiz' && best >= PASS && had < PASS ? 'completed' : 'better']++;
    }

    // Practice: the steps done on each page, { step number: true }.
    for (const [id, steps] of entries(from.practice)) for (const [n, on] of entries(steps)) {
      if (on !== true || (own(progress.practice, id) || {})[n]) continue;
      progress.practice[id] = { ...own(progress.practice, id), [n]: true };
      gained.other++;
    }

    for (const key of ['challenge', 'solidChallenge']) {
      const best = score(from[key]);
      if (best !== null && best > (progress[key] || 0)) { progress[key] = best; gained.better++; }
    }

    // "Continue" keeps pointing at the last page opened on this device, if there is one.
    if (!progress.last && typeof from.last === 'string') progress.last = from.last;

    for (const [id, boxes] of entries(data.labs)) {
      let mine = {};
      try { mine = JSON.parse(localStorage.getItem(LAB + id)) || {}; } catch { /* unreadable: start again */ }
      let added = 0;
      for (const [n, on] of entries(boxes)) if (on === true && !mine[n]) { mine[n] = true; added++; }
      if (added) { localStorage.setItem(LAB + id, JSON.stringify(mine)); gained.other += added; }
    }
    return gained;
  }

  function clearLabs() { for (const id of Object.keys(labs())) localStorage.removeItem(LAB + id); }

  DPS.transfer = { pack, read, merge, clearLabs };
})();

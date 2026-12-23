/* Loads the content of a page when it is opened, so that the first visit downloads only the app shell.
   index.html loads the shell; js/pages.js (generated) knows every page by name and says which file holds it.
   The service worker still saves every file in the background, so the whole app works offline. */
window.DPS = window.DPS || {};

(function () {
  /* Shared files, in the order they must run (names are paths under js/, without .js). */
  const AI_KITS = ['ai/ai-kit', 'ai/ai-space', 'ai/ai-l1kit', 'ai/ai-l2kit', 'ai/ai-l3kit', 'ai/ai-l4kit'];
  const Q_KITS = ['quantum/q-kit', 'quantum/q-l1kit', 'quantum/q-l2kit', 'quantum/q-l3kit', 'quantum/q-l4kit'];
  const DEPTH = { ai: 'ai/ai-mathkit', quantum: 'quantum/q-mathkit' }; // widgets of the optional "Under the hood" pages
  const PAGE = ['glossary', 'figures', 'umlkit', 'build', 'compare']; // used by every kind of page
  const SHARED = ['theory', 'challenges', 'help', ...PAGE, 'figures-micro', 'in-monolith', 'labs', 'labs/overview', ...AI_KITS, 'lesson-kit', ...Q_KITS, 'depth-kit', ...Object.values(DEPTH), 'without/diagrams', 'practice'];

  /* Kits build on the ones of the levels below: Level 2 needs kits 0, 1 and 2. */
  const kits = (section, level) => section === 'ai' ? AI_KITS.slice(0, level + 2)
    : section === 'quantum' ? [...AI_KITS.slice(0, 2), ...Q_KITS.slice(0, level + 1)] : [];

  function pageFiles(id) {
    const { section, src, without, practice } = DPS.pageFiles[id];
    const { group } = DPS.findCatalogEntry(id);
    const level = /^Level (\d)/.exec(group.name);
    return [...PAGE,
      ...(section === 'microservices' ? ['figures-micro', 'in-monolith'] : []),
      ...(section === 'labs' ? ['labs'] : []),
      ...(group.optional ? [...(section === 'quantum' ? kits(section, 0) : ['ai/ai-kit']), 'depth-kit', DEPTH[section]] : kits(section, level ? +level[1] : 0)),
      ...(DPS.depthLinks[id] ? ['depth-kit'] : []),
      ...(!['ai', 'quantum'].includes(section) && DPS.patterns[id].kind === 'lesson' ? ['ai/ai-kit', 'lesson-kit'] : []), // the lesson page and its tools
      src,
      ...(without ? ['without/' + id] : []),
      ...(without || section === 'solid' ? ['without/diagrams'] : []),
      ...(practice ? ['practice', 'practice/' + id] : [])];
  }
  const pagesOf = secId => Object.keys(DPS.pageFiles).filter(id => DPS.pageFiles[id].section === secId);

  /* The files behind a route, as returned by parse() in app.js. */
  function filesFor(r) {
    switch (r.view) {
      case 'pattern': return pageFiles(r.pattern);
      case 'test': return pagesOf(r.section).filter(id => !DPS.isOptional(id)).flatMap(pageFiles).filter(f => !f.startsWith('practice'));
      case 'section': return ['theory', 'figures', 'umlkit', ...(r.section === 'microservices' ? ['figures-micro'] : []), ...kits(r.section, 0), ...(r.section === 'ai' ? ['ai/ai-llm'] : []), ...(r.section === 'labs' ? ['labs/overview'] : [])];
      case 'challenge': return { solid: ['theory'], architectural: ['challenges'], microservices: ['challenges'] }[r.section] || [];
      case 'help': return ['help'];
      case 'about': return ['help', 'glossary'];
      case 'glossary': case 'index': return ['glossary'];
      default: return [];
    }
  }
  const everything = () => [...SHARED, ...Object.keys(DPS.pageFiles).flatMap(pageFiles)];

  const loading = {}; // file -> promise
  const loaded = new Set();
  const missing = files => [...new Set(files)].filter(f => !loaded.has(f));

  function script(file) {
    return loading[file] || (loading[file] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `js/${file}.js`;
      s.async = false; // download together, run in the order given
      s.onload = () => { loaded.add(file); resolve(); };
      s.onerror = () => { s.remove(); reject(new Error(`js/${file}.js could not be loaded`)); };
      document.head.append(s);
    }));
  }
  /* Resolves when all the files have run. After a failure it can be called again: the file that failed
     and the ones after it, which may have needed it, are loaded once more. */
  async function load(files) {
    const list = missing(files);
    const results = await Promise.allSettled(list.map(script));
    const bad = results.findIndex(x => x.status === 'rejected');
    if (bad >= 0) {
      for (const f of list.slice(bad)) { delete loading[f]; loaded.delete(f); }
      throw results[bad].reason;
    }
    if (DPS.addCompareDiagrams) DPS.addCompareDiagrams();
  }

  DPS.loader = { shared: SHARED, filesFor, everything, missing, load };
})();

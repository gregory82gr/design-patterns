/* Offline support: precache the whole app.
   App files (HTML/JS/CSS/manifest) are network-first, so an online visit always gets the
   latest deploy; the cache is the offline fallback. Icons and other static files are cache-first.
   Bump VERSION whenever you change any file so the precache is refreshed too. */
const VERSION = 'v3.15.0';
const CACHE = `dps-${VERSION}`;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/catalog.js',
  './js/theory.js',
  './js/glossary.js',
  './js/help.js',
  './js/figures.js',
  './js/umlkit.js',
  './js/build.js',
  './js/uml/uml-class.js',
  './js/uml/uml-sequence.js',
  './js/uml/uml-object.js',
  './js/uml/uml-package.js',
  './js/uml/uml-component.js',
  './js/uml/uml-composite.js',
  './js/uml/uml-deployment.js',
  './js/uml/uml-profile.js',
  './js/uml/uml-usecase.js',
  './js/uml/uml-activity.js',
  './js/uml/uml-state.js',
  './js/uml/uml-communication.js',
  './js/uml/uml-timing.js',
  './js/uml/uml-interaction-overview.js',
  './js/combos/combo-mvc.js',
  './js/combos/combo-tree-ops.js',
  './js/combos/combo-undo.js',
  './js/combos/combo-factories.js',
  './js/combos/combo-pipeline.js',
  './js/combos/combo-expressions.js',
  './js/combos/combo-state-flyweight.js',
  './js/combos/combo-event-bus.js',
  './js/combos/combo-builder-composite.js',
  './js/combos/combo-proxy-decorator.js',
  './js/labs.js',
  './js/labs/overview.js',
  './js/labs/code-cafe.js',
  './js/labs/cafe.js',
  './js/labs/code-quill.js',
  './js/labs/quill.js',
  './js/labs/code-shop.js',
  './js/labs/shop.js',
  './js/labs/code-assistant.js',
  './js/labs/assistant.js',
  './js/engine.js',
  './js/app.js',
  './js/patterns/strategy.js',
  './js/patterns/observer.js',
  './js/patterns/factory-method.js',
  './js/patterns/decorator.js',
  './js/patterns/singleton.js',
  './js/patterns/abstract-factory.js',
  './js/patterns/builder.js',
  './js/patterns/prototype.js',
  './js/patterns/adapter.js',
  './js/patterns/bridge.js',
  './js/patterns/composite.js',
  './js/patterns/facade.js',
  './js/patterns/flyweight.js',
  './js/patterns/proxy.js',
  './js/patterns/command.js',
  './js/patterns/chain-of-responsibility.js',
  './js/patterns/state.js',
  './js/patterns/template-method.js',
  './js/patterns/iterator.js',
  './js/patterns/mediator.js',
  './js/patterns/memento.js',
  './js/patterns/visitor.js',
  './js/patterns/interpreter.js',
  './js/patterns/mvc.js',
  './js/patterns/mvp.js',
  './js/patterns/mvvm.js',
  './js/patterns/layered.js',
  './js/patterns/clean.js',
  './js/patterns/hexagonal.js',
  './js/patterns/vertical-slice.js',
  './js/patterns/cqrs.js',
  './js/patterns/event-sourcing.js',
  './js/patterns/repository.js',
  './js/patterns/retry.js',
  './js/patterns/circuit-breaker.js',
  './js/patterns/timeout.js',
  './js/patterns/bulkhead.js',
  './js/patterns/outbox.js',
  './js/patterns/inbox.js',
  './js/patterns/dead-letter.js',
  './js/patterns/saga-orchestration.js',
  './js/patterns/saga-choreography.js',
  './js/patterns/api-gateway.js',
  './js/compare.js',
  './js/ai/ai-kit.js',
  './js/ai/ai-space.js',
  './js/ai/ai-numbers.js',
  './js/ai/ai-vectors.js',
  './js/ai/ai-similarity.js',
  './js/ai/ai-dimensions.js',
  './js/ai/ai-probabilities.js',
  './js/ai/ai-llm.js',
  './js/ai/ai-tokens.js',
  './js/ai/ai-embeddings.js',
  './js/ai/ai-attention.js',
  './js/ai/ai-context.js',
  './js/ai/ai-sampling.js',
  './js/ai/ai-training.js',
  './js/ai/ai-hallucination.js',
  './js/ai/ai-beyond.js',
  './js/ai/ai-checkpoint.js',
  './js/ai/ai-l1kit.js',
  './js/ai/ai-calling.js',
  './js/ai/ai-prompting.js',
  './js/ai/ai-structured.js',
  './js/ai/ai-function-calling.js',
  './js/ai/ai-l1-checkpoint.js',
  './js/ai/ai-l2kit.js',
  './js/ai/ai-rag.js',
  './js/ai/ai-chunking.js',
  './js/ai/ai-vector-search.js',
  './js/ai/ai-hybrid-search.js',
  './js/ai/ai-graphrag.js',
  './js/ai/ai-rag-vs-finetune.js',
  './js/ai/ai-caching-routing.js',
  './js/ai/ai-guardrails.js',
  './js/ai/ai-l2-checkpoint.js',
  './js/ai/ai-l3kit.js',
  './js/ai/ai-tool-use.js',
  './js/ai/ai-react.js',
  './js/ai/ai-memory.js',
  './js/ai/ai-planning.js',
  './js/ai/ai-workflows.js',
  './js/ai/ai-multi-agent.js',
  './js/ai/ai-hitl.js',
  './js/ai/ai-agentic-rag.js',
  './js/ai/ai-l3-checkpoint.js',
  './js/ai/ai-l4kit.js',
  './js/ai/ai-evaluation.js',
  './js/ai/ai-tracing.js',
  './js/ai/ai-cost.js',
  './js/ai/ai-security.js',
  './js/ai/ai-l4-checkpoint.js',
  './js/principles/srp.js',
  './js/principles/ocp.js',
  './js/principles/lsp.js',
  './js/principles/isp.js',
  './js/principles/dip.js',
  './js/without/strategy.js',
  './js/without/observer.js',
  './js/without/factory-method.js',
  './js/without/decorator.js',
  './js/without/singleton.js',
  './js/without/abstract-factory.js',
  './js/without/builder.js',
  './js/without/prototype.js',
  './js/without/adapter.js',
  './js/without/bridge.js',
  './js/without/composite.js',
  './js/without/facade.js',
  './js/without/flyweight.js',
  './js/without/proxy.js',
  './js/without/command.js',
  './js/without/chain-of-responsibility.js',
  './js/without/state.js',
  './js/without/template-method.js',
  './js/without/iterator.js',
  './js/without/mediator.js',
  './js/without/memento.js',
  './js/without/visitor.js',
  './js/without/interpreter.js',
  './js/without/mvc.js',
  './js/without/mvp.js',
  './js/without/mvvm.js',
  './js/without/layered.js',
  './js/without/clean.js',
  './js/without/hexagonal.js',
  './js/without/vertical-slice.js',
  './js/without/cqrs.js',
  './js/without/event-sourcing.js',
  './js/without/repository.js',
  './js/without/retry.js',
  './js/without/circuit-breaker.js',
  './js/without/timeout.js',
  './js/without/bulkhead.js',
  './js/without/outbox.js',
  './js/without/inbox.js',
  './js/without/dead-letter.js',
  './js/without/saga-orchestration.js',
  './js/without/saga-choreography.js',
  './js/without/api-gateway.js',
  './js/without/diagrams.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('dps-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const fresh = req => fetch(req, { cache: 'no-cache' }).then(res => {
  if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // Navigations: latest index.html from the network, cached shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch('./index.html', { cache: 'no-cache' })
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); } return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  // App code: network-first so new deploys show up immediately.
  if (/\.(js|css|html|webmanifest)$/.test(url.pathname)) {
    event.respondWith(fresh(req).catch(() => caches.match(req)));
    return;
  }
  // Everything else (icons): cache-first with background refresh.
  event.respondWith(caches.match(req).then(cached => cached || fresh(req)));
});

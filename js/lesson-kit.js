/* Small building blocks for the interactive tools of the introductory lessons outside the AI and quantum
   sections (Dependency injection, Aggregates, From monolith to services, Messaging basics). Styles: .mq-* in css/app.css. */
window.DPS = window.DPS || {};
(function () {
  const h = (...a) => DPS.h(...a);
  const btn = (label, onclick, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick }, label);
  const card = (cls, title, sub, ...kids) => h('div', { class: 'mq-card ' + cls }, h('b', null, title), sub ? h('span', { class: 'muted small' }, sub) : null, ...kids);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const says = () => h('p', { class: 'emb-out', 'aria-live': 'polite' });
  const widget = (...kids) => h('div', { class: 'ai-widget' }, ...kids);

  /* A row of choices; options are [key, label]. mark(key) shows which one is chosen. */
  function choice(label, options, onpick) {
    const el = h('div', { class: 'seg', role: 'group', 'aria-label': label }, ...options.map(([k, text]) => h('button', { type: 'button', class: 'seg-btn', 'data-k': k, onclick: () => onpick(k) }, text)));
    const mark = key => el.querySelectorAll('button').forEach(b => { const on = b.dataset.k === key; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    return { el, mark };
  }

  /* A short story told one step at a time, in several versions.
     runs: { key: [label, steps] }, each step [text, kind, ...facts] with kind null, 'ok', 'warn' or 'bad'.
     cards(facts, key) draws the boxes above the steps; facts is null before the first step. */
  function story({ label, start, runs, cards }) {
    let run = Object.keys(runs)[0], at = 0;
    const pick = choice(label, Object.entries(runs).map(([k, [text]]) => [k, text]), k => { run = k; at = 0; show(); });
    const facts = h('div', { class: 'mq-cards' }), steps = h('ol', { class: 'mq-steps', 'aria-live': 'polite' });
    const next = btn('', () => { at = at < runs[run][1].length ? at + 1 : 0; show(); }, 'btn-primary');
    function show() {
      const all = runs[run][1];
      pick.mark(run);
      facts.replaceChildren(...cards(at ? all[at - 1].slice(2) : null, run));
      steps.replaceChildren(...all.slice(0, at).map(([text, kind]) => h('li', { class: kind }, text)));
      next.textContent = at === 0 ? start : at < all.length ? 'Next step' : 'Watch again';
    }
    show();
    return widget(pick.el, facts, steps, h('div', { class: 'btn-row' }, next));
  }

  DPS.lessonKit = { btn, card, plural, says, widget, choice, story };
})();

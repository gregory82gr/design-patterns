/* "Step by step" tab for the UML section: a diagram that is drawn one step at a time, with the
   explanation and (optionally) the C# code that each step corresponds to.
   p.build = { intro, w, h, svg, code?, codeTitle?, steps: [{ t: html, tags?: [codeTag], k?: [figure keys] }] }
   SVG groups marked data-s="n" appear at step n (counting from 0). */
window.DPS = window.DPS || {};
(function () {
  DPS.mountBuild = function (root, p) {
    const h = DPS.h, B = p.build;
    let i = 0, timer = null;
    const wrap = h('div', { class: 'fig-wrap build-fig', html: DPS.figSvg({ w: B.w, h: B.h, svg: B.svg, title: p.name + ', step by step' }) });
    const text = h('div', { class: 'build-text', 'aria-live': 'polite' });
    const count = h('span', { class: 'build-count muted small' });
    const dots = h('div', { class: 'build-dots', role: 'group', 'aria-label': 'Steps' },
      ...B.steps.map((_, n) => h('button', { class: 'build-dot', 'aria-label': `Step ${n + 1}`, onclick: () => { stop(); go(n); } })));
    const back = h('button', { class: 'btn', onclick: () => { stop(); go(i - 1); } }, '\u2190 Back');
    const next = h('button', { class: 'btn btn-primary', onclick: () => { stop(); go(i + 1); } }, 'Next step \u2192');
    const play = h('button', { class: 'btn', onclick: () => (timer ? stop() : start()) }, 'Play all');
    const codeBox = B.code ? h('div', { class: 'build-code code-wrap' }) : null;
    if (codeBox) DPS.renderCode(codeBox, B.code);

    function go(n) {
      i = Math.max(0, Math.min(B.steps.length - 1, n));
      const st = B.steps[i];
      wrap.querySelectorAll('[data-s]').forEach(e => {
        const s = +e.getAttribute('data-s');
        e.classList.toggle('fut', s > i);
        e.classList.toggle('cur', s === i);
      });
      const ks = new Set(st.k || []);
      wrap.querySelectorAll('[data-k]').forEach(e => e.classList.toggle('on', ks.has(e.getAttribute('data-k'))));
      text.innerHTML = st.t;
      count.textContent = `Step ${i + 1} of ${B.steps.length}`;
      back.disabled = i === 0;
      next.disabled = i === B.steps.length - 1;
      dots.querySelectorAll('.build-dot').forEach((d, n) => { d.classList.toggle('done', n < i); d.classList.toggle('now', n === i); d.setAttribute('aria-current', n === i ? 'step' : 'false'); });
      if (codeBox) DPS.highlightCodeTags(codeBox, st.tags || []);
    }
    function start() {
      if (i === B.steps.length - 1) go(0);
      play.textContent = 'Pause';
      timer = setInterval(() => { if (i >= B.steps.length - 1) return stop(); go(i + 1); }, 3200);
    }
    function stop() { if (timer) clearInterval(timer); timer = null; play.textContent = 'Play all'; }

    root.append(h('div', { class: 'learn build' },
      B.intro ? h('section', { class: 'panel prose', html: B.intro }) : null,
      h('section', { class: 'panel build-panel' },
        h('div', { class: 'build-bar' }, back, next, play, count),
        dots, text,
        h('div', { class: 'build-grid' + (codeBox ? '' : ' no-code') }, wrap,
          codeBox ? h('div', null, h('h3', { class: 'build-code-title' }, B.codeTitle || 'The C# it describes'), codeBox) : null))));
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { stop(); go(i + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { stop(); go(i - 1); e.preventDefault(); }
    });
    root.tabIndex = -1;
    go(0);
    return { destroy: stop };
  };
})();

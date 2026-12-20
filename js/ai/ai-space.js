/* AI Patterns, Circle 0: an interactive 3D coordinate space (plain SVG, drag to rotate)
   and the widgets of the core lessons built on it. */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f1 = x => (Math.round(x * 10) / 10).toString();
  const f2 = x => x.toFixed(2);
  const len = v => Math.hypot(...v);
  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const add = (a, b) => a.map((x, i) => x + b[i]);
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cosine = (a, b) => { const l = len(a) * len(b); return l ? dot(a, b) / l : 0; };
  const angle = (a, b) => Math.round(Math.acos(Math.max(-1, Math.min(1, cosine(a, b)))) * 180 / Math.PI);
  const vec = v => `(${v.map(f1).join(', ')})`;
  DPS.ai.math = { len, sub, add, dot, cosine, angle };
  const btn = (label, fn, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick: fn }, label);
  const box = (...kids) => h('div', { class: 'ai-widget' }, ...kids);
  const slider = (label, min, max, step, value, fn, fmt) => {
    const out = h('output', null, (fmt || String)(value));
    const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { out.textContent = (fmt || String)(+e.target.value); fn(+e.target.value); } });
    const el = h('label', { class: 'ai-slider' }, h('span', null, label), inp, out);
    el.set = v => { inp.value = v; out.textContent = (fmt || String)(v); };
    return el;
  };

  /* ---------- the 3D scene ----------
     World axes: x to the right, y into the screen (depth), z up. Data uses the same order.
     o: { lo, hi, labels: [x, y, z], flat (front view, no rotation), height } */
  let sceneN = 0;
  function scene3d(o) {
    const lo = o.lo != null ? o.lo : 0, hi = o.hi != null ? o.hi : 10, mid = (lo + hi) / 2, span = hi - lo;
    const id = 'sc' + (++sceneN);
    let yaw = o.flat ? 0 : (o.yaw != null ? o.yaw : -35), pitch = o.flat ? 0 : (o.pitch != null ? o.pitch : 20);
    let state = { points: [], arrows: [], lines: [], sel: null };
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 360 350');
    svg.setAttribute('class', 'sp-svg' + (o.flat ? ' flat' : ''));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', o.aria || 'A 3D coordinate space with points and arrows');
    if (!o.flat) svg.setAttribute('tabindex', '0');
    const S = 118 / span * (o.flat ? 2.1 : 1.62);
    function proj(v) {
      const x = v[0] - mid, y = (o.flat ? 0 : v[1] - mid), z = v[2] - mid;
      const t = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
      const x1 = x * Math.cos(t) - y * Math.sin(t), y1 = x * Math.sin(t) + y * Math.cos(t);
      const y2 = y1 * Math.cos(p) - z * Math.sin(p), z2 = y1 * Math.sin(p) + z * Math.cos(p);
      const k = o.flat ? 1 : 1 / (1 + y2 / (span * 6));
      return { x: 180 + x1 * S * k, y: (o.flat ? 180 : 176) - z2 * S * k, d: y2 };
    }
    const L = (a, b, cls, extra) => { const p = proj(a), q = proj(b); return `<line class="${cls}" x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}"${extra || ''}/>`; };
    const Tx = (v, t, cls, dy) => { const p = proj(v); return `<text class="${cls}" x="${p.x.toFixed(1)}" y="${(p.y + (dy || 0)).toFixed(1)}">${esc(t)}</text>`; };
    function draw() {
      const origin = [Math.max(lo, Math.min(hi, 0)), Math.max(lo, Math.min(hi, 0)), Math.max(lo, Math.min(hi, 0))];
      let s = `<defs>` + ['ar', 'ag', 'ab', 'ao', 'am'].map(k => `<marker id="${id}${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="sp-head ${k}"/></marker>`).join('') + `</defs>`;
      // floor grid (z = lo) and back walls give the depth cue
      if (!o.flat) {
        for (let g = lo; g <= hi + 1e-9; g += span / 5) {
          s += L([g, lo, lo], [g, hi, lo], 'sp-grid') + L([lo, g, lo], [hi, g, lo], 'sp-grid');
        }
        s += L([lo, hi, lo], [lo, hi, hi], 'sp-grid') + L([hi, hi, lo], [hi, hi, hi], 'sp-grid') + L([lo, hi, hi], [hi, hi, hi], 'sp-grid');
      } else {
        for (let g = lo; g <= hi + 1e-9; g += span / 5) s += L([g, 0, lo], [g, 0, hi], 'sp-grid') + L([lo, 0, g], [hi, 0, g], 'sp-grid');
      }
      // axes
      const ax = [[[lo, origin[1], origin[2]], [hi, origin[1], origin[2]]], [[origin[0], lo, origin[2]], [origin[0], hi, origin[2]]], [[origin[0], origin[1], lo], [origin[0], origin[1], hi]]];
      ax.forEach(([a, b], i) => {
        if (o.flat && i === 1) return;
        s += L(a, b, 'sp-axis a' + i, ` marker-end="url(#${id}am)"`);
        const far = b.slice(); far[i] += span * 0.07;
        s += Tx(far, o.labels[i], 'sp-axlab a' + i, 4);
        if (o.ticks !== false) for (let t = lo; t <= hi + 1e-9; t += span / (o.tickN || 5)) {
          if (Math.abs(t) < 1e-9 && lo < 0) continue;
          const at = a.slice(); at[i] = t;
          s += Tx(at, f1(t), 'sp-tick', i === 2 ? 4 : 13);
        }
      });
      // lines (dashed helpers) and arrows
      state.lines.forEach(l => { s += L(l.a, l.b, 'sp-line ' + (l.cls || '')); if (l.label) { const m = l.a.map((x, i) => (x + l.b[i]) / 2); s += Tx(m, l.label, 'sp-llab', -6); } });
      state.arrows.forEach(a => {
        const from = a.from || [0, 0, 0];
        if (len(sub(a.to, from)) < 1e-6) return;
        s += L(from, a.to, 'sp-arrow ' + (a.cls || 'ar'), ` marker-end="url(#${id}${a.cls || 'ar'})"`);
        if (a.label) { const p = a.to.map((x, i) => x + (a.to[i] - from[i]) * 0.08); s += Tx(p, a.label, 'sp-alab ' + (a.cls || 'ar'), -4); }
      });
      // points, far ones first
      const pts = state.points.map(p => ({ p, q: proj(p.v) })).sort((a, b) => b.q.d - a.q.d);
      pts.forEach(({ p, q }) => {
        const on = state.sel && state.sel.includes(p.id);
        if (on && !o.flat) {
          const v = p.v, fl = [v[0], v[1], lo];
          s += L(v, fl, 'sp-drop') + L(fl, [v[0], lo, lo], 'sp-drop') + L(fl, [lo, v[1], lo], 'sp-drop');
        }
        s += `<g class="sp-pt ${p.cls || ''}${on ? ' on' : ''}" data-id="${esc(p.id)}"${p.tap === false ? '' : ' tabindex="0" role="button"'} aria-label="${esc(p.label)}">${p.tap === false ? '' : `<circle class="hit" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="15"/>`}<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${p.r || 6.5}"/>` +
          (p.label ? `<text x="${q.x.toFixed(1)}" y="${(q.y - 10).toFixed(1)}">${esc(p.label)}</text>` : '') + `</g>`;
      });
      svg.innerHTML = s;
    }
    // rotation by dragging the background; taps on points select them
    let drag = null;
    if (!o.flat) {
      svg.addEventListener('pointerdown', e => {
        if (e.target.closest('.sp-pt')) return;
        drag = { x: e.clientX, y: e.clientY, yaw, pitch }; svg.setPointerCapture(e.pointerId); svg.classList.add('dragging');
      });
      svg.addEventListener('pointermove', e => {
        if (!drag) return;
        yaw = drag.yaw + (e.clientX - drag.x) * 0.6;
        pitch = Math.max(-5, Math.min(85, drag.pitch + (e.clientY - drag.y) * 0.4));
        draw();
      });
      const end = () => { drag = null; svg.classList.remove('dragging'); };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    }
    svg.addEventListener('click', e => { const g = e.target.closest('.sp-pt[role]'); if (g && api.onPick) api.onPick(g.dataset.id); });
    svg.addEventListener('keydown', e => {
      const g = e.target.closest && e.target.closest('.sp-pt[role]');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (api.onPick) api.onPick(g.dataset.id); return; }
      if (o.flat) return;
      const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
      if (d && e.target === svg) { e.preventDefault(); yaw += d[0]; pitch = Math.max(-5, Math.min(85, pitch + d[1])); draw(); }
    });
    const views = o.flat ? null : h('div', { class: 'chips sp-views' }, h('span', { class: 'muted small-label' }, 'View:'),
      ...[['3D', -35, 20], ['Front', 0, 0], ['Side', -90, 0], ['Top', 0, 85]].map(([n, y, p]) => h('button', { type: 'button', class: 'chip', onclick: () => { yaw = y; pitch = p; draw(); } }, n)));
    const hint = o.flat ? null : h('p', { class: 'muted small sp-hint' }, 'Drag the empty space of the picture to turn it. Front, Side and Top show it from one direction.');
    const api = {
      el: h('div', { class: 'sp-wrap' }, h('div', { class: 'emb-wrap' }, svg), views, hint),
      set(st) { state = Object.assign({ points: [], arrows: [], lines: [], sel: null }, st); draw(); },
      onPick: null
    };
    draw();
    return api;
  }
  DPS.ai.scene3d = scene3d;

  /* ---------- Circle 0 data ---------- */
  // sweetness, crunchiness, size (0..10)
  const FRUIT = [
    ['apple', [6, 9, 4]], ['peach', [6, 2, 4]], ['pear', [7, 6, 4]], ['banana', [8, 1, 5]], ['grape', [8, 3, 1]], ['cherry', [8, 2, 1]],
    ['watermelon', [7, 4, 10]], ['lemon', [1, 3, 3]], ['carrot', [3, 9, 3]], ['coconut', [4, 6, 7]]
  ];
  DPS.ai.fruit = FRUIT;
  const fruitPts = (sel, extra) => FRUIT.map(([n, v]) => ({ id: n, label: n, v, cls: 'fr' })).concat(extra || []);

  /* 1 dimension: a number line */
  W.line1d = () => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 360 120'); svg.setAttribute('class', 'sp-svg line'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'A line from 0 to 10 with fruits placed by sweetness');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    let sel = null;
    const X = v => 20 + v * 32;
    function draw() {
      let s = `<line class="sp-axis a0" x1="${X(0)}" y1="70" x2="${X(10)}" y2="70"/>`;
      for (let t = 0; t <= 10; t++) s += `<line class="sp-grid" x1="${X(t)}" y1="64" x2="${X(t)}" y2="76"/><text class="sp-tick" x="${X(t)}" y="94">${t}</text>`;
      s += `<text class="sp-axlab a0" x="${X(10)}" y="114" text-anchor="end">sweetness \u2192</text>`;
      const seen = {};
      FRUIT.forEach(([n, v]) => {
        const k = seen[v[0]] = (seen[v[0]] || 0) + 1;
        const y = 70 - k * 13;
        s += `<g class="sp-pt fr${sel === n ? ' on' : ''}" data-id="${n}" tabindex="0" role="button" aria-label="${n}"><circle class="hit" cx="${X(v[0])}" cy="${y}" r="7"/><circle cx="${X(v[0])}" cy="${y}" r="5"/>` + (k === 1 || sel === n ? `<text x="${X(v[0])}" y="${y - 8}">${n}</text>` : '') + `</g>`;
      });
      svg.innerHTML = s;
      if (!sel) { out.innerHTML = 'Tap a fruit to see its number.'; return; }
      const v = FRUIT.find(x => x[0] === sel)[1][0];
      const same = FRUIT.filter(x => x[0] !== sel && x[1][0] === v).map(x => x[0]);
      out.innerHTML = `<b>${sel}</b> = <b>${v}</b>. One number says how sweet it is, and nothing else.` + (same.length ? ` It sits on exactly the same spot as <b>${same.join(', ')}</b>: with one number, we can\u2019t tell them apart.` : '');
    }
    const pick = e => { const g = e.target.closest('.sp-pt'); if (g) { sel = g.dataset.id; draw(); } };
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
    draw();
    return box(h('div', { class: 'emb-wrap' }, svg), out);
  };

  /* 2 or 3 numbers per fruit */
  W.fruits = o => {
    const three = o.dims === 3;
    const sc = scene3d({ lo: 0, hi: 10, labels: ['sweet', 'crunchy', 'big'], flat: !three, aria: three ? 'Fruits in 3D by sweetness, crunchiness and size' : 'Fruits on a flat map by sweetness and size' });
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    let sel = null;
    const shown = v => (three ? v : [v[0], 0, v[2]]);
    function draw() {
      sc.set({ points: FRUIT.map(([n, v]) => ({ id: n, label: n, v: shown(v), cls: 'fr' })), sel: sel ? [sel] : null });
      if (!sel) { out.innerHTML = three ? 'Tap a fruit. Then turn the picture by dragging it.' : 'Tap a fruit to see its two numbers.'; return; }
      const v = FRUIT.find(x => x[0] === sel)[1];
      if (!three) {
        const same = FRUIT.filter(x => x[0] !== sel && x[1][0] === v[0] && x[1][2] === v[2]).map(x => x[0]);
        out.innerHTML = `<b>${sel}</b> = (sweet <b>${v[0]}</b>, big <b>${v[2]}</b>). Read it as \u201C${v[0]} steps right, ${v[2]} steps up\u201D.` + (same.length ? ` It sits on exactly the same spot as <b>${same.join(', ')}</b>. Two numbers are not enough to tell them apart.` : '');
      } else {
        out.innerHTML = `<b>${sel}</b> = (sweet <b>${v[0]}</b>, crunchy <b>${v[1]}</b>, big <b>${v[2]}</b>). The dashed lines drop to the floor and run to the axes, so you can read each number.` +
          (sel === 'apple' || sel === 'peach' ? ' Apple and peach looked identical with two numbers; crunchiness now pulls them apart.' : '');
      }
    }
    sc.onPick = id => { sel = id; draw(); };
    draw();
    return box(sc.el, out, three ? h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Try:'), ...['apple', 'peach', 'watermelon', 'lemon'].map(n => h('button', { type: 'button', class: 'chip', onclick: () => { sel = n; draw(); } }, n))) : null);
  };

  /* One arrow from the origin, set with three sliders */
  W.vector3d = () => {
    const sc = scene3d({ lo: -5, hi: 5, labels: ['x', 'y', 'z'], tickN: 5, aria: 'One arrow from the center of a 3D space' });
    const v = [3, 2, 4];
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    function draw() {
      const shadow = [v[0], v[1], -5];
      sc.set({ arrows: [{ to: v.slice(), cls: 'ar', label: 'v' }], lines: [{ a: v, b: shadow }, { a: shadow, b: [v[0], -5, -5] }, { a: shadow, b: [-5, v[1], -5] }],
        points: [{ id: 'o', label: '', v: [0, 0, 0], cls: 'origin', r: 4, tap: false }] });
      out.innerHTML = `The arrow <b>v = ${vec(v)}</b>: ${Math.abs(v[0])} ${v[0] >= 0 ? 'right' : 'left'}, ${Math.abs(v[1])} ${v[1] >= 0 ? 'back' : 'forward'}, ${Math.abs(v[2])} ${v[2] >= 0 ? 'up' : 'down'}. Its length is <b>${f2(len(v))}</b>.`;
    }
    const sl = ['x (right)', 'y (back)', 'z (up)'].map((n, i) => slider(n, -5, 5, 1, v[i], x => { v[i] = x; draw(); }));
    draw();
    return box(sc.el, h('div', { class: 'sp-sliders' }, ...sl), out);
  };

  /* Adding or subtracting two arrows */
  W.vecadd = o => {
    const minus = o.mode === 'sub';
    const sc = scene3d({ lo: -6, hi: 6, labels: ['x', 'y', 'z'], tickN: 6, aria: minus ? 'Two arrows and the arrow between their tips' : 'Two arrows placed tip to tail and their sum' });
    const a = (o.a || [3, 0, 1]).slice(), b = (o.b || [0, 3, 2]).slice();
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    function draw() {
      if (!minus) {
        const s = add(a, b);
        sc.set({ arrows: [{ to: a.slice(), cls: 'ar', label: 'a' }, { from: a.slice(), to: s, cls: 'ab', label: 'b' }, { to: s, cls: 'ag', label: 'a+b' }], lines: [{ a: [0, 0, 0], b: b, cls: 'faint' }, { a: b, b: s, cls: 'faint' }] });
        out.innerHTML = `a ${vec(a)} + b ${vec(b)} = <b>${vec(s)}</b>. Walk along a, then along b: you end where the green arrow ends. Add the numbers position by position: ${a[0]}+${b[0]}, ${a[1]}+${b[1]}, ${a[2]}+${b[2]}.`;
      } else {
        const d = sub(b, a);
        sc.set({ arrows: [{ to: a.slice(), cls: 'ar', label: 'a' }, { to: b.slice(), cls: 'ab', label: 'b' }, { from: a.slice(), to: b.slice(), cls: 'ag', label: 'b\u2212a' }] });
        out.innerHTML = `b ${vec(b)} \u2212 a ${vec(a)} = <b>${vec(d)}</b>. The green arrow goes from the tip of a to the tip of b: it is the <b>difference</b> between them, the step that turns a into b.`;
      }
    }
    const lim = minus ? 5 : 3;
    const group = (name, v) => h('div', { class: 'sp-group' }, h('b', { class: 'small' }, name), ...['x', 'y', 'z'].map((n, i) => slider(n, -lim, lim, 1, v[i], x => { v[i] = x; draw(); })));
    draw();
    return box(sc.el, h('div', { class: 'sp-sliders two' }, group('Arrow a', a), group('Arrow b', b)), out);
  };

  /* Distance between two fruits */
  W.distance3d = () => {
    const sc = scene3d({ lo: 0, hi: 10, labels: ['sweet', 'crunchy', 'big'], aria: 'Fruits in 3D; tap two to measure the distance' });
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    let sel = ['apple', 'pear'];
    const V = n => FRUIT.find(x => x[0] === n)[1];
    function draw() {
      const lines = sel.length === 2 ? [{ a: V(sel[0]), b: V(sel[1]), cls: 'meas', label: f1(len(sub(V(sel[0]), V(sel[1])))) }] : [];
      sc.set({ points: FRUIT.map(([n, v]) => ({ id: n, label: n, v, cls: 'fr' })), lines, sel });
      if (sel.length < 2) { out.innerHTML = 'Tap a second fruit.'; return; }
      const d = len(sub(V(sel[0]), V(sel[1])));
      const ranked = FRUIT.filter(x => x[0] !== sel[0]).map(x => [x[0], len(sub(V(sel[0]), x[1]))]).sort((p, q) => p[1] - q[1]);
      out.innerHTML = `Distance from <b>${sel[0]}</b> to <b>${sel[1]}</b>: <b>${f1(d)}</b>. ` + (d < 3.5 ? 'Close: very alike in all three numbers.' : d < 7 ? 'Some way apart: alike in some numbers, not in others.' : 'Far apart: different in most ways.') +
        ` The closest fruit to ${sel[0]} is <b>${ranked[0][0]}</b> (${f1(ranked[0][1])}).`;
    }
    sc.onPick = id => { sel = sel.length >= 2 ? [id] : sel.includes(id) ? sel : [...sel, id]; draw(); };
    draw();
    return box(sc.el, h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Try:'),
      ...[['apple', 'pear'], ['apple', 'carrot'], ['grape', 'watermelon'], ['cherry', 'grape']].map(([x, y]) => h('button', { type: 'button', class: 'chip', onclick: () => { sel = [x, y]; draw(); } }, `${x} + ${y}`))), out);
  };

  /* Direction and angle between two arrows */
  W.angle3d = () => {
    const sc = scene3d({ lo: -6, hi: 6, labels: ['x', 'y', 'z'], tickN: 6, aria: 'Two arrows from the center and the angle between them' });
    let a = [4, 1, 2], b = [2, 0, 4];
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    const meter = h('div', { class: 'cos-meter' }, h('span', { class: 'cos-dot' }));
    function draw() {
      sc.set({ arrows: [{ to: a.slice(), cls: 'ar', label: 'a' }, { to: b.slice(), cls: 'ab', label: 'b' }] });
      const c = cosine(a, b), g = angle(a, b);
      meter.firstChild.style.left = ((c + 1) / 2 * 100) + '%';
      out.innerHTML = `a = ${vec(a)}, b = ${vec(b)}. Angle between them: <b>${g}\u00B0</b>. Cosine similarity: <b>${f2(c)}</b>. ` +
        (c > 0.9 ? 'They point almost the same way.' : c > 0.4 ? 'Roughly the same way.' : c > -0.4 ? 'Close to a right angle: unrelated directions.' : 'They point in opposite directions.') +
        ` Lengths: a ${f1(len(a))}, b ${f1(len(b))}.`;
      sl.forEach((s, i) => s.set(i < 3 ? a[i] : b[i - 3]));
    }
    const sl = [];
    const group = (name, get) => h('div', { class: 'sp-group' }, h('b', { class: 'small' }, name), ...['x', 'y', 'z'].map((n, i) => { const s = slider(n, -5, 5, 1, get()[i], x => { get()[i] = x; draw(); }); sl.push(s); return s; }));
    const ga = group('Arrow a', () => a), gb = group('Arrow b', () => b);
    const preset = (n, A, B) => h('button', { type: 'button', class: 'chip', onclick: () => { a = A.slice(); b = B.slice(); draw(); } }, n);
    draw();
    return box(sc.el,
      h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Try:'), preset('same way, one longer', [2, 1, 1], [4, 2, 2]), preset('right angle', [4, 0, 0], [0, 0, 4]), preset('opposite', [3, 2, 1], [-3, -2, -1])),
      h('div', { class: 'cos-scale' }, h('span', null, '\u22121 opposite'), h('span', null, '0 unrelated'), h('span', null, '1 same way')), meter,
      h('div', { class: 'sp-sliders two' }, ga, gb), out);
  };

  /* Dot product as agreement, number by number */
  W.dotbars = () => {
    const dims = ['action', 'comedy', 'romance'];
    const A = [4, 1, -3], B = [5, -2, -2];
    const rows = h('div', { class: 'dot-rows' });
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    function draw() {
      rows.innerHTML = '';
      dims.forEach((d, i) => {
        const p = A[i] * B[i];
        rows.append(h('div', { class: 'dot-row' }, h('span', { class: 'dot-dim' }, d), h('span', { class: 'dot-calc' }, `${A[i]} \u00D7 ${B[i]} =`),
          h('span', { class: 'dot-track' }, h('span', { class: 'dot-fill ' + (p >= 0 ? 'pos' : 'neg'), style: `width:${Math.min(50, Math.abs(p) * 2)}%;${p >= 0 ? 'left:50%' : `right:50%`}` })),
          h('span', { class: 'dot-val' }, String(p))));
      });
      const d = dot(A, B);
      out.innerHTML = `Dot product = ${A.map((x, i) => `(${x}\u00D7${B[i]})`).join(' + ')} = <b>${d}</b>. ` +
        (d > 15 ? 'Big and positive: Anna and Ben like and dislike the same things.' : d > 0 ? 'A little positive: they agree slightly more than they disagree.' : d === 0 ? 'Zero: their agreements and disagreements cancel out.' : 'Negative: they mostly disagree.') +
        ` Cosine similarity: <b>${f2(cosine(A, B))}</b>.`;
    }
    const col = (name, v) => h('div', { class: 'sp-group' }, h('b', { class: 'small' }, name), ...dims.map((n, i) => slider(n, -5, 5, 1, v[i], x => { v[i] = x; draw(); })));
    draw();
    return box(h('div', { class: 'sp-sliders two' }, col('Anna likes\u2026', A), col('Ben likes\u2026', B)), h('p', { class: 'small-label muted' }, 'Multiply each pair, then add:'), rows, out);
  };

  /* Nearest neighbors of a "?" placed with sliders */
  W.nearest3d = () => {
    const sc = scene3d({ lo: 0, hi: 10, labels: ['sweet', 'crunchy', 'big'], aria: 'Fruits in 3D and a question mark; the three nearest fruits are linked to it' });
    const q = [7, 8, 3];
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    function draw() {
      const ranked = FRUIT.map(([n, v]) => [n, v, len(sub(q, v))]).sort((x, y) => x[2] - y[2]);
      const top = ranked.slice(0, 3);
      sc.set({ points: FRUIT.map(([n, v]) => ({ id: n, label: n, v, cls: 'fr' + (top.some(t => t[0] === n) ? ' near' : ' dim') })).concat([{ id: '?', label: '?', v: q.slice(), cls: 'query', r: 8, tap: false }]),
        lines: top.map(t => ({ a: q, b: t[1], cls: 'meas' })) });
      out.innerHTML = `Your mystery fruit is ${vec(q)}. Nearest: ` + top.map(t => `<b>${t[0]}</b> (${f1(t[2])})`).join(', ') + '. This is exactly how search by meaning works: turn the question into numbers, then return the nearest items.';
    }
    const sl = [['sweet', 0], ['crunchy', 1], ['big', 2]].map(([n, i]) => slider(n, 0, 10, 1, q[i], x => { q[i] = x; draw(); }));
    draw();
    return box(sc.el, h('div', { class: 'sp-sliders' }, ...sl), out);
  };

  /* Many dimensions: two items described by 8 numbers */
  const MOVIES = {
    dims: ['action', 'comedy', 'romance', 'space', 'scary', 'kids', 'music', 'history'],
    items: [
      ['Star Battle', [9, 3, 2, 10, 3, 4, 2, 1]], ['Moon Rescue', [8, 2, 3, 9, 2, 6, 3, 2]], ['Love in Paris', [1, 6, 10, 0, 0, 2, 5, 3]],
      ['Haunted House', [4, 1, 1, 0, 10, 0, 2, 2]], ['Little Dragon', [5, 7, 2, 1, 1, 10, 6, 2]], ['The Old Empire', [6, 1, 4, 0, 2, 1, 3, 10]]
    ]
  };
  W.manydims = () => {
    let A = 0, B = 1, n = 8;
    const grid = h('div', { class: 'md-grid' });
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    const pickers = [0, 1].map(k => h('select', { class: 'md-sel', 'aria-label': k ? 'Second movie' : 'First movie', onchange: e => { if (k) B = +e.target.value; else A = +e.target.value; draw(); } },
      ...MOVIES.items.map(([t], i) => h('option', { value: i, selected: i === (k ? B : A) ? true : null }, t))));
    function draw() {
      const a = MOVIES.items[A][1].slice(0, n), b = MOVIES.items[B][1].slice(0, n);
      grid.innerHTML = '';
      MOVIES.dims.forEach((d, i) => {
        const off = i >= n;
        grid.append(h('div', { class: 'md-row' + (off ? ' off' : '') }, h('span', { class: 'md-dim' }, d),
          h('span', { class: 'md-bar a' }, h('i', { style: `width:${MOVIES.items[A][1][i] * 10}%` })),
          h('span', { class: 'md-bar b' }, h('i', { style: `width:${MOVIES.items[B][1][i] * 10}%` }))));
      });
      const c = cosine(a, b);
      out.innerHTML = `Using <b>${n}</b> number${n > 1 ? 's' : ''} per movie, the similarity of <b>${MOVIES.items[A][0]}</b> and <b>${MOVIES.items[B][0]}</b> is <b>${f2(c)}</b>. Same formula as in 3D, just with ${n} multiplications instead of 3.`;
    }
    const sl = slider('Numbers used per movie', 1, 8, 1, n, x => { n = x; draw(); });
    draw();
    return box(h('div', { class: 'md-pick' }, h('span', { class: 'md-key a' }, ''), pickers[0], h('span', { class: 'md-key b' }, ''), pickers[1]), grid, sl, out);
  };

  /* Shares: counts that become percentages */
  W.shares = () => {
    const opts = [['pizza', 6], ['pasta', 3], ['salad', 1]];
    const listEl = h('div');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    function draw() {
      const tot = opts.reduce((s, o) => s + o[1], 0) || 1;
      listEl.innerHTML = '';
      listEl.append(DPS.ai.bars(opts.map(([n, c]) => ({ label: `${n} (${c})`, p: c / tot })), { scale: 1 }));
      out.innerHTML = `${opts.map(([n, c]) => `${n} ${c}/${tot} = ${Math.round(c / tot * 100)}%`).join(' \u00B7 ')}. Together: <b>100%</b>, always.`;
    }
    const ctrls = h('div', { class: 'chips' }, ...opts.map((o, i) => h('span', { class: 'sh-ctl' }, h('b', null, o[0]),
      btn('\u2212', () => { o[1] = Math.max(0, o[1] - 1); draw(); }), btn('+', () => { o[1]++; draw(); }))));
    draw();
    return box(h('p', { class: 'small-label muted' }, 'Lunch votes in the office. Add or remove votes:'), ctrls, listEl, out);
  };

  /* Softmax step by step with editable scores */
  W.softmaxSteps = () => {
    const names = ['eggs', 'toast', 'pizza', 'socks'], z = [3, 2, 0, -2];
    const table = h('div');
    const listEl = h('div');
    function draw() {
      const e = z.map(x => Math.exp(x)), s = e.reduce((p, q) => p + q, 0);
      table.innerHTML = '';
      table.append(h('div', { class: 'table-scroll' }, h('table', { class: 'notation am' },
        h('thead', null, h('tr', null, h('th', null, ''), h('th', null, '1 \u00B7 score'), h('th', null, '2 \u00B7 e^score'), h('th', null, '3 \u00B7 \u00F7 total'))),
        h('tbody', null, ...names.map((n, i) => h('tr', null, h('th', null, n), h('td', null, String(z[i])), h('td', null, e[i].toFixed(2)), h('td', null, Math.round(e[i] / s * 100) + '%'))),
          h('tr', null, h('th', null, 'total'), h('td', null, ''), h('td', null, s.toFixed(2)), h('td', null, '100%'))))));
      listEl.innerHTML = '';
      listEl.append(DPS.ai.bars(names.map((n, i) => ({ label: n, p: e[i] / s })), { scale: 1 }));
    }
    const sl = names.map((n, i) => slider(`score of ${n}`, -4, 5, 1, z[i], x => { z[i] = x; draw(); }));
    draw();
    return box(h('div', { class: 'sp-sliders' }, ...sl), table, listEl);
  };

  /* A spinning wheel: sampling from shares, with temperature */
  W.wheel = () => {
    const names = ['eggs', 'toast', 'cereal', 'pizza'], z = [2.5, 2, 1.4, -0.5];
    const colors = ['#7c3aed', '#0284c7', '#16a34a', '#e11d48'];
    let T = 1, rot = 0, spinning = false;
    const tally = names.map(() => 0);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 240 240'); svg.setAttribute('class', 'wheel-svg'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'A wheel divided by probability');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    const tallyEl = h('p', { class: 'muted small' });
    const probs = () => DPS.ai.softmax(z, T);
    function draw() {
      const p = probs();
      let a0 = 0, s = `<g transform="rotate(${rot} 120 120)">`;
      p.forEach((x, i) => {
        const a1 = a0 + x * 360;
        const r = 100, cx = 120, cy = 120, rad = d => (d - 90) * Math.PI / 180;
        if (x > 0.999) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colors[i]}"/>`;
        else if (x > 0.001) {
          const large = a1 - a0 > 180 ? 1 : 0;
          s += `<path d="M${cx},${cy} L${(cx + r * Math.cos(rad(a0))).toFixed(1)},${(cy + r * Math.sin(rad(a0))).toFixed(1)} A${r},${r} 0 ${large} 1 ${(cx + r * Math.cos(rad(a1))).toFixed(1)},${(cy + r * Math.sin(rad(a1))).toFixed(1)} Z" fill="${colors[i]}" stroke="#fff" stroke-width="1.5"/>`;
        }
        if (x > 0.06) { const m = rad((a0 + a1) / 2); s += `<text class="wheel-lab" x="${(cx + 62 * Math.cos(m)).toFixed(1)}" y="${(cy + 62 * Math.sin(m) + 4).toFixed(1)}">${names[i]}</text>`; }
        a0 = a1;
      });
      s += `</g><path class="wheel-ptr" d="M120,8 L111,-6 L129,-6 Z" transform="translate(0,14)"/>`;
      svg.innerHTML = s;
      tallyEl.textContent = tally.some(Boolean) ? 'Results so far: ' + names.map((n, i) => `${n} ${tally[i]}`).join(', ') : '';
    }
    function spin(times) {
      if (spinning) return;
      const p = probs();
      const pickOne = () => { let r = Math.random(), i = 0; for (; i < p.length - 1; i++) { r -= p[i]; if (r < 0) break; } return i; };
      if (times > 1) { for (let k = 0; k < times; k++) tally[pickOne()]++; out.innerHTML = `${times} spins done. Compare the counts with the slice sizes.`; draw(); return; }
      const i = pickOne();
      const start = p.slice(0, i).reduce((s, x) => s + x, 0) * 360, mid = start + p[i] * 180;
      const target = 360 * 4 + (360 - mid);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      spinning = true;
      const t0 = performance.now(), from = rot % 360, dur = reduce ? 1 : 1400;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        rot = from + (target - from) * e; draw();
        if (k < 1) requestAnimationFrame(step); else { spinning = false; tally[i]++; out.innerHTML = `The wheel picked <b>${names[i]}</b> (its slice: ${Math.round(p[i] * 100)}%).`; draw(); }
      };
      requestAnimationFrame(step);
    }
    draw();
    return box(h('div', { class: 'wheel-wrap' }, svg),
      slider('Temperature', 0.2, 2, 0.1, T, x => { T = x; draw(); }, x => x.toFixed(1)),
      h('div', { class: 'btn-row' }, btn('Spin once', () => spin(1), 'btn-primary'), btn('Spin 20 times', () => spin(20)), btn('Reset counts', () => { tally.fill(0); out.textContent = ''; draw(); })), out, tallyEl);
  };

  /* Words in 3D: comparing and doing arithmetic with meaning */
  const WORDS3 = [['man', [3, 1, 1]], ['woman', [3, 8, 1]], ['king', [8, 1, 1]], ['queen', [8, 8, 1]], ['dog', [1, 2, 9]], ['puppy', [1, 3, 7]], ['cat', [2, 5, 8]]];
  W.words3d = () => {
    const sc = scene3d({ lo: 0, hi: 10, labels: ['royal', 'female', 'animal'], aria: 'Words in 3D: royalty, female, animal' });
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    let sel = [], math = false;
    const V = n => WORDS3.find(w => w[0] === n)[1];
    function draw() {
      const arrows = sel.map((n, i) => ({ to: V(n), cls: i ? 'ab' : 'ar' }));
      if (math) {
        const k = V('king'), mid = sub(k, V('man')), r = add(mid, V('woman'));
        sc.set({ points: WORDS3.map(([n, v]) => ({ id: n, label: n, v, cls: 'wd' + (['king', 'man', 'woman', 'queen'].includes(n) ? '' : ' dim') })),
          arrows: [{ from: k, to: mid, cls: 'ar', label: '\u2212 man' }, { from: mid, to: r, cls: 'ag', label: '+ woman' }] });
        out.innerHTML = `Start at <b>king</b> ${vec(k)}. Take away <b>man</b> ${vec(V('man'))}: you reach ${vec(mid)}, \u201Croyalty without the person\u201D. Add <b>woman</b> ${vec(V('woman'))}: you land on ${vec(r)}, which is exactly <b>queen</b>.`;
        return;
      }
      sc.set({ points: WORDS3.map(([n, v]) => ({ id: n, label: n, v, cls: 'wd' })), arrows, sel });
      if (sel.length === 2) {
        const a = V(sel[0]), b = V(sel[1]);
        out.innerHTML = `<b>${sel[0]}</b> ${vec(a)} and <b>${sel[1]}</b> ${vec(b)}: angle <b>${angle(a, b)}\u00B0</b>, cosine similarity <b>${f2(cosine(a, b))}</b>, distance ${f1(len(sub(a, b)))}.`;
      } else if (sel.length === 1) out.innerHTML = `<b>${sel[0]}</b> = ${vec(V(sel[0]))}. Tap a second word.`;
      else out.innerHTML = 'Tap two words to compare them, or try the arithmetic.';
    }
    sc.onPick = id => { math = false; sel = sel.length >= 2 ? [id] : sel.includes(id) ? sel : [...sel, id]; draw(); };
    draw();
    return box(sc.el, h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Try:'),
      ...[['king', 'queen'], ['man', 'woman'], ['dog', 'puppy'], ['king', 'dog']].map(([x, y]) => h('button', { type: 'button', class: 'chip', onclick: () => { math = false; sel = [x, y]; draw(); } }, `${x} + ${y}`)),
      h('button', { type: 'button', class: 'chip on', onclick: () => { math = true; sel = []; draw(); } }, 'king \u2212 man + woman')), out,
      h('p', { class: 'muted small' }, 'A toy: here we gave the three directions names (royal, female, animal) so you can read them. In a real model nobody names the directions, and there are hundreds of them.'));
  };
})();

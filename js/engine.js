/* Interactive engine: UML + object diagrams, animated messages,
   C# highlighting with tagged lines, and a step player ("lab"). */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  let svgCounter = 0;

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function h(tag, attrs, ...children) {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) if (c != null) n.append(c.nodeType ? c : document.createTextNode(c));
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  const clone = o => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- geometry ---------- */
  function borderPoint(box, tx, ty) {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const dx = tx - cx, dy = ty - cy;
    if (dx === 0 && dy === 0) return { x: cx, y: cy };
    const t = Math.min(dx ? (box.w / 2) / Math.abs(dx) : Infinity, dy ? (box.h / 2) / Math.abs(dy) : Infinity);
    return { x: cx + dx * t, y: cy + dy * t };
  }
  const center = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

  function edgePoints(geom, e) {
    const a = geom[e.from], b = geom[e.to];
    if (!a || !b) return null;
    const via = (e.via || []).map(p => ({ x: p[0], y: p[1] }));
    if (!via.length) { const ca = center(a), cb = center(b); return [borderPoint(a, cb.x, cb.y), borderPoint(b, ca.x, ca.y)]; }
    return [anchor(a, via[0]), ...via, anchor(b, via[via.length - 1])];
  }
  // Orthogonal attach: if the bend point lines up with the box, connect straight to that side.
  function anchor(b, p) {
    if (p.x >= b.x && p.x <= b.x + b.w) return { x: p.x, y: p.y < b.y ? b.y : b.y + b.h };
    if (p.y >= b.y && p.y <= b.y + b.h) return { x: p.x < b.x ? b.x : b.x + b.w, y: p.y };
    return borderPoint(b, p.x, p.y);
  }

  function defs(svg, uid) {
    const d = el('defs', null, svg);
    const mk = (id, path, refX, w, filled, cls, high = 12) => {
      const m = el('marker', { id: uid + id, viewBox: `0 0 ${w} ${high}`, refX, refY: high / 2, markerWidth: w, markerHeight: high, markerUnits: 'userSpaceOnUse', orient: 'auto' }, d);
      el('path', { d: path, class: cls + (filled ? ' filled' : '') }, m);
    };
    for (const v of ['', '-hl']) {
      const cls = 'mk' + v;
      mk('tri' + v, 'M1,1 L13,6 L1,11 z', 13, 14, false, cls);
      mk('arrow' + v, 'M1,1 L11,6 L1,11', 11, 12, false, cls + ' open');
      mk('diamond' + v, 'M1,6 L8,1 L15,6 L8,11 z', 1, 16, false, cls);
      mk('fdiamond' + v, 'M1,6 L8,1 L15,6 L8,11 z', 1, 16, true, cls);
      mk('ftri' + v, 'M1,1 L13,6 L1,11 z', 13, 14, true, cls);
      mk('ball' + v, 'M0,20 h5 a11,11 0 1 1 22,0 a11,11 0 1 1 -22,0', 0, 30, false, cls, 40);
      mk('socket' + v, 'M16,4 a16,16 0 0 0 0,32', 0, 20, false, cls + ' open', 40);
    }
  }

  const EDGE_STYLE = {
    inherit: { end: 'tri' },
    realize: { end: 'tri', dashed: true },
    assoc: { end: 'arrow' },
    dep: { end: 'arrow', dashed: true },
    aggregate: { start: 'diamond', end: 'arrow' },
    compose: { start: 'fdiamond', end: 'arrow' },
    line: {},
    extension: { end: 'ftri' }, // from a stereotype to the metaclass it extends
    ball: { end: 'ball' },      // to a box with the shape 'ball': the interface is offered...
    socket: { end: 'socket' }   // ...or needed
  };

  function drawEdge(g, uid, geom, e, hl) {
    const pts = edgePoints(geom, e);
    if (!pts) return;
    const st = EDGE_STYLE[e.type || 'assoc'];
    const sfx = hl ? '-hl' : '';
    const p = el('polyline', {
      points: pts.map(p => `${p.x},${p.y}`).join(' '),
      class: 'edge' + (st.dashed || e.dashed ? ' dashed' : '') + (hl ? ' hl' : '') + (e.cls ? ' ' + e.cls : ''),
      'marker-end': st.end ? `url(#${uid}${st.end}${sfx})` : null,
      'marker-start': st.start ? `url(#${uid}${st.start}${sfx})` : null,
      'data-id': e.id
    }, g);
    if (e.label) {
      const mid = midpoint(pts);
      const t = el('text', { x: mid.x + (e.labelDx || 0), y: mid.y - 6 + (e.labelDy || 0), class: 'edge-label' + (hl ? ' hl' : ''), 'text-anchor': 'middle' }, g);
      t.textContent = e.label;
    }
    return p;
  }

  function midpoint(pts) {
    let total = 0; const segs = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); segs.push(l); total += l; }
    let half = total / 2;
    for (let i = 0; i < segs.length; i++) {
      if (half <= segs[i]) { const t = segs[i] ? half / segs[i] : 0; return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t }; }
      half -= segs[i];
    }
    return pts[0];
  }

  /* ---------- UML class diagram ---------- */
  const LINE = 16;
  function umlNodeHeight(n) {
    let hh = n.stereo ? 40 : 28;
    if (n.fields && n.fields.length) hh += n.fields.length * LINE + 8;
    if (n.methods && n.methods.length) hh += n.methods.length * LINE + 8;
    return hh;
  }

  /* Nodes that are not class boxes, for the other UML diagrams of the Practice tab. */
  function drawShape(g, n, b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const text = (y, cls) => { el('text', { x: cx, y, class: cls || 'title', 'text-anchor': 'middle' }, g).textContent = n.title; };
    if (n.shape === 'start' || n.shape === 'end') {
      el('circle', { cx, cy, r: b.w / 2, class: n.shape === 'end' ? 'box' : 'dot' }, g);
      if (n.shape === 'end') el('circle', { cx, cy, r: b.w / 2 - 5, class: 'dot' }, g);
    } else if (n.shape === 'diamond') {
      el('path', { d: `M${cx},${b.y} L${b.x + b.w},${cy} L${cx},${b.y + b.h} L${b.x},${cy} z`, class: 'box' }, g);
    } else if (n.shape === 'actor') {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, fill: 'transparent' }, g);
      el('path', { d: `M${cx},${b.y + 20} v22 M${cx - 15},${b.y + 29} h30 M${cx},${b.y + 42} l-12,18 M${cx},${b.y + 42} l12,18`, class: 'box' }, g);
      el('circle', { cx, cy: b.y + 11, r: 9, class: 'box' }, g);
      text(b.y + b.h - 4);
    } else if (n.shape === 'folder') {
      el('path', { d: `M${b.x},${b.y + 16} v-16 h${b.w * 0.4} v16`, class: 'box' }, g);
      el('rect', { x: b.x, y: b.y + 16, width: b.w, height: b.h - 16, class: 'box' }, g);
      text(cy + 13);
    } else if (n.shape === 'component') {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 3, class: 'box' }, g);
      el('path', { d: `M${b.x + b.w - 24},${b.y + 8} h14 v17 h-14 z M${b.x + b.w - 28},${b.y + 11} h8 v4 h-8 z M${b.x + b.w - 28},${b.y + 18} h8 v4 h-8 z`, class: 'box' }, g);
      text(cy + 8);
    } else if (n.shape === 'node') { // a 3D box
      const d = 12;
      el('path', { d: `M${b.x},${b.y + d} l${d},${-d} h${b.w - d} v${b.h - d} l${-d},${d} h${d - b.w} z M${b.x},${b.y + d} h${b.w - d} v${b.h - d} M${b.x + b.w - d},${b.y + d} l${d},${-d}`, class: 'box' }, g);
      el('text', { x: cx - d / 2, y: b.y + d + 18, class: 'stereo', 'text-anchor': 'middle' }, g).textContent = n.stereo ? `\u00AB${n.stereo}\u00BB` : '';
      el('text', { x: cx - d / 2, y: b.y + d + (n.stereo ? 37 : 28), class: 'title', 'text-anchor': 'middle' }, g).textContent = n.title;
    } else if (n.shape === 'ref') { // a whole interaction, drawn elsewhere
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'box' }, g);
      el('path', { d: `M${b.x},${b.y} h34 v10 l-7,8 h-27 z`, class: 'box' }, g);
      el('text', { x: b.x + 6, y: b.y + 13, class: 'stereo' }, g).textContent = 'ref';
      text(cy + 13);
    } else if (n.shape === 'part') {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 2, class: 'box' }, g);
      text(cy + 5);
    } else if (n.shape === 'port') {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'box' }, g);
      el('text', { x: b.x - 8, y: cy + 5, class: 'title', 'text-anchor': 'end' }, g).textContent = n.title;
    } else if (n.shape === 'ball') {
      el('rect', { x: b.x, y: b.y - 22, width: b.w, height: b.h + 22, fill: 'transparent' }, g);
      el('circle', { cx, cy, r: b.w / 2 - 5, class: 'box' }, g);
      text(b.y - 8);
    } else {
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: n.shape === 'oval' ? b.h / 2 : 14, class: 'box' }, g);
      text(cy + 5);
    }
  }

  function renderUml(svg, uml, hl) {
    hl = hl || {};
    const hn = new Set(hl.nodes || []), he = new Set(hl.edges || []), dim = new Set(hl.dim || []);
    svg.innerHTML = '';
    const uid = svg.dataset.uid || (svg.dataset.uid = 'u' + (++svgCounter) + '-');
    svg.setAttribute('viewBox', `0 0 ${uml.width} ${uml.height}`);
    defs(svg, uid);
    const show = new Set(hl.show || []);
    const nodes = uml.nodes.filter(n => !n.opt || show.has(n.id));
    const geom = {};
    for (const n of nodes) geom[n.id] = { x: n.x, y: n.y, w: n.w, h: n.h || umlNodeHeight(n) };
    svg._geom = geom;
    if (uml.frames) for (const f of uml.frames) {
      el('rect', { x: f.x, y: f.y, width: f.w, height: f.h, rx: 10, class: 'uml-frame' + (f.cls ? ' ' + f.cls : '') }, svg);
      if (f.label) { const t = el('text', { x: f.x + 10, y: f.y + 16, class: 'uml-frame-label' }, svg); t.textContent = f.label; }
    }
    const ge = el('g', { class: 'edges' }, svg);
    for (const e of uml.edges) drawEdge(ge, uid, geom, e, he.has(e.id));
    const gn = el('g', { class: 'nodes' }, svg);
    for (const n of nodes) {
      const b = geom[n.id];
      const kind = n.kind || 'class';
      const g = el('g', { class: `uml-node k-${kind}` + (hn.has(n.id) ? ' hl' : '') + (dim.has(n.id) ? ' dim' : '') + (n.opt ? ' is-new' : ''), 'data-id': n.id }, gn);
      if (n.shape) { drawShape(g, n, b); continue; }
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 6, class: 'box' }, g);
      let y = b.y + 18;
      if (n.stereo) {
        const s = el('text', { x: b.x + b.w / 2, y: b.y + 15, class: 'stereo', 'text-anchor': 'middle' }, g);
        s.textContent = `\u00AB${n.stereo}\u00BB`;
        y = b.y + 31;
      }
      const t = el('text', { x: b.x + b.w / 2, y, class: 'title' + (n.abstract ? ' abstract' : ''), 'text-anchor': 'middle' }, g);
      t.textContent = n.title;
      y = b.y + (n.stereo ? 40 : 28);
      for (const list of [n.fields, n.methods]) {
        if (!list || !list.length) continue;
        el('line', { x1: b.x, x2: b.x + b.w, y1: y, y2: y, class: 'sep' }, g);
        y += 4;
        for (const m of list) {
          y += LINE;
          const isAbs = m.startsWith('~');
          const txt = el('text', { x: b.x + 8, y: y - 3, class: 'member' + (isAbs ? ' abstract' : '') }, g);
          txt.textContent = isAbs ? m.slice(1) : m;
        }
        y += 4;
      }
    }
    if (uml.notes) for (const note of uml.notes) {
      const g = el('g', { class: 'uml-note' }, gn);
      const lines = note.text.split('\n');
      const hgt = lines.length * 15 + 10;
      el('path', { d: `M${note.x},${note.y} h${note.w - 10} l10,10 v${hgt - 10} h-${note.w} z`, class: 'note-box' }, g);
      lines.forEach((ln, i) => { const t = el('text', { x: note.x + 8, y: note.y + 17 + i * 15, class: 'note-text' }, g); t.textContent = ln; });
    }
  }

  /* ---------- runtime object diagram ---------- */
  function renderRuntime(svg, rt, hl) {
    hl = hl || {};
    const ho = new Set(hl.objects || []), hlk = new Set(hl.links || []);
    svg.innerHTML = '';
    const uid = svg.dataset.uid || (svg.dataset.uid = 'r' + (++svgCounter) + '-');
    svg.setAttribute('viewBox', `0 0 ${rt.width} ${rt.height}`);
    defs(svg, uid);
    const geom = {};
    for (const o of rt.objects) geom[o.id] = { x: o.x, y: o.y, w: o.w || 150, h: o.h || (o.sub ? 52 : 36) };
    svg._geom = geom;
    if (rt.frames) for (const f of rt.frames) {
      el('rect', { x: f.x, y: f.y, width: f.w, height: f.h, rx: 10, class: 'rt-frame' }, svg);
      if (f.label) { const t = el('text', { x: f.x + 10, y: f.y + 16, class: 'rt-frame-label' }, svg); t.textContent = f.label; }
    }
    const gl = el('g', { class: 'edges' }, svg);
    for (const l of rt.links || []) drawEdge(gl, uid, geom, Object.assign({ type: l.type || 'assoc' }, l), hlk.has(l.id));
    const go = el('g', { class: 'nodes' }, svg);
    for (const o of rt.objects) {
      const b = geom[o.id];
      const g = el('g', { class: 'rt-obj' + (o.cls ? ' ' + o.cls : '') + (ho.has(o.id) ? ' hl' : ''), 'data-id': o.id }, go);
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: o.round ? b.h / 2 : 8, class: 'box' }, g);
      const t = el('text', { x: b.x + b.w / 2, y: b.y + (o.sub ? 21 : b.h / 2 + 4.5), class: 'obj-label', 'text-anchor': 'middle' }, g);
      t.textContent = o.label;
      if (o.sub) {
        const s = el('text', { x: b.x + b.w / 2, y: b.y + 39, class: 'obj-sub', 'text-anchor': 'middle' }, g);
        s.textContent = o.sub;
      }
      if (o.badge) {
        el('circle', { cx: b.x + b.w - 4, cy: b.y + 4, r: 10, class: 'badge ' + (o.badgeCls || '') }, g);
        const bt = el('text', { x: b.x + b.w - 4, y: b.y + 8, class: 'badge-text', 'text-anchor': 'middle' }, g);
        bt.textContent = o.badge;
      }
    }
  }

  /* ---------- animated message token ---------- */
  function animateToken(svg, from, to, label, opts) {
    opts = opts || {};
    const geom = svg && svg._geom;
    if (!geom || !geom[from] || !geom[to]) return Promise.resolve();
    const a = geom[from], b = geom[to];
    let p0, p1;
    if (from === to) { // self call: loop around the right edge
      const c = center(a);
      p0 = { x: a.x + a.w, y: c.y - 8 }; p1 = { x: a.x + a.w, y: c.y + 8 };
    } else {
      const ca = center(a), cb = center(b);
      p0 = borderPoint(a, cb.x, cb.y); p1 = borderPoint(b, ca.x, ca.y);
    }
    const dur = opts.duration || 700;
    const g = el('g', { class: 'token ' + (opts.kind || 'call') }, svg);
    let trail = null;
    if (from !== to) trail = el('line', { x1: p0.x, y1: p0.y, x2: p0.x, y2: p0.y, class: 'token-trail' }, g);
    const dot = el('circle', { r: 7, cx: p0.x, cy: p0.y, class: 'token-dot' }, g);
    let pill, txt;
    if (label) {
      pill = el('rect', { rx: 9, height: 18, class: 'token-pill' }, g);
      txt = el('text', { class: 'token-text', 'text-anchor': 'middle' }, g);
      txt.textContent = label;
    }
    const pos = t => {
      if (from === to) {
        const ang = -Math.PI / 2 + t * Math.PI;
        return { x: p0.x + Math.cos(ang) * 22 + 0, y: (p0.y + p1.y) / 2 + Math.sin(ang) * 22 };
      }
      return { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t };
    };
    const place = t => {
      const p = pos(t);
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      if (trail) { trail.setAttribute('x2', p.x); trail.setAttribute('y2', p.y); }
      if (txt) {
        txt.setAttribute('x', p.x); txt.setAttribute('y', p.y - 14);
        const w = Math.max(30, label.length * 6.6 + 14);
        pill.setAttribute('x', p.x - w / 2); pill.setAttribute('y', p.y - 27); pill.setAttribute('width', w);
      }
    };
    if (reducedMotion() || dur <= 0) { place(1); return Promise.resolve(); }
    return new Promise(resolve => {
      const start = performance.now();
      const gen = svg._gen = (svg._gen || 0);
      function frame(now) {
        if (svg._gen !== gen || !g.isConnected) { resolve(); return; }
        let t = Math.min(1, (now - start) / dur);
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        place(e);
        if (t < 1) requestAnimationFrame(frame); else resolve();
      }
      place(0);
      requestAnimationFrame(frame);
    });
  }

  /* ---------- keep the active part of a wide diagram in view (phones) ---------- */
  function panToHighlight(svg) {
    const wrap = svg.closest('.diagram-scroll');
    if (!wrap || wrap.scrollWidth <= wrap.clientWidth + 2) return;
    const hs = svg.querySelectorAll('g.hl');
    if (!hs.length) return;
    const wr = wrap.getBoundingClientRect();
    let l = Infinity, r = -Infinity;
    hs.forEach(g => { const b = g.getBoundingClientRect(); l = Math.min(l, b.left); r = Math.max(r, b.right); });
    l += wrap.scrollLeft - wr.left; r += wrap.scrollLeft - wr.left;
    const target = r - l <= wrap.clientWidth ? (l + r) / 2 - wrap.clientWidth / 2 : l - 8;
    wrap.scrollTo({ left: Math.max(0, target), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  /* ---------- C# highlighting ---------- */
  const KW = new Set(('abstract as async await base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach get goto if implicit in init int interface internal is lock long namespace new null object operator out override params private protected public readonly record ref required return sbyte sealed set short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile when where while with yield nameof').split(' '));

  function highlightLine(line) {
    const re = /(\/\/.*$)|(\$?@?"(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)')|(\b\d+(?:\.\d+)?[mMfFdDlL]?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([\s\S])/g;
    let out = '', m;
    while ((m = re.exec(line))) {
      if (m[1]) out += `<span class="c-com">${esc(m[1])}</span>`;
      else if (m[2] || m[3]) out += `<span class="c-str">${esc(m[2] || m[3])}</span>`;
      else if (m[4]) out += `<span class="c-num">${esc(m[4])}</span>`;
      else if (m[5]) {
        const w = m[5];
        const rest = line.slice(re.lastIndex);
        if (KW.has(w)) out += `<span class="c-kw">${w}</span>`;
        else if (/^\s*(<[^>]*>)?\s*\(/.test(rest) && !/^[A-Z]/.test(w)) out += `<span class="c-fn">${w}</span>`;
        else if (/^[A-Z]/.test(w)) out += /^\s*\(/.test(rest) && line.slice(0, m.index).trimEnd().endsWith('.') ? `<span class="c-fn">${w}</span>` : `<span class="c-type">${w}</span>`;
        else out += esc(w);
      } else out += esc(m[0]);
    }
    return out;
  }

  /* Lines may end with `// @tag` or `// @tag1,tag2`; tags are stripped and indexed. */
  function parseCode(src) {
    const lines = src.replace(/^\n+|\s+$/g, '').split('\n');
    const tags = {};
    const clean = lines.map((ln, i) => {
      const m = ln.match(/\s*\/\/ @([\w,-]+)\s*$/);
      if (m) {
        for (const t of m[1].split(',')) (tags[t] = tags[t] || []).push(i);
        return ln.slice(0, m.index);
      }
      return ln;
    });
    return { lines: clean, tags };
  }

  function renderCode(container, src) {
    const parsed = parseCode(src);
    container.innerHTML = '';
    const pre = h('pre', { class: 'code' });
    const code = h('code');
    parsed.lines.forEach((ln, i) => {
      code.append(h('span', { class: 'ln', 'data-line': i, html: `<span class="ln-no">${i + 1}</span>${highlightLine(ln) || ' '}` }));
    });
    pre.append(code);
    container.append(pre);
    container._parsed = parsed;
    container._src = src;
    return parsed;
  }

  function highlightCodeTags(container, tags) {
    const parsed = container._parsed;
    if (!parsed) return;
    const on = new Set();
    for (const t of tags || []) for (const i of parsed.tags[t] || []) on.add(i);
    let first = null;
    container.querySelectorAll('.ln').forEach(n => {
      const i = +n.dataset.line;
      const is = on.has(i);
      n.classList.toggle('hl', is);
      if (is && first === null) first = n;
    });
    container.classList.toggle('has-hl', on.size > 0);
    const pre = container.querySelector('pre');
    if (first && pre) {
      const top = first.offsetTop - pre.clientHeight / 3;
      pre.scrollTo({ top: Math.max(0, top), behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }

  function umlLegend() {
    const d = h('details', { class: 'legend' }, h('summary', null, 'Legend'));
    d.append(h('div', { class: 'legend-body', html:
      '<span><svg width="38" height="12"><line x1="0" y1="6" x2="26" y2="6" class="lg"/><path d="M26,1 L37,6 L26,11 z" class="lg"/></svg> inherits</span>' +
      '<span><svg width="38" height="12"><line x1="0" y1="6" x2="26" y2="6" class="lg" stroke-dasharray="4 3"/><path d="M26,1 L37,6 L26,11 z" class="lg"/></svg> implements</span>' +
      '<span><svg width="38" height="12"><line x1="0" y1="6" x2="34" y2="6" class="lg"/><path d="M27,1 L36,6 L27,11" class="lg" fill="none"/></svg> has / uses</span>' +
      '<span><svg width="38" height="12"><line x1="0" y1="6" x2="34" y2="6" class="lg" stroke-dasharray="4 3"/><path d="M27,1 L36,6 L27,11" class="lg" fill="none"/></svg> creates / depends</span>' +
      '<span><svg width="38" height="12"><path d="M1,6 L8,1 L15,6 L8,11 z" class="lg"/><line x1="15" y1="6" x2="37" y2="6" class="lg"/></svg> wraps (aggregation)</span>' +
      '<span><i class="abstract-sample">Italic</i> abstract</span>' }));
    return d;
  }


  /* ---------- the lab: controls + player + diagrams + code + console ---------- */
  function mountLab(root, pattern) {
    let state = pattern.initState ? pattern.initState() : {};
    let base = clone(state);
    let steps = [];
    let idx = -1;
    let committedLog = [];
    let clearedAt = -1;
    let playing = false;
    let timer = null;
    let speed = +(localStorage.getItem('dps.speed') || 1);

    const controlsHost = h('div', { class: 'lab-controls' });
    const narr = h('div', { class: 'narration', 'aria-live': 'polite' });
    const counter = h('span', { class: 'step-counter' });
    const btn = (label, title, fn, cls) => h('button', { class: 'btn btn-sm ' + (cls || ''), title, 'aria-label': title, onclick: fn }, label);
    const playBtn = btn('\u25B6 Play', 'Play / pause', () => (playing ? pause() : play()), 'btn-primary');
    const speedSel = h('select', { class: 'speed', 'aria-label': 'Animation speed', onchange: e => { speed = +e.target.value; localStorage.setItem('dps.speed', speed); } },
      ...[0.5, 1, 1.5, 2].map(v => h('option', { value: v, selected: v === speed }, v + '\u00D7')));
    const player = h('div', { class: 'player' },
      h('div', { class: 'player-buttons' },
        btn('\u23EE', 'Back to start', () => { pause(); goTo(-1); }),
        btn('\u25C0', 'Previous step', () => { pause(); if (idx > -1) goTo(idx - 1); }),
        playBtn,
        btn('\u25B6\u25B6', 'Next step', () => { pause(); next(); }),
        speedSel, counter),
      narr);

    const umlSvg = el('svg', { class: 'diagram uml', role: 'img', 'aria-label': `${pattern.name} class diagram` });
    const rtSvg = el('svg', { class: 'diagram runtime', role: 'img', 'aria-label': `${pattern.name} objects at runtime` });
    const codeBox = h('div', { class: 'code-box' });
    const consoleBox = h('div', { class: 'console', 'aria-live': 'polite' });
    const copyBtn = h('button', { class: 'btn btn-sm btn-ghost', onclick: () => {
      const txt = codeBox._parsed.lines.join('\n');
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => DPS.toast('Code copied'), () => DPS.toast('Copy not available'));
    } }, 'Copy');
    const clearBtn = h('button', { class: 'btn btn-sm btn-ghost', onclick: () => { committedLog = []; clearedAt = idx; renderConsole(); } }, 'Clear');

    const panel = (title, body, extra, cls) => h('section', { class: 'panel ' + (cls || '') }, h('header', { class: 'panel-head' }, h('h3', null, title), extra || null), body);

    root.append(
      h('div', { class: 'lab' },
        panel('Try it', h('div', null, controlsHost, player), null, 'panel-controls'),
        h('div', { class: 'lab-grid' },
          h('div', { class: 'lab-col' },
            panel('Class diagram (UML)', h('div', { class: 'diagram-scroll' }, umlSvg), h('span', { class: 'panel-extra' }, h('a', { class: 'read-uml', href: '#/uml/uml-class', title: 'How to read a class diagram' }, 'How to read'), umlLegend()), 'panel-uml'),
            panel('Objects at runtime', h('div', { class: 'diagram-scroll' }, rtSvg), h('a', { class: 'read-uml', href: '#/uml/uml-object', title: 'How to read an object diagram' }, 'How to read'), 'panel-rt')),
          panel('C# (.NET 8+)', codeBox, copyBtn, 'panel-code')),
        panel('Console', consoleBox, clearBtn, 'panel-console')));

    const api = {
      get state() { return state; },
      run,
      refresh: () => render(false),
      h
    };
    controlsHost._api = api;
    if (pattern.controls) controlsHost.append(pattern.controls(api));

    function commit() {
      // Finish the current run: apply every remaining step and keep its output.
      for (let i = idx + 1; i < steps.length; i++) if (steps[i].after) steps[i].after(state);
      committedLog = committedLog.concat(steps.slice(clearedAt + 1).flatMap(s => (s.log ? [].concat(s.log) : [])));
      base = clone(state);
      steps = []; idx = -1;
    }

    function run(action, args) {
      pause();
      if (steps.length) commit();
      if (typeof action === 'function') { action(state, args); base = clone(state); render(false); return; }
      const fn = pattern.actions[action];
      steps = fn(clone(state), args) || [];
      base = clone(state);
      idx = -1; clearedAt = -1;
      if (!steps.length) { render(false); return; }
      play();
    }

    function goTo(i, animate) {
      state = clone(base);
      for (let j = 0; j <= i; j++) if (steps[j] && steps[j].after) steps[j].after(state);
      idx = i;
      render(animate);
    }

    function next() {
      if (idx < steps.length - 1) { goTo(idx + 1, true); return true; }
      return false;
    }

    function play() {
      if (!steps.length) { DPS.toast('Use the buttons above to start a scenario'); return; }
      if (idx >= steps.length - 1) goTo(-1);
      playing = true; playBtn.textContent = '\u23F8 Pause';
      tick();
    }
    function tick() {
      clearTimeout(timer);
      if (!playing) return;
      if (!next()) { pause(); return; }
      timer = setTimeout(tick, 1500 / speed);
    }
    function pause() {
      playing = false; clearTimeout(timer);
      playBtn.textContent = '\u25B6 Play';
    }

    let lastCode = null;
    function render(animate) {
      const step = steps[idx] || null;
      const code = pattern.code(state);
      if (code !== lastCode) { renderCode(codeBox, code); lastCode = code; }
      umlSvg._gen = (umlSvg._gen || 0) + 1; rtSvg._gen = (rtSvg._gen || 0) + 1;
      const extraUml = pattern.umlHighlight ? pattern.umlHighlight(state) : {};
      renderUml(umlSvg, pattern.uml, step ? Object.assign({ dim: extraUml.dim }, step.uml) : extraUml);
      renderRuntime(rtSvg, pattern.runtime(state), step ? step.rt : null);
      highlightCodeTags(codeBox, step ? step.lines : []);
      if (step) { panToHighlight(umlSvg); panToHighlight(rtSvg); }
      if (step) {
        narr.innerHTML = step.text;
        counter.textContent = `Step ${idx + 1} / ${steps.length}`;
      } else {
        narr.innerHTML = pattern.labIntro || 'Use the controls above to run a scenario, then step through it.';
        counter.textContent = steps.length ? `Ready \u00B7 ${steps.length} steps` : '';
      }
      renderConsole();
      if (pattern.updateControls) pattern.updateControls(controlsHost, state);
      if (animate && step && step.msg) {
        const d = 900 / speed;
        for (const m of [].concat(step.msg)) {
          const svg = m.on === 'uml' ? umlSvg : rtSvg;
          animateToken(svg, m.from, m.to, m.label, { duration: d, kind: m.kind });
        }
      }
    }

    function renderConsole() {
      const lines = committedLog.concat(steps.slice(clearedAt + 1, idx + 1).flatMap(s => (s.log ? [].concat(s.log) : [])));
      consoleBox.innerHTML = '';
      if (!lines.length) consoleBox.append(h('div', { class: 'con-line muted' }, '// output appears here'));
      for (const l of lines) {
        const o = typeof l === 'string' ? { text: l } : l;
        consoleBox.append(h('div', { class: 'con-line ' + (o.kind || 'out') }, o.text));
      }
      consoleBox.scrollTop = consoleBox.scrollHeight;
    }

    root.addEventListener('keydown', e => {
      if (e.target.matches('input, select, textarea')) return;
      if (e.key === 'ArrowRight') { pause(); next(); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { pause(); if (idx > -1) goTo(idx - 1); e.preventDefault(); }
    });

    render(false);
    return { destroy: () => pause() };
  }

  Object.assign(DPS, { panToHighlight, umlLegend, h, esc, clone, renderUml, renderRuntime, animateToken, renderCode, highlightCodeTags, highlightLine, mountLab });
})();

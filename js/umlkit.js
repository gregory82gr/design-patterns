/* Small helpers that draw UML notation as SVG strings, for the UML section's figures and
   step-by-step builds. Every helper takes a key (k) so the part can be clicked and explained;
   pass null for parts that need no explanation. Markers: see DPS.figSvg in figures.js. */
window.DPS = window.DPS || {};
(function () {
  const { T, esc } = DPS.fig;
  const K = k => (k ? ` data-k="${k}"` : '');
  const LH = 16;

  /* A group shown from step n onwards in the step-by-step tab. */
  const S = (n, inner) => `<g data-s="${n}">${inner}</g>`;
  const G = (k, inner) => `<g${K(k)}>${inner}</g>`;

  function member(x, y, m) {
    let cls = 'fm', deco = '';
    if (m.startsWith('~')) { cls += ' fital'; m = m.slice(1); }
    if (m.startsWith('_')) { deco = ' text-decoration="underline"'; m = m.slice(1); }
    return `<text x="${x}" y="${y}" class="ft ${cls}"${deco}>${esc(m)}</text>`;
  }

  /* Class box: name compartment, attributes, operations. Prefix a member with ~ for italic
     (abstract), _ for underline (static). Returns the SVG; clsH gives its height. */
  function clsH(attrs, ops, o = {}) {
    let hh = o.stereo ? 40 : 28;
    if (attrs) hh += Math.max(attrs.length, o.minLines || 0) * LH + 8;
    if (ops) hh += ops.length * LH + 8;
    return hh;
  }
  function cls(k, x, y, w, name, attrs, ops, o = {}) {
    const hh = o.h || clsH(attrs, ops, o);
    let s = `<g${K(k)} class="uc"><rect class="fs ${o.c || 'c-blue'}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="3"/>`;
    let yy = y;
    if (o.stereo) { s += T(x + w / 2, y + 15, `\u00AB${o.stereo}\u00BB`, { cls: 'fsm' }); yy += 12; }
    s += `<text x="${x + w / 2}" y="${yy + 19}" class="ft fbold${o.abstract ? ' fital' : ''}" text-anchor="middle"${o.underline ? ' text-decoration="underline"' : ''}>${esc(name)}</text>`;
    yy = y + (o.stereo ? 40 : 28);
    for (const list of [attrs, ops]) {
      if (!list) continue;
      s += `<line class="fsep" x1="${x}" y1="${yy}" x2="${x + w}" y2="${yy}"/>`;
      yy += 4;
      for (const m of list) { yy += LH; s += member(x + 8, yy - 4, m); }
      yy += 4 + (list === attrs && o.minLines ? Math.max(0, o.minLines - list.length) * LH : 0);
    }
    return s + '</g>';
  }

  /* Object (instance): underlined "name : Type" and slot values. */
  function obj(k, x, y, w, name, slots, o = {}) {
    const hh = 28 + (slots && slots.length ? slots.length * LH + 8 : 0);
    let s = `<g${K(k)}><rect class="fs ${o.c || 'c-green'}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="3"/>` +
      `<text x="${x + w / 2}" y="${y + 19}" class="ft fbold" text-anchor="middle" text-decoration="underline">${esc(name)}</text>`;
    if (slots && slots.length) {
      s += `<line class="fsep" x1="${x}" y1="${y + 28}" x2="${x + w}" y2="${y + 28}"/>`;
      slots.forEach((m, i) => { s += member(x + 8, y + 28 + 4 + (i + 1) * LH - 4, m); });
    }
    return s + '</g>';
  }

  /* UML line. o.end: tri | open | fill | ah | none; o.start: dia | fdia | open; o.dash; o.label (+lx, ly, la). */
  function line(x1, y1, x2, y2, o = {}) {
    return poly([[x1, y1], [x2, y2]], o);
  }
  function poly(pts, o = {}) {
    const end = o.end === undefined ? 'open' : o.end;
    let s = `<polyline${K(o.k)} class="fu${o.dash ? ' fdash' : ''}${o.cls ? ' ' + o.cls : ''}" points="${pts.map(p => p.join(',')).join(' ')}" fill="none"` +
      (end && end !== 'none' ? ` marker-end="url(#@${end})"` : '') + (o.start ? ` marker-start="url(#@${o.start})"` : '') + '/>';
    if (o.label) {
      const a = pts[0], b = pts[pts.length - 1];
      s += T(o.lx != null ? o.lx : (a[0] + b[0]) / 2, o.ly != null ? o.ly : (a[1] + b[1]) / 2 - 6, o.label, { cls: 'fsm ' + (o.lcls || 'flab'), a: o.la });
    }
    return s;
  }
  const small = (x, y, t, a) => T(x, y, t, { cls: 'fsm', a: a || 'middle' });

  /* Stick-figure actor with its name below. */
  function actor(k, x, y, name, o = {}) {
    return `<g${K(k)} class="factor"><circle class="fs ${o.c || 'c-neutral'}" cx="${x}" cy="${y + 9}" r="9"/>` +
      `<line class="fu" x1="${x}" y1="${y + 18}" x2="${x}" y2="${y + 40}"/><line class="fu" x1="${x - 14}" y1="${y + 26}" x2="${x + 14}" y2="${y + 26}"/>` +
      `<line class="fu" x1="${x}" y1="${y + 40}" x2="${x - 11}" y2="${y + 58}"/><line class="fu" x1="${x}" y1="${y + 40}" x2="${x + 11}" y2="${y + 58}"/>` +
      `<rect x="${x - 40}" y="${y}" width="80" height="78" fill="transparent"/>` + T(x, y + 74, name, { cls: 'fbold fsm' }) + '</g>';
  }

  /* Use case ellipse, optionally with two text lines. */
  function usecase(k, cx, cy, rx, ry, text, o = {}) {
    const lines = text.split('\n');
    return `<g${K(k)}><ellipse class="fs ${o.c || 'c-amber'}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>` +
      lines.map((t, i) => T(cx, cy + 5 + (i - (lines.length - 1) / 2) * 15, t, { cls: i === 0 ? 'fbold' : 'fsm' })).join('') + '</g>';
  }

  /* Plain rectangle frame with a name tab in the corner (sd, act, stm, pkg ... frames). */
  function frame(k, x, y, w, hh, label, o = {}) {
    const tw = o.tw || Math.max(60, label.length * 6.6 + 22);
    return `<g${K(k)}><rect class="fframe" x="${x}" y="${y}" width="${w}" height="${hh}"/>` +
      `<path class="fframe-tab" d="M${x},${y} h${tw} v12 l-8,9 H${x} z"/>` + T(x + 8, y + 15, label, { cls: 'fsm fbold', a: 'start' }) + '</g>';
  }

  /* System boundary for use case diagrams: a rectangle with its name on top. */
  function boundary(k, x, y, w, hh, name) {
    return `<g${K(k)}><rect class="fbox" x="${x}" y="${y}" width="${w}" height="${hh}" rx="2"/>` + T(x + w / 2, y + 20, name, { cls: 'fbold' }) + '</g>';
  }

  /* Sequence diagram: lifeline head (box or actor) and dashed line. */
  function lifeline(k, x, top, bottom, name, o = {}) {
    const w = o.w || Math.max(90, name.length * 7.2 + 20);
    let head;
    if (o.actor) head = actor(null, x, top - 4, name);
    else head = `<rect class="fs ${o.c || 'c-blue'}" x="${x - w / 2}" y="${top}" width="${w}" height="32" rx="3"/>` + T(x, top + 21, name, { cls: 'fbold' });
    const y0 = o.actor ? top + 80 : top + 32;
    return `<g${K(k)}>${head}<line class="fu fdash" x1="${x}" y1="${y0}" x2="${x}" y2="${bottom}"/>` +
      (o.destroy ? `<path class="fu" d="M${x - 9},${bottom - 9} L${x + 9},${bottom + 9} M${x + 9},${bottom - 9} L${x - 9},${bottom + 9}"/>` : '') + '</g>';
  }
  const activation = (k, x, y1, y2, o = {}) => `<rect${K(k)} class="fact" x="${x - 6 + (o.dx || 0)}" y="${y1}" width="12" height="${y2 - y1}"/>`;

  /* Message between lifelines. kind: sync (filled head) | async (open head) | reply (dashed, open) | create (dashed, open). */
  function msg(k, x1, x2, y, label, o = {}) {
    const kind = o.kind || 'sync';
    const end = kind === 'sync' ? 'fill' : 'open';
    const dash = kind === 'reply' || kind === 'create';
    const lx = o.lx != null ? o.lx : (x1 + x2) / 2;
    if (x1 === x2) { // self call
      const d = `M${x1},${y} h40 v${o.self || 22} h-${34}`;
      return `<g${K(k)}><path class="fu" d="${d}" fill="none" marker-end="url(#@${end})"/>` + T(x1 + 46, y + 6, label, { cls: 'fsm', a: 'start' }) + '</g>';
    }
    return `<g${K(k)}><line class="fu${dash ? ' fdash' : ''}" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" marker-end="url(#@${end})"/>` +
      T(lx, y - 6, label, { cls: 'fsm' + (o.bold ? ' fbold' : '') }) + '</g>';
  }

  /* Combined fragment (alt, opt, loop, par ...) with optional guard and operand dividers. */
  function fragment(k, x, y, w, hh, op, guard, o = {}) {
    let s = `<g${K(k)}><rect class="ffrag" x="${x}" y="${y}" width="${w}" height="${hh}"/>` +
      `<path class="fframe-tab" d="M${x},${y} h${op.length * 8 + 18} v11 l-7,8 H${x} z"/>` + T(x + 7, y + 14, op, { cls: 'fsm fbold', a: 'start' });
    if (guard) s += T(x + op.length * 8 + 30, y + 15, guard, { cls: 'fsm fguard', a: 'start' });
    for (const [dy, g] of o.operands || []) {
      s += `<line class="fu fdash" x1="${x}" y1="${y + dy}" x2="${x + w}" y2="${y + dy}"/>` + (g ? T(x + 10, y + dy + 15, g, { cls: 'fsm fguard', a: 'start' }) : '');
    }
    return s + '</g>';
  }

  /* State (rounded) with optional internal behaviors. */
  function state(k, x, y, w, hh, name, lines, o = {}) {
    let s = `<g${K(k)}><rect class="fs ${o.c || 'c-violet'}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="${o.rx || 14}"/>` + T(x + w / 2, y + 19, name, { cls: 'fbold' });
    if (lines && lines.length) {
      s += `<line class="fsep" x1="${x}" y1="${y + 27}" x2="${x + w}" y2="${y + 27}"/>`;
      lines.forEach((t, i) => { s += T(x + 8, y + 43 + i * 15, t, { cls: 'fsm', a: 'start' }); });
    }
    return s + '</g>';
  }
  const initial = (k, x, y) => `<circle${K(k)} class="fdot" cx="${x}" cy="${y}" r="8"/>`;
  const final = (k, x, y) => `<g${K(k)}><circle class="fring" cx="${x}" cy="${y}" r="11"/><circle class="fdot" cx="${x}" cy="${y}" r="6.5"/></g>`;
  const flowFinal = (k, x, y) => `<g${K(k)}><circle class="fring" cx="${x}" cy="${y}" r="10"/><path class="fu" d="M${x - 7},${y - 7} L${x + 7},${y + 7} M${x + 7},${y - 7} L${x - 7},${y + 7}"/></g>`;
  const diamond = (k, cx, cy, r = 14, c = 'c-neutral') => `<polygon${K(k)} class="fs ${c}" points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}"/>`;
  const bar = (k, x, y, w, hh) => `<rect${K(k)} class="fdot" x="${x}" y="${y}" width="${w}" height="${hh}" rx="2"/>`;
  const action = (k, x, y, w, hh, text, o = {}) => {
    const lines = text.split('\n');
    return `<g${K(k)}><rect class="fs ${o.c || 'c-green'}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="${o.rx == null ? 12 : o.rx}"/>` +
      lines.map((t, i) => T(x + w / 2, y + hh / 2 + 5 + (i - (lines.length - 1) / 2) * 15, t, { cls: o.bold === false ? '' : 'fbold' })).join('') + '</g>';
  };

  /* Package: folder with a tab. */
  function pkg(k, x, y, w, hh, name, o = {}) {
    const tw = o.tw || Math.min(w - 10, Math.max(70, name.length * 7.4 + 18));
    return `<g${K(k)}><path class="fs ${o.c || 'c-amber'}" d="M${x},${y} h${tw} v18 h${w - tw} v${hh - 18} h-${w} z"/>` +
      `<line class="fsep" x1="${x}" y1="${y + 18}" x2="${x + tw}" y2="${y + 18}"/>` +
      (o.nameInTab ? T(x + 8, y + 14, name, { cls: 'fbold fsm', a: 'start' }) : T(x + w / 2, y + (o.ny || 44), name, { cls: 'fbold' })) + '</g>';
  }

  /* Component: rectangle with the component icon in the corner. */
  function comp(k, x, y, w, hh, name, o = {}) {
    const ix = x + w - 26, iy = y + 8;
    return `<g${K(k)}><rect class="fs ${o.c || 'c-blue'}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="3"/>` +
      `<rect class="ficon" x="${ix}" y="${iy}" width="16" height="20"/><rect class="ficon" x="${ix - 5}" y="${iy + 4}" width="10" height="4"/><rect class="ficon" x="${ix - 5}" y="${iy + 12}" width="10" height="4"/>` +
      T(x + w / 2, y + (o.ny || hh / 2) - 2, '\u00ABcomponent\u00BB', { cls: 'fsm' }) + T(x + w / 2, y + (o.ny || hh / 2) + 14, name, { cls: 'fbold' }) + '</g>';
  }
  /* Provided interface (lollipop) at (x, y) sticking out in direction dir ('r' | 'l' | 'u' | 'd'). */
  function lollipop(k, x, y, dir, name, o = {}) {
    const L = 22, r = 8;
    const d = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] }[dir];
    const cx = x + d[0] * (L + r), cy = y + d[1] * (L + r);
    const tx = cx + d[0] * 14 + (d[0] === 0 ? 0 : 0), ty = cy + (d[1] === 0 ? -14 : d[1] * 24);
    return `<g${K(k)}><line class="fu" x1="${x}" y1="${y}" x2="${x + d[0] * L}" y2="${y + d[1] * L}"/><circle class="fball" cx="${cx}" cy="${cy}" r="${r}"/>` +
      T(o.tx != null ? o.tx : tx, o.ty != null ? o.ty : ty, name, { cls: 'fsm', a: o.a || (d[0] > 0 ? 'start' : d[0] < 0 ? 'end' : 'middle') }) + '</g>';
  }
  /* Required interface (socket): a half circle opening towards dir. */
  function socket(k, x, y, dir, name, o = {}) {
    const L = 22, r = 11;
    const d = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] }[dir];
    const ex = x + d[0] * L, ey = y + d[1] * L, cx = ex + d[0] * r, cy = ey + d[1] * r;
    const sweep = 1;
    let arc;
    if (d[0]) arc = `M${cx},${cy - r} A${r},${r} 0 0 ${d[0] > 0 ? 0 : 1} ${cx},${cy + r}`;
    else arc = `M${cx - r},${cy} A${r},${r} 0 0 ${d[1] > 0 ? 1 : 0} ${cx + r},${cy}`;
    void sweep;
    return `<g${K(k)}><line class="fu" x1="${x}" y1="${y}" x2="${ex}" y2="${ey}"/><path class="fu" d="${arc}" fill="none"/>` +
      T(o.tx != null ? o.tx : cx, o.ty != null ? o.ty : cy - 16, name, { cls: 'fsm', a: o.a || 'middle' }) + '</g>';
  }
  const port = (k, x, y) => `<rect${K(k)} class="fport" x="${x - 6}" y="${y - 6}" width="12" height="12"/>`;

  /* Deployment node: a 3D box. */
  function node3d(k, x, y, w, hh, name, o = {}) {
    const d = 12;
    return `<g${K(k)}><path class="fs ${o.c || 'c-neutral'}" d="M${x},${y + d} l${d},-${d} h${w} v${hh} l-${d},${d} H${x} z"/>` +
      `<path class="fu" d="M${x},${y + d} h${w} v${hh} M${x + w},${y + d} l${d},-${d}"/>` +
      (o.stereo ? T(x + w / 2, y + d + 16, `\u00AB${o.stereo}\u00BB`, { cls: 'fsm' }) : '') +
      T(x + w / 2, y + d + (o.stereo ? 32 : 20), name, { cls: 'fbold' }) + '</g>';
  }
  /* Artifact: document box with a folded corner. */
  function artifact(k, x, y, w, hh, name, o = {}) {
    return `<g${K(k)}><rect class="fs ${o.c || 'c-amber'}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="2"/>` +
      `<path class="ficon" d="M${x + w - 18},${y + 6} h8 l5,5 v13 h-13 z"/>` +
      T(x + w / 2, y + hh / 2 - 2, '\u00ABartifact\u00BB', { cls: 'fsm' }) + T(x + w / 2, y + hh / 2 + 14, name, { cls: 'fbold fsm' }) + '</g>';
  }

  /* Note with a folded corner, optionally anchored with a dashed line. */
  function note(k, x, y, w, lines, o = {}) {
    const L = lines.split('\n');
    const hh = L.length * 15 + 12;
    let s = `<g${K(k)}><path class="fnote" d="M${x},${y} h${w - 10} l10,10 v${hh - 10} h-${w} z"/>` +
      L.map((t, i) => T(x + 8, y + 18 + i * 15, t, { cls: 'fsm', a: 'start' })).join('');
    if (o.to) s += `<line class="fu fdash" x1="${o.from ? o.from[0] : x}" y1="${o.from ? o.from[1] : y + hh / 2}" x2="${o.to[0]}" y2="${o.to[1]}"/>`;
    return s + '</g>';
  }


  /* Class box with pattern-role tags above the name, for "Patterns in combination".
     roles: [[color, 'Pattern: Role'], ...]; the box takes the first role's color unless o.c is set. */
  const RT = 14;
  const rclsH = (roles, attrs, ops) => clsH(attrs, ops) + roles.length * RT + (roles.length ? 4 : 0);
  function rcls(k, x, y, w, name, roles, attrs, ops, o = {}) {
    const top = roles.length * RT + (roles.length ? 4 : 0);
    const hh = clsH(attrs, ops) + top;
    const color = o.c || 'c-' + roles[0][0];
    let s = `<g${K(k)} class="uc"><rect class="fs ${color}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="3"/>`;
    roles.forEach(([c, t], i) => { s += `<text x="${x + w / 2}" y="${y + 13 + i * RT}" class="ft ftag ftag-${c}" text-anchor="middle">${esc(t)}</text>`; });
    const yy = y + top;
    s += `<text x="${x + w / 2}" y="${yy + 19}" class="ft fbold${o.abstract ? ' fital' : ''}" text-anchor="middle">${esc(name)}</text>`;
    let cy = yy + 28;
    for (const list of [attrs, ops]) {
      if (!list) continue;
      s += `<line class="fsep" x1="${x}" y1="${cy}" x2="${x + w}" y2="${cy}"/>`;
      cy += 4;
      for (const m of list) { cy += LH; s += member(x + 8, cy - 4, m); }
      cy += 4;
    }
    return s + '</g>';
  }
  /* Legend: colored squares with pattern names, laid out in a row. */
  function legend(x, y, items) {
    let s = '<g class="flegend">', cx = x;
    for (const [c, t] of items) {
      s += `<rect class="fs c-${c}" x="${cx}" y="${y - 10}" width="12" height="12" rx="2"/>` + T(cx + 18, y, t, { cls: 'fsm fbold', a: 'start' });
      cx += 30 + t.length * 7.2;
    }
    return s + '</g>';
  }

  DPS.uk = { rcls, rclsH, legend, S, G, cls, clsH, obj, line, poly, small, actor, usecase, frame, boundary, lifeline, activation, msg, fragment, state, initial, final, flowFinal, diamond, bar, action, pkg, comp, lollipop, socket, port, node3d, artifact, note, T, LH };
})();

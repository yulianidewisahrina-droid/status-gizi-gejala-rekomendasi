/* ============================================================
   FUZZY-CORE.JS
   Mesin inferensi Fuzzy Mamdani generik (fuzzifikasi -> aturan ->
   implikasi min -> agregasi max -> defuzzifikasi centroid) beserta
   helper render grafik SVG. Dipakai ulang oleh semua modul.
   ============================================================ */

/* ---------- Fungsi keanggotaan dasar ---------- */
function trapmf(x, a, b, c, d) {
  if (x <= a || x >= d) return 0;
  if (x >= b && x <= c) return 1;
  if (x > a && x < b) return (x - a) / (b - a);
  if (x > c && x < d) return (d - x) / (d - c);
  return 0;
}
function trimf(x, a, b, c) { return trapmf(x, a, b, b, c); }

/* ---------- Mesin Mamdani generik ---------- */
function fuzzify(sets, x) {
  return sets.map(s => ({ ...s, degree: Math.max(0, Math.min(1, s.mf(x))) }));
}

// rules: [{input:'KEY', output:'KEY'}], fuzzified: hasil fuzzify(), outputSetsMap: {KEY:{label,color,mf}}
function evaluateRules(rules, fuzzified, outputSetsMap) {
  return rules.map((r, i) => {
    const inSet = fuzzified.find(f => f.key === r.input);
    const out = outputSetsMap[r.output];
    return {
      id: i + 1,
      inputLabel: inSet.label,
      inputColor: inSet.color,
      outputKey: r.output,
      outputLabel: out.label,
      outputColor: out.color,
      alpha: inSet.degree,
    };
  });
}

function aggregate(firedRules, outputSetsMap, domain = [0, 100], steps = 241) {
  const [lo, hi] = domain;
  const xs = [], ys = [];
  for (let i = 0; i < steps; i++) {
    const x = lo + (hi - lo) * i / (steps - 1);
    let agg = 0;
    firedRules.forEach(r => {
      const clipped = Math.min(r.alpha, outputSetsMap[r.outputKey].mf(x));
      if (clipped > agg) agg = clipped;
    });
    xs.push(x); ys.push(agg);
  }
  return { xs, ys };
}

function centroid(xs, ys, domain = [0, 100]) {
  let num = 0, den = 0;
  for (let i = 0; i < xs.length; i++) { num += xs[i] * ys[i]; den += ys[i]; }
  if (den === 0) return (domain[0] + domain[1]) / 2;
  return num / den;
}

function finalLabel(outputSetsMap, usedKeys, z) {
  let best = null, bestDeg = -1;
  usedKeys.forEach(k => {
    const d = outputSetsMap[k].mf(z);
    if (d > bestDeg) { bestDeg = d; best = k; }
  });
  return best;
}

/* ---------- SVG helpers ---------- */
const SVGNS = "http://www.w3.org/2000/svg";
function el(name, attrs) {
  const e = document.createElementNS(SVGNS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function clearSvg(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }

const CW = 640, CH = 240, PAD_L = 42, PAD_R = 16, PAD_T = 14, PAD_B = 32;
const PLOT_W = CW - PAD_L - PAD_R, PLOT_H = CH - PAD_T - PAD_B;

function sx(domain, x) { return PAD_L + (x - domain[0]) / (domain[1] - domain[0]) * PLOT_W; }
function sy(v) { return PAD_T + (1 - v) * PLOT_H; }

function drawAxes(svg, domain, ticks) {
  svg.appendChild(el('line', { x1: PAD_L, y1: sy(0), x2: PAD_L + PLOT_W, y2: sy(0), class: 'axis-line' }));
  svg.appendChild(el('line', { x1: PAD_L, y1: PAD_T, x2: PAD_L, y2: PAD_T + PLOT_H, class: 'axis-line' }));
  [0, 0.5, 1].forEach(v => {
    const t = el('text', { x: PAD_L - 8, y: sy(v) + 3, class: 'tick-label', 'text-anchor': 'end' });
    t.textContent = v.toFixed(1);
    svg.appendChild(t);
  });
  ticks.forEach(tv => {
    const xx = sx(domain, tv);
    svg.appendChild(el('line', { x1: xx, y1: sy(0), x2: xx, y2: sy(0) + 4, class: 'axis-line' }));
    const t = el('text', { x: xx, y: CH - 10, class: 'tick-label', 'text-anchor': 'middle' });
    t.textContent = tv;
    svg.appendChild(t);
  });
}

function curvePath(domain, mf, samples = 140) {
  let d = '';
  for (let i = 0; i <= samples; i++) {
    const x = domain[0] + (domain[1] - domain[0]) * i / samples;
    const y = mf(x);
    const X = sx(domain, x), Y = sy(y);
    d += (i === 0 ? 'M' : 'L') + X.toFixed(1) + ' ' + Y.toFixed(1) + ' ';
  }
  return d;
}

function renderInputChart(svgId, legendId, sets, domain, ticks, xVal) {
  const svg = document.getElementById(svgId);
  clearSvg(svg);
  drawAxes(svg, domain, ticks);
  sets.forEach(s => {
    svg.appendChild(el('path', { d: curvePath(domain, s.mf), class: 'mf-curve', stroke: s.color }));
  });
  const mx = sx(domain, xVal);
  svg.appendChild(el('line', { x1: mx, y1: PAD_T, x2: mx, y2: sy(0), class: 'marker-line' }));
  const lbl = el('text', { x: mx, y: PAD_T - 2, class: 'tick-label', 'text-anchor': 'middle', 'font-weight': '600', fill: 'var(--ink)' });
  lbl.textContent = (Math.round(xVal * 100) / 100);
  svg.appendChild(lbl);

  const fz = fuzzify(sets, xVal);
  fz.forEach(f => {
    if (f.degree > 0.002) {
      svg.appendChild(el('circle', { cx: mx, cy: sy(f.degree), r: 4.5, fill: f.color, stroke: '#fff', 'stroke-width': 1.4 }));
    }
  });

  if (legendId) {
    const legend = document.getElementById(legendId);
    legend.innerHTML = '';
    fz.forEach(f => {
      const item = document.createElement('div');
      item.className = 'legend-item' + (f.degree > 0.002 ? ' on' : '');
      item.innerHTML = `<span class="legend-dot" style="background:${f.color}"></span>${f.label} <span class="deg">μ=${f.degree.toFixed(2)}</span>`;
      legend.appendChild(item);
    });
  }
  return fz;
}

function renderRuleTable(tableId, rules, premiseLabel) {
  const tbody = document.querySelector('#' + tableId + ' tbody');
  tbody.innerHTML = '';
  rules.forEach(r => {
    const tr = document.createElement('tr');
    if (r.alpha > 0.002) tr.className = 'fired';
    tr.innerHTML = `
      <td class="rule-id">R${String(r.id).padStart(2, '0')}</td>
      <td>IF ${premiseLabel} is <b style="color:${r.inputColor}">${r.inputLabel}</b></td>
      <td>THEN Status is <b style="color:${r.outputColor}">${r.outputLabel}</b></td>
      <td>
        <div style="display:flex; align-items:center;">
          <div class="strength-bar"><div class="strength-fill" style="width:${(r.alpha * 100).toFixed(0)}%; background:${r.outputColor}"></div></div>
          <span class="alpha-val">${r.alpha.toFixed(2)}</span>
        </div>
      </td>`;
    tbody.appendChild(tr);
  });
}

function renderOutputChart(svgId, outputSetsMap, usedKeys, xs, ys, cx, domain = [0, 100], ticks = [0, 25, 50, 75, 100]) {
  const svg = document.getElementById(svgId);
  clearSvg(svg);
  drawAxes(svg, domain, ticks);
  usedKeys.forEach(k => {
    const s = outputSetsMap[k];
    svg.appendChild(el('path', { d: curvePath(domain, s.mf), class: 'mf-curve', stroke: s.color, opacity: 0.28, 'stroke-width': 1.4 }));
  });
  let d = 'M' + sx(domain, xs[0]) + ' ' + sy(0) + ' ';
  xs.forEach((x, i) => { d += 'L' + sx(domain, x).toFixed(1) + ' ' + sy(ys[i]).toFixed(1) + ' '; });
  d += 'L' + sx(domain, xs[xs.length - 1]) + ' ' + sy(0) + ' Z';
  svg.appendChild(el('path', { d, fill: 'var(--sage-deep)', opacity: 0.35, stroke: 'none' }));
  svg.appendChild(el('path', { d, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.6 }));
  const cxpix = sx(domain, cx);
  svg.appendChild(el('line', { x1: cxpix, y1: PAD_T, x2: cxpix, y2: sy(0), class: 'marker-line', stroke: 'var(--coral)' }));
  const t = el('text', { x: cxpix, y: PAD_T - 2, class: 'tick-label', 'text-anchor': 'middle', 'font-weight': '700', fill: 'var(--coral)' });
  t.textContent = 'z=' + cx.toFixed(1);
  svg.appendChild(t);
}

/* ---------- Gauge (dial semicircular) ---------- */
function polarPoint(cx, cy, r, angleDeg) {
  const a = angleDeg * Math.PI / 180;
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
}
function valueToAngle(v, domain = [0, 100]) {
  const t = (v - domain[0]) / (domain[1] - domain[0]);
  return 180 - t * 180;
}

function renderGauge(svgId, value, outputSetsMap, usedKeys, zones, domain = [0, 100]) {
  const svg = document.getElementById(svgId);
  clearSvg(svg);
  const cx = 200, cy = 185, R = 150, R2 = 112;
  zones.filter(z => usedKeys.includes(z.key)).forEach(z => {
    const a1 = valueToAngle(z.from, domain), a2 = valueToAngle(z.to, domain);
    const [x1, y1] = polarPoint(cx, cy, R, a1);
    const [x2, y2] = polarPoint(cx, cy, R, a2);
    const large = (a1 - a2) > 180 ? 1 : 0;
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    svg.appendChild(el('path', { d, fill: 'none', stroke: outputSetsMap[z.key].color, 'stroke-width': 22, 'stroke-linecap': 'butt' }));
  });
  const span = domain[1] - domain[0];
  const step = span / 10;
  for (let i = 0; i <= 10; i++) {
    const v = domain[0] + step * i;
    const a = valueToAngle(v, domain);
    const [tx1, ty1] = polarPoint(cx, cy, R + 16, a);
    const [tx2, ty2] = polarPoint(cx, cy, R + 2, a);
    svg.appendChild(el('line', { x1: tx1, y1: ty1, x2: tx2, y2: ty2, stroke: 'var(--ink)', 'stroke-width': 1 }));
  }
  const ang = valueToAngle(value, domain);
  const [nx, ny] = polarPoint(cx, cy, R2, ang);
  const g = el('g', { class: 'needle' });
  g.appendChild(el('line', { x1: cx, y1: cy, x2: nx, y2: ny, stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linecap': 'round' }));
  svg.appendChild(g);
  svg.appendChild(el('circle', { cx, cy, r: 9, fill: 'var(--ink)' }));
  svg.appendChild(el('circle', { cx, cy, r: 3, fill: 'var(--paper)' }));
  svg.appendChild(el('line', { x1: cx - R, y1: cy, x2: cx + R, y2: cy, stroke: 'var(--line)', 'stroke-width': 1 }));
}

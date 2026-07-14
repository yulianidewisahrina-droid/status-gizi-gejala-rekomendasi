/* ============================================================
   MODULE-GEJALA.JS — Deteksi Defisiensi/Gizi via Gejala Klinis
   Setiap aturan Pxx (AND gejala) diubah menjadi rasio kecocokan (%)
   lalu difuzzifikasi & diinferensi Mamdani (Rendah/Sedang/Tinggi)
   sehingga tiap gejala yang cocok tetap berkontribusi secara gradual,
   bukan potong-mati seperti forward chaining biner.
   ============================================================ */
let gjResults = [];
let gjSelectedId = DIAG_RULES[0].id;

function buildChecklist(containerId, list) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  list.forEach(([code, label]) => {
    const div = document.createElement('div');
    div.className = 'gejala-item';
    div.innerHTML = `
      <input type="checkbox" id="g-${code}" data-code="${code}">
      <label for="g-${code}"><span class="code">${code}</span>${label}</label>`;
    container.appendChild(div);
  });
  container.querySelectorAll('input[type=checkbox]').forEach(cb => {
    cb.addEventListener('change', computeAllDiagnoses);
  });
}

function isChecked(code) {
  const cb = document.getElementById('g-' + code);
  return cb ? cb.checked : false;
}

function computeAllDiagnoses() {
  gjResults = DIAG_RULES.map(rule => {
    const checkedList = rule.gejala.filter(isChecked);
    const percent = (checkedList.length / rule.gejala.length) * 100;

    const fz = fuzzify(LEVEL_IN_SETS, percent);
    const fired = evaluateRules(LEVEL_RULES, fz, LEVEL_OUT_SETS);
    const { xs, ys } = aggregate(fired, LEVEL_OUT_SETS, LEVEL_DOMAIN);
    const z = centroid(xs, ys, LEVEL_DOMAIN);
    const labelKey = finalLabel(LEVEL_OUT_SETS, ['Rendah', 'Sedang', 'Tinggi'], z);

    return {
      id: rule.id, label: rule.label, gejala: rule.gejala,
      checkedList, percent, fz, fired, xs, ys, z, labelKey,
    };
  }).sort((a, b) => b.z - a.z);

  renderDiagList();
  if (!gjResults.find(r => r.id === gjSelectedId)) gjSelectedId = gjResults[0].id;
  renderDiagDetail(gjSelectedId);
  if (typeof updateRekomendasi === 'function') updateRekomendasi();
}

function renderDiagList() {
  const list = document.getElementById('diag-list');
  list.innerHTML = '';
  gjResults.forEach(r => {
    const card = document.createElement('div');
    card.className = 'diag-card' + (r.id === gjSelectedId ? ' selected' : '');
    card.dataset.id = r.id;
    const color = LEVEL_OUT_SETS[r.labelKey].color;
    card.innerHTML = `
      <div class="diag-top">
        <span class="pid">${r.id}</span>
        <span class="pname">${r.label}</span>
        <span class="diag-score" style="color:${color}">${r.z.toFixed(1)}</span>
      </div>
      <div class="diag-meta">${r.checkedList.length}/${r.gejala.length} gejala cocok · ${r.percent.toFixed(0)}%</div>
      <div class="diag-bar"><div class="diag-bar-fill" style="width:${r.z.toFixed(1)}%; background:${color}"></div></div>
      <div style="margin-top:8px;"><span class="diag-badge" style="background:${color}">${r.labelKey}</span></div>
    `;
    card.addEventListener('click', () => {
      gjSelectedId = r.id;
      renderDiagList();
      renderDiagDetail(r.id);
    });
    list.appendChild(card);
  });
}

function renderDiagDetail(id) {
  const r = gjResults.find(x => x.id === id);
  if (!r) return;

  document.getElementById('gj-detail-title').textContent = `${r.id} — ${r.label}`;
  document.getElementById('gj-detail-meta').textContent =
    `Gejala terpenuhi: ${r.checkedList.length ? r.checkedList.join(', ') : '(belum ada)'} dari total ${r.gejala.length} (${r.gejala.join(', ')})`;

  renderInputChart('gj-chart', 'gj-legend', LEVEL_IN_SETS, LEVEL_DOMAIN, [25, 50, 75], r.percent);
  renderRuleTable('gj-rules', r.fired, 'Kecocokan');

  const usedKeys = ['Rendah', 'Sedang', 'Tinggi'];
  renderOutputChart('gj-out-chart', LEVEL_OUT_SETS, usedKeys, r.xs, r.ys, r.z, LEVEL_DOMAIN, [0, 25, 50, 75, 100]);

  document.getElementById('gj-score').textContent = r.z.toFixed(1);
  const labelEl = document.getElementById('gj-label');
  labelEl.textContent = LEVEL_OUT_SETS[r.labelKey].label;
  labelEl.style.background = LEVEL_OUT_SETS[r.labelKey].color;
  labelEl.style.color = '#fff';

  renderGauge('gj-gauge', r.z, LEVEL_OUT_SETS, usedKeys, LEVEL_ZONES, LEVEL_DOMAIN);
}

function initGejalaModule() {
  buildChecklist('gejala-fisik-grid', GEJALA_FISIK);
  buildChecklist('gejala-antro-grid', GEJALA_ANTRO);

  document.getElementById('gj-reset').addEventListener('click', () => {
    document.querySelectorAll('#gejala-fisik-grid input, #gejala-antro-grid input').forEach(cb => cb.checked = false);
    computeAllDiagnoses();
  });
  document.getElementById('gj-sample').addEventListener('click', () => {
    document.querySelectorAll('#gejala-fisik-grid input, #gejala-antro-grid input').forEach(cb => cb.checked = false);
    ['G01','G02','G03','G04','G05','G06'].forEach(c => { const cb = document.getElementById('g-'+c); if (cb) cb.checked = true; });
    computeAllDiagnoses();
  });

  computeAllDiagnoses();
}

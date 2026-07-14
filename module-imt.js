/* ============================================================
   MODULE-IMT.JS — Status Gizi Dewasa (Fuzzy Mamdani atas IMT)
   ============================================================ */
function computeIMT() {
  const bb = parseFloat(document.getElementById('imt-bb').value) || 0;
  const tb = parseFloat(document.getElementById('imt-tb').value) || 1;
  const m = tb / 100;
  const imt = m > 0 ? bb / (m * m) : 0;
  document.getElementById('imt-value').textContent = imt.toFixed(2) + ' kg/m²';
  const clamped = Math.max(IMT_DOMAIN[0], Math.min(IMT_DOMAIN[1], imt));

  renderInputChart('imt-chart', 'imt-legend', IMT_SETS, IMT_DOMAIN, [17, 18.5, 25, 27], clamped);
  const fz = fuzzify(IMT_SETS, clamped);
  const fired = evaluateRules(IMT_RULES, fz, NUTRI_OUT_SETS);
  renderRuleTable('imt-rules', fired, 'IMT');

  const { xs, ys } = aggregate(fired, NUTRI_OUT_SETS, NUTRI_DOMAIN);
  const z = centroid(xs, ys, NUTRI_DOMAIN);
  const usedKeys = ['Buruk', 'Kurang', 'Normal', 'Lebih', 'Obesitas'];
  renderOutputChart('imt-out-chart', NUTRI_OUT_SETS, usedKeys, xs, ys, z, NUTRI_DOMAIN);

  const labelKey = finalLabel(NUTRI_OUT_SETS, usedKeys, z);
  document.getElementById('imt-score').textContent = z.toFixed(1);
  const labelEl = document.getElementById('imt-label');
  labelEl.textContent = NUTRI_OUT_SETS[labelKey].label;
  labelEl.style.background = NUTRI_OUT_SETS[labelKey].color;
  labelEl.style.color = '#fff';

  renderGauge('imt-gauge', z, NUTRI_OUT_SETS, usedKeys, NUTRI_ZONES, NUTRI_DOMAIN);

  // Simpan hasil terkini agar bisa dibaca Modul C (Rekomendasi Gabungan).
  window.imtState = { imt, z, labelKey, label: NUTRI_OUT_SETS[labelKey].label, color: NUTRI_OUT_SETS[labelKey].color };
  if (typeof updateRekomendasi === 'function') updateRekomendasi();
}

function initIMTModule() {
  ['imt-bb', 'imt-tb'].forEach(id => document.getElementById(id).addEventListener('input', computeIMT));
  document.querySelectorAll('[data-imt-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [bb, tb] = btn.dataset.imtPreset.split(',');
      document.getElementById('imt-bb').value = bb;
      document.getElementById('imt-tb').value = tb;
      computeIMT();
    });
  });
  computeIMT();
}

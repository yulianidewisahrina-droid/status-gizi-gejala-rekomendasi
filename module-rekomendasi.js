/* ============================================================
   MODULE-REKOMENDASI.JS — Modul C: Ringkasan & Rekomendasi
   Menggabungkan skor Status Gizi (IMT, Modul A) dengan diagnosa
   gejala dominan (Modul B) menjadi satu saran/rekomendasi utuh.
   Ambang "dominan": skor kemungkinan (z) >= 50 (kategori Sedang/Tinggi).
   ============================================================ */
const DIAG_THRESHOLD = 50;

function updateRekomendasi() {
  const box = document.getElementById('rekom-box');
  if (!box) return;

  const imt = window.imtState;
  const diagAll = (typeof gjResults !== 'undefined' ? gjResults : []);
  const dominan = diagAll.filter(r => r.z >= DIAG_THRESHOLD).slice(0, 3);

  box.innerHTML = '';

  /* ---------- Baris ringkasan status ---------- */
  const summary = document.createElement('div');
  summary.className = 'rekom-summary';

  if (imt) {
    const imtChip = document.createElement('div');
    imtChip.className = 'rekom-chip';
    imtChip.innerHTML = `
      <span class="rekom-chip-label">Status Gizi (IMT)</span>
      <span class="rekom-chip-value" style="background:${imt.color}">${imt.label}</span>
      <span class="rekom-chip-sub">IMT ${imt.imt.toFixed(2)} kg/m² · skor ${imt.z.toFixed(1)}</span>`;
    summary.appendChild(imtChip);
  }

  const diagChip = document.createElement('div');
  diagChip.className = 'rekom-chip';
  if (dominan.length) {
    diagChip.innerHTML = `
      <span class="rekom-chip-label">Gejala Dominan</span>
      <div class="rekom-chip-tags">
        ${dominan.map(d => `<span class="rekom-tag" style="border-color:${LEVEL_OUT_SETS[d.labelKey].color}; color:${LEVEL_OUT_SETS[d.labelKey].color}">${d.label} · ${d.z.toFixed(0)}</span>`).join('')}
      </div>`;
  } else {
    diagChip.innerHTML = `
      <span class="rekom-chip-label">Gejala Dominan</span>
      <span class="rekom-chip-sub" style="margin-top:4px;">Belum ada diagnosa dengan skor kemungkinan ≥ ${DIAG_THRESHOLD} — centang gejala pada Modul B bila ada keluhan.</span>`;
  }
  summary.appendChild(diagChip);
  box.appendChild(summary);

  /* ---------- Rekomendasi gabungan ---------- */
  const rekomWrap = document.createElement('div');
  rekomWrap.className = 'rekom-list';

  // 1) Saran gaya hidup berdasarkan kategori IMT.
  if (imt && LIFESTYLE_ADVICE[imt.labelKey]) {
    const group = document.createElement('div');
    group.className = 'rekom-group';
    group.innerHTML = `<h4>Berdasarkan Status Gizi — <span style="color:${imt.color}">${imt.label}</span></h4>`;
    const ul = document.createElement('ul');
    LIFESTYLE_ADVICE[imt.labelKey].forEach(txt => {
      const li = document.createElement('li');
      li.textContent = txt;
      ul.appendChild(li);
    });
    group.appendChild(ul);
    rekomWrap.appendChild(group);
  }

  // 2) Saran spesifik per diagnosa gejala dominan (info vitamin / rujukan medis).
  if (dominan.length) {
    dominan.forEach(d => {
      const info = VITAMIN_INFO[d.id];
      if (!info) return;
      const group = document.createElement('div');
      group.className = 'rekom-group';

      if (info.rujukan) {
        group.innerHTML = `
          <h4>Berdasarkan Gejala — <span style="color:${LEVEL_OUT_SETS[d.labelKey].color}">${d.label}</span> (skor ${d.z.toFixed(1)})</h4>
          <p class="rekom-warn">${info.catatan}</p>`;
      } else {
        group.innerHTML = `
          <h4>Berdasarkan Gejala — <span style="color:${LEVEL_OUT_SETS[d.labelKey].color}">${d.label}</span> (skor ${d.z.toFixed(1)})</h4>
          <ul>
            <li><b>Sumber makanan:</b> ${info.sumber}</li>
            <li><b>Anjuran konsumsi:</b> ${info.anjuran}</li>
            <li><b>Saran pengolahan:</b> ${info.pengolahan}</li>
          </ul>`;
      }
      rekomWrap.appendChild(group);
    });
  } else {
    const group = document.createElement('div');
    group.className = 'rekom-group';
    group.innerHTML = `<p class="rekom-muted">Tidak ada gejala defisiensi yang cukup dominan untuk direkomendasikan solusi vitamin spesifik saat ini. Rekomendasi di atas hanya berdasarkan status gizi (IMT).</p>`;
    rekomWrap.appendChild(group);
  }

  box.appendChild(rekomWrap);

  const note = document.createElement('p');
  note.className = 'rekom-disclaimer';
  note.textContent = 'Rekomendasi ini bersifat edukatif, dihasilkan otomatis dari kombinasi skor IMT dan gejala yang dicentang — bukan pengganti pemeriksaan/diagnosis tenaga gizi atau tenaga kesehatan profesional.';
  box.appendChild(note);
}

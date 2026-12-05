/**
 * REGISTER ASET TRANSMISI — SPLIT SCREEN & MONTHLY AHI STACKED BAR
 * Untuk folder profile-asset (Menu Utama Profil Aset)
 */
(function () {
  let regChartMonthlyAHI = null;
  let activeLeftTab = 'unit-list'; // 'unit-list' | 'ahi-monthly'
  let activeUnitCode = 'UIP3B SUM';
  let activeKategori = 'Gardu Induk';
  let activeJenis = 'Power Transformer';
  let isBottomTableFullscreen = false;

  const UNIT_REGISTER_DATA = {
    'UIP3B SUM': {
      displayCode: 'P3BS',
      name: 'PLN UIP3B Sumatera',
      upt: 11, ultg: 40, gi: 247, bay: 3030,
      saltransKms: '22.779,49',
      kapasitasMva: '33.185',
      totalTrafoOp: 547,
      totalGiOp: 247,
      uptList: [
        { name: 'UPT PEKANBARU', ops: 29, bank500: 3, mva500: 501, total: 60, mvaTotal: 3329 },
        { name: 'UPT PADANG', ops: 28, bank500: 0, mva500: 0, total: 53, mvaTotal: 2819 },
        { name: 'UPT TANJUNG KARANG', ops: 32, bank500: 0, mva500: 0, total: 68, mvaTotal: 3846 },
        { name: 'UPT BENGKULU', ops: 14, bank500: 0, mva500: 0, total: 35, mvaTotal: 2535 },
        { name: 'UPT PADANG SIDEMPUAN', ops: 17, bank500: 0, mva500: 0, total: 38, mvaTotal: 2028 },
        { name: 'UPT PEMATANG SIANTAR', ops: 21, bank500: 0, mva500: 0, total: 39, mvaTotal: 2076 },
        { name: 'UPT BATURAJA', ops: 11, bank500: 7, mva500: 1169, total: 32, mvaTotal: 2717 },
        { name: 'UPT BANDA ACEH', ops: 20, bank500: 0, mva500: 0, total: 42, mvaTotal: 2336 },
        { name: 'UPT JAMBI', ops: 18, bank500: 3, mva500: 501, total: 45, mvaTotal: 3075 },
        { name: 'UPT PALEMBANG', ops: 26, bank500: 0, mva500: 0, total: 70, mvaTotal: 3552 },
        { name: 'UPT MEDAN', ops: 31, bank500: 0, mva500: 0, total: 65, mvaTotal: 4872 }
      ]
    },
    'UIT JBB': {
      displayCode: 'UIT JBB',
      name: 'PLN UIT Jawa Bagian Barat',
      upt: 6, ultg: 18, gi: 142, bay: 1840,
      saltransKms: '6.420,15',
      kapasitasMva: '28.940',
      totalTrafoOp: 412,
      totalGiOp: 142,
      uptList: [
        { name: 'UPT CILEGON', ops: 24, bank500: 6, mva500: 1500, total: 72, mvaTotal: 5420 },
        { name: 'UPT DURIKOSAMBI', ops: 26, bank500: 4, mva500: 1000, total: 84, mvaTotal: 6180 },
        { name: 'UPT CAWANG', ops: 28, bank500: 4, mva500: 1000, total: 78, mvaTotal: 5640 },
        { name: 'UPT PULOGADUNG', ops: 22, bank500: 2, mva500: 500, total: 64, mvaTotal: 4320 },
        { name: 'UPT GANDUL', ops: 24, bank500: 6, mva500: 1500, total: 68, mvaTotal: 4960 },
        { name: 'UPT BEKASI', ops: 18, bank500: 2, mva500: 500, total: 46, mvaTotal: 2420 }
      ]
    },
    'UIT JBT': {
      displayCode: 'UIT JBT',
      name: 'PLN UIT Jawa Bagian Tengah',
      upt: 10, ultg: 28, gi: 185, bay: 2290,
      saltransKms: '9.840,60',
      kapasitasMva: '24.650',
      totalTrafoOp: 468,
      totalGiOp: 185,
      uptList: [
        { name: 'UPT BANDUNG', ops: 24, bank500: 4, mva500: 1000, total: 68, mvaTotal: 4210 },
        { name: 'UPT KARAWANG', ops: 20, bank500: 4, mva500: 1000, total: 56, mvaTotal: 3680 },
        { name: 'UPT CIREBON', ops: 18, bank500: 2, mva500: 500, total: 48, mvaTotal: 2890 },
        { name: 'UPT SEMARANG', ops: 22, bank500: 4, mva500: 1000, total: 62, mvaTotal: 3840 },
        { name: 'UPT PURWOKERTO', ops: 16, bank500: 2, mva500: 500, total: 44, mvaTotal: 2340 },
        { name: 'UPT SALATIGA', ops: 17, bank500: 2, mva500: 500, total: 46, mvaTotal: 2410 },
        { name: 'UPT YOGYAKARTA', ops: 19, bank500: 0, mva500: 0, total: 50, mvaTotal: 2620 },
        { name: 'UPT TASIKMALAYA', ops: 15, bank500: 2, mva500: 500, total: 38, mvaTotal: 1920 },
        { name: 'UPT TEGAL', ops: 14, bank500: 0, mva500: 0, total: 32, mvaTotal: 1540 },
        { name: 'UPT KUDUS', ops: 16, bank500: 2, mva500: 500, total: 34, mvaTotal: 1780 }
      ]
    },
    'UIT JBM': {
      displayCode: 'UIT JBM',
      name: 'PLN UIT Jawa Bagian Timur & Bali',
      upt: 5, ultg: 17, gi: 138, bay: 1760,
      saltransKms: '7.620,30',
      kapasitasMva: '22.410',
      totalTrafoOp: 396,
      totalGiOp: 138,
      uptList: [
        { name: 'UPT SURABAYA', ops: 32, bank500: 6, mva500: 1500, total: 96, mvaTotal: 6120 },
        { name: 'UPT GRESIK', ops: 28, bank500: 4, mva500: 1000, total: 82, mvaTotal: 5180 },
        { name: 'UPT MALANG', ops: 26, bank500: 2, mva500: 500, total: 74, mvaTotal: 4240 },
        { name: 'UPT PROBOLINGGO', ops: 28, bank500: 4, mva500: 1000, total: 78, mvaTotal: 4110 },
        { name: 'UPT BALI', ops: 24, bank500: 0, mva500: 0, total: 66, mvaTotal: 2760 }
      ]
    },
    'UIP3B KAL': {
      displayCode: 'P3BKAL',
      name: 'PLN UIP3B Kalimantan',
      upt: 5, ultg: 14, gi: 86, bay: 980,
      saltransKms: '8.940,12',
      kapasitasMva: '9.420',
      totalTrafoOp: 214,
      totalGiOp: 86,
      uptList: [
        { name: 'UPT PONTIANAK', ops: 18, bank500: 0, mva500: 0, total: 46, mvaTotal: 1920 },
        { name: 'UPT BANJARMASIN', ops: 20, bank500: 0, mva500: 0, total: 52, mvaTotal: 2240 },
        { name: 'UPT BALIKPAPAN', ops: 19, bank500: 0, mva500: 0, total: 48, mvaTotal: 2180 },
        { name: 'UPT SAMARINDA', ops: 16, bank500: 0, mva500: 0, total: 38, mvaTotal: 1740 },
        { name: 'UPT PALANGKARAYA', ops: 13, bank500: 0, mva500: 0, total: 30, mvaTotal: 1340 }
      ]
    },
    'UIP3B SUL': {
      displayCode: 'P3BSUL',
      name: 'PLN UIP3B Sulawesi',
      upt: 5, ultg: 15, gi: 92, bay: 1040,
      saltransKms: '7.510,80',
      kapasitasMva: '8.860',
      totalTrafoOp: 228,
      totalGiOp: 92,
      uptList: [
        { name: 'UPT MAKASSAR', ops: 26, bank500: 0, mva500: 0, total: 68, mvaTotal: 2940 },
        { name: 'UPT MANADO', ops: 20, bank500: 0, mva500: 0, total: 48, mvaTotal: 2010 },
        { name: 'UPT PALU', ops: 16, bank500: 0, mva500: 0, total: 40, mvaTotal: 1520 },
        { name: 'UPT KENDARI', ops: 17, bank500: 0, mva500: 0, total: 42, mvaTotal: 1480 },
        { name: 'UPT GORONTALO', ops: 13, bank500: 0, mva500: 0, total: 30, mvaTotal: 910 }
      ]
    }
  };

  const MONTHS_12 = ['Sep 25', 'Okt 25', 'Nov 25', 'Des 25', 'Jan 26', 'Feb 26', 'Mar 26', 'Apr 26', 'Mei 26', 'Jun 26', 'Jul 26', 'Agu 26'];

  function getMonthlyAHISeries(unitCode, jenis) {
    const unit = UNIT_REGISTER_DATA[unitCode] || UNIT_REGISTER_DATA['UIP3B SUM'];
    const baseTotal = unit.totalTrafoOp || 400;
    const jenisFactor = jenis === 'Power Transformer' ? 1 : jenis === 'PMT' ? 1.45 : jenis === 'PMS' ? 1.8 : 0.85;
    const total = Math.round(baseTotal * jenisFactor);

    // Slight monthly progression toward Aug 2026
    const hi1 = [], hi2 = [], hi3 = [], hi4 = [], hi5 = [];
    for (let i = 0; i < 12; i++) {
      const drift = (i - 6) * 0.004;
      const p1 = Math.max(0.16, 0.24 - drift);
      const p2 = Math.max(0.24, 0.31 - drift * 0.5);
      const p3 = 0.24;
      const p4 = Math.max(0.08, 0.14 + drift * 0.9);
      const v1 = Math.round(total * p1);
      const v2 = Math.round(total * p2);
      const v3 = Math.round(total * p3);
      const v4 = Math.round(total * p4);
      const v5 = Math.max(8, total - v1 - v2 - v3 - v4);
      hi1.push(v1);
      hi2.push(v2);
      hi3.push(v3);
      hi4.push(v4);
      hi5.push(v5);
    }
    return { total, hi1, hi2, hi3, hi4, hi5 };
  }

  function openRegisterSplitView(unitCode) {
    activeUnitCode = UNIT_REGISTER_DATA[unitCode] ? unitCode : 'UIP3B SUM';
    document.body.classList.add('is-register-split-view');
    document.body.classList.remove('is-clean-initial-view');

    const panel = document.getElementById('registerSplitLeftPanel');
    const kpiBar = document.getElementById('registerMapKpiBar');
    const bottomTable = document.getElementById('registerBottomTableWrap');
    if (panel) panel.style.display = 'flex';
    if (kpiBar) kpiBar.style.display = 'flex';
    if (bottomTable) bottomTable.style.display = 'block';

    renderRegisterLeftPanel();
    renderRegisterKpiBar();
    renderRegisterBottomTable();

    // Zoom map & show UPT dots on the right map
    if (typeof selectUnitIndukFromMap === 'function') {
      selectUnitIndukFromMap(activeUnitCode);
    }
    if (typeof mainMap !== 'undefined' && mainMap) {
      setTimeout(() => mainMap.invalidateSize(), 150);
    }
    if (typeof initLucide === 'function') initLucide();
  }

  function closeRegisterSplitView() {
    document.body.classList.remove('is-register-split-view');
    const panel = document.getElementById('registerSplitLeftPanel');
    const kpiBar = document.getElementById('registerMapKpiBar');
    const bottomTable = document.getElementById('registerBottomTableWrap');
    if (panel) panel.style.display = 'none';
    if (kpiBar) kpiBar.style.display = 'none';
    if (bottomTable) bottomTable.style.display = 'none';

    if (typeof returnToCleanInitialView === 'function') {
      returnToCleanInitialView();
    }
  }

  function switchRegisterLeftTab(tabId) {
    activeLeftTab = tabId;
    document.querySelectorAll('[data-reg-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-reg-tab') === tabId);
    });
    const listPane = document.getElementById('regTabUnitList');
    const ahiPane = document.getElementById('regTabAhiMonthly');
    if (listPane) listPane.style.display = tabId === 'unit-list' ? 'flex' : 'none';
    if (ahiPane) ahiPane.style.display = tabId === 'ahi-monthly' ? 'flex' : 'none';

    if (tabId === 'ahi-monthly') {
      setTimeout(renderMonthlyAHIStackedChart, 60);
    }
  }

  function renderRegisterLeftPanel() {
    const unit = UNIT_REGISTER_DATA[activeUnitCode] || UNIT_REGISTER_DATA['UIP3B SUM'];
    const uptGrid = document.getElementById('regUptCardsGrid');
    if (uptGrid) {
      uptGrid.innerHTML = unit.uptList.slice(0, 8).map(u => `
        <div class="reg-upt-card" onclick="selectUptFromMap && selectUptFromMap('${u.name}')" title="Klik untuk fokus ${u.name}">
          <div class="reg-upt-left">
            <span class="reg-upt-dot"></span>
            <span class="reg-upt-name">${u.name}</span>
          </div>
          <div class="reg-upt-right">
            <div class="reg-upt-val">${u.ops}</div>
            <div class="reg-upt-sub">operasi</div>
          </div>
        </div>
      `).join('');
    }

    const totalTrafoEl = document.getElementById('regFooterTrafoVal');
    const totalGiEl = document.getElementById('regFooterGiVal');
    const totalTrafoLbl = document.getElementById('regFooterTrafoLbl');
    if (totalTrafoEl) totalTrafoEl.textContent = unit.totalTrafoOp;
    if (totalGiEl) totalGiEl.textContent = unit.totalGiOp;
    if (totalTrafoLbl) totalTrafoLbl.textContent = `${activeJenis} Operasi`;

    if (activeLeftTab === 'ahi-monthly') {
      renderMonthlyAHIStackedChart();
    }
  }

  function renderMonthlyAHIStackedChart() {
    const canvas = document.getElementById('canvasRegMonthlyAHI');
    if (!canvas || typeof Chart === 'undefined') return;
    if (regChartMonthlyAHI) regChartMonthlyAHI.destroy();

    const unit = UNIT_REGISTER_DATA[activeUnitCode] || UNIT_REGISTER_DATA['UIP3B SUM'];
    const series = getMonthlyAHISeries(activeUnitCode, activeJenis);
    const subEl = document.getElementById('regAhiChartSubtitle');
    if (subEl) subEl.textContent = `${unit.displayCode} • ${activeJenis} (${series.total} unit)`;

    regChartMonthlyAHI = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: MONTHS_12,
        datasets: [
          { label: 'AHI 1 (Sangat Baik)', data: series.hi1, backgroundColor: '#2563eb', borderRadius: 2 },
          { label: 'AHI 2 (Baik)', data: series.hi2, backgroundColor: '#10b981', borderRadius: 2 },
          { label: 'AHI 3 (Cukup)', data: series.hi3, backgroundColor: '#f59e0b', borderRadius: 2 },
          { label: 'AHI 4 (Perlu Perhatian)', data: series.hi4, backgroundColor: '#f97316', borderRadius: 2 },
          { label: 'AHI 5 (Buruk)', data: series.hi5, backgroundColor: '#ef4444', borderRadius: 2 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 10, padding: 10, font: { family: 'Plus Jakarta Sans', size: 11 } }
          },
          tooltip: {
            callbacks: {
              footer: (items) => {
                const sum = items.reduce((a, b) => a + (b.parsed.y || 0), 0);
                return `Total: ${sum} unit`;
              }
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { font: { family: 'Plus Jakarta Sans', size: 10 } } },
          y: { stacked: true, beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { family: 'Plus Jakarta Sans', size: 10 } } }
        }
      }
    });
  }

  function renderRegisterKpiBar() {
    const unit = UNIT_REGISTER_DATA[activeUnitCode] || UNIT_REGISTER_DATA['UIP3B SUM'];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('regKpiCode', unit.displayCode);
    set('regKpiUpt', unit.upt);
    set('regKpiUltg', unit.ultg);
    set('regKpiGi', unit.gi);
    set('regKpiBay', unit.bay.toLocaleString('id-ID'));
    set('regKpiSaltrans', unit.saltransKms);
    set('regKpiMva', unit.kapasitasMva);
  }

  function renderRegisterBottomTable() {
    const unit = UNIT_REGISTER_DATA[activeUnitCode] || UNIT_REGISTER_DATA['UIP3B SUM'];
    const headRow = document.getElementById('regBottomHeadRow');
    const bodyEl = document.getElementById('regBottomTableBody');
    if (!headRow || !bodyEl) return;

    headRow.innerHTML = `
      <th colspan="2" style="min-width:190px;">Aset</th>
      ${unit.uptList.map(u => `<th style="text-align:center;">${u.name}</th>`).join('')}
    `;

    bodyEl.innerHTML = `
      <tr>
        <td rowspan="2" style="font-weight:600;color:#1e293b;">${activeJenis} 500 kV</td>
        <td style="color:#64748b;font-size:11.5px;">Bank</td>
        ${unit.uptList.map(u => `<td style="text-align:center;">${u.bank500 || ''}</td>`).join('')}
      </tr>
      <tr>
        <td style="color:#64748b;font-size:11.5px;">MVA</td>
        ${unit.uptList.map(u => `<td style="text-align:center;">${u.mva500 ? u.mva500.toLocaleString('id-ID') : ''}</td>`).join('')}
      </tr>
      <tr class="reg-row-total">
        <td style="font-weight:700;">Total Aset</td>
        <td style="color:#64748b;font-size:11.5px;">Unit</td>
        ${unit.uptList.map(u => `<td style="text-align:center;font-weight:700;">${u.total}</td>`).join('')}
      </tr>
      <tr class="reg-row-total">
        <td style="font-weight:700;">Total MVA</td>
        <td style="color:#64748b;font-size:11.5px;">MVA</td>
        ${unit.uptList.map(u => `<td style="text-align:center;font-weight:700;">${u.mvaTotal.toLocaleString('id-ID')}</td>`).join('')}
      </tr>
    `;
  }

  function onRegisterFiltersChange() {
    const kat = document.getElementById('regFilterKategori');
    const jen = document.getElementById('regFilterJenis');
    if (kat) activeKategori = kat.value;
    if (jen) activeJenis = jen.value;
    renderRegisterLeftPanel();
    renderRegisterBottomTable();
  }

  function toggleRegisterTableFullscreen() {
    isBottomTableFullscreen = !isBottomTableFullscreen;
    const wrap = document.getElementById('registerBottomTableWrap');
    if (wrap) wrap.classList.toggle('is-fullscreen', isBottomTableFullscreen);
  }

  window.openRegisterSplitView = openRegisterSplitView;
  window.closeRegisterSplitView = closeRegisterSplitView;
  window.switchRegisterLeftTab = switchRegisterLeftTab;
  window.onRegisterFiltersChange = onRegisterFiltersChange;
  window.toggleRegisterTableFullscreen = toggleRegisterTableFullscreen;
})();

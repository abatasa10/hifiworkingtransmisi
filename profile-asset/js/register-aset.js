/**
 * REGISTER ASET TRANSMISI — SPLIT SCREEN & MONTHLY AHI STACKED BAR
 * Untuk folder profile-asset (Menu Utama Profil Aset)
 */
(function () {
  let regChartMonthlyAHI = null;
  let activeLeftTab = 'unit-list'; // 'unit-list' | 'ahi-monthly'
  let activeUnitCode = 'NASIONAL';
  let activeKategori = 'Gardu Induk';
  let activeJenis = 'Power Transformer';
  let activeBottomTab = 'asset'; // khusus saluran transmisi: 'asset' (overhead conductor) | 'span'
  let isBottomTableFullscreen = false;

  const KATEGORI_JENIS_MAP = {
    'Gardu Induk': [
      { value: 'Power Transformer', label: 'Power Transformer' },
      { value: 'PMT', label: 'PMT (Circuit Breaker)' },
      { value: 'PMS', label: 'PMS (Disconnector)' },
      { value: 'CT', label: 'CT (Current Transformer)' },
      { value: 'PT', label: 'PT / CVT' },
      { value: 'GIS', label: 'GIS' }
    ],
    'Saluran Transmisi': [
      { value: 'Tower', label: 'Tower' },
      { value: 'Span', label: 'Span (Overhead Conductor)' }
    ],
    'FASOP': [
      { value: 'RTU SCADA', label: 'RTU & Gateway SCADATEL' },
      { value: 'Rele Proteksi', label: 'Rele Proteksi & IED' },
      { value: 'Baterai', label: 'Baterai & Rectifier' }
    ]
  };

  function buildNationalRegisterData(raw) {
    // agregasi sederhana dari seluruh Unit Induk yang ada (scope: 1 Indonesia)
    const unitCodes = ['UIT JBB','UIT JBT','UIT JBM','UIP3B SUM','UIP3B KAL','UIP3B SUL'];
    const units = unitCodes.map(c => ({ code: c, ...(raw[c]||{}) })).filter(u => u.name);
    const sum = (k) => units.reduce((a,u)=> a + (Number(u[k])||0), 0);
    const parseNum = (v) => parseFloat(String(v||'0').replace(/\./g,'').replace(',','.')) || 0;
    const fmt = (n) => n.toLocaleString('id-ID', {minimumFractionDigits:2, maximumFractionDigits:2});
    const fmtInt = (n) => Math.round(n).toLocaleString('id-ID');
    const totalMva = units.reduce((a,u)=> a + parseNum(u.kapasitasMva), 0);
    const totalKms = units.reduce((a,u)=> a + parseNum(u.saltransKms), 0);
    return {
      displayCode: 'NASIONAL',
      name: 'Statistik Nasional Sistem Transmisi',
      upt: sum('upt'), ultg: sum('ultg'), gi: sum('gi'), bay: sum('bay'),
      saltransKms: fmt(totalKms),
      kapasitasMva: fmt(totalMva),
      totalTrafoOp: sum('totalTrafoOp'),
      totalGiOp: sum('totalGiOp'),
      // untuk scope nasional, daftar yang ditampilkan adalah daftar Unit Induk
      unitIndukList: units.map(u => ({
        code: u.code,
        name: u.name,
        ops: u.totalTrafoOp || 0,
        gi: u.totalGiOp || u.gi || 0,
        uptCount: u.upt || 0
      })),
      // tabel bawah nasional: kolom per Unit Induk
      uptList: units.map(u => ({
        name: u.displayCode || u.code,
        ops: u.totalTrafoOp || 0,
        bank500: 0,
        mva500: 0,
        total: u.totalTrafoOp || 0,
        mvaTotal: Math.round(parseNum(u.kapasitasMva))
      }))
    };
  }

  const UNIT_REGISTER_DATA_RAW = {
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

  const UNIT_REGISTER_DATA = { NASIONAL: buildNationalRegisterData(UNIT_REGISTER_DATA_RAW), ...UNIT_REGISTER_DATA_RAW };

  const MONTHS_12 = ['Sep 25', 'Okt 25', 'Nov 25', 'Des 25', 'Jan 26', 'Feb 26', 'Mar 26', 'Apr 26', 'Mei 26', 'Jun 26', 'Jul 26', 'Agu 26'];

  function getJenisFactor(jenis) {
    const map = {
      'Power Transformer': 1,
      'PMT': 1.45,
      'PMS': 1.8,
      'CT': 2.1,
      'PT': 1.6,
      'GIS': 0.55,
      'Tower': 3.2,
      'Span': 2.6,
      'RTU SCADA': 0.7,
      'Rele Proteksi': 1.2,
      'Baterai': 0.5
    };
    return map[jenis] || 1;
  }

  function getMonthlyAHISeries(unitCode, jenis) {
    const unit = UNIT_REGISTER_DATA[unitCode] || UNIT_REGISTER_DATA['NASIONAL'];
    const baseTotal = unit.totalTrafoOp || 400;
    const total = Math.round(baseTotal * getJenisFactor(jenis));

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

  function getActiveUnit() {
    return UNIT_REGISTER_DATA[activeUnitCode] || UNIT_REGISTER_DATA['NASIONAL'];
  }

  function syncJenisOptions() {
    const sel = document.getElementById('regFilterJenis');
    if (!sel) return;
    const options = KATEGORI_JENIS_MAP[activeKategori] || KATEGORI_JENIS_MAP['Gardu Induk'];
    const allowed = options.map(o => o.value);
    if (!allowed.includes(activeJenis)) activeJenis = options[0].value;
    sel.innerHTML = options.map(o => `<option value="${o.value}" ${o.value===activeJenis?'selected':''}>${o.label}</option>`).join('');
  }

  function getScopeLabel() {
    const unit = getActiveUnit();
    if (activeUnitCode === 'NASIONAL') return 'Nasional (Seluruh Indonesia)';
    return `${unit.displayCode || activeUnitCode} • ${unit.name || ''}`.trim();
  }

  function openRegisterSplitView(unitCode) {
    activeUnitCode = UNIT_REGISTER_DATA[unitCode] ? unitCode : 'NASIONAL';
    activeBottomTab = 'asset';
    document.body.classList.add('is-register-split-view');
    document.body.classList.remove('is-clean-initial-view');

    const panel = document.getElementById('registerSplitLeftPanel');
    const kpiBar = document.getElementById('registerMapKpiBar');
    const bottomTable = document.getElementById('registerBottomTableWrap');
    if (panel) panel.style.display = 'flex';
    if (kpiBar) kpiBar.style.display = 'flex';
    if (bottomTable) bottomTable.style.display = 'block';

    // sync kategori/jenis dropdown
    const kat = document.getElementById('regFilterKategori');
    if (kat) kat.value = activeKategori;
    syncJenisOptions();

    renderRegisterLeftPanel();
    renderRegisterKpiBar();
    renderRegisterBottomTable();

    // Scope nasional: tampilkan peta nasional. Scope unit induk: zoom ke unit induk.
    if (activeUnitCode === 'NASIONAL') {
      if (typeof resetOrgFilter === 'function') resetOrgFilter();
      if (typeof mainMap !== 'undefined' && mainMap) {
        setTimeout(() => { mainMap.invalidateSize(); mainMap.flyTo([-1.2, 118.0], 5, {duration:0.8}); }, 150);
      }
    } else {
      if (typeof selectUnitIndukFromMap === 'function') {
        selectUnitIndukFromMap(activeUnitCode);
      }
      if (typeof mainMap !== 'undefined' && mainMap) {
        setTimeout(() => mainMap.invalidateSize(), 150);
      }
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
    const unit = getActiveUnit();
    const uptGrid = document.getElementById('regUptCardsGrid');
    const isNasional = activeUnitCode === 'NASIONAL';
    const isSaltrans = activeKategori === 'Saluran Transmisi';

    // Update tab label kiri agar sesuai konteks
    const tabBtn = document.querySelector('[data-reg-tab="unit-list"] span');
    if (tabBtn) tabBtn.textContent = isNasional ? 'Unit Induk' : (isSaltrans ? 'Daftar UPT (Saltrans)' : 'Gardu Induk / UPT');

    if (uptGrid) {
      if (isNasional) {
        const list = unit.unitIndukList || [];
        uptGrid.innerHTML = list.map(u => `
          <div class="reg-upt-card" onclick="window.openRegisterSplitView && window.openRegisterSplitView('${u.code}')" title="Klik untuk fokus ${u.code}">
            <div class="reg-upt-left">
              <span class="reg-upt-dot"></span>
              <span class="reg-upt-name">${u.code}</span>
            </div>
            <div class="reg-upt-right">
              <div class="reg-upt-val">${(u.ops||0).toLocaleString('id-ID')}</div>
              <div class="reg-upt-sub">aset</div>
            </div>
          </div>
        `).join('');
      } else {
        uptGrid.innerHTML = (unit.uptList || []).slice(0, 8).map(u => `
          <div class="reg-upt-card" onclick="selectUptFromMap && selectUptFromMap('${u.name}')" title="Klik untuk fokus ${u.name}">
            <div class="reg-upt-left">
              <span class="reg-upt-dot"></span>
              <span class="reg-upt-name">${u.name}</span>
            </div>
            <div class="reg-upt-right">
              <div class="reg-upt-val">${u.ops}</div>
              <div class="reg-upt-sub">${isSaltrans ? (activeJenis === 'Span' ? 'span' : 'tower') : 'operasi'}</div>
            </div>
          </div>
        `).join('');
      }
    }

    const totalTrafoEl = document.getElementById('regFooterTrafoVal');
    const totalGiEl = document.getElementById('regFooterGiVal');
    const totalTrafoLbl = document.getElementById('regFooterTrafoLbl');
    const totalGiLbl = document.querySelector('#regFooterGiVal')?.closest('.reg-footer-item')?.querySelector('.reg-footer-lbl');
    if (totalTrafoEl) totalTrafoEl.textContent = (unit.totalTrafoOp || 0).toLocaleString('id-ID');
    if (totalGiEl) totalGiEl.textContent = (unit.totalGiOp || 0).toLocaleString('id-ID');
    if (totalTrafoLbl) totalTrafoLbl.textContent = isSaltrans ? `${activeJenis} (Total)` : `${activeJenis} Operasi`;
    if (totalGiLbl) totalGiLbl.textContent = isSaltrans ? 'Panjang Saltrans (kms)' : 'Gardu Induk Operasi';
    if (isSaltrans && totalGiEl) totalGiEl.textContent = unit.saltransKms || '-';

    // footer label pertama untuk nasional
    if (isNasional && totalTrafoLbl) totalTrafoLbl.textContent = `Total ${activeJenis} (Nasional)`;

    if (activeLeftTab === 'ahi-monthly') {
      renderMonthlyAHIStackedChart();
    }
  }

  function renderMonthlyAHIStackedChart() {
    const canvas = document.getElementById('canvasRegMonthlyAHI');
    if (!canvas || typeof Chart === 'undefined') return;
    if (regChartMonthlyAHI) regChartMonthlyAHI.destroy();

    const unit = getActiveUnit();
    const series = getMonthlyAHISeries(activeUnitCode, activeJenis);
    const subEl = document.getElementById('regAhiChartSubtitle');
    if (subEl) subEl.textContent = `${getScopeLabel()} • ${activeJenis} (${series.total.toLocaleString('id-ID')} unit)`;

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
          legend: { position: 'bottom', labels: { boxWidth: 10, padding: 10, font: { family: 'Plus Jakarta Sans', size: 11 } } },
          tooltip: { callbacks: { footer: (items) => { const sum = items.reduce((a, b) => a + (b.parsed.y || 0), 0); return `Total: ${sum.toLocaleString('id-ID')} unit`; } } }
        },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { font: { family: 'Plus Jakarta Sans', size: 10 } } },
          y: { stacked: true, beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { family: 'Plus Jakarta Sans', size: 10 } } }
        }
      }
    });
  }

  function renderRegisterKpiBar() {
    const unit = getActiveUnit();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('regKpiCode', unit.displayCode || activeUnitCode);
    set('regKpiUpt', unit.upt ?? '-');
    set('regKpiUltg', unit.ultg ?? '-');
    set('regKpiGi', unit.gi ?? '-');
    set('regKpiBay', (unit.bay || 0).toLocaleString('id-ID'));
    set('regKpiSaltrans', unit.saltransKms ?? '-');
    set('regKpiMva', unit.kapasitasMva ?? '-');

    // Label kecil di kartu nasional
    const codeSub = document.querySelector('.reg-kpi-code-col span');
    if (codeSub) codeSub.textContent = activeUnitCode === 'NASIONAL' ? 'SELURUH INDONESIA' : 'ASET TRANSMISI';
  }

  function renderRegisterBottomTable() {
    const unit = getActiveUnit();
    const headRow = document.getElementById('regBottomHeadRow');
    const bodyEl = document.getElementById('regBottomTableBody');
    const tabsWrap = document.getElementById('regBottomTableTabs');
    if (!headRow || !bodyEl) return;

    const isSaltrans = activeKategori === 'Saluran Transmisi';
    const isSpan = isSaltrans && activeJenis === 'Span';
    const showSpanTabs = isSpan;
    if (tabsWrap) {
      tabsWrap.style.display = showSpanTabs ? 'flex' : 'none';
      tabsWrap.querySelectorAll('[data-reg-bottom-tab]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-reg-bottom-tab') === activeBottomTab);
      });
    }
    if (!showSpanTabs) activeBottomTab = 'asset';

    const cols = unit.uptList || [];
    headRow.innerHTML = `
      <th colspan="2" style="min-width:190px;">${isSaltrans ? (isSpan ? (activeBottomTab === 'span' ? 'Span (Grouping Overhead Conductor)' : 'Overhead Conductor (Aset)') : 'Tower / Line') : 'Aset'}</th>
      ${cols.map(u => `<th style="text-align:center;">${u.name}</th>`).join('')}
    `;

    if (isSaltrans) {
      // Untuk saluran transmisi: Tower & Span (overhead conductor). Span punya 2 mode tab.
      const isSpanMode = isSpan && activeBottomTab === 'span';
      const labelA = isSpan ? (isSpanMode ? 'Jumlah Span (Grouping)' : 'Overhead Conductor') : 'Tower';
      const labelB = isSpan ? (isSpanMode ? 'Rata-rata Kms / Span' : 'Kms Konduktor') : 'Tinggi Rata-rata (m)';
      const valA = (u) => isSpan ? (isSpanMode ? Math.round((u.total||0) * 0.62) : Math.round((u.total||0) * 1.8)) : (u.total || 0);
      const valB = (u) => isSpan ? (isSpanMode ? (1.2 + ((u.ops||0)%5)*0.1).toFixed(2) : (u.mvaTotal ? (u.mvaTotal/10).toLocaleString('id-ID') : '')) : (u.mvaTotal ? Math.round(u.mvaTotal/100) : '');
      const totalA = cols.reduce((s,u)=>s+Number(valA(u)||0),0);
      const unitA = isSpan ? (isSpanMode ? 'Span' : 'Conductor') : 'Tower';
      const unitB = isSpan ? (isSpanMode ? 'Kms/Span' : 'Kms') : 'm';
      bodyEl.innerHTML = `
        <tr>
          <td rowspan="2" style="font-weight:600;color:#1e293b;">${labelA} 150 kV</td>
          <td style="color:#64748b;font-size:11.5px;">${unitA}</td>
          ${cols.map(u => `<td style="text-align:center;">${Number(valA(u)||0).toLocaleString('id-ID')}</td>`).join('')}
        </tr>
        <tr>
          <td style="color:#64748b;font-size:11.5px;">${unitB}</td>
          ${cols.map(u => `<td style="text-align:center;">${valB(u)}</td>`).join('')}
        </tr>
        <tr class="reg-row-total">
          <td style="font-weight:700;">Total ${labelA}</td>
          <td style="color:#64748b;font-size:11.5px;">${unitA}</td>
          ${cols.map(u => `<td style="text-align:center;font-weight:700;">${Number(valA(u)||0).toLocaleString('id-ID')}</td>`).join('')}
        </tr>
        <tr class="reg-row-total">
          <td style="font-weight:700;">${isSpanMode ? 'Total Span' : 'Total Panjang'}</td>
          <td style="color:#64748b;font-size:11.5px;">${isSpanMode ? 'Span' : 'Kms'}</td>
          ${cols.map(u => `<td style="text-align:center;font-weight:700;">${isSpanMode ? Number(valA(u)||0).toLocaleString('id-ID') : (u.mvaTotal ? (u.mvaTotal/10).toLocaleString('id-ID') : '-')}</td>`).join('')}
        </tr>
        ${isSpan ? `<tr><td colspan="${2+cols.length}" style="font-size:11px;color:#64748b;background:#f8fafc;padding:10px 12px;">
          <strong>Catatan Span:</strong> <em>Span</em> adalah pengelompokan (grouping) dari aset <em>Overhead Conductor</em> berdasarkan bentang antar tower. Satu span dapat terdiri dari beberapa segmen konduktor. Gunakan tab <strong>Aset (Overhead Conductor)</strong> untuk melihat per aset, dan tab <strong>Span (Grouping)</strong> untuk melihat rekap per bentang.
        </td></tr>` : ''}
      `;
      return;
    }

    // default (Gardu Induk / FASOP)
    bodyEl.innerHTML = `
      <tr>
        <td rowspan="2" style="font-weight:600;color:#1e293b;">${activeJenis} 500 kV</td>
        <td style="color:#64748b;font-size:11.5px;">Bank</td>
        ${cols.map(u => `<td style="text-align:center;">${u.bank500 || ''}</td>`).join('')}
      </tr>
      <tr>
        <td style="color:#64748b;font-size:11.5px;">MVA</td>
        ${cols.map(u => `<td style="text-align:center;">${u.mva500 ? u.mva500.toLocaleString('id-ID') : ''}</td>`).join('')}
      </tr>
      <tr class="reg-row-total">
        <td style="font-weight:700;">Total Aset</td>
        <td style="color:#64748b;font-size:11.5px;">Unit</td>
        ${cols.map(u => `<td style="text-align:center;font-weight:700;">${(u.total||0).toLocaleString('id-ID')}</td>`).join('')}
      </tr>
      <tr class="reg-row-total">
        <td style="font-weight:700;">Total MVA</td>
        <td style="color:#64748b;font-size:11.5px;">MVA</td>
        ${cols.map(u => `<td style="text-align:center;font-weight:700;">${(u.mvaTotal||0).toLocaleString('id-ID')}</td>`).join('')}
      </tr>
    `;
  }

  function onRegisterKategoriChange() {
    const kat = document.getElementById('regFilterKategori');
    if (kat) activeKategori = kat.value;
    // reset jenis sesuai kategori
    const options = KATEGORI_JENIS_MAP[activeKategori] || KATEGORI_JENIS_MAP['Gardu Induk'];
    activeJenis = options[0].value;
    activeBottomTab = 'asset';
    syncJenisOptions();
    renderRegisterLeftPanel();
    renderRegisterBottomTable();
    if (activeLeftTab === 'ahi-monthly') renderMonthlyAHIStackedChart();
  }

  function onRegisterFiltersChange() {
    const kat = document.getElementById('regFilterKategori');
    const jen = document.getElementById('regFilterJenis');
    if (kat) activeKategori = kat.value;
    if (jen) activeJenis = jen.value;
    if (activeJenis !== 'Span') activeBottomTab = 'asset';
    renderRegisterLeftPanel();
    renderRegisterBottomTable();
    if (activeLeftTab === 'ahi-monthly') renderMonthlyAHIStackedChart();
  }

  function switchRegisterBottomTab(tab) {
    activeBottomTab = tab;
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
  window.onRegisterKategoriChange = onRegisterKategoriChange;
  window.switchRegisterBottomTab = switchRegisterBottomTab;
  window.toggleRegisterTableFullscreen = toggleRegisterTableFullscreen;
})();

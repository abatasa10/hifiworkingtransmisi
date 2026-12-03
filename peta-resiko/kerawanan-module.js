/**
 * KERAWANAN MODULE FOR PETA RISIKO PLN MANTAPS
 * Memisahkan Kerawanan Tingkat GI vs Kerawanan Tingkat Bay,
 * menghitung MAX gabungan beserta sumbernya, dan menampilkan
 * Modal Tabel Multi-Kolom (Line/Segmen, UIT, Kondisi, Dampak, Mitigasi, Usulan/Solusi).
 */
(function () {
  const GI_VULNERABILITIES = [
    {
      segmenSuffix: 'Switchyard & Sistem DC GI',
      kondisi: 'Potensi banjir area switchyard & parit kabel saat curah hujan ekstrem melebihi kapasitas drainase perimeter.',
      dampak: ['1. Risiko gangguan busbar / relay proteksi akibat genangan.', '2. Pemeliharaan peralatan primer terhambat.'],
      mitigasi: ['1. Pemasangan pompa dewatering otomatis & normalisasi saluran.', '2. Peninggian marshalling kiosk di area rawan.'],
      usulanPendek: ['1. Peninggian pondasi panel proteksi & drainase (Target 2026).'],
      usulanPanjang: ['1. Pembangunan sistem polder & tanggul permanen GI (RKAP 2027).']
    },
    {
      segmenSuffix: 'Sistem Suplai DC 110V/220V GI',
      kondisi: 'Kapasitas baterai bank & rectifier GI mengalami penurunan performa pada beban puncak switching proteksi.',
      dampak: ['1. Risiko kegagalan trip PMT saat terjadi gangguan sistem.', '2. Hilangnya telemetri SCADA lokal sementara.'],
      mitigasi: ['1. Pengujian kapasitas & equalizing charge berkala.', '2. Penyiapan unit charger cadangan portabel.'],
      usulanPendek: ['1. Penggantian sel baterai kritis & rectifier (COD 2026).'],
      usulanPanjang: ['1. Modernisasi sistem DC redundant dual-bank (2027).']
    },
    {
      segmenSuffix: 'Talud & Pondasi Area GI',
      kondisi: 'Kerawanan pergerakan tanah / longsor pada talud perimeter sisi utara GI saat musim hujan.',
      dampak: ['1. Ancaman pergeseran pondasi gantry & portal SUTT.', '2. Potensi gangguan mekanis struktur serandang.'],
      mitigasi: ['1. Pemasangan inklinometer & inspeksi geoteknik bulanan.', '2. Proteksi terpal & saluran pengarah air permukaan.'],
      usulanPendek: ['1. Perkuatan sheet pile darurat & bronjong (2026).'],
      usulanPanjang: ['1. Pembangunan dinding penahan tanah beton bertulang (2028).']
    }
  ];

  const BAY_VULNERABILITIES = [
    {
      kondisi: 'Pembebanan pada penghantar akan overload apabila terjadi N-2 pada koridor utama saat pembangkitan beroperasi maksimum.',
      dampak: ['1. Terjadi overload pada penghantar terkait.', '2. Penurunan keandalan penyaluran beban puncak subsistem.'],
      mitigasi: ['1. Sudah terpasang skema OGS / OLS pada koridor terdampak.', '2. Usulan penyesuaian setting defense scheme (OFGS).'],
      usulanPendek: ['1. Rekonduktoring / uprating konduktor koridor padat (COD 2026).', '2. Percepatan penyelesaian SUTET paralel RUPTL 2025–2034.'],
      usulanPanjang: ['1. Pembangunan sirkit ke-2 penghantar interkoneksi (COD 2030).']
    },
    {
      kondisi: 'Pembebanan IBT / Trafo tidak memenuhi kriteria N-1 saat salah satu unit pembangkit atau IBT pasangan tidak beroperasi.',
      dampak: ['1. Pemeliharaan unit menjadi sulit dilakukan.', '2. Pertumbuhan beban subsistem terhambat.', '3. Risiko pemadaman apabila terjadi trip salah satu unit.'],
      mitigasi: ['1. Sudah terpasang DS OLS dengan target pelepasan beban 102 MW.', '2. Rencana penambahan target DS OLS menjadi 137 MW.'],
      usulanPendek: ['1. Uprating kapasitas trafo 250 MVA menjadi 500 MVA (RUPTL 2025–2034, COD 2026).'],
      usulanPanjang: ['1. Penambahan unit IBT baru / GITET penyangga (COD 2029).']
    },
    {
      kondisi: 'Tingkat kerawanan sambaran petir tinggi (IKL > 120) dengan nilai impedansi grounding tower/bay di atas standar.',
      dampak: ['1. Trip berulang akibat backflashover saat cuaca ekstrem.', '2. Stres isolasi pada arrester dan bushing trafo.'],
      mitigasi: ['1. Pemasangan Transmission Line Arrester (TLA) pada tower kritis.', '2. Perbaikan nilai tahanan pentanahan tower.'],
      usulanPendek: ['1. Penambahan TLA fase kritis & counter petir (2026).'],
      usulanPanjang: ['1. Upgrade sistem kawat tanah ganda & counterpoise menyeluruh (2028).']
    },
    {
      kondisi: 'Anomali DGA (peningkatan gas C2H2/H2) dan kenaikan suhu hotspot bushing pada beban operasi tinggi.',
      dampak: ['1. Risiko kegagalan isolasi internal peralatan primer.', '2. Pembatasan pembebanan unit untuk menjaga keselamatan aset.'],
      mitigasi: ['1. Monitoring DGA online & uji minyak tiap 3 bulan.', '2. Thermovisi intensif mingguan pada klem & bushing.'],
      usulanPendek: ['1. Purifikasi minyak & perbaikan koneksi terminal (2026).'],
      usulanPanjang: ['1. Evaluasi penggantian unit melalui program RKAP (2028).']
    },
    {
      kondisi: 'Vegetasi / pohon di luar batas ROW berpotensi menyentuh konduktor saat andongan maksimum di siang hari.',
      dampak: ['1. Gangguan hubung singkat fasa-tanah temporer hingga permanen.', '2. Potensi penurunan kualitas tegangan subsistem.'],
      mitigasi: ['1. Pemangkasan intensif ROW oleh tim har jaringan.', '2. Sosialisasi & kompensasi tanam tumbuh bersama warga.'],
      usulanPendek: ['1. Patroli drone LiDAR & pembersihan koridor prioritas (2026).'],
      usulanPanjang: ['1. Peninggian tower kritis & konduktor suhu tinggi HTLS (2028).']
    }
  ];

  // Peta ketersediaan SLD per GI -> deep-link ke subsistem/SLD terkait di peta-kerawanan
  const GI_SLD_MAP = [
    { match: ['suralaya', 'cilegon', 'slrda', 'pendo', 'peni', 'mcci', 'mtsui'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-suralaya-cilegon', label: 'SLD Subsistem Suralaya–Cilegon' },
    { match: ['duri kosambi', 'durkos', 'muara karang', 'kembangan', 'balaraja'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-durkos-mkrng', label: 'SLD Subsistem Duri Kosambi–Muara Karang' },
    { match: ['gandul', 'lengkong', 'depok'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-gandul', label: 'SLD Subsistem Gandul 500/150 kV' },
    { match: ['cawang', 'priok', 'tambun', 'muara tawar'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-cawang-priok', label: 'SLD Subsistem Cawang–Priok' },
    { match: ['bogor', 'cibinong'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-bogor', label: 'SLD Subsistem Bogor' },
    { match: ['cileungsi', 'cibatu', 'bekasi', 'sukatani', 'delta mas'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-cileungsi', label: 'SLD Subsistem Cileungsi' },
    { match: ['bandung', 'saguling', 'cirata'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-bandung', label: 'SLD Subsistem Bandung Selatan' },
    { match: ['ungaran', 'pemalang', 'kesugihan', 'batang'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-ungaran', label: 'SLD Subsistem Ungaran' },
    { match: ['krian', 'gresik'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-krian-gresik', label: 'SLD Subsistem Krian–Gresik' },
    { match: ['kediri'], url: '../peta-kerawanan/dist/index.html?view=subsystem-sld&sub=sub-kediri-12', label: 'SLD Subsistem Kediri' },
    { match: ['grati', 'paiton', 'gitet'], url: '../peta-kerawanan/dist/index.html?view=sld-500kv', label: 'SLD Grid 500 kV JAMALI' }
  ];

  function getGISldInfo(giOrName) {
    const raw = typeof giOrName === 'string' ? giOrName : (giOrName && giOrName.name) || '';
    const name = raw.toLowerCase();
    for (let i = 0; i < GI_SLD_MAP.length; i++) {
      const entry = GI_SLD_MAP[i];
      if (entry.match.some(kw => name.includes(kw))) {
        return { available: true, url: entry.url, label: entry.label };
      }
    }
    return { available: false, url: '', label: 'SLD belum tersedia untuk GI ini' };
  }

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || 'mantaps');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function scoreToSeverity(score) {
    if (score >= 17) return { key: 'tinggi', label: 'Tinggi / Kritis', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' };
    if (score >= 9) return { key: 'sedang', label: 'Sedang', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' };
    return { key: 'rendah', label: 'Rendah', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' };
  }

  function buildScoreFromLevel(level5, seed, idx) {
    const base = Math.max(1, Math.min(5, Number(level5) || 3));
    const impact = Math.max(2, Math.min(5, base - (idx % 2) + ((seed >> idx) & 1)));
    const prob = Math.max(2, Math.min(5, base - Math.floor(idx / 2)));
    const score = idx === 0 ? Math.max(base * 5, impact * prob) : impact * prob;
    return Math.min(25, Math.max(4, score));
  }

  function getKerawananForBay(bay, gi) {
    if (!bay) return { items: [], maxScore: 0, counts: { tinggi: 0, sedang: 0, rendah: 0 } };
    const seed = hashStr(bay.id || bay.name);
    const count = 2 + (seed % 3); // 2-4 items per Bay
    const baseLvl = bay.levelKerawanan || (gi && gi.levelKerawanan) || 3;
    const uitCode = ((bay.unit || (gi && gi.unit) || 'UITJBB')).replace('UIT', '');
    const voltage = bay.tegangan || (gi && gi.tegangan) || '150 kV';
    const giName = (gi && gi.name) || bay.giName || 'Gardu Induk';
    const items = [];

    for (let i = 0; i < count; i++) {
      const tpl = BAY_VULNERABILITIES[(seed + i * 2) % BAY_VULNERABILITIES.length];
      const score = buildScoreFromLevel(baseLvl, seed, i);
      const sev = scoreToSeverity(score);
      items.push({
        id: `${bay.id}-kw-${i}`,
        scope: 'bay',
        scopeLabel: bay.name,
        segmen: `${bay.name} (${giName})`,
        subsistem: giName,
        voltage,
        uit: uitCode,
        kondisi: tpl.kondisi,
        dampak: tpl.dampak,
        mitigasi: tpl.mitigasi,
        usulanPendek: tpl.usulanPendek,
        usulanPanjang: tpl.usulanPanjang,
        score,
        sev
      });
    }

    items.sort((a, b) => b.score - a.score);
    const counts = { tinggi: 0, sedang: 0, rendah: 0 };
    items.forEach(it => { counts[it.sev.key]++; });

    return {
      items,
      maxScore: items.length ? items[0].score : 0,
      topItem: items[0] || null,
      counts
    };
  }

  function getKerawananForGI(gi) {
    if (!gi) return null;
    const seed = hashStr(gi.id || gi.name);
    const giCount = 2 + (seed % 2);
    const baseLvl = gi.levelKerawanan || 3;
    const uitCode = (gi.unit || 'UITJBB').replace('UIT', '');
    const voltage = gi.tegangan || '150 kV';
    const giItems = [];

    const sldInfo = getGISldInfo(gi);
    for (let i = 0; i < giCount; i++) {
      const tpl = GI_VULNERABILITIES[(seed + i) % GI_VULNERABILITIES.length];
      const boost = (seed % 2 === 0 && i === 0) ? 0 : -1;
      const score = buildScoreFromLevel(Math.max(1, baseLvl + boost), seed, i);
      const sev = scoreToSeverity(score);
      giItems.push({
        id: `${gi.id}-gi-kw-${i}`,
        scope: 'gi',
        scopeLabel: 'Lingkup GI',
        giName: gi.name,
        sldInfo,
        segmen: `${gi.name} — ${tpl.segmenSuffix}`,
        subsistem: `${gi.ultg || 'ULTG'} • ${gi.upt || 'UPT'}`,
        voltage,
        uit: uitCode,
        kondisi: tpl.kondisi,
        dampak: tpl.dampak,
        mitigasi: tpl.mitigasi,
        usulanPendek: tpl.usulanPendek,
        usulanPanjang: tpl.usulanPanjang,
        score,
        sev
      });
    }
    giItems.sort((a, b) => b.score - a.score);

    const bays = (typeof getBaysForSubstation === 'function') ? getBaysForSubstation(gi) : [];
    const bayItems = [];
    bays.forEach(b => {
      const res = getKerawananForBay(b, gi);
      res.items.forEach(it => bayItems.push(it));
    });
    bayItems.sort((a, b) => b.score - a.score);

    const giMaxScore = giItems.length ? giItems[0].score : 0;
    const bayMaxScore = bayItems.length ? bayItems[0].score : 0;
    const combinedMaxScore = Math.max(giMaxScore, bayMaxScore);
    const maxFromGI = giMaxScore >= bayMaxScore;
    const maxSourceLabel = maxFromGI ? 'Tingkat GI' : (bayItems[0] ? bayItems[0].scopeLabel : 'Tingkat Bay');

    const allItems = [...giItems, ...bayItems].sort((a, b) => b.score - a.score);
    const counts = { tinggi: 0, sedang: 0, rendah: 0 };
    allItems.forEach(it => { counts[it.sev.key]++; });

    return {
      gi,
      giItems,
      bayItems,
      allItems,
      bayCount: bays.length,
      giMaxScore,
      bayMaxScore,
      combinedMaxScore,
      maxFromGI,
      maxSourceLabel,
      counts
    };
  }

  function truncateText(text, maxLen = 74) {
    if (!text) return '';
    return text.length > maxLen ? text.slice(0, maxLen).trim() + '...' : text;
  }

  function renderKerawananPopupBox(item, level) {
    if (level === 'gi') {
      const data = getKerawananForGI(item);
      if (!data) return '';
      const topGI = data.giItems[0];
      const topBay = data.bayItems[0];
      const sldInfo = getGISldInfo(item);
      const sldBtnHtml = sldInfo.available
        ? `<button type="button" class="btn-kw-sld" onclick="event.stopPropagation(); openKerawananSLD('${encodeURIComponent(sldInfo.url)}')" title="${sldInfo.label}"><span>SLD</span></button>`
        : `<button type="button" class="btn-kw-sld is-disabled" disabled title="${sldInfo.label}"><span>SLD</span></button>`;
      return `
        <div class="kw-popup-box">
          <div class="kw-popup-head">
            <span>Skor Gabungan: <strong>${data.combinedMaxScore}</strong> (MAX)</span>
            <span class="kw-source-pill ${data.maxFromGI ? 'is-gi' : 'is-bay'}">MAX: ${data.maxSourceLabel}</span>
          </div>
          <div class="kw-popup-row">
            <div class="kw-popup-row-title">🏢 Tingkat GI (${data.giItems.length} item &bull; MAX: ${data.giMaxScore})</div>
            ${topGI ? `<div class="kw-popup-item"><span class="kw-dot" style="background:${topGI.sev.color}"></span><span>${truncateText(topGI.kondisi)}</span></div>` : ''}
          </div>
          <div class="kw-popup-row">
            <div class="kw-popup-row-title">⚡ Tingkat Bay (${data.bayItems.length} item di ${data.bayCount} Bay &bull; MAX: ${data.bayMaxScore})</div>
            ${topBay ? `<div class="kw-popup-item"><span class="kw-dot" style="background:${topBay.sev.color}"></span><span><em>${topBay.scopeLabel}:</em> ${truncateText(topBay.kondisi, 62)}</span></div>` : ''}
          </div>
          <div class="kw-popup-actions">
            <button type="button" class="btn-kw-all" onclick="event.stopPropagation(); openKerawananDrawer('${item.id}', 'gi')">
              <span>Lihat Tabel Kerawanan (${data.allItems.length})</span>
              <span>&rarr;</span>
            </button>
            ${sldBtnHtml}
          </div>
        </div>
      `;
    }

    if (level === 'bay') {
      const gi = (typeof state !== 'undefined' && state.selectedGI) ? state.selectedGI : null;
      const data = getKerawananForBay(item, gi);
      const topItems = data.items.slice(0, 2);
      return `
        <div class="kw-popup-box">
          <div class="kw-popup-head">
            <span>Kerawanan Bay: <strong>${data.items.length} item</strong></span>
            <span class="kw-source-pill is-bay">MAX: ${data.maxScore}</span>
          </div>
          <div class="kw-sev-summary">
            <span style="color:#dc2626;">&#9679; ${data.counts.tinggi} Tinggi</span>
            <span style="color:#ea580c;">&#9679; ${data.counts.sedang} Sedang</span>
            <span style="color:#16a34a;">&#9679; ${data.counts.rendah} Rendah</span>
          </div>
          <div class="kw-popup-row" style="margin-top:4px;">
            ${topItems.map(it => `<div class="kw-popup-item"><span class="kw-dot" style="background:${it.sev.color}"></span><span>${truncateText(it.kondisi)}</span></div>`).join('')}
          </div>
          <div class="kw-popup-actions">
            <button type="button" class="btn-kw-all" onclick="event.stopPropagation(); openKerawananDrawer('${item.id}', 'bay')">
              <span>Lihat Tabel Kerawanan Bay (${data.items.length})</span>
              <span>&rarr;</span>
            </button>
          </div>
        </div>
      `;
    }

    return '';
  }

  function updateBayLevelGIBanner() {
    let banner = document.getElementById('bay-gi-kerawanan-banner');
    if (typeof state === 'undefined' || state.hierarchyLevel !== 'bay' || !state.selectedGI || state.activeDimension !== 'kerawanan') {
      if (banner) banner.style.display = 'none';
      return;
    }

    const data = getKerawananForGI(state.selectedGI);
    if (!data || !data.giItems.length) {
      if (banner) banner.style.display = 'none';
      return;
    }

    if (!banner) {
      const leftPanel = document.querySelector('.detail-left-panel');
      if (!leftPanel) return;
      const panelHeader = leftPanel.querySelector('.detail-panel-header');
      banner = document.createElement('div');
      banner.id = 'bay-gi-kerawanan-banner';
      banner.className = 'kw-gi-info-banner';
      if (panelHeader && panelHeader.nextSibling) {
        leftPanel.insertBefore(banner, panelHeader.nextSibling);
      } else {
        leftPanel.prepend(banner);
      }
    }

    const topGI = data.giItems[0];
    banner.style.display = 'flex';
    banner.innerHTML = `
      <div class="kw-gi-banner-text">
        <span>&#8505;&#65039; <strong>${state.selectedGI.name}</strong> juga memiliki <strong>${data.giItems.length} kerawanan tingkat GI</strong> (MAX: ${data.giMaxScore} &mdash; ${truncateText(topGI.kondisi, 65)})</span>
      </div>
      <button type="button" class="kw-gi-banner-btn" onclick="openKerawananDrawer('${state.selectedGI.id}', 'gi', 'gi')">
        Lihat Kerawanan GI &rarr;
      </button>
    `;
  }

  let drawerState = {
    level: 'gi',
    title: '',
    subtitle: '',
    items: [],
    maxScore: 0,
    maxSourceLabel: '',
    sourceFilter: 'all',
    sevFilter: 'all',
    query: ''
  };

  function ensureDrawerDOM() {
    if (document.getElementById('kerawananDrawerBackdrop')) return;
    const el = document.createElement('div');
    el.id = 'kerawananDrawerBackdrop';
    el.className = 'kw-drawer-backdrop';
    el.innerHTML = `
      <div class="kw-modal-wide" role="dialog" aria-modal="true" aria-label="Tabel Keseluruhan Kerawanan">
        <div class="kw-drawer-header">
          <div>
            <div class="kw-drawer-eyebrow" id="kwDrawerEyebrow">DETAIL KERAWANAN</div>
            <h3 class="kw-drawer-title" id="kwDrawerTitle">-</h3>
            <p class="kw-drawer-sub" id="kwDrawerSub">-</p>
          </div>
          <button type="button" class="kw-drawer-close" onclick="closeKerawananDrawer()" aria-label="Tutup">&#10005;</button>
        </div>

        <div class="kw-drawer-controls kw-controls-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;flex:1;">
            <div class="kw-chip-row" id="kwSourceChips"></div>
            <div class="kw-chip-row" id="kwSevChips"></div>
          </div>
          <input type="text" id="kwDrawerSearch" class="kw-drawer-search" placeholder="Cari segmen, permasalahan, dampak, mitigasi, usulan...">
        </div>

        <div class="kw-table-scroll">
          <table class="kw-multi-table">
            <thead>
              <tr>
                <th style="width:44px;">No</th>
                <th style="width:190px;">Line / Segmen GI</th>
                <th style="width:68px;text-align:center;">UIT</th>
                <th style="min-width:210px;">Kondisi / Permasalahan</th>
                <th style="min-width:190px;">Dampak</th>
                <th style="min-width:200px;">Mitigasi</th>
                <th style="min-width:220px;">Usulan / Solusi</th>
                <th style="width:74px;text-align:center;">Aksi</th>
              </tr>
            </thead>
            <tbody id="kwTableBody"></tbody>
          </table>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    el.addEventListener('click', (e) => {
      if (e.target === el) closeKerawananDrawer();
    });
    document.getElementById('kwDrawerSearch').addEventListener('input', (e) => {
      drawerState.query = e.target.value || '';
      renderDrawerBody();
    });
  }

  function renderDrawerBody() {
    const srcEl = document.getElementById('kwSourceChips');
    const sevEl = document.getElementById('kwSevChips');
    const tbody = document.getElementById('kwTableBody');
    if (!srcEl || !sevEl || !tbody) return;

    const giCount = drawerState.items.filter(i => i.scope === 'gi').length;
    const bayCount = drawerState.items.filter(i => i.scope === 'bay').length;

    if (drawerState.level === 'gi') {
      srcEl.style.display = 'flex';
      srcEl.innerHTML = [
        { k: 'all', label: `Semua (${drawerState.items.length})` },
        { k: 'gi', label: `Tingkat GI (${giCount})` },
        { k: 'bay', label: `Tingkat Bay (${bayCount})` }
      ].map(c => `<button type="button" class="kw-chip ${drawerState.sourceFilter === c.k ? 'active' : ''}" onclick="window.__kwSetSource('${c.k}')">${c.label}</button>`).join('');
    } else {
      srcEl.style.display = 'none';
    }

    const baseFiltered = drawerState.items.filter(i => drawerState.sourceFilter === 'all' || i.scope === drawerState.sourceFilter);
    const cT = baseFiltered.filter(i => i.sev.key === 'tinggi').length;
    const cS = baseFiltered.filter(i => i.sev.key === 'sedang').length;
    const cR = baseFiltered.filter(i => i.sev.key === 'rendah').length;

    sevEl.innerHTML = [
      { k: 'all', label: `Semua Level (${baseFiltered.length})` },
      { k: 'tinggi', label: `🔴 Tinggi (${cT})` },
      { k: 'sedang', label: `🟠 Sedang (${cS})` },
      { k: 'rendah', label: `🟢 Rendah (${cR})` }
    ].map(c => `<button type="button" class="kw-chip ${drawerState.sevFilter === c.k ? 'active' : ''}" onclick="window.__kwSetSev('${c.k}')">${c.label}</button>`).join('');

    const q = drawerState.query.trim().toLowerCase();
    const visible = baseFiltered.filter(i => {
      if (drawerState.sevFilter !== 'all' && i.sev.key !== drawerState.sevFilter) return false;
      if (!q) return true;
      const blob = [
        i.segmen, i.subsistem, i.uit, i.kondisi,
        i.dampak.join(' '), i.mitigasi.join(' '),
        i.usulanPendek.join(' '), i.usulanPanjang.join(' ')
      ].join(' ').toLowerCase();
      return blob.includes(q);
    });

    if (!visible.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="kw-empty">Tidak ada data kerawanan yang sesuai filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = visible.map((it, idx) => {
      const isMax = it.score === drawerState.maxScore && idx === 0;
      return `
        <tr class="${isMax ? 'is-max-row' : ''}">
          <td style="text-align:center;color:#64748b;font-weight:600;">${idx + 1}</td>
          <td>
            <div class="kw-segmen-title">${it.segmen}</div>
            <div class="kw-segmen-badges">
              <span class="kw-volt-pill">${it.voltage}</span>
              <span class="kw-badge-scope ${it.scope === 'gi' ? 'is-gi' : 'is-bay'}">${it.scope === 'gi' ? 'Tingkat GI' : 'Tingkat Bay'}</span>
              ${isMax ? '<span class="kw-badge-max">MAX</span>' : ''}
            </div>
            <div class="kw-segmen-sub">${it.subsistem}</div>
            <span class="kw-score-pill" style="margin-top:5px;display:inline-block;color:${it.sev.color};background:${it.sev.bg};border-color:${it.sev.border};">
              Skor ${it.score} &bull; ${it.sev.label}
            </span>
          </td>
          <td style="text-align:center;">
            <span class="kw-uit-pill">${it.uit}</span>
          </td>
          <td>${it.kondisi}</td>
          <td>
            ${it.dampak.map(d => `<div class="kw-list-line">${d}</div>`).join('')}
          </td>
          <td>
            ${it.mitigasi.map(m => `<div class="kw-list-line">${m}</div>`).join('')}
          </td>
          <td>
            <div class="kw-usulan-lbl">Jangka Pendek :</div>
            ${it.usulanPendek.map(u => `<div class="kw-list-line">${u}</div>`).join('')}
            <div class="kw-usulan-lbl" style="margin-top:6px;">Jangka Panjang :</div>
            ${it.usulanPanjang.map(u => `<div class="kw-list-line">${u}</div>`).join('')}
          </td>
          <td style="text-align:center;">
            ${it.scope === 'gi' ? (
              it.sldInfo && it.sldInfo.available
                ? `<button type="button" class="btn-kw-table-sld" onclick="openKerawananSLD('${encodeURIComponent(it.sldInfo.url)}')" title="${it.sldInfo.label}">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="6" height="6" rx="1"></rect><rect x="15" y="15" width="6" height="6" rx="1"></rect><path d="M9 6h6v12"></path></svg>
                    <span>SLD</span>
                  </button>`
                : `<button type="button" class="btn-kw-table-sld is-disabled" disabled title="SLD belum tersedia untuk GI ini">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="6" height="6" rx="1"></rect><rect x="15" y="15" width="6" height="6" rx="1"></rect><path d="M9 6h6v12"></path></svg>
                    <span>SLD</span>
                  </button>`
            ) : '<span style="color:#94a3b8;font-size:11px;">&mdash;</span>'}
          </td>
        </tr>
      `;
    }).join('');
  }

  function openKerawananDrawer(itemId, level, initialSource = 'all') {
    ensureDrawerDOM();

    if (level === 'gi') {
      const list = (typeof SUBSTATIONS_BY_UNIT !== 'undefined' && state && SUBSTATIONS_BY_UNIT[state.selectedUnit]) || [];
      const gi = list.find(g => g.id === itemId) || (state && state.selectedGI);
      const data = getKerawananForGI(gi);
      if (!data) return;
      drawerState = {
        level: 'gi',
        title: `Tabel Kerawanan — ${gi.name}`,
        subtitle: `Skor Gabungan MAX: ${data.combinedMaxScore} (Sumber: ${data.maxSourceLabel}) • ${data.allItems.length} Item Kerawanan`,
        items: data.allItems,
        maxScore: data.combinedMaxScore,
        maxSourceLabel: data.maxSourceLabel,
        sourceFilter: initialSource || 'all',
        sevFilter: 'all',
        query: ''
      };
    } else {
      const gi = state && state.selectedGI;
      const bays = (typeof getBaysForSubstation === 'function' && gi) ? getBaysForSubstation(gi) : [];
      const bay = bays.find(b => b.id === itemId) || (state && state.selectedBay);
      const data = getKerawananForBay(bay, gi);
      if (!bay) return;
      drawerState = {
        level: 'bay',
        title: `Tabel Kerawanan — ${bay.name}`,
        subtitle: `${gi ? gi.name + ' • ' : ''}Skor MAX Bay: ${data.maxScore} • ${data.items.length} Item Kerawanan`,
        items: data.items,
        maxScore: data.maxScore,
        maxSourceLabel: bay.name,
        sourceFilter: 'all',
        sevFilter: 'all',
        query: ''
      };
    }

    document.getElementById('kwDrawerEyebrow').textContent = level === 'gi' ? 'KERAWANAN GABUNGAN (TINGKAT GI + TINGKAT BAY)' : 'KERAWANAN TINGKAT BAY';
    document.getElementById('kwDrawerTitle').textContent = drawerState.title;
    document.getElementById('kwDrawerSub').textContent = drawerState.subtitle;
    document.getElementById('kwDrawerSearch').value = '';

    renderDrawerBody();
    document.getElementById('kerawananDrawerBackdrop').classList.add('is-open');
  }

  function closeKerawananDrawer() {
    const el = document.getElementById('kerawananDrawerBackdrop');
    if (el) el.classList.remove('is-open');
  }

  function openKerawananSLD(encodedUrl) {
    const sldUrl = encodedUrl ? decodeURIComponent(encodedUrl) : '../peta-kerawanan/dist/index.html';
    window.open(sldUrl, '_blank', 'noopener');
  }

  window.__kwSetSource = (k) => { drawerState.sourceFilter = k; renderDrawerBody(); };
  window.__kwSetSev = (k) => { drawerState.sevFilter = k; renderDrawerBody(); };
  window.openKerawananSLD = openKerawananSLD;
  window.getKerawananForGI = getKerawananForGI;
  window.getKerawananForBay = getKerawananForBay;
  window.renderKerawananPopupBox = renderKerawananPopupBox;
  window.updateBayLevelGIBanner = updateBayLevelGIBanner;
  window.openKerawananDrawer = openKerawananDrawer;
  window.closeKerawananDrawer = closeKerawananDrawer;
})();

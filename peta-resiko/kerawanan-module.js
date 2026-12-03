/**
 * KERAWANAN MODULE FOR PETA RISIKO PLN MANTAPS
 * Memisahkan Kerawanan Tingkat GI vs Kerawanan Tingkat Bay,
 * menghitung MAX gabungan beserta sumbernya, dan menyediakan
 * Drawer Detail Keseluruhan Kerawanan.
 */
(function () {
  const GI_VULNERABILITIES = [
    { title: 'Potensi Banjir Area Switchyard & Parit Kabel', cat: 'Alam / Banjir', mitigation: 'Dalam Penanganan' },
    { title: 'Degradasi Sistem DC & Baterai 110V Gardu', cat: 'Peralatan GI', mitigation: 'Belum Mitigasi' },
    { title: 'Kerawanan Longsor Talud Perimeter GI', cat: 'Alam / Longsor', mitigation: 'Belum Mitigasi' },
    { title: 'Zona Seismik / Patahan Aktif Dekat Pondasi', cat: 'Alam / Gempa', mitigation: 'Monitoring' },
    { title: 'Keterbatasan Akses Evakuasi & Drainase', cat: 'Site / Lingkungan', mitigation: 'Termitigasi' }
  ];

  const BAY_VULNERABILITIES = [
    { title: 'Rawan Sambaran Petir & Impedansi Grounding Tinggi', cat: 'Cuaca / Petir', mitigation: 'Belum Mitigasi' },
    { title: 'Vegetasi / Pohon Mendekati Ruang Bebas (ROW)', cat: 'ROW / Lingkungan', mitigation: 'Dalam Penanganan' },
    { title: 'Anomali DGA & Kenaikan Suhu Minyak Operasi', cat: 'Peralatan Bay', mitigation: 'Belum Mitigasi' },
    { title: 'Pembebanan Puncak Mendekati Batas Termal (N-1)', cat: 'Operasi / Beban', mitigation: 'Monitoring' },
    { title: 'Korosi Struktur Gantry & Isolator Terkontaminasi', cat: 'Lingkungan / Korosi', mitigation: 'Dalam Penanganan' },
    { title: 'Anomali Waktu Buka PMT / Mekanik Penggerak', cat: 'Peralatan Bay', mitigation: 'Belum Mitigasi' }
  ];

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
    const items = [];

    for (let i = 0; i < count; i++) {
      const tpl = BAY_VULNERABILITIES[(seed + i * 3) % BAY_VULNERABILITIES.length];
      const score = buildScoreFromLevel(baseLvl, seed, i);
      const sev = scoreToSeverity(score);
      items.push({
        id: `${bay.id}-kw-${i}`,
        scope: 'bay',
        scopeLabel: bay.name,
        title: tpl.title,
        category: tpl.cat,
        mitigation: tpl.mitigation,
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
    const giCount = 2 + (seed % 2); // 2-3 site-level GI items
    const baseLvl = gi.levelKerawanan || 3;
    const giItems = [];

    for (let i = 0; i < giCount; i++) {
      const tpl = GI_VULNERABILITIES[(seed + i * 2) % GI_VULNERABILITIES.length];
      // Make some GIs have MAX at GI level, and others have MAX at Bay level
      const boost = (seed % 2 === 0 && i === 0) ? 0 : -1;
      const score = buildScoreFromLevel(Math.max(1, baseLvl + boost), seed, i);
      const sev = scoreToSeverity(score);
      giItems.push({
        id: `${gi.id}-gi-kw-${i}`,
        scope: 'gi',
        scopeLabel: 'Lingkup GI',
        title: tpl.title,
        category: tpl.cat,
        mitigation: tpl.mitigation,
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

  function renderKerawananPopupBox(item, level) {
    if (level === 'gi') {
      const data = getKerawananForGI(item);
      if (!data) return '';
      const topGI = data.giItems[0];
      const topBay = data.bayItems[0];
      return `
        <div class="kw-popup-box">
          <div class="kw-popup-head">
            <span>Skor Gabungan: <strong>${data.combinedMaxScore}</strong> (MAX)</span>
            <span class="kw-source-pill ${data.maxFromGI ? 'is-gi' : 'is-bay'}">MAX: ${data.maxSourceLabel}</span>
          </div>
          <div class="kw-popup-row">
            <div class="kw-popup-row-title">🏢 Tingkat GI (${data.giItems.length} item &bull; MAX: ${data.giMaxScore})</div>
            ${topGI ? `<div class="kw-popup-item"><span class="kw-dot" style="background:${topGI.sev.color}"></span><span>${topGI.title}</span></div>` : ''}
          </div>
          <div class="kw-popup-row">
            <div class="kw-popup-row-title">⚡ Tingkat Bay (${data.bayItems.length} item di ${data.bayCount} Bay &bull; MAX: ${data.bayMaxScore})</div>
            ${topBay ? `<div class="kw-popup-item"><span class="kw-dot" style="background:${topBay.sev.color}"></span><span>${topBay.title} <em>(${topBay.scopeLabel})</em></span></div>` : ''}
          </div>
          <button type="button" class="btn-kw-all" onclick="event.stopPropagation(); openKerawananDrawer('${item.id}', 'gi')">
            <span>Lihat Semua Kerawanan (${data.allItems.length})</span>
            <span>&rarr;</span>
          </button>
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
            ${topItems.map(it => `<div class="kw-popup-item"><span class="kw-dot" style="background:${it.sev.color}"></span><span>${it.title}</span></div>`).join('')}
          </div>
          <button type="button" class="btn-kw-all" onclick="event.stopPropagation(); openKerawananDrawer('${item.id}', 'bay')">
            <span>Lihat Semua Kerawanan Bay (${data.items.length})</span>
            <span>&rarr;</span>
          </button>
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
      const matrixContainer = document.querySelector('.detail-left-panel .matrix-wrapper') || document.querySelector('.detail-left-panel');
      if (!matrixContainer) return;
      banner = document.createElement('div');
      banner.id = 'bay-gi-kerawanan-banner';
      banner.className = 'kw-gi-info-banner';
      matrixContainer.parentNode.insertBefore(banner, matrixContainer);
    }

    const topGI = data.giItems[0];
    banner.style.display = 'flex';
    banner.innerHTML = `
      <div class="kw-gi-banner-text">
        <span>&#8505;&#65039; <strong>${state.selectedGI.name}</strong> juga memiliki <strong>${data.giItems.length} kerawanan tingkat GI</strong> (MAX: ${data.giMaxScore} &mdash; ${topGI.title})</span>
      </div>
      <button type="button" class="kw-gi-banner-btn" onclick="openKerawananDrawer('${state.selectedGI.id}', 'gi', 'gi')">
        Lihat Kerawanan GI &rarr;
      </button>
    `;
  }

  // Drawer state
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
      <div class="kw-drawer" role="dialog" aria-modal="true" aria-label="Daftar Keseluruhan Kerawanan">
        <div class="kw-drawer-header">
          <div>
            <div class="kw-drawer-eyebrow" id="kwDrawerEyebrow">DETAIL KERAWANAN</div>
            <h3 class="kw-drawer-title" id="kwDrawerTitle">-</h3>
            <p class="kw-drawer-sub" id="kwDrawerSub">-</p>
          </div>
          <button type="button" class="kw-drawer-close" onclick="closeKerawananDrawer()" aria-label="Tutup">&#10005;</button>
        </div>

        <div class="kw-drawer-controls">
          <div class="kw-chip-row" id="kwSourceChips"></div>
          <div class="kw-chip-row" id="kwSevChips"></div>
          <input type="text" id="kwDrawerSearch" class="kw-drawer-search" placeholder="Cari kerawanan, kategori, atau bay...">
        </div>

        <div class="kw-drawer-list" id="kwDrawerList"></div>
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
    const listEl = document.getElementById('kwDrawerList');
    if (!srcEl || !sevEl || !listEl) return;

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
      return (
        i.title.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.scopeLabel.toLowerCase().includes(q) ||
        i.mitigation.toLowerCase().includes(q)
      );
    });

    if (!visible.length) {
      listEl.innerHTML = `<div class="kw-empty">Tidak ada item kerawanan yang sesuai filter.</div>`;
      return;
    }

    listEl.innerHTML = visible.map((it, idx) => {
      const isMax = it.score === drawerState.maxScore && idx === 0;
      return `
        <div class="kw-item-card ${isMax ? 'is-max' : ''}">
          <div class="kw-item-top">
            <div class="kw-item-badges">
              ${isMax ? '<span class="kw-badge-max">MAX PENENTU SKOR</span>' : ''}
              <span class="kw-badge-scope ${it.scope === 'gi' ? 'is-gi' : 'is-bay'}">${it.scopeLabel}</span>
              <span class="kw-badge-cat">${it.category}</span>
            </div>
            <span class="kw-score-pill" style="color:${it.sev.color};background:${it.sev.bg};border-color:${it.sev.border};">
              Skor ${it.score} &bull; ${it.sev.label}
            </span>
          </div>
          <div class="kw-item-title">${it.title}</div>
          <div class="kw-item-foot">
            <span>Status Mitigasi: <strong>${it.mitigation}</strong></span>
          </div>
        </div>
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
        title: gi.name,
        subtitle: `Skor Gabungan MAX: ${data.combinedMaxScore} (Sumber: ${data.maxSourceLabel}) • ${data.allItems.length} Kerawanan`,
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
        title: bay.name,
        subtitle: `${gi ? gi.name + ' • ' : ''}Skor MAX Bay: ${data.maxScore} • ${data.items.length} Kerawanan`,
        items: data.items,
        maxScore: data.maxScore,
        maxSourceLabel: bay.name,
        sourceFilter: 'all',
        sevFilter: 'all',
        query: ''
      };
    }

    document.getElementById('kwDrawerEyebrow').textContent = level === 'gi' ? 'KERAWANAN GABUNGAN (GI + BAY)' : 'KERAWANAN TINGKAT BAY';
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

  window.__kwSetSource = (k) => { drawerState.sourceFilter = k; renderDrawerBody(); };
  window.__kwSetSev = (k) => { drawerState.sevFilter = k; renderDrawerBody(); };
  window.getKerawananForGI = getKerawananForGI;
  window.getKerawananForBay = getKerawananForBay;
  window.renderKerawananPopupBox = renderKerawananPopupBox;
  window.updateBayLevelGIBanner = updateBayLevelGIBanner;
  window.openKerawananDrawer = openKerawananDrawer;
  window.closeKerawananDrawer = closeKerawananDrawer;
})();

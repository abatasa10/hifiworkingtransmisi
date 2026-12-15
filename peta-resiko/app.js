// ==========================================================================
// PLN MANTAPS - PETA RISIKO ASET NASIONAL & MULTI-LEVEL DRILLDOWN
// Level 1: Gardu Induk (Unit Scale - Gambar Awal / Gambar 2)
// Level 2: Bay Level (Gambar 1 - GITET 500KV GRATI / 7 Bay)
// Level 3: Asset Level (Gambar 2 - PHT 500KV PAITON #1 / 15 Aset)
// Level 4: Asset Detail (Gambar 3 - Lightning Arrester SIEMENS)
// ==========================================================================

// Global App State
const state = {
  currentView: 'national',      // 'national' | 'detail'
  hierarchyLevel: 'gi',         // 'gi' | 'bay' | 'asset' | 'asset-detail'
  selectedUnit: 'UITJBB',       // Default UITJBB (persis gambar awal)
  selectedGI: null,             // object GI (e.g., GITET 500KV GRATI)
  selectedBay: null,            // object Bay (e.g., PHT 500KV PAITON #1)
  selectedAsset: null,          // object Asset (e.g., Lightning Arrester SIEMENS)
  selectedSubstationId: null,   // active GI ID for selection/highlight
  activeDimension: 'tier',      // 'tier' (default per permintaan: sumbu X tier, sumbu Y AHI/Umur) | 'beban' | 'kerawanan' | 'pelanggan'
  viewMode: 'matrix',           // 'matrix' | 'table'
  activeRiskFilter: null,       // null | 'High' | 'Mod-High' | 'Moderate' | 'Low-Mod' | 'Low'
  tableSearchQuery: '',
  filters: {
    upt: 'all',
    ultg: 'all',
    voltage: 'all'
  },
  showTrajectory: false,        // Riwayat (-1) hanya muncul jika tombol riwayat di popup diklik
  selectedTrajectoryItemId: null,
  pinnedPopupId: null,          // ID item yang popupnya sedang dipin (terbuka permanen sampai ditutup)
  currentTrajectories: [],      // Cache data perpindahan aktif
  historyModalItem: null,
  historyFilter: 'all',
  historySearch: '',
  nationalMap: null,
  unitMap: null,
  nationalBadges: [],
  unitMarkers: new Map(),
  activeBayPopupId: null
};

// Indonesia Bounds (Archipelago view)
const INDONESIA_BOUNDS = [
  [-11, 92],
  [7, 146]
];

// Color mapping based on risk
const RISK_COLOR_MAP = {
  'High': '#ed1c24',
  'Mod-High': '#f7941d',
  'Moderate': '#eab308',
  'Low-Mod': '#8dc63f',
  'Low': '#00a65a'
};

// Exact Unit Badges Coordinates and Info (Matching Screenshot)
const NATIONAL_BADGES_CONFIG = {
  P3BS: {
    unitKey: 'P3BS',
    name: 'P3BS',
    totalGI: 258,
    badgeRisk: 'HIGH',
    badgeCount: '7 GI',
    badgeColor: 'red',
    coord: [0.65, 100.8],
    fullName: 'P3BS (Penyaluran & Pusat Pengatur Beban Sumatera)'
  },
  BABEL: {
    unitKey: 'BABEL',
    name: 'BABEL',
    totalGI: 0,
    badgeRisk: '-',
    badgeCount: '0 GI',
    badgeColor: 'blue',
    coord: [-2.15, 106.3],
    fullName: 'PLN UIW Bangka Belitung'
  },
  P3BKAL: {
    unitKey: 'P3BKAL',
    name: 'P3BKAL',
    totalGI: 101,
    badgeRisk: 'HIGH',
    badgeCount: '2 GI',
    badgeColor: 'red',
    coord: [-0.3, 114.5],
    fullName: 'P3BKAL (Pusat Pengatur Beban Kalimantan)'
  },
  P3BSUL: {
    unitKey: 'P3BSUL',
    name: 'P3BSUL',
    totalGI: 120,
    badgeRisk: 'HIGH',
    badgeCount: '1 GI',
    badgeColor: 'red',
    coord: [-2.8, 120.2],
    fullName: 'P3BSUL (Pusat Pengatur Beban Sulawesi)'
  },
  UITJBB: {
    unitKey: 'UITJBB',
    name: 'UITJBB',
    totalGI: 176,
    badgeRisk: 'HIGH',
    badgeCount: '4 GI',
    badgeColor: 'red',
    coord: [-6.25, 106.6],
    fullName: 'UITJBB (Unit Induk Transmisi Jawa Bagian Barat)'
  },
  UITJBT: {
    unitKey: 'UITJBT',
    name: 'UITJBT',
    totalGI: 247,
    badgeRisk: 'HIGH',
    badgeCount: '1 GI',
    badgeColor: 'red',
    coord: [-7.2, 109.8],
    fullName: 'UITJBT (Unit Induk Transmisi Jawa Bagian Tengah)'
  },
  UITJBM: {
    unitKey: 'UITJBM',
    name: 'UITJBM',
    totalGI: 175,
    badgeRisk: 'HIGH',
    badgeCount: '2 GI',
    badgeColor: 'red',
    coord: [-7.55, 112.6],
    fullName: 'UITJBM (Unit Induk Transmisi Jawa Bagian Timur & Madura)'
  },
  NTB: {
    unitKey: 'NTB',
    name: 'NTB',
    totalGI: 27,
    badgeRisk: 'MOD - HIGH',
    badgeCount: '2 GI',
    badgeColor: 'orange',
    coord: [-8.65, 117.4],
    fullName: 'PLN UIW Nusa Tenggara Barat'
  },
  NTT: {
    unitKey: 'NTT',
    name: 'NTT',
    totalGI: 21,
    badgeRisk: 'MOD - HIGH',
    badgeCount: '2 GI',
    badgeColor: 'orange',
    coord: [-9.45, 122.8],
    fullName: 'PLN UIW Nusa Tenggara Timur'
  },
  MMU: {
    unitKey: 'MMU',
    name: 'MMU',
    totalGI: 6,
    badgeRisk: 'MODERATE',
    badgeCount: '2 GI',
    badgeColor: 'yellow',
    coord: [-3.3, 128.5],
    fullName: 'PLN UIW Maluku & Maluku Utara'
  },
  PPB: {
    unitKey: 'PPB',
    name: 'PPB',
    totalGI: 11,
    badgeRisk: 'HIGH',
    badgeCount: '1 GI',
    badgeColor: 'red',
    coord: [-3.8, 137.5],
    fullName: 'PLN UIW Papua & Papua Barat'
  }
};

// DOM Initialization
document.addEventListener('DOMContentLoaded', () => {
  initNationalMap();
  initUnitMap();
  setupEventListeners();
  renderMatrixGrid();
  renderXTicks();
});

// ==========================================================================
// 1. NATIONAL MAP INITIALIZATION & RENDERING
// ==========================================================================
function initNationalMap() {
  if (state.nationalMap) return;

  state.nationalMap = L.map('national-map', {
    zoomControl: false,
    attributionControl: false,
    minZoom: 4,
    maxZoom: 10
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    opacity: 0.95
  }).addTo(state.nationalMap);

  L.control.zoom({ position: 'bottomright' }).addTo(state.nationalMap);
  renderNationalBadges();
  resetToNationalBounds();
}

function resetToNationalBounds() {
  if (!state.nationalMap) return;
  state.nationalMap.fitBounds(INDONESIA_BOUNDS, {
    padding: [20, 20],
    animate: true
  });
}

function renderNationalBadges() {
  state.nationalBadges.forEach(m => state.nationalMap.removeLayer(m));
  state.nationalBadges = [];

  Object.values(NATIONAL_BADGES_CONFIG).forEach(cfg => {
    const meta = (typeof UNITS_METADATA !== 'undefined' && UNITS_METADATA[cfg.unitKey]) ? UNITS_METADATA[cfg.unitKey] : null;
    const totalGI = meta ? meta.totalGI : cfg.totalGI;
    const badgeRisk = meta ? meta.badgeRisk : cfg.badgeRisk;
    const badgeCount = meta ? meta.badgeCount : cfg.badgeCount;
    const badgeColor = meta ? meta.badgeColor : cfg.badgeColor;

    const iconHtml = `
      <div class="map-badge-anchor" onclick="openDetailView('${cfg.unitKey}')" title="${cfg.fullName} - Klik untuk buka Peta Risiko">
        <div class="map-badge-pill badge-color-${badgeColor}">
          <div class="badge-part-left">
            <span class="badge-title">${cfg.name}</span>
            <span class="badge-sub">${totalGI} GI</span>
          </div>
          <div class="badge-divider"></div>
          <div class="badge-part-right">
            <span class="badge-title">${badgeRisk}</span>
            <span class="badge-sub">${badgeCount}</span>
          </div>
        </div>
        <div class="badge-anchor-dot"></div>
      </div>
    `;

    const icon = L.divIcon({
      html: iconHtml,
      className: 'custom-leaflet-pill-badge',
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });

    const marker = L.marker(cfg.coord, { icon, zIndexOffset: 500 }).addTo(state.nationalMap);
    state.nationalBadges.push(marker);
  });
}

// ==========================================================================
// 2. UNIT MAP INITIALIZATION & RENDERING (CARTO-DB LIGHT)
// ==========================================================================
function initUnitMap() {
  if (state.unitMap) return;

  state.unitMap = L.map('unit-map', {
    zoomControl: false,
    attributionControl: false,
    minZoom: 5,
    maxZoom: 19
  });

  // OpenStreetMap matching Peta Kerawanan
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    opacity: 0.95
  }).addTo(state.unitMap);

  L.control.zoom({ position: 'bottomright' }).addTo(state.unitMap);
}

function clearUnitMarkers() {
  state.unitMarkers.forEach(m => state.unitMap.removeLayer(m));
  state.unitMarkers.clear();
}

function renderUnitMarkers(items) {
  clearUnitMarkers();
  if (!items || items.length === 0) return;

  const latLngs = [];

  items.forEach(item => {
    if (!item.lat || !item.lon) return;
    const latlng = [item.lat, item.lon];
    latLngs.push(latlng);

    let color = RISK_COLOR_MAP[item.riskCategory] || '#00a65a';
    let radius = 6;
    let weight = 1.5;
    let strokeColor = '#ffffff';

    if (state.hierarchyLevel === 'bay') {
      // Bay dots in Gambar 1: yellow-filled with dark blue ring
      color = '#f59e0b';
      strokeColor = '#1e3a8a';
      radius = 7;
      weight = 2.5;
    } else if (state.hierarchyLevel === 'asset') {
      color = '#f59e0b';
      strokeColor = '#ffffff';
      radius = 6;
      weight = 2;
    } else if (state.hierarchyLevel === 'asset-detail') {
      color = '#f59e0b';
      strokeColor = '#1e293b';
      radius = 9;
      weight = 3;
    }

    const marker = L.circleMarker(latlng, {
      radius: radius,
      fillColor: color,
      fillOpacity: 0.9,
      color: strokeColor,
      weight: weight
    }).addTo(state.unitMap);

    // Interactive handlers per hierarchy level: Langsung masuk ke dalem saat diklik
    if (state.hierarchyLevel === 'gi') {
      marker.on('mouseover', () => {
        highlightScatterDot(item.id);
        marker.setRadius(9);
        marker.setStyle({ weight: 2.5 });
      });

      marker.on('mouseout', () => {
        unhighlightScatterDots();
        marker.setRadius(6);
        marker.setStyle({ weight: 1.5 });
      });

      // Klik marker GI di peta -> langsung masuk ke Bay level
      marker.on('click', () => {
        drillDownToBayLevel(item.id);
      });
    } else if (state.hierarchyLevel === 'bay') {
      marker.on('mouseover', (e) => {
        showBayFloatingPopup(item, e.originalEvent);
        highlightScatterDot(item.id);
      });
      marker.on('mouseout', () => {
        unhighlightScatterDots();
      });

      // Klik marker Bay di peta -> langsung masuk ke Asset level
      marker.on('click', () => {
        drillDownToAssetLevel(item.id);
      });
    } else if (state.hierarchyLevel === 'asset') {
      marker.on('mouseover', (e) => {
        showAssetTooltip(item, e.originalEvent);
        highlightScatterDot(item.id);
      });
      marker.on('mouseout', () => {
        hideSubstationTooltip();
        unhighlightScatterDots();
      });

      // Klik marker Asset di peta -> langsung masuk ke Asset Detail
      marker.on('click', () => {
        drillDownToAssetDetail(item.id);
      });
    }

    state.unitMarkers.set(item.id, marker);
  });

  // Fit map bounds cleanly
  if (latLngs.length > 0) {
    if (state.hierarchyLevel === 'asset-detail') {
      state.unitMap.setView(latLngs[0], 17);
    } else if (state.hierarchyLevel === 'bay' || state.hierarchyLevel === 'asset') {
      const bounds = L.latLngBounds(latLngs);
      state.unitMap.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
    } else {
      const bounds = L.latLngBounds(latLngs);
      if (bounds.isValid()) {
        state.unitMap.fitBounds(bounds, { padding: [35, 35], maxZoom: 11 });
      }
    }
  }
}

// ==========================================================================
// 3. MATRIX GRID & X-TICKS
// ==========================================================================
function renderMatrixGrid() {
  const root = document.getElementById('matrix-grid-root');
  if (!root) return;

  const overlay = document.getElementById('scatter-overlay');
  root.innerHTML = '';
  if (overlay) root.appendChild(overlay);

  // 5 rows: row 5 at top down to row 1 at bottom
  // 5 cols: col 1 at left to col 5 at right
  for (let r = 5; r >= 1; r--) {
    for (let c = 1; c <= 5; c++) {
      const cellData = MATRIX_CONFIG.cells[r][c];
      const cellDiv = document.createElement('div');
      cellDiv.className = 'matrix-cell';
      cellDiv.style.backgroundColor = cellData.color;
      cellDiv.dataset.row = r;
      cellDiv.dataset.col = c;
      cellDiv.dataset.cat = cellData.cat;

      const labelDiv = document.createElement('div');
      labelDiv.className = 'cell-info-label';
      labelDiv.innerHTML = `${cellData.title}<br><strong>${cellData.num}</strong>`;

      if (cellData.color === '#fff200' || cellData.color === '#8dc63f') {
        labelDiv.style.color = 'rgba(15, 23, 42, 0.7)';
      } else if (cellData.color === '#ed1c24') {
        labelDiv.style.color = 'rgba(255, 255, 255, 0.9)';
      } else {
        labelDiv.style.color = 'rgba(255, 255, 255, 0.85)';
      }

      // Klik kotak matriks langsung masuk ke item di kotak tersebut
      cellDiv.addEventListener('click', () => {
        const r = parseInt(cellDiv.dataset.row, 10);
        const c = parseInt(cellDiv.dataset.col, 10);
        const items = getActiveLevelItems();
        const matching = items.filter(item => {
          let itemCol = 1;
          if (state.hierarchyLevel === 'gi') {
            if (state.activeDimension === 'tier') itemCol = (item.matrixCol !== undefined) ? item.matrixCol : (6 - (item.tier || 1));
            else if (state.activeDimension === 'beban') itemCol = item.levelBeban || 1;
            else if (state.activeDimension === 'kerawanan') itemCol = item.levelKerawanan || 1;
            else if (state.activeDimension === 'pelanggan') itemCol = (item.matrixColPelanggan !== undefined) ? item.matrixColPelanggan : (item.levelPelanggan || (6 - (item.kategoriPelanggan || 1)));
            return itemCol === c && (item.levelAhiAge || 1) === r;
          } else if (state.hierarchyLevel === 'bay') {
            let itemCol = (item.matrixCol !== undefined) ? item.matrixCol : (6 - (item.tier || 1));
            if (state.activeDimension === 'pelanggan') itemCol = (item.matrixColPelanggan !== undefined) ? item.matrixColPelanggan : (6 - (item.kategoriPelanggan || 1));
            return itemCol === c && (item.levelAhiAge || 1) === r;
          } else if (state.hierarchyLevel === 'asset') {
            let itemCol = (item.matrixCol !== undefined) ? item.matrixCol : (6 - (item.tier || 1));
            if (state.activeDimension === 'pelanggan') itemCol = (item.matrixColPelanggan !== undefined) ? item.matrixColPelanggan : (6 - (item.kategoriPelanggan || 1));
            return itemCol === c && (item.levelAhiAge || 1) === r;
          }
          return false;
        });

        if (matching.length > 0) {
          const target = matching[0];
          if (state.hierarchyLevel === 'gi') {
            drillDownToBayLevel(target.id);
          } else if (state.hierarchyLevel === 'bay') {
            drillDownToAssetLevel(target.id);
          } else if (state.hierarchyLevel === 'asset') {
            drillDownToAssetDetail(target.id);
          }
        }
      });

      cellDiv.appendChild(labelDiv);
      root.appendChild(cellDiv);
    }
  }

  if (overlay) root.appendChild(overlay);
}

function renderXTicks() {
  const container = document.getElementById('x-ticks-container');
  if (!container) return;

  container.innerHTML = '';

  if (state.activeDimension === 'beban') {
    const activeUnit = state.selectedUnit || 'UITJBB';
    const subSistem = (typeof getSubSistemForUnit === 'function') ? getSubSistemForUnit(activeUnit) : 'JAMALI';
    const cfg = (typeof BEBAN_SUBSISTEM_CONFIG !== 'undefined' && BEBAN_SUBSISTEM_CONFIG[subSistem]) 
      ? BEBAN_SUBSISTEM_CONFIG[subSistem] 
      : (typeof BEBAN_SUBSISTEM_CONFIG !== 'undefined' ? BEBAN_SUBSISTEM_CONFIG.JAMALI : null);

    for (let point = 1; point <= 5; point++) {
      const trafoRange = cfg ? cfg.trafo[point] : `< ${point * 80}`;
      const transRange = cfg ? cfg.transmisi[point] : `< ${point * 330}`;
      const tick = document.createElement('div');
      tick.className = 'x-tick';
      tick.title = `Sumbu X = Kolom ${point} (${subSistem})\n• Bay Trafo: ${trafoRange} MW\n• Bay Saluran: ${transRange} MW`;

      tick.innerHTML = `
        <span class="num">${point}</span>
        <span class="sub" style="font-size: 10px; line-height: 1.25;">
          <strong style="color: #0f172a;">Point ${point}</strong>
          <span style="display:block; color: #0284c7; font-weight: 600; font-size: 9px; margin-top: 1px;">Trafo: ${trafoRange}</span>
          <span style="display:block; color: #4338ca; font-size: 9px;">Saluran: ${transRange}</span>
        </span>
      `;
      container.appendChild(tick);
    }
    return;
  }

  // MATRIX_CONFIG.cols is defined in data.js
  const cols = (MATRIX_CONFIG.cols && MATRIX_CONFIG.cols[state.activeDimension]) || 
               (MATRIX_CONFIG.cols && MATRIX_CONFIG.cols.tier) || [];

  cols.forEach(col => {
    const tick = document.createElement('div');
    tick.className = 'x-tick';
    if (state.activeDimension === 'pelanggan') {
      tick.innerHTML = `
        <span class="num">${col.label}</span>
        <span class="sub">${col.sub} (X=${col.num})</span>
      `;
    } else {
      tick.innerHTML = `
        <span class="num">${col.num}</span>
        <span class="sub">${col.label}</span>
      `;
    }
    container.appendChild(tick);
  });
}

// ==========================================================================
// 4. DATA RETRIEVAL FOR ACTIVE LEVEL
// ==========================================================================
function getFilteredSubstations() {
  let list = SUBSTATIONS_BY_UNIT[state.selectedUnit] || [];

  // Ensure GITET GRATI is present in UITJBM
  if (state.selectedUnit === 'UITJBM' && !list.some(g => g.id === 'GI-UITJBM-GRATI')) {
    const grati = {
      id: "GI-UITJBM-GRATI",
      name: "GITET 500KV GRATI",
      unit: "UITJBM",
      upt: "UPT PROBOLINGGO",
      ultg: "ULTG PROBOLINGGO",
      tegangan: "500 kV",
      lat: -7.69742,
      lon: 113.01348,
      tier: 4,
      tierLabel: "Tier 2 (Industri Strategis)",
      ahi: 42.5,
      usia: 24,
      levelAhiAge: 4,
      beban: 78.5,
      levelBeban: 4,
      kerawanan: "Sedang",
      levelKerawanan: 3,
      jenisPelanggan: "KTT / Obvitnas",
      levelPelanggan: 5,
      riskCategory: "Mod-High",
      cellCode: "Moderate to High 19",
      totalBays: 7
    };
    list = [grati, ...list];
  }

  return list.filter(sub => {
    if (state.filters.upt !== 'all' && sub.upt !== state.filters.upt) return false;
    if (state.filters.ultg !== 'all' && sub.ultg !== state.filters.ultg) return false;
    if (state.filters.voltage !== 'all' && sub.tegangan !== state.filters.voltage) return false;
    if (state.activeRiskFilter && sub.riskCategory !== state.activeRiskFilter) return false;
    return true;
  });
}

function getActiveLevelItems() {
  if (state.hierarchyLevel === 'gi') {
    return getFilteredSubstations();
  }

  if (state.hierarchyLevel === 'bay') {
    let bays = [];
    if (state.selectedGI && typeof getBaysForSubstation === 'function') {
      bays = getBaysForSubstation(state.selectedGI);
    }
    if (state.activeRiskFilter) {
      bays = bays.filter(b => b.riskCategory === state.activeRiskFilter);
    }
    return bays;
  }

  if (state.hierarchyLevel === 'asset') {
    let assets = [];
    if (state.selectedBay && typeof getAssetsForBay === 'function') {
      assets = getAssetsForBay(state.selectedBay);
    }
    if (state.activeRiskFilter) {
      assets = assets.filter(a => a.riskCategory === state.activeRiskFilter);
    }
    return assets;
  }

  return [];
}

// ==========================================================================
// 5. SCATTER PLOT DOTS RENDERING (PERCENTAGE-BASED & RESPONSIVE)
// ==========================================================================
function renderScatterDots(items) {
  const overlay = document.getElementById('scatter-overlay');
  if (!overlay) return;
  overlay.innerHTML = '';

  if (!items || items.length === 0) return;

  const trajectories = [];

  if (state.hierarchyLevel === 'gi') {
    // Level 1: Gardu Induk View (Persis Gambar 2 Awal)
    items.forEach((sub, index) => {
      let col = 1;
      if (state.activeDimension === 'tier') {
        col = (sub.matrixCol !== undefined) ? sub.matrixCol : (6 - (sub.tier || 1));
      } else if (state.activeDimension === 'beban') {
        col = sub.levelBeban || 1;
      } else if (state.activeDimension === 'kerawanan') {
        col = sub.levelKerawanan || 1;
      } else if (state.activeDimension === 'pelanggan') {
        col = (sub.matrixColPelanggan !== undefined) ? sub.matrixColPelanggan : (sub.levelPelanggan || (6 - (sub.kategoriPelanggan || 1)));
      }

      const row = sub.levelAhiAge || 1;

      // Col 1: 0% to 20%, Col 2: 20% to 40%, etc.
      // Row 5: 0% to 20% from top, Row 4: 20% to 40%, etc.
      const colBasePercent = (col - 1) * 20;
      const rowBasePercent = (5 - row) * 20;

      const jitterX = 3.5 + (((index * 37) % 73) / 73) * 13;
      const jitterY = 3.5 + (((index * 59) % 79) / 79) * 13;

      const leftPercent = colBasePercent + jitterX;
      const topPercent = rowBasePercent + jitterY;

      // Trajectory calculation (-1 move)
      const moveInfo = (typeof getPreviousMove === 'function') ? getPreviousMove(sub, state.activeDimension) : { hasMoved: false };
      if (moveInfo.hasMoved) {
        const prevColBasePercent = (moveInfo.prevCol - 1) * 20;
        const prevRowBasePercent = (5 - moveInfo.prevRow) * 20;
        trajectories.push({
          item: sub,
          moveInfo,
          currX: leftPercent,
          currY: topPercent,
          prevX: prevColBasePercent + jitterX,
          prevY: prevRowBasePercent + jitterY
        });
      }

      const dot = document.createElement('div');
      dot.className = 'scatter-dot';
      dot.id = `dot-${sub.id}`;
      dot.style.left = `${leftPercent}%`;
      dot.style.top = `${topPercent}%`;
      dot.dataset.subId = sub.id;
      dot.title = `${sub.name} (${sub.riskCategory})`;

      if (state.selectedSubstationId === sub.id) {
        dot.classList.add('selected');
      }

      dot.addEventListener('mouseenter', (e) => {
        if (!state.pinnedPopupId) {
          showSubstationTooltip(sub, e);
          highlightUnitMapMarker(sub.id);
        }
      });

      dot.addEventListener('mousemove', (e) => {
        if (!state.pinnedPopupId) {
          const tt = document.getElementById('gi-floating-tooltip');
          positionTooltip(tt, e);
        }
      });

      dot.addEventListener('mouseleave', () => {
        if (!state.pinnedPopupId) {
          hideSubstationTooltip();
          if (state.selectedSubstationId !== sub.id) {
            unhighlightUnitMapMarker(sub.id);
          }
        }
      });

      // Klik dot GI di scatterplot -> Pin popup & tampilkan info + tombol riwayat
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        state.pinnedPopupId = sub.id;
        state.selectedSubstationId = sub.id;
        unhighlightScatterDots();
        highlightScatterDot(sub.id);
        highlightUnitMapMarker(sub.id);
        showSubstationTooltip(sub, e);
      });

      dot.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        drillDownToBayLevel(sub.id);
      });

      overlay.appendChild(dot);
    });

  } else if (state.hierarchyLevel === 'bay') {
    // Level 2: Bay Level (Gambar 1)
    items.forEach((bay, index) => {
      let col = (bay.matrixCol !== undefined) ? bay.matrixCol : (6 - (bay.tier || 1));
      if (state.activeDimension === 'pelanggan') {
        col = (bay.matrixColPelanggan !== undefined) ? bay.matrixColPelanggan : (6 - (bay.kategoriPelanggan || 1));
      }
      const row = bay.levelAhiAge || 3;

      const colBasePercent = (col - 1) * 20;
      const rowBasePercent = (5 - row) * 20;

      // Distribute bay dots cleanly
      const count = items.length;
      const angle = (index / count) * 2 * Math.PI;
      const r = Math.min(6, count * 1.5);
      const jitterX = 10 + Math.cos(angle) * r;
      const jitterY = 10 + Math.sin(angle) * r;

      const leftPercent = colBasePercent + jitterX;
      const topPercent = rowBasePercent + jitterY;

      // Trajectory calculation (-1 move)
      const moveInfo = (typeof getPreviousMove === 'function') ? getPreviousMove(bay, state.activeDimension) : { hasMoved: false };
      if (moveInfo.hasMoved) {
        const prevColBasePercent = (moveInfo.prevCol - 1) * 20;
        const prevRowBasePercent = (5 - moveInfo.prevRow) * 20;
        trajectories.push({
          item: bay,
          moveInfo,
          currX: leftPercent,
          currY: topPercent,
          prevX: prevColBasePercent + jitterX,
          prevY: prevRowBasePercent + jitterY
        });
      }

      const dot = document.createElement('div');
      dot.className = 'scatter-dot';
      dot.id = `dot-${bay.id}`;
      dot.style.left = `${leftPercent}%`;
      dot.style.top = `${topPercent}%`;
      dot.dataset.bayId = bay.id;
      dot.title = bay.name;

      if (bay.id === 'BAY-GRATI-PAITON-1') {
        dot.classList.add('selected-bay-dot');
      }

      dot.addEventListener('mouseenter', (e) => {
        if (!state.pinnedPopupId) {
          showBayTooltip(bay, e);
          highlightUnitMapMarker(bay.id);
        }
      });

      dot.addEventListener('mousemove', (e) => {
        if (!state.pinnedPopupId) {
          const tt = document.getElementById('gi-floating-tooltip');
          positionTooltip(tt, e);
        }
      });

      dot.addEventListener('mouseleave', () => {
        if (!state.pinnedPopupId) {
          hideSubstationTooltip();
          unhighlightUnitMapMarker(bay.id);
        }
      });

      // Klik dot Bay di scatterplot -> Pin popup & tampilkan info + tombol riwayat
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        state.pinnedPopupId = bay.id;
        state.selectedBayId = bay.id;
        unhighlightScatterDots();
        highlightScatterDot(bay.id);
        highlightUnitMapMarker(bay.id);
        showBayTooltip(bay, e);
      });

      dot.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        drillDownToAssetLevel(bay.id);
      });

      overlay.appendChild(dot);
    });

    // Auto-open floating popup for PHT 500KV PAITON #1 matching Gambar 1
    const paitonBay = items.find(b => b.id === 'BAY-GRATI-PAITON-1') || items[0];
    if (paitonBay && !state.activeBayPopupId) {
      setTimeout(() => {
        showBayFloatingPopup(paitonBay);
      }, 150);
    }

  } else if (state.hierarchyLevel === 'asset') {
    // Level 3: Asset Level (Gambar 2)
    items.forEach((asset, index) => {
      let col = (asset.matrixCol !== undefined) ? asset.matrixCol : (6 - (asset.tier || 1));
      if (state.activeDimension === 'pelanggan') {
        col = (asset.matrixColPelanggan !== undefined) ? asset.matrixColPelanggan : (6 - (asset.kategoriPelanggan || 1));
      }
      const row = asset.levelAhiAge || 3;

      const colBasePercent = (col - 1) * 20;
      const rowBasePercent = (5 - row) * 20;

      let jitterX = 10;
      let jitterY = 10;

      if (row === 2) {
        // 12 dots in cell 16 aligned in neat grid matching screenshot
        const colsInRow = 6;
        const colIdx = index % colsInRow;
        const rowIdx = Math.floor(index / colsInRow);
        jitterX = 4 + colIdx * 2.4;
        jitterY = 8 + rowIdx * 4;
      } else if (row === 4) {
        // 2 dots in cell 19
        jitterX = index === 0 ? 7 : 13;
        jitterY = 10;
      } else {
        // 1 dot in cell 18
        jitterX = 10;
        jitterY = 10;
      }

      const leftPercent = colBasePercent + jitterX;
      const topPercent = rowBasePercent + jitterY;

      // Trajectory calculation (-1 move)
      const moveInfo = (typeof getPreviousMove === 'function') ? getPreviousMove(asset, state.activeDimension) : { hasMoved: false };
      if (moveInfo.hasMoved) {
        const prevColBasePercent = (moveInfo.prevCol - 1) * 20;
        const prevRowBasePercent = (5 - moveInfo.prevRow) * 20;
        trajectories.push({
          item: asset,
          moveInfo,
          currX: leftPercent,
          currY: topPercent,
          prevX: prevColBasePercent + jitterX,
          prevY: prevRowBasePercent + jitterY
        });
      }

      const dot = document.createElement('div');
      dot.className = 'scatter-dot';
      dot.id = `dot-${asset.id}`;
      dot.style.left = `${leftPercent}%`;
      dot.style.top = `${topPercent}%`;
      dot.dataset.assetId = asset.id;
      dot.title = asset.name;

      dot.addEventListener('mouseenter', (e) => {
        if (!state.pinnedPopupId) {
          showAssetTooltip(asset, e);
          highlightUnitMapMarker(asset.id);
        }
      });

      dot.addEventListener('mousemove', (e) => {
        if (!state.pinnedPopupId) {
          const tt = document.getElementById('gi-floating-tooltip');
          positionTooltip(tt, e);
        }
      });

      dot.addEventListener('mouseleave', () => {
        if (!state.pinnedPopupId) {
          hideSubstationTooltip();
          unhighlightUnitMapMarker(asset.id);
        }
      });

      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        state.pinnedPopupId = asset.id;
        unhighlightScatterDots();
        highlightScatterDot(asset.id);
        highlightUnitMapMarker(asset.id);
        showAssetTooltip(asset, e);
      });

      dot.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        drillDownToAssetDetail(asset.id);
      });

      overlay.appendChild(dot);
    });
  }

  // Store trajectories cache
  state.currentTrajectories = trajectories;

  // Klik area kosong overlay -> bersihkan garis riwayat & popup
  overlay.onclick = (e) => {
    if (e.target === overlay || e.target.classList.contains('matrix-scatter-overlay') || e.target.tagName.toLowerCase() === 'svg') {
      closeScatterPopupAndHistory(e);
    }
  };

  // Render trajectory lines, rings & date pills
  renderTrajectoryOverlay(trajectories);
}

// ==========================================================================
// 6. BIDIRECTIONAL HIGHLIGHTING & TOOLTIP
// ==========================================================================
function highlightScatterDot(subId) {
  const dot = document.getElementById(`dot-${subId}`);
  if (dot) dot.classList.add('selected');
}

function unhighlightScatterDots() {
  document.querySelectorAll('.scatter-dot.selected').forEach(d => {
    if (d.dataset.subId !== state.selectedSubstationId) {
      d.classList.remove('selected');
    }
  });
}

function highlightUnitMapMarker(subId) {
  const marker = state.unitMarkers.get(subId);
  if (marker) {
    marker.setRadius(10);
    marker.setStyle({ weight: 3 });
  }
}

function unhighlightUnitMapMarker(subId) {
  const marker = state.unitMarkers.get(subId);
  if (marker && state.selectedSubstationId !== subId) {
    marker.setRadius(6);
    marker.setStyle({ weight: 1.5 });
  }
}

function selectSubstation(subId) {
  state.selectedSubstationId = subId;

  document.querySelectorAll('.scatter-dot').forEach(d => {
    d.classList.toggle('selected', d.dataset.subId === subId);
  });

  const marker = state.unitMarkers.get(subId);
  if (marker) {
    state.unitMap.panTo(marker.getLatLng(), { animate: true, duration: 0.4 });
    marker.openPopup();
    marker.setRadius(10);
    marker.setStyle({ weight: 3 });
  }
}

const KATEGORI_PELANGGAN_DESC = {
  1: "Berdasarkan ketetapan Kementerian dan Lembaga Negara (ESDM, Kemenperin, dll)",
  2: "Istana Negara, Kantor Pemerintah Pusat, Kedubes, KPU, Transportasi Listrik (MRT, LRT, KCIC, KRL), KTT, RS & Stadion Internasional/Nasional",
  3: "Kantor Pemprov, Konjen, Bandara/Pelabuhan/Terminal Provinsi, RS Provinsi, Pusat BUMN, Media Nasional, PTN/PTS, Pelanggan TM Prioritas",
  4: "Kantor Pemkot/Pemkab, Pelayanan Publik Kota/Kab, TNI & POLRI Kota/Kab, TR Prioritas, Stakeholder akses BOD/BOC/Menteri",
  5: "Pelanggan Umum, Residensial, Komersial biasa (selain dari Kategori 1 sampai 4)"
};

const TIER_TECHNICAL_INFO = "Nilai indeks Tier berbanding terbalik terhadap dampak risiko: semakin kecil Tier (Tier 1), semakin tinggi signifikansi konsekuensi dan dampak kontingensi terhadap keandalan sistem penyaluran.";

function getRiskTheme(category, cellNum) {
  const cat = (category || '').toLowerCase();
  if (cat.includes('high') && !cat.includes('mod')) {
    return { bg: '#e50914', text: '#e50914' }; // Red matching screenshot
  } else if (cat.includes('mod-high') || cat.includes('moderate to high')) {
    return { bg: '#f97316', text: '#ea580c' }; // Vibrant Orange
  } else if (cat.includes('moderate')) {
    return { bg: '#f59e0b', text: '#d97706' }; // Amber
  } else if (cat.includes('low-mod') || cat.includes('low to moderate')) {
    return { bg: '#84cc16', text: '#65a30d' }; // Lime Green
  } else {
    return { bg: '#10b981', text: '#059669' }; // Green
  }
}

function initPopupDraggable(tt) {
  if (!tt) tt = document.getElementById('gi-floating-tooltip');
  if (!tt) return;

  const header = tt.querySelector('.hover-card-header');
  if (!header || header.dataset.dragInit === 'true') return;
  header.dataset.dragInit = 'true';

  let isDragging = false;
  let startX = 0, startY = 0;
  let initialLeft = 0, initialTop = 0;

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('.hover-card-close-btn') || e.target.closest('button')) return;

    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    const rect = tt.getBoundingClientRect();
    initialLeft = rect.left;
    initialTop = rect.top;
    header.style.cursor = 'grabbing';
    tt.style.transition = 'none';
    e.preventDefault();
  });

  const onMouseMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    let newLeft = initialLeft + dx;
    let newTop = initialTop + dy;

    newLeft = Math.max(8, Math.min(window.innerWidth - tt.offsetWidth - 8, newLeft));
    newTop = Math.max(8, Math.min(window.innerHeight - tt.offsetHeight - 8, newTop));

    tt.style.left = `${Math.round(newLeft)}px`;
    tt.style.top = `${Math.round(newTop)}px`;
  };

  const onMouseUp = () => {
    if (isDragging) {
      isDragging = false;
      header.style.cursor = 'grab';
      tt.style.transition = 'left 0.25s cubic-bezier(0.16, 1, 0.3, 1), top 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.15s ease';
    }
  };

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
}

function calculateSafePopupPosition(dotRect, traj, ttWidth, ttHeight) {
  const margin = 16;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let refX = dotRect ? (dotRect.left + dotRect.width / 2) : (vw / 2);
  let refY = dotRect ? (dotRect.top + dotRect.height / 2) : (vh / 2);

  // If no trajectory active, default: right side of dot, clamp to screen
  if (!traj) {
    let x = refX + 20;
    if (x + ttWidth > vw - margin) {
      x = refX - ttWidth - 20;
    }
    let y = refY - 25;
    if (y + ttHeight > vh - margin) y = vh - ttHeight - margin;
    if (y < margin) y = margin;
    if (x < margin) x = margin;
    return { x: Math.round(x), y: Math.round(y) };
  }

  // Trajectory is active! Intelligently position so the arrow and previous point are never blocked
  const overlay = document.getElementById('scatter-overlay');
  const overlayRect = overlay ? overlay.getBoundingClientRect() : null;

  let p1x = refX;
  let p1y = refY;
  let p0x = refX;
  let p0y = refY;

  if (overlayRect) {
    p1x = overlayRect.left + (traj.currX / 100) * overlayRect.width;
    p1y = overlayRect.top + (traj.currY / 100) * overlayRect.height;
    p0x = overlayRect.left + (traj.prevX / 100) * overlayRect.width;
    p0y = overlayRect.top + (traj.prevY / 100) * overlayRect.height;
  }

  const trajMinX = Math.min(p0x, p1x);
  const trajMaxX = Math.max(p0x, p1x);
  const trajMinY = Math.min(p0y, p1y);
  const trajMaxY = Math.max(p0y, p1y);

  let bestX = refX + 24;
  let bestY = refY - 25;

  // Case A: Trajectory extends to the RIGHT of current dot (p0x > p1x)
  if (p0x > p1x + 10) {
    // Priority 1: Left of current dot
    if (trajMinX - ttWidth - 24 >= margin) {
      bestX = trajMinX - ttWidth - 24;
    }
    // Priority 2: Right of the entire trajectory
    else if (trajMaxX + 24 + ttWidth <= vw - margin) {
      bestX = trajMaxX + 24;
    }
    // Priority 3: Below the trajectory
    else if (trajMaxY + 24 + ttHeight <= vh - margin) {
      bestY = trajMaxY + 24;
      bestX = Math.max(margin, Math.min(vw - ttWidth - margin, trajMinX));
    }
    // Priority 4: Above the trajectory
    else if (trajMinY - ttHeight - 24 >= margin) {
      bestY = trajMinY - ttHeight - 24;
      bestX = Math.max(margin, Math.min(vw - ttWidth - margin, trajMinX));
    }
    else {
      bestX = margin;
    }
  }
  // Case B: Trajectory extends to the LEFT of current dot (p0x < p1x)
  else if (p0x < p1x - 10) {
    // Priority 1: Right of current dot
    if (trajMaxX + 24 + ttWidth <= vw - margin) {
      bestX = trajMaxX + 24;
    }
    // Priority 2: Left of entire trajectory
    else if (trajMinX - ttWidth - 24 >= margin) {
      bestX = trajMinX - ttWidth - 24;
    }
    // Priority 3: Below trajectory
    else if (trajMaxY + 24 + ttHeight <= vh - margin) {
      bestY = trajMaxY + 24;
      bestX = Math.max(margin, Math.min(vw - ttWidth - margin, trajMinX));
    }
    else {
      bestX = vw - ttWidth - margin;
    }
  }
  // Case C: Purely vertical trajectory (p0x ≈ p1x)
  else {
    if (p1x > vw / 2) {
      bestX = trajMinX - ttWidth - 24;
      if (bestX < margin) bestX = trajMaxX + 24;
    } else {
      bestX = trajMaxX + 24;
      if (bestX + ttWidth > vw - margin) bestX = trajMinX - ttWidth - 24;
    }
  }

  // Vertical clamp
  if (bestY + ttHeight > vh - margin) {
    bestY = vh - ttHeight - margin;
  }
  if (bestY < margin) bestY = margin;
  if (bestX < margin) bestX = margin;
  if (bestX + ttWidth > vw - margin) bestX = vw - ttWidth - margin;

  return { x: Math.round(bestX), y: Math.round(bestY) };
}

function positionTooltip(tt, event, activeItem) {
  if (!tt) return;
  const tooltipWidth = tt.offsetWidth || 300;
  const tooltipHeight = tt.offsetHeight || 460;

  // Dot / event bounding
  let dotRect = null;
  if (event && event.target && typeof event.target.getBoundingClientRect === 'function') {
    dotRect = event.target.getBoundingClientRect();
  } else if (activeItem && activeItem.id) {
    const dotEl = document.getElementById(`dot-${activeItem.id}`);
    if (dotEl) dotRect = dotEl.getBoundingClientRect();
  } else if (event && event.clientX) {
    dotRect = {
      left: event.clientX,
      top: event.clientY,
      width: 0,
      height: 0
    };
  }

  const itemId = activeItem ? activeItem.id : state.pinnedPopupId;
  const isTrajActive = (state.selectedTrajectoryItemId === itemId);
  const traj = (isTrajActive && state.currentTrajectories) ? state.currentTrajectories.find(t => t.item && t.item.id === itemId) : null;

  const pos = calculateSafePopupPosition(dotRect, traj, tooltipWidth, tooltipHeight);

  tt.style.position = 'fixed';
  tt.style.left = `${pos.x}px`;
  tt.style.top = `${pos.y}px`;

  initPopupDraggable(tt);
}

function showSubstationTooltip(sub, event) {
  const tt = document.getElementById('gi-floating-tooltip');
  if (!tt) return;

  // Resolve column in active matrix dimension
  let col = 1;
  if (state.activeDimension === 'tier') {
    col = (sub.matrixCol !== undefined) ? sub.matrixCol : (6 - (sub.tier || 1));
  } else if (state.activeDimension === 'beban') {
    col = sub.levelBeban || 1;
  } else if (state.activeDimension === 'kerawanan') {
    col = sub.levelKerawanan || 1;
  } else if (state.activeDimension === 'pelanggan') {
    col = (sub.matrixColPelanggan !== undefined) ? sub.matrixColPelanggan : (sub.levelPelanggan || (6 - (sub.kategoriPelanggan || 1)));
  }
  const row = sub.levelAhiAge || 1;

  const cell = (MATRIX_CONFIG.cells && MATRIX_CONFIG.cells[row] && MATRIX_CONFIG.cells[row][col]) || {
    num: sub.cellNum || 22,
    title: sub.cellTitle || sub.riskCategory || 'High',
    cat: sub.riskCategory || 'High'
  };

  const theme = getRiskTheme(cell.title || cell.cat, cell.num);

  const headerBg = document.getElementById('tt-header-bg');
  if (headerBg) headerBg.style.background = theme.bg;

  const iconSvg = document.getElementById('tt-icon-svg');
  if (iconSvg) iconSvg.style.stroke = theme.text;

  const pillText = document.getElementById('tt-pill-text');
  if (pillText) {
    pillText.textContent = `${cell.num} - ${cell.title}`;
    pillText.style.color = theme.text;
  }

  const nameEl = document.getElementById('tt-name');
  if (nameEl) nameEl.textContent = sub.name;

  const subEl = document.getElementById('tt-sub');
  if (subEl) subEl.textContent = 'Gardu Induk';

  // Baris ke-5 disesuaikan sama tier dan Kategori jenis pelanggan
  let dimKey = 'Tier :';
  let dimVal = `Tier ${sub.tier || 1}`;
  let descTitle = 'Kritikalitas:';
  let descText = TIER_TECHNICAL_INFO;
  let calloutClass = 'callout-tier';

  if (state.activeDimension === 'pelanggan') {
    const katNum = sub.kategoriPelanggan || 1;
    dimKey = 'Kategori Pelanggan :';
    dimVal = sub.kategoriPelangganLabel || `Kategori ${katNum}`;
    descTitle = 'Kriteria:';
    descText = sub.kategoriPelangganDesc || KATEGORI_PELANGGAN_DESC[katNum] || '';
    calloutClass = 'callout-pelanggan';
  } else if (state.activeDimension === 'beban') {
    const subSistem = (typeof getSubSistemForUnit === 'function') ? getSubSistemForUnit(sub.unit || state.selectedUnit) : 'JAMALI';
    const pointVal = sub.levelBeban || 1;
    const bebanMw = (sub.beban !== undefined ? Number(sub.beban).toFixed(2) : '269.63');
    dimKey = 'Point Pembebanan :';
    dimVal = `Point ${pointVal} (${bebanMw} MW)`;
    descTitle = 'Kriteria Pembebanan:';
    const cfg = (typeof BEBAN_SUBSISTEM_CONFIG !== 'undefined' && BEBAN_SUBSISTEM_CONFIG[subSistem]) ? BEBAN_SUBSISTEM_CONFIG[subSistem] : null;
    const trafoRange = cfg ? cfg.trafo[pointVal] : '-';
    const transRange = cfg ? cfg.transmisi[pointVal] : '-';
    descText = `${subSistem} Point ${pointVal}: Trafo (${trafoRange} MW) | Transmisi (${transRange} MW)`;
    calloutClass = 'callout-beban';
  } else if (state.activeDimension === 'kerawanan') {
    const lvlK = sub.levelKerawanan || 3;
    dimKey = 'Tingkat Kerawanan :';
    dimVal = `Tingkat ${lvlK} / 5 (${sub.kerawanan || 'Sedang'})`;
    descText = '';
  }

  const teganganVal = sub.tegangan ? String(sub.tegangan).replace(/\D/g, '') : '500';

  const kvContainer = document.getElementById('tt-kv-container');
  if (kvContainer) {
    let extraDescHtml = '';
    if (descText) {
      extraDescHtml = `
        <div class="hover-desc-callout ${calloutClass}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink:0; margin-top:1.5px;">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          <span><strong>${descTitle}</strong> ${descText}</span>
        </div>
      `;
    }

    // Previous Move history box (-1) with Toggle Button (disembunyikan pada dimensi Kerawanan)
    const moveInfo = (state.activeDimension !== 'kerawanan' && typeof getPreviousMove === 'function')
      ? getPreviousMove(sub, state.activeDimension)
      : { hasMoved: false };
    let historyBoxHtml = '';
    if (state.activeDimension === 'kerawanan') {
      historyBoxHtml = '';
    } else if (moveInfo && moveInfo.hasMoved) {
      const arrowSym = moveInfo.direction === 'improve' ? '▼ Membaik' : '▲ Meningkat';
      const arrowColor = moveInfo.direction === 'improve' ? '#16a34a' : '#dc2626';
      const isTrajectoryActive = (state.selectedTrajectoryItemId === sub.id);
      historyBoxHtml = `
        <div class="popup-history-toggle-box">
          <div class="popup-history-info">
            <div style="font-weight: 700; color: #1e293b; display: flex; align-items: center; justify-content: space-between;">
              <span>🕒 Riwayat (-1): ${moveInfo.date}</span>
              <span style="color: ${arrowColor}; font-weight: 700;">${arrowSym}</span>
            </div>
            <div style="color: #475569; margin-top: 2px;">
              Dari <strong>${moveInfo.prevCell.num} - ${moveInfo.prevCell.title}</strong> &rarr; <strong>${moveInfo.currCell.num} - ${moveInfo.currCell.title}</strong>
            </div>
          </div>
          <button id="btn-popup-toggle-history" class="btn-toggle-scatter-history ${isTrajectoryActive ? 'active' : ''}" style="margin-top: 6px;" onclick="toggleScatterHistory('${sub.id}', event)">
            ${isTrajectoryActive ? '✓ Sembunyikan Jejak (-1)' : '⚡ Tampilkan Jejak Riwayat (-1)'}
          </button>
        </div>
      `;
    } else {
      historyBoxHtml = `
        <div class="popup-history-info" style="margin-top: 8px; color: #64748b; font-size: 11px; padding: 6px 8px; background: #f8fafc; border-radius: 6px;">
          ℹ️ Belum ada riwayat pergeseran sel (-1)
        </div>
      `;
    }

    const auditBtnHtml = state.activeDimension === 'kerawanan' ? '' : `
      <button class="btn-open-bay-drilldown" style="margin-top: 6px; width: 100%; background: #ffffff; border: 1.5px solid #cbd5e1; color: #334155;" onclick="event.stopPropagation(); openItemHistoryModal('${sub.id}', 'gi')">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        <span>Lihat Audit Trail (30 Riwayat)</span>
      </button>
    `;

    const drillBtnHtml = `
      <button class="btn-open-bay-drilldown" style="margin-top: 6px; width: 100%;" onclick="event.stopPropagation(); drillDownToBayLevel('${sub.id}')">
        <span>Buka Bay & Aset di GI ini</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
      </button>
    `;

    const kerawananBoxHtml = (state.activeDimension === 'kerawanan' && typeof renderKerawananPopupBox === 'function')
      ? renderKerawananPopupBox(sub, 'gi')
      : '';

    kvContainer.innerHTML = `
      <div class="hover-kv-row"><span class="k">Unit Induk :</span><span class="v">${sub.unit || state.selectedUnit}</span></div>
      <div class="hover-kv-row"><span class="k">UPT :</span><span class="v">${sub.upt || '-'}</span></div>
      <div class="hover-kv-row"><span class="k">ULTG :</span><span class="v">${sub.ultg || '-'}</span></div>
      <div class="hover-kv-row"><span class="k">Tegangan :</span><span class="v">${teganganVal}</span></div>
      <div class="hover-kv-row"><span class="k">${dimKey}</span><span class="v" title="${descText || dimVal}">${dimVal}</span></div>
      ${kerawananBoxHtml}
      ${extraDescHtml}
      ${historyBoxHtml}
      ${auditBtnHtml}
      ${drillBtnHtml}
    `;
  }

  tt.style.display = 'block';
  positionTooltip(tt, event, sub);
  requestAnimationFrame(() => positionTooltip(tt, event, sub));
}

function showBayTooltip(bay, event) {
  const tt = document.getElementById('gi-floating-tooltip');
  if (!tt) return;

  let col = (bay.matrixCol !== undefined) ? bay.matrixCol : (6 - (bay.tier || 1));
  if (state.activeDimension === 'pelanggan') {
    col = (bay.matrixColPelanggan !== undefined) ? bay.matrixColPelanggan : (6 - (bay.kategoriPelanggan || 1));
  }
  const row = bay.levelAhiAge || 3;

  const cell = (MATRIX_CONFIG.cells && MATRIX_CONFIG.cells[row] && MATRIX_CONFIG.cells[row][col]) || {
    num: bay.cellNum || 19,
    title: bay.cellTitle || bay.riskCategory || 'Moderate to High',
    cat: bay.riskCategory || 'Mod-High'
  };

  const theme = getRiskTheme(cell.title || cell.cat, cell.num);

  const headerBg = document.getElementById('tt-header-bg');
  if (headerBg) headerBg.style.background = theme.bg;

  const iconSvg = document.getElementById('tt-icon-svg');
  if (iconSvg) iconSvg.style.stroke = theme.text;

  const pillText = document.getElementById('tt-pill-text');
  if (pillText) {
    pillText.textContent = `${cell.num} - ${cell.title}`;
    pillText.style.color = theme.text;
  }

  const nameEl = document.getElementById('tt-name');
  if (nameEl) nameEl.textContent = bay.name;

  const subEl = document.getElementById('tt-sub');
  if (subEl) subEl.textContent = bay.bayType || 'Bay';

  let dimKey = 'Tier :';
  let dimVal = `Tier ${bay.tier || 4}`;
  let descTitle = 'Kritikalitas:';
  let descText = TIER_TECHNICAL_INFO;
  let calloutClass = 'callout-tier';

  if (state.activeDimension === 'pelanggan') {
    const katNum = bay.kategoriPelanggan || 1;
    dimKey = 'Kategori Pelanggan :';
    dimVal = bay.kategoriPelangganLabel || `Kategori ${katNum}`;
    descTitle = 'Kriteria:';
    descText = bay.kategoriPelangganDesc || KATEGORI_PELANGGAN_DESC[katNum] || '';
    calloutClass = 'callout-pelanggan';
  } else if (state.activeDimension === 'beban') {
    const subSistem = (typeof getSubSistemForUnit === 'function') ? getSubSistemForUnit(bay.unit || state.selectedUnit) : 'JAMALI';
    const pointVal = bay.levelBeban || (6 - (bay.tier || 1));
    const bebanMw = (bay.beban !== undefined ? `${Number(bay.beban).toFixed(2)} MW` : '-');
    dimKey = 'Point Pembebanan :';
    dimVal = `Point ${pointVal} (${bebanMw})`;
    descTitle = 'Kriteria Pembebanan:';
    const cfg = (typeof BEBAN_SUBSISTEM_CONFIG !== 'undefined' && BEBAN_SUBSISTEM_CONFIG[subSistem]) ? BEBAN_SUBSISTEM_CONFIG[subSistem] : null;
    const isTrans = (bay.bayType && bay.bayType.toLowerCase().includes('transmisi')) || (bay.name && bay.name.toLowerCase().includes('pht'));
    const rangeText = isTrans ? (cfg ? `Saluran: ${cfg.transmisi[pointVal]}` : '') : (cfg ? `Trafo: ${cfg.trafo[pointVal]}` : '');
    descText = `${subSistem} Point ${pointVal} (${rangeText})`;
    calloutClass = 'callout-beban';
  }

  const teganganVal = bay.tegangan ? String(bay.tegangan).replace(/\D/g, '') : '500';

  const kvContainer = document.getElementById('tt-kv-container');
  if (kvContainer) {
    let extraDescHtml = '';
    if (descText) {
      extraDescHtml = `
        <div class="hover-desc-callout ${calloutClass}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink:0; margin-top:1.5px;">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          <span><strong>${descTitle}</strong> ${descText}</span>
        </div>
      `;
    }

    // Previous Move history box (-1) with Toggle Button (disembunyikan pada dimensi Kerawanan)
    const moveInfo = (state.activeDimension !== 'kerawanan' && typeof getPreviousMove === 'function')
      ? getPreviousMove(bay, state.activeDimension)
      : { hasMoved: false };
    let historyBoxHtml = '';
    if (state.activeDimension !== 'kerawanan' && moveInfo && moveInfo.hasMoved) {
      const arrowSym = moveInfo.direction === 'improve' ? '▼ Membaik' : '▲ Meningkat';
      const arrowColor = moveInfo.direction === 'improve' ? '#16a34a' : '#dc2626';
      const isTrajectoryActive = (state.selectedTrajectoryItemId === bay.id);
      historyBoxHtml = `
        <div class="popup-history-toggle-box">
          <div class="popup-history-info">
            <div style="font-weight: 700; color: #1e293b; display: flex; align-items: center; justify-content: space-between;">
              <span>🕒 Riwayat (-1): ${moveInfo.date}</span>
              <span style="color: ${arrowColor}; font-weight: 700;">${arrowSym}</span>
            </div>
            <div style="color: #475569; margin-top: 2px;">
              Dari <strong>${moveInfo.prevCell.num} - ${moveInfo.prevCell.title}</strong> &rarr; <strong>${moveInfo.currCell.num} - ${moveInfo.currCell.title}</strong>
            </div>
          </div>
          <button id="btn-popup-toggle-history" class="btn-toggle-scatter-history ${isTrajectoryActive ? 'active' : ''}" style="margin-top: 6px;" onclick="toggleScatterHistory('${bay.id}', event)">
            ${isTrajectoryActive ? '✓ Sembunyikan Jejak (-1)' : '⚡ Tampilkan Jejak Riwayat (-1)'}
          </button>
        </div>
      `;
    }

    const auditBtnHtml = state.activeDimension === 'kerawanan' ? '' : `
      <button class="btn-open-bay-drilldown" style="margin-top: 6px; width: 100%; background: #ffffff; border: 1.5px solid #cbd5e1; color: #334155;" onclick="event.stopPropagation(); openItemHistoryModal('${bay.id}', 'bay')">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        <span>Lihat Audit Trail (30 Riwayat)</span>
      </button>
    `;

    const drillBtnHtml = `
      <button class="btn-open-bay-drilldown" style="margin-top: 6px; width: 100%;" onclick="event.stopPropagation(); drillDownToAssetLevel('${bay.id}')">
        <span>Buka Aset di Bay ini</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
      </button>
    `;

    const kerawananBoxHtml = (state.activeDimension === 'kerawanan' && typeof renderKerawananPopupBox === 'function')
      ? renderKerawananPopupBox(bay, 'bay')
      : '';

    kvContainer.innerHTML = `
      <div class="hover-kv-row"><span class="k">Unit Induk :</span><span class="v">${bay.unit || state.selectedUnit}</span></div>
      <div class="hover-kv-row"><span class="k">UPT :</span><span class="v">${bay.upt || '-'}</span></div>
      <div class="hover-kv-row"><span class="k">ULTG :</span><span class="v">${bay.ultg || '-'}</span></div>
      <div class="hover-kv-row"><span class="k">Gardu Induk :</span><span class="v">${bay.giName || (state.selectedGI ? state.selectedGI.name : '-')}</span></div>
      <div class="hover-kv-row"><span class="k">Tegangan :</span><span class="v">${teganganVal}</span></div>
      <div class="hover-kv-row"><span class="k">${dimKey}</span><span class="v" title="${descText || dimVal}">${dimVal}</span></div>
      ${kerawananBoxHtml}
      ${extraDescHtml}
      ${historyBoxHtml}
      ${auditBtnHtml}
      ${drillBtnHtml}
    `;
  }

  tt.style.display = 'block';
  positionTooltip(tt, event, bay);
  requestAnimationFrame(() => positionTooltip(tt, event, bay));
}

function showAssetTooltip(asset, event) {
  const tt = document.getElementById('gi-floating-tooltip');
  if (!tt) return;

  let col = (asset.matrixCol !== undefined) ? asset.matrixCol : (6 - (asset.tier || 1));
  if (state.activeDimension === 'pelanggan') {
    col = (asset.matrixColPelanggan !== undefined) ? asset.matrixColPelanggan : (6 - (asset.kategoriPelanggan || 1));
  }
  const row = asset.levelAhiAge || 3;

  const cell = (MATRIX_CONFIG.cells && MATRIX_CONFIG.cells[row] && MATRIX_CONFIG.cells[row][col]) || {
    num: asset.cellNum || 19,
    title: asset.cellTitle || asset.riskCategory || 'Moderate to High',
    cat: asset.riskCategory || 'Mod-High'
  };

  const theme = getRiskTheme(cell.title || cell.cat, cell.num);

  const headerBg = document.getElementById('tt-header-bg');
  if (headerBg) headerBg.style.background = theme.bg;

  const iconSvg = document.getElementById('tt-icon-svg');
  if (iconSvg) iconSvg.style.stroke = theme.text;

  const pillText = document.getElementById('tt-pill-text');
  if (pillText) {
    pillText.textContent = `${cell.num} - ${cell.title}`;
    pillText.style.color = theme.text;
  }

  const nameEl = document.getElementById('tt-name');
  if (nameEl) nameEl.textContent = asset.name;

  const subEl = document.getElementById('tt-sub');
  if (subEl) subEl.textContent = asset.jenisAset || 'Peralatan';

  let dimKey = 'Tier :';
  let dimVal = `Tier ${asset.tier || 4}`;
  let descTitle = 'Kritikalitas:';
  let descText = TIER_TECHNICAL_INFO;
  let calloutClass = 'callout-tier';

  if (state.activeDimension === 'pelanggan') {
    const katNum = asset.kategoriPelanggan || 1;
    dimKey = 'Kategori Pelanggan :';
    dimVal = asset.kategoriPelangganLabel || `Kategori ${katNum}`;
    descTitle = 'Kriteria:';
    descText = asset.kategoriPelangganDesc || KATEGORI_PELANGGAN_DESC[katNum] || '';
    calloutClass = 'callout-pelanggan';
  }

  const kvContainer = document.getElementById('tt-kv-container');
  if (kvContainer) {
    let extraDescHtml = '';
    if (descText) {
      extraDescHtml = `
        <div class="hover-desc-callout ${calloutClass}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink:0; margin-top:1.5px;">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          <span><strong>${descTitle}</strong> ${descText}</span>
        </div>
      `;
    }

    // Previous Move history box (-1) with Toggle Button
    const moveInfo = (typeof getPreviousMove === 'function') ? getPreviousMove(asset, state.activeDimension) : { hasMoved: false };
    let historyBoxHtml = '';
    if (moveInfo && moveInfo.hasMoved) {
      const arrowSym = moveInfo.direction === 'improve' ? '▼ Membaik' : '▲ Meningkat';
      const arrowColor = moveInfo.direction === 'improve' ? '#16a34a' : '#dc2626';
      const isTrajectoryActive = (state.selectedTrajectoryItemId === asset.id);
      historyBoxHtml = `
        <div class="popup-history-toggle-box">
          <div class="popup-history-info">
            <div style="font-weight: 700; color: #1e293b; display: flex; align-items: center; justify-content: space-between;">
              <span>🕒 Riwayat (-1): ${moveInfo.date}</span>
              <span style="color: ${arrowColor}; font-weight: 700;">${arrowSym}</span>
            </div>
            <div style="color: #475569; margin-top: 2px;">
              Dari <strong>${moveInfo.prevCell.num} - ${moveInfo.prevCell.title}</strong> &rarr; <strong>${moveInfo.currCell.num} - ${moveInfo.currCell.title}</strong>
            </div>
          </div>
          <button id="btn-popup-toggle-history" class="btn-toggle-scatter-history ${isTrajectoryActive ? 'active' : ''}" style="margin-top: 6px;" onclick="toggleScatterHistory('${asset.id}', event)">
            ${isTrajectoryActive ? '✓ Sembunyikan Jejak (-1)' : '⚡ Tampilkan Jejak Riwayat (-1)'}
          </button>
        </div>
      `;
    }

    const auditBtnHtml = `
      <button class="btn-open-bay-drilldown" style="margin-top: 6px; width: 100%; background: #ffffff; border: 1.5px solid #cbd5e1; color: #334155;" onclick="event.stopPropagation(); openItemHistoryModal('${asset.id}', 'asset')">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        <span>Lihat Audit Trail (30 Riwayat)</span>
      </button>
    `;

    const drillBtnHtml = `
      <button class="btn-open-bay-drilldown" style="margin-top: 6px; width: 100%;" onclick="event.stopPropagation(); drillDownToAssetDetail('${asset.id}')">
        <span>Lihat Detail Peralatan</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
      </button>
    `;

    kvContainer.innerHTML = `
      <div class="hover-kv-row"><span class="k">Unit Induk :</span><span class="v">${state.selectedUnit}</span></div>
      <div class="hover-kv-row"><span class="k">Gardu Induk :</span><span class="v">${state.selectedGI ? state.selectedGI.name : '-'}</span></div>
      <div class="hover-kv-row"><span class="k">Bay :</span><span class="v">${state.selectedBay ? state.selectedBay.name : '-'}</span></div>
      <div class="hover-kv-row"><span class="k">Merk / Phasa :</span><span class="v">${asset.merk || '-'} (${asset.phasa || '3 Phase'})</span></div>
      <div class="hover-kv-row"><span class="k">AHI Score :</span><span class="v">${asset.ahiScore || '5 - Critical'}</span></div>
      <div class="hover-kv-row"><span class="k">${dimKey}</span><span class="v" title="${descText || dimVal}">${dimVal}</span></div>
      ${extraDescHtml}
      ${historyBoxHtml}
      ${auditBtnHtml}
      ${drillBtnHtml}
    `;
  }

  tt.style.display = 'block';
  positionTooltip(tt, event, asset);
  requestAnimationFrame(() => positionTooltip(tt, event, asset));
}

function hideSubstationTooltip() {
  const tt = document.getElementById('gi-floating-tooltip');
  if (tt) tt.style.display = 'none';
}

// ==========================================================================
// 7. DRILL-DOWN ROUTING (GI -> BAY -> ASSET -> DETAIL)
// ==========================================================================
function drillDownToBayLevel(giId) {
  let gi = null;
  const list = SUBSTATIONS_BY_UNIT[state.selectedUnit] || [];
  gi = list.find(g => g.id === giId) || {
    id: giId,
    name: "GITET 500KV GRATI",
    unit: state.selectedUnit,
    upt: "UPT PROBOLINGGO",
    ultg: "ULTG PROBOLINGGO",
    tegangan: "500 kV",
    lat: -7.69742,
    lon: 113.01348,
    tier: 1,
    levelAhiAge: 5,
    matrixCol: 5
  };

  state.selectedGI = gi;
  state.selectedBay = null;
  state.selectedAsset = null;
  state.hierarchyLevel = 'bay';
  state.activeRiskFilter = null;
  state.activeBayPopupId = null;
  state.pinnedPopupId = null;
  state.selectedTrajectoryItemId = null;

  hideSubstationTooltip();
  hideBayPopup();
  hideAssetDetailView();
  updateBreadcrumb();
  updateDetailViewUI();
}

function drillDownToAssetLevel(bayId) {
  let bay = null;
  const bays = getBaysForSubstation(state.selectedGI);
  bay = bays.find(b => b.id === (bayId || (state.selectedBay && state.selectedBay.id))) || bays[0];

  state.selectedBay = bay;
  state.selectedAsset = null;
  state.hierarchyLevel = 'asset';
  state.activeRiskFilter = null;
  state.activeBayPopupId = null;
  state.pinnedPopupId = null;
  state.selectedTrajectoryItemId = null;

  hideBayPopup();
  hideAssetDetailView();
  updateBreadcrumb();
  updateDetailViewUI();
}

function drillDownToAssetDetail(assetId) {
  let asset = null;
  const assets = getAssetsForBay(state.selectedBay);
  asset = assets.find(a => a.id === assetId) || assets[0];

  state.selectedAsset = asset;
  state.hierarchyLevel = 'asset-detail';

  hideBayPopup();
  showAssetDetailView(asset);
  updateBreadcrumb();
  updateDetailViewUI();
}

function handleDetailClose() {
  if (state.hierarchyLevel === 'asset-detail') {
    drillDownToAssetLevel(state.selectedBay.id);
  } else if (state.hierarchyLevel === 'asset') {
    drillDownToBayLevel(state.selectedGI.id);
  } else if (state.hierarchyLevel === 'bay') {
    state.hierarchyLevel = 'gi';
    state.selectedGI = null;
    hideBayPopup();
    updateBreadcrumb();
    updateDetailViewUI();
  } else {
    showNationalView();
  }
}

// ==========================================================================
// 8. BREADCRUMB & HEADER
// ==========================================================================
function updateBreadcrumb() {
  const breadcrumbEl = document.getElementById('detail-breadcrumb');
  const unitTitleEl = document.getElementById('detail-unit-title');
  const unitSubEl = document.getElementById('detail-unit-sub');

  if (!breadcrumbEl || !unitTitleEl || !unitSubEl) return;

  const unitName = state.selectedUnit;
  unitTitleEl.textContent = `PETA RISIKO - ${unitName}`;

  if (state.hierarchyLevel === 'gi') {
    unitSubEl.textContent = `Gardu Induk / ${unitName}`;
    unitSubEl.style.display = 'block';
    breadcrumbEl.style.display = 'none';
    breadcrumbEl.innerHTML = '';
    return;
  }

  unitSubEl.style.display = 'none';
  breadcrumbEl.style.display = 'flex';

  let html = `
    <span class="breadcrumb-link" onclick="openDetailView('${unitName}')">← Kembali ke Peta Risiko</span>
  `;

  if (state.hierarchyLevel === 'bay') {
    html += `
      <span class="breadcrumb-separator">&gt;</span>
      <span class="breadcrumb-current">${state.selectedGI ? state.selectedGI.name : 'Gardu Induk'}</span>
    `;
  } else if (state.hierarchyLevel === 'asset') {
    html += `
      <span class="breadcrumb-separator">&gt;</span>
      <span class="breadcrumb-link" onclick="drillDownToBayLevel('${state.selectedGI ? state.selectedGI.id : ''}')">${state.selectedGI ? state.selectedGI.name : 'Gardu Induk'}</span>
      <span class="breadcrumb-separator">&gt;</span>
      <span class="breadcrumb-current">${state.selectedBay ? state.selectedBay.name : 'Bay'}</span>
    `;
  } else if (state.hierarchyLevel === 'asset-detail') {
    html += `
      <span class="breadcrumb-separator">&gt;</span>
      <span class="breadcrumb-link" onclick="drillDownToBayLevel('${state.selectedGI ? state.selectedGI.id : ''}')">${state.selectedGI ? state.selectedGI.name : 'Gardu Induk'}</span>
      <span class="breadcrumb-separator">&gt;</span>
      <span class="breadcrumb-link" onclick="drillDownToAssetLevel('${state.selectedBay ? state.selectedBay.id : ''}')">${state.selectedBay ? state.selectedBay.name : 'Bay'}</span>
      <span class="breadcrumb-separator">&gt;</span>
      <span class="breadcrumb-current">${state.selectedAsset ? state.selectedAsset.name : 'Aset'}</span>
    `;
  }

  breadcrumbEl.innerHTML = html;
}

// ==========================================================================
// 9. ASSET DETAIL DASHBOARD (GAMBAR 3)
// ==========================================================================
function showAssetDetailView(asset) {
  const matrixDisp = document.getElementById('matrix-display');
  const tableDisp = document.getElementById('table-display');
  const assetDetailDisp = document.getElementById('asset-detail-display');
  const filtersRow = document.getElementById('detail-filters-row');
  const toggleGroup = document.getElementById('view-toggle-container');

  if (matrixDisp) matrixDisp.style.display = 'none';
  if (tableDisp) tableDisp.style.display = 'none';
  if (filtersRow) filtersRow.style.display = 'none';
  if (toggleGroup) toggleGroup.style.display = 'none';
  if (assetDetailDisp) assetDetailDisp.style.display = 'flex';

  const unitSubEl = document.getElementById('detail-unit-sub');
  if (unitSubEl) {
    unitSubEl.style.display = 'block';
    unitSubEl.textContent = `Techidentno: ${asset.name || 'Lightning Arrester - SIEMENS - 22083049 - R'}`;
  }

  setElemText('ad-risk-score', asset.riskScore || '19 - Moderate to High');
  setElemText('ad-ahi-score', asset.ahiScore || '5 - Critical');

  let xLbl = 'TIER';
  let xVal = asset.tier ? `Tier ${asset.tier}` : 'Tier 4';
  if (state.activeDimension === 'pelanggan') {
    xLbl = 'KATEGORI PELANGGAN';
    xVal = asset.kategoriPelangganLabel || `Kategori ${asset.kategoriPelanggan || 1}`;
  } else if (state.activeDimension === 'kerawanan') {
    const lvlK = asset.levelKerawanan || (state.selectedBay && state.selectedBay.levelKerawanan) || (state.selectedGI && state.selectedGI.levelKerawanan) || 3;
    xLbl = 'TINGKAT KERAWANAN';
    xVal = `Tingkat ${lvlK} / 5`;
  }

  // Force label & value across both ID and CSS selectors
  const tierLbl = document.getElementById('ad-tier-lbl') || 
                  document.querySelector('.asset-metrics-sub .metric-sub-item:last-child .sub-lbl');
  if (tierLbl) tierLbl.textContent = xLbl;

  const tierValEl = document.getElementById('ad-tier-val') || 
                    document.getElementById('ad-beban-val') ||
                    document.querySelector('.asset-metrics-sub .metric-sub-item:last-child .sub-val');
  if (tierValEl) tierValEl.textContent = xVal;

  setElemText('ad-unit', state.selectedUnit);
  setElemText('ad-upt', state.selectedGI ? state.selectedGI.upt : 'UPT PROBOLINGGO');
  setElemText('ad-ultg', state.selectedGI ? state.selectedGI.ultg : 'ULTG PROBOLINGGO');
  setElemText('ad-gi', state.selectedGI ? state.selectedGI.name : 'GITET 500KV GRATI');
  setElemText('ad-bay', state.selectedBay ? state.selectedBay.name : 'PHT 500KV PAITON #1');
  setElemText('ad-penempatan', state.selectedBay ? state.selectedBay.name : 'PHT 500KV PAITON #1');

  setElemText('ad-techid', asset.techidentno || '16361436136100000014');
  setElemText('ad-jenis', asset.jenisAset || 'Lightning Arrester');
  setElemText('ad-merk', asset.merk || 'SIEMENS');
  setElemText('ad-tipe', asset.tipe || '3EL3 420-4PL54-4TA1-Z');
  setElemText('ad-phasa', asset.phasa || 'R');
  setElemText('ad-serial', asset.serialId || '22083049');
  setElemText('ad-status', asset.statusAset || 'Operasi');
  setElemText('ad-usia', asset.usiaAset !== undefined ? asset.usiaAset : '4');

  setElemText('ad-alert-title', `Status Peralatan ${asset.cellTitle || 'Moderate to High'}!`);

  const tbody = document.getElementById('ad-inspections-tbody');
  if (tbody) {
    const list = asset.inspections || [
      { no: 1, subSistem: "Dielectric", parameter: "Tahanan Isolasi Primary Unit", skor: "5 - Critical", noInspeksi: "LOGSMARTNES202500195613", tglInspeksi: "27 Januari 2024 00:00:00" },
      { no: 2, subSistem: "Primary Unit", parameter: "Thermovisi Body Aset", skor: "2 - Good", noInspeksi: "INS202602198425", tglInspeksi: "09 November 2026 15:00:14" },
      { no: 3, subSistem: "Primary Unit", parameter: "Pengukuran Arus Bocor (LCM) - R", skor: "2 - Good", noInspeksi: "INS202602016941", tglInspeksi: "20 Oktober 2026 09:34:29" },
      { no: 4, subSistem: "Primary Unit", parameter: "Pengukuran Arus Bocor (LCM)", skor: "2 - Good", noInspeksi: "LOG202400044968", tglInspeksi: "01 Januari 2024 00:00:00" },
      { no: 5, subSistem: "Primary Unit", parameter: "Kondisi Fisik LA", skor: "-", noInspeksi: "-", tglInspeksi: "-" }
    ];

    tbody.innerHTML = list.map(row => {
      let skorClass = 'skor-dash';
      if (row.skor.includes('Critical')) skorClass = 'skor-critical';
      else if (row.skor.includes('Good')) skorClass = 'skor-good';
      else if (row.skor.includes('Warning')) skorClass = 'skor-warning';

      return `
        <tr>
          <td style="color: var(--text-muted); font-size: 11px;">${row.no}</td>
          <td>${row.subSistem}</td>
          <td style="font-weight: 500;">${row.parameter}</td>
          <td><span class="${skorClass}">${row.skor}</span></td>
          <td style="font-family: monospace; font-size: 11px;">${row.noInspeksi}</td>
          <td style="color: var(--text-muted); font-size: 11px;">${row.tglInspeksi}</td>
        </tr>
      `;
    }).join('');
  }
}

function hideAssetDetailView() {
  const assetDetailDisp = document.getElementById('asset-detail-display');
  const matrixDisp = document.getElementById('matrix-display');
  const filtersRow = document.getElementById('detail-filters-row');
  const toggleGroup = document.getElementById('view-toggle-container');

  if (assetDetailDisp) assetDetailDisp.style.display = 'none';
  if (state.viewMode === 'matrix' && matrixDisp) matrixDisp.style.display = 'flex';
  if (toggleGroup) toggleGroup.style.display = 'flex';
  if (filtersRow) {
    filtersRow.style.display = state.hierarchyLevel === 'gi' ? 'flex' : 'none';
  }
}

function setElemText(id, txt) {
  const el = document.getElementById(id);
  if (el) el.textContent = txt;
}

// ==========================================================================
// 10. BAY FLOATING POPUP CARD (GAMBAR 1)
// ==========================================================================
function showBayFloatingPopup(bay, evt) {
  const popup = document.getElementById('bay-floating-popup');
  if (!popup) return;

  state.activeBayPopupId = bay.id;

  let col = (bay.matrixCol !== undefined) ? bay.matrixCol : (6 - (bay.tier || 1));
  if (state.activeDimension === 'pelanggan') {
    col = (bay.matrixColPelanggan !== undefined) ? bay.matrixColPelanggan : (6 - (bay.kategoriPelanggan || 1));
  }
  const row = bay.levelAhiAge || 3;

  const cell = (MATRIX_CONFIG.cells && MATRIX_CONFIG.cells[row] && MATRIX_CONFIG.cells[row][col]) || {
    num: bay.cellNum || 19,
    title: bay.cellTitle || bay.riskCategory || 'Moderate to High',
    cat: bay.riskCategory || 'Mod-High'
  };

  const theme = getRiskTheme(cell.title || cell.cat, cell.num);

  const headerBg = document.getElementById('bp-header-bg');
  if (headerBg) headerBg.style.background = theme.bg;

  const iconSvg = document.getElementById('bp-icon-svg');
  if (iconSvg) iconSvg.style.stroke = theme.text;

  const pillText = document.getElementById('bp-tag-text');
  if (pillText) {
    pillText.textContent = `${cell.num} - ${cell.title}`;
    pillText.style.color = theme.text;
  }

  setElemText('bp-title', bay.name);
  const subEl = document.getElementById('bp-sub');
  if (subEl) subEl.textContent = bay.bayType || 'Bay';

  let dimKey = 'Tier :';
  let dimVal = `Tier ${bay.tier || 4}`;
  let descTitle = 'Kritikalitas:';
  let descText = TIER_TECHNICAL_INFO;
  let calloutClass = 'callout-tier';

  if (state.activeDimension === 'pelanggan') {
    const katNum = bay.kategoriPelanggan || 1;
    dimKey = 'Kategori Pelanggan :';
    dimVal = bay.kategoriPelangganLabel || `Kategori ${katNum}`;
    descTitle = 'Kriteria:';
    descText = bay.kategoriPelangganDesc || KATEGORI_PELANGGAN_DESC[katNum] || '';
    calloutClass = 'callout-pelanggan';
  } else if (state.activeDimension === 'beban') {
    const subSistem = (typeof getSubSistemForUnit === 'function') ? getSubSistemForUnit(bay.unit || state.selectedUnit) : 'JAMALI';
    const pointVal = bay.levelBeban || (6 - (bay.tier || 1));
    const bebanMw = (bay.beban !== undefined ? `${bay.beban} MW` : '-');
    dimKey = 'Point Pembebanan :';
    dimVal = `Point ${pointVal} (${bebanMw})`;
    descTitle = 'Kriteria Pembebanan:';
    const cfg = (typeof BEBAN_SUBSISTEM_CONFIG !== 'undefined' && BEBAN_SUBSISTEM_CONFIG[subSistem]) ? BEBAN_SUBSISTEM_CONFIG[subSistem] : null;
    const isTrans = (bay.bayType && bay.bayType.toLowerCase().includes('transmisi')) || (bay.name && bay.name.toLowerCase().includes('pht'));
    const rangeText = isTrans ? (cfg ? `Saluran: ${cfg.transmisi[pointVal]}` : '') : (cfg ? `Trafo: ${cfg.trafo[pointVal]}` : '');
    descText = `${subSistem} Point ${pointVal} (${rangeText})`;
    calloutClass = 'callout-beban';
  }

  const teganganVal = bay.tegangan ? String(bay.tegangan).replace(/\D/g, '') : '500';

  const kvContainer = document.getElementById('bp-kv-container');
  if (kvContainer) {
    let extraDescHtml = '';
    if (descText) {
      extraDescHtml = `
        <div class="hover-desc-callout ${calloutClass}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink:0; margin-top:1.5px;">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          <span><strong>${descTitle}</strong> ${descText}</span>
        </div>
      `;
    }

    // Previous Move history box (-1) with Toggle Button (disembunyikan pada dimensi Kerawanan)
    const moveInfo = (state.activeDimension !== 'kerawanan' && typeof getPreviousMove === 'function')
      ? getPreviousMove(bay, state.activeDimension)
      : { hasMoved: false };
    let historyBoxHtml = '';
    if (state.activeDimension !== 'kerawanan' && moveInfo && moveInfo.hasMoved) {
      const arrowSym = moveInfo.direction === 'improve' ? '▼ Membaik' : '▲ Meningkat';
      const arrowColor = moveInfo.direction === 'improve' ? '#16a34a' : '#dc2626';
      const isTrajectoryActive = (state.selectedTrajectoryItemId === bay.id);
      historyBoxHtml = `
        <div class="popup-history-toggle-box">
          <div class="popup-history-info">
            <div style="font-weight: 700; color: #1e293b; display: flex; align-items: center; justify-content: space-between;">
              <span>🕒 Riwayat (-1): ${moveInfo.date}</span>
              <span style="color: ${arrowColor}; font-weight: 700;">${arrowSym}</span>
            </div>
            <div style="color: #475569; margin-top: 2px;">
              Dari <strong>${moveInfo.prevCell.num} - ${moveInfo.prevCell.title}</strong> &rarr; <strong>${moveInfo.currCell.num} - ${moveInfo.currCell.title}</strong>
            </div>
          </div>
          <button id="btn-popup-toggle-history" class="btn-toggle-scatter-history ${isTrajectoryActive ? 'active' : ''}" style="margin-top: 6px;" onclick="toggleScatterHistory('${bay.id}', event)">
            ${isTrajectoryActive ? '✓ Sembunyikan Jejak (-1)' : '⚡ Tampilkan Jejak Riwayat (-1)'}
          </button>
        </div>
      `;
    }

    const auditBtnHtml = state.activeDimension === 'kerawanan' ? '' : `
      <button class="btn-open-bay-drilldown" style="margin-top: 6px; width: 100%; background: #ffffff; border: 1.5px solid #cbd5e1; color: #334155;" onclick="event.stopPropagation(); openItemHistoryModal('${bay.id}', 'bay')">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        <span>Lihat Audit Trail (30 Riwayat)</span>
      </button>
    `;

    const drillBtnHtml = `
      <button class="btn-open-bay-drilldown" style="margin-top: 6px; width: 100%;" onclick="event.stopPropagation(); drillDownToAssetLevel('${bay.id}')">
        <span>Buka Aset di Bay ini</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
      </button>
    `;

    const kerawananBoxHtml = (state.activeDimension === 'kerawanan' && typeof renderKerawananPopupBox === 'function')
      ? renderKerawananPopupBox(bay, 'bay')
      : '';

    kvContainer.innerHTML = `
      <div class="hover-kv-row"><span class="k">Unit Induk :</span><span class="v">${bay.unit || state.selectedUnit}</span></div>
      <div class="hover-kv-row"><span class="k">UPT :</span><span class="v">${bay.upt || '-'}</span></div>
      <div class="hover-kv-row"><span class="k">ULTG :</span><span class="v">${bay.ultg || '-'}</span></div>
      <div class="hover-kv-row"><span class="k">Gardu Induk :</span><span class="v">${bay.giName || (state.selectedGI ? state.selectedGI.name : '-')}</span></div>
      <div class="hover-kv-row"><span class="k">Tegangan :</span><span class="v">${teganganVal}</span></div>
      <div class="hover-kv-row"><span class="k">${dimKey}</span><span class="v" title="${descText || dimVal}">${dimVal}</span></div>
      ${kerawananBoxHtml}
      ${extraDescHtml}
      ${historyBoxHtml}
      ${auditBtnHtml}
      ${drillBtnHtml}
    `;
  }

  const drillBtn = document.getElementById('bp-drill-btn');
  if (drillBtn) {
    drillBtn.onclick = () => {
      drillDownToAssetLevel(bay.id);
    };
  }

  popup.style.display = 'block';
  initPopupDraggable(popup);

  // Position nicely over matrix or near mouse
  if (evt && evt.clientX && evt.clientY) {
    positionTooltip(popup, evt, bay);
  } else {
    popup.style.position = 'absolute';
    const matrixWorkspace = document.getElementById('matrix-display');
    if (matrixWorkspace) {
      const rect = matrixWorkspace.getBoundingClientRect();
      popup.style.left = `${rect.width * 0.38}px`;
      popup.style.top = `${rect.height * 0.36}px`;
    }
  }
}

function hideBayPopup() {
  const popup = document.getElementById('bay-floating-popup');
  if (popup) popup.style.display = 'none';
  state.activeBayPopupId = null;
}

// ==========================================================================
// 11. UPDATE DETAIL VIEW & SUMMARY CARD (GAMBAR 2 STATS)
// ==========================================================================
function updateDetailViewUI() {
  const items = getActiveLevelItems();

  if (state.hierarchyLevel !== 'asset-detail') {
    renderScatterDots(items);
  }

  if (state.hierarchyLevel === 'asset-detail') {
    renderUnitMarkers([state.selectedAsset]);
  } else {
    renderUnitMarkers(items);
  }

  renderTableRows(items);
  updateSummaryCard(items);
  if (typeof updateBayLevelGIBanner === 'function') updateBayLevelGIBanner();
}

function updateSummaryCard(items) {
  const unitNameEl = document.getElementById('summary-unit-name');
  const totalNumEl = document.getElementById('summary-total-num');
  const totalLblEl = document.querySelector('.summary-total-gi .lbl');
  const unitSubEl = document.querySelector('.summary-unit-info p');

  if (!unitNameEl || !totalNumEl) return;

  unitNameEl.textContent = state.selectedUnit;

  let totalCount = items.length;
  let labelText = 'Total GI';
  let subText = 'Semua Gardu Induk';

  if (state.hierarchyLevel === 'bay') {
    labelText = 'Total Bay';
    subText = state.selectedGI ? state.selectedGI.name : 'GITET 500KV GRATI';
  } else if (state.hierarchyLevel === 'asset') {
    labelText = 'Total Aset';
    subText = state.selectedBay ? state.selectedBay.name : 'PHT 500KV PAITON #1';
  } else if (state.hierarchyLevel === 'asset-detail') {
    labelText = 'Aset Dipilih';
    subText = state.selectedAsset ? state.selectedAsset.name : 'Detail Peralatan';
    totalCount = 1;
  }

  totalNumEl.textContent = totalCount;
  if (totalLblEl) totalLblEl.textContent = labelText;
  if (unitSubEl) unitSubEl.textContent = subText;

  let highCount = 0;
  let modHighCount = 0;
  let modCount = 0;
  let lowModCount = 0;
  let lowCount = 0;

  if (state.hierarchyLevel === 'bay') {
    // Exact counts from Gambar 1: 0 High, 6 Mod-High, 1 Moderate, 0 Low-Mod, 0 Low
    highCount = items.filter(i => i.riskCategory === 'High').length;
    modHighCount = items.filter(i => i.riskCategory === 'Mod-High').length;
    modCount = items.filter(i => i.riskCategory === 'Moderate').length;
    lowModCount = items.filter(i => i.riskCategory === 'Low-Mod').length;
    lowCount = items.filter(i => i.riskCategory === 'Low').length;
  } else if (state.hierarchyLevel === 'asset') {
    // Exact counts from Gambar 2: 0 High, 15 Mod-High, 0 Moderate, 0 Low-Mod, 0 Low
    highCount = items.filter(i => i.riskCategory === 'High').length;
    modHighCount = items.filter(i => i.riskCategory === 'Mod-High').length;
    modCount = items.filter(i => i.riskCategory === 'Moderate').length;
    lowModCount = items.filter(i => i.riskCategory === 'Low-Mod').length;
    lowCount = items.filter(i => i.riskCategory === 'Low').length;
  } else if (state.hierarchyLevel === 'asset-detail') {
    const cat = state.selectedAsset ? state.selectedAsset.riskCategory : 'Mod-High';
    if (cat === 'High') highCount = 1;
    else if (cat === 'Mod-High') modHighCount = 1;
    else if (cat === 'Moderate') modCount = 1;
    else if (cat === 'Low-Mod') lowModCount = 1;
    else lowCount = 1;
  } else {
    // Exact GI Level Counts (e.g. UITJBB: 4 High, 4 Mod-High, 0 Moderate, 43 Low-Mod, 125 Low)
    const allUnitGIs = SUBSTATIONS_BY_UNIT[state.selectedUnit] || [];
    highCount = allUnitGIs.filter(g => g.riskCategory === 'High').length;
    modHighCount = allUnitGIs.filter(g => g.riskCategory === 'Mod-High').length;
    modCount = allUnitGIs.filter(g => g.riskCategory === 'Moderate').length;
    lowModCount = allUnitGIs.filter(g => g.riskCategory === 'Low-Mod').length;
    lowCount = allUnitGIs.filter(g => g.riskCategory === 'Low').length;
  }

  setElemText('stat-count-high', highCount);
  setElemText('stat-count-mod-high', modHighCount);
  setElemText('stat-count-mod', modCount);
  setElemText('stat-count-low-mod', lowModCount);
  setElemText('stat-count-low', lowCount);
}

// ==========================================================================
// 12. TABLE VIEW & FILTERING
// ==========================================================================
function renderTableRows(items) {
  const tbody = document.getElementById('substation-table-body');
  const countEl = document.getElementById('table-total-records');
  const theadRow = document.getElementById('table-dynamic-headers');
  if (!tbody) return;

  let filtered = [...items];
  if (state.tableSearchQuery) {
    const q = state.tableSearchQuery.toLowerCase();
    filtered = filtered.filter(i => (i.name || '').toLowerCase().includes(q));
  }

  if (countEl) countEl.textContent = `Menampilkan ${filtered.length} data`;

  if (theadRow) {
    const isPelanggan = state.activeDimension === 'pelanggan';
    const xHeader = isPelanggan ? 'Kategori Pelanggan' : 'Tier';
    if (state.hierarchyLevel === 'gi') {
      theadRow.innerHTML = `
        <th>Nama Gardu Induk</th>
        <th>UPT</th>
        <th>ULTG</th>
        <th>Tegangan</th>
        <th>${xHeader}</th>
        <th>AHI (%)</th>
        <th>Usia</th>
        <th>Beban (%)</th>
        <th>Status Risiko</th>
        <th style="width: 140px; text-align: center;">Aksi</th>
      `;
    } else if (state.hierarchyLevel === 'bay') {
      theadRow.innerHTML = `
        <th>Nama Bay</th>
        <th>Tipe Bay</th>
        <th>UPT</th>
        <th>ULTG</th>
        <th>Tegangan</th>
        <th>${xHeader}</th>
        <th>Jumlah Aset</th>
        <th>Status Risiko</th>
        <th style="width: 140px; text-align: center;">Aksi</th>
      `;
    } else {
      theadRow.innerHTML = `
        <th>Nama Peralatan</th>
        <th>Jenis Aset</th>
        <th>Merk</th>
        <th>Phasa</th>
        <th>Serial ID</th>
        <th>Usia (Th)</th>
        <th>AHI Score</th>
        <th>Status Risiko</th>
        <th style="width: 140px; text-align: center;">Aksi</th>
      `;
    }
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align: center; padding: 24px; color: var(--text-muted);">Tidak ada data yang sesuai filter</td></tr>`;
    return;
  }

  const isPelanggan = state.activeDimension === 'pelanggan';
  const isKerawanan = state.activeDimension === 'kerawanan';

  const CELL_CAT_MAP = {
    '5-1': 'Low to Moderate', '5-2': 'Moderate', '5-3': 'Moderate to High', '5-4': 'High', '5-5': 'High',
    '4-1': 'Low', '4-2': 'Low to Moderate', '4-3': 'Moderate', '4-4': 'Moderate to High', '4-5': 'High',
    '3-1': 'Low', '3-2': 'Low to Moderate', '3-3': 'Moderate', '3-4': 'Moderate to High', '3-5': 'High',
    '2-1': 'Low', '2-2': 'Low to Moderate', '2-3': 'Low to Moderate', '2-4': 'Moderate to High', '2-5': 'High',
    '1-1': 'Low', '1-2': 'Low', '1-3': 'Low to Moderate', '1-4': 'Moderate', '1-5': 'High'
  };

  function getDynamicRiskCategory(item) {
    let col = 1;
    if (state.activeDimension === 'tier') {
      col = (item.matrixCol !== undefined) ? item.matrixCol : (6 - (item.tier || 1));
    } else if (state.activeDimension === 'beban') {
      col = item.levelBeban || 1;
    } else if (state.activeDimension === 'kerawanan') {
      col = item.levelKerawanan || 1;
    } else if (state.activeDimension === 'pelanggan') {
      col = (item.matrixColPelanggan !== undefined) ? item.matrixColPelanggan : (item.levelPelanggan || (6 - (item.kategoriPelanggan || 1)));
    }
    const row = item.levelAhiAge || 1;
    return CELL_CAT_MAP[`${row}-${col}`] || item.riskCategory || 'Low';
  }

  tbody.innerHTML = filtered.map(item => {
    const dynCat = getDynamicRiskCategory(item);
    const badgeCls = `pill-${dynCat.toLowerCase().replace(/\s+/g, '-')}`;

    if (state.hierarchyLevel === 'gi') {
      const xDisplay = isPelanggan
        ? (item.kategoriPelangganLabel || `Kategori ${item.kategoriPelanggan || 1}`)
        : isKerawanan
          ? `Tingkat ${item.levelKerawanan || 3} / 5`
          : `Tier ${item.tier || '-'}`;
      return `
        <tr onclick="selectSubstation('${item.id}')" style="cursor: pointer;" title="Klik untuk lihat di peta">
          <td style="font-weight: 600; color: #1e3a8a;">${item.name}</td>
          <td>${item.upt || '-'}</td>
          <td>${item.ultg || '-'}</td>
          <td><span class="badge-volt">${item.tegangan || '-'}</span></td>
          <td>${xDisplay}</td>
          <td>${item.ahi ? item.ahi.toFixed(1) + '%' : '-'}</td>
          <td>${item.usia || item.age || '-'} th</td>
          <td>${item.beban ? item.beban.toFixed(1) + '%' : '-'}</td>
          <td><span class="pill-status ${badgeCls}">${dynCat}</span></td>
          <td>
            <div class="table-actions-cell">
              ${isKerawanan ? '' : `<button class="btn-table-history" onclick="event.stopPropagation(); openItemHistoryModal('${item.id}', 'gi')" title="Lihat Riwayat Pergerakan Risiko (30 Catatan Terakhir)">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span>30 Log</span>
              </button>`}
              <button class="btn-table-action" onclick="event.stopPropagation(); drillDownToBayLevel('${item.id}')" title="Buka Bay & Aset">&rarr;</button>
            </div>
          </td>
        </tr>
      `;
    } else if (state.hierarchyLevel === 'bay') {
      const xDisplay = isPelanggan
        ? (item.kategoriPelangganLabel || `Kategori ${item.kategoriPelanggan || 1}`)
        : isKerawanan
          ? `Tingkat ${item.levelKerawanan || 3} / 5`
          : `Tier ${item.tier || 4}`;
      return `
        <tr onclick="drillDownToAssetLevel('${item.id}')" style="cursor: pointer;" title="Klik untuk lihat 15 aset di Bay ini">
          <td style="font-weight: 600; color: #1e3a8a;">${item.name}</td>
          <td>${item.bayType || 'Penghantar'}</td>
          <td>${item.upt || '-'}</td>
          <td>${item.ultg || '-'}</td>
          <td><span class="badge-volt">${item.tegangan || '500'} kV</span></td>
          <td style="font-weight: 600;">${xDisplay}</td>
          <td>${item.totalAssets || 15}</td>
          <td><span class="pill-status ${badgeCls}">${item.cellTitle || item.riskCategory}</span></td>
          <td>
            <div class="table-actions-cell">
              <button class="btn-table-history" onclick="event.stopPropagation(); openItemHistoryModal('${item.id}', 'bay')" title="Lihat Riwayat Pergerakan Risiko (30 Catatan Terakhir)">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span>30 Log</span>
              </button>
              <button class="btn-table-action" onclick="event.stopPropagation(); drillDownToAssetLevel('${item.id}')">&rarr;</button>
            </div>
          </td>
        </tr>
      `;
    } else {
      return `
        <tr onclick="drillDownToAssetDetail('${item.id}')" style="cursor: pointer;" title="Klik untuk buka detail aset">
          <td style="font-weight: 600; color: #1e3a8a;">${item.name}</td>
          <td>${item.jenisAset || '-'}</td>
          <td>${item.merk || '-'}</td>
          <td>${item.phasa || '-'}</td>
          <td style="font-family: monospace;">${item.serialId || '-'}</td>
          <td>${item.usiaAset || '-'}</td>
          <td style="color: #ef4444; font-weight: 600;">${item.ahiScore || '-'}</td>
          <td><span class="pill-status ${badgeCls}">${item.riskCategory || '-'}</span></td>
          <td>
            <div class="table-actions-cell">
              <button class="btn-table-history" onclick="event.stopPropagation(); openItemHistoryModal('${item.id}', 'asset')" title="Lihat Riwayat Pergerakan Risiko (30 Catatan Terakhir)">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span>30 Log</span>
              </button>
              <button class="btn-table-action" onclick="event.stopPropagation(); drillDownToAssetDetail('${item.id}')">&rarr;</button>
            </div>
          </td>
        </tr>
      `;
    }
  }).join('');
}

function populateFilterDropdowns() {
  const uptSelect = document.getElementById('filter-upt');
  const ultgSelect = document.getElementById('filter-ultg');
  if (!uptSelect || !ultgSelect) return;

  const substations = SUBSTATIONS_BY_UNIT[state.selectedUnit] || [];
  const upts = [...new Set(substations.map(s => s.upt).filter(Boolean))].sort();
  const ultgs = [...new Set(substations.map(s => s.ultg).filter(Boolean))].sort();

  uptSelect.innerHTML = '<option value="all">Pilih UPT</option>' + upts.map(u => `<option value="${u}">${u}</option>`).join('');
  ultgSelect.innerHTML = '<option value="all">Pilih ULTG</option>' + ultgs.map(u => `<option value="${u}">${u}</option>`).join('');

  const unitFilterLabel = document.getElementById('filter-unit-label');
  if (unitFilterLabel) unitFilterLabel.textContent = state.selectedUnit;
}

function applyFilters() {
  const uptSelect = document.getElementById('filter-upt');
  const ultgSelect = document.getElementById('filter-ultg');
  const voltSelect = document.getElementById('filter-voltage');

  state.filters.upt = uptSelect ? uptSelect.value : 'all';
  state.filters.ultg = ultgSelect ? ultgSelect.value : 'all';
  state.filters.voltage = voltSelect ? voltSelect.value : 'all';

  updateDetailViewUI();
}

function filterByRiskCategory(category) {
  if (state.activeRiskFilter === category) {
    state.activeRiskFilter = null;
  } else {
    state.activeRiskFilter = category;
  }
  updateDetailViewUI();
}

function switchDimension(dimKey) {
  closeScatterPopupAndHistory();
  state.activeDimension = dimKey;
  document.querySelectorAll('.matrix-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.dim === dimKey);
  });
  renderXTicks();
  updateDetailViewUI();
}

function switchDetailViewMode(mode) {
  state.viewMode = mode;
  const matrixDisp = document.getElementById('matrix-display');
  const tableDisp = document.getElementById('table-display');
  const btnMatrix = document.getElementById('btn-view-matrix');
  const btnTable = document.getElementById('btn-view-table');

  if (state.hierarchyLevel === 'asset-detail') {
    hideAssetDetailView();
  }

  if (mode === 'matrix') {
    if (matrixDisp) matrixDisp.style.display = 'flex';
    if (tableDisp) tableDisp.style.display = 'none';
    if (btnMatrix) btnMatrix.classList.add('active');
    if (btnTable) btnTable.classList.remove('active');
    updateDetailViewUI();
  } else {
    if (matrixDisp) matrixDisp.style.display = 'none';
    if (tableDisp) tableDisp.style.display = 'flex';
    if (btnMatrix) btnMatrix.classList.remove('active');
    if (btnTable) btnTable.classList.add('active');
    updateDetailViewUI();
  }
}

function handleTableSearch(val) {
  state.tableSearchQuery = val;
  const items = getActiveLevelItems();
  renderTableRows(items);
}

// ==========================================================================
// 13. VIEW TRANSITIONS (NATIONAL <-> DETAIL)
// ==========================================================================
function openDetailView(unitKey) {
  state.selectedUnit = unitKey || 'UITJBB';
  state.currentView = 'detail';
  state.hierarchyLevel = 'gi';
  state.selectedGI = null;
  state.selectedBay = null;
  state.selectedAsset = null;
  state.selectedSubstationId = null;
  state.activeRiskFilter = null;

  document.getElementById('national-view').style.display = 'none';
  document.getElementById('detail-view').style.display = 'flex';

  populateFilterDropdowns();
  updateBreadcrumb();
  hideAssetDetailView();
  hideBayPopup();
  hideSubstationTooltip();

  setTimeout(() => {
    if (state.unitMap) {
      state.unitMap.invalidateSize();
    }
    updateDetailViewUI();
  }, 100);
}

function showNationalView() {
  state.currentView = 'national';
  state.hierarchyLevel = 'gi';
  state.selectedGI = null;
  state.selectedBay = null;
  state.selectedAsset = null;
  state.selectedSubstationId = null;

  document.getElementById('detail-view').style.display = 'none';
  document.getElementById('national-view').style.display = 'flex';
  hideBayPopup();
  hideSubstationTooltip();

  setTimeout(() => {
    if (state.nationalMap) {
      state.nationalMap.invalidateSize();
      resetToNationalBounds();
    }
  }, 100);
}

function exportDataCSV() {
  const items = getActiveLevelItems();
  if (!items || items.length === 0) {
    alert('Tidak ada data untuk diekspor.');
    return;
  }

  const keys = Object.keys(items[0]).filter(k => typeof items[0][k] !== 'object');
  let csvContent = 'data:text/csv;charset=utf-8,' + keys.join(',') + '\n';

  items.forEach(item => {
    const row = keys.map(k => `"${(item[k] !== undefined ? item[k] : '').toString().replace(/"/g, '""')}"`).join(',');
    csvContent += row + '\n';
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Peta_Risiko_${state.selectedUnit}_${state.hierarchyLevel}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function setupEventListeners() {
  window.addEventListener('resize', () => {
    if (state.currentView === 'national' && state.nationalMap) {
      state.nationalMap.invalidateSize();
    } else if (state.currentView === 'detail' && state.unitMap) {
      state.unitMap.invalidateSize();
    }
    if (state.selectedTrajectoryItemId && state.currentTrajectories) {
      renderTrajectoryOverlay(state.currentTrajectories);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDimensionGuideModal();
      closeItemHistoryModal();
      closeScatterPopupAndHistory();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('#gi-floating-tooltip') || 
        e.target.closest('#bay-floating-popup') || 
        e.target.closest('.scatter-dot') ||
        e.target.closest('#item-history-modal') ||
        e.target.closest('#matrix-info-modal') ||
        e.target.closest('.custom-modal-backdrop') ||
        e.target.closest('.modal-content') ||
        e.target.closest('.modal-container')) {
      return;
    }
    if (state.pinnedPopupId || state.selectedTrajectoryItemId) {
      closeScatterPopupAndHistory();
    }
  });
}

// ==========================================================================
// 14. MODAL PANDUAN PENILAIAN MATRIKS (TIER & PELANGGAN)
// ==========================================================================
const REGION_VOLT_CONFIG = {
  JAMALI: {
    name: 'JAMALI (Jawa, Madura, Bali)',
    unitNames: 'JBT, JBM, JBB',
    volts: ['500', '275', '150', '70', '30'],
    cells: {
      'Tier-1': { '500': 5, '275': null, '150': 4, '70': 4, '30': 4 },
      'Tier-2': { '500': 4, '275': null, '150': 3, '70': 3, '30': 3 },
      'Tier-3': { '500': 3, '275': null, '150': 2, '70': 2, '30': 2 },
      'Tier-4': { '500': 2, '275': null, '150': 1, '70': 1, '30': 1 },
      'Tier-5': { '500': 2, '275': null, '150': 1, '70': 1, '30': 1 },
      'Tier-6': { '500': 2, '275': null, '150': 1, '70': 1, '30': 1 },
      'Tier-7': { '500': 2, '275': null, '150': 1, '70': 1, '30': 1 }
    }
  },
  SUMATERA: {
    name: 'SUMATERA',
    unitNames: 'P3BS',
    volts: ['500', '275', '150', '70', '30'],
    cells: {
      'Tier-1': { '500': 5, '275': 5, '150': 4, '70': 3, '30': null },
      'Tier-2': { '500': null, '275': 4, '150': 3, '70': 2, '30': null },
      'Tier-3': { '500': null, '275': 3, '150': 2, '70': 1, '30': null },
      'Tier-4': { '500': null, '275': 2, '150': 1, '70': 1, '30': null },
      'Tier-5': { '500': null, '275': 2, '150': 1, '70': 1, '30': null },
      'Tier-6': { '500': null, '275': 2, '150': 1, '70': 1, '30': null },
      'Tier-7': { '500': null, '275': 2, '150': 1, '70': 1, '30': null }
    }
  },
  KALIMANTAN: {
    name: 'KALIMANTAN',
    unitNames: 'P3BKAL',
    volts: ['500', '275', '150', '70', '30'],
    cells: {
      'Tier-1': { '500': null, '275': 5, '150': 5, '70': 4, '30': null },
      'Tier-2': { '500': null, '275': null, '150': 4, '70': 3, '30': null },
      'Tier-3': { '500': null, '275': null, '150': 3, '70': 2, '30': null },
      'Tier-4': { '500': null, '275': null, '150': 2, '70': 1, '30': null },
      'Tier-5': { '500': null, '275': null, '150': 2, '70': 1, '30': null },
      'Tier-6': { '500': null, '275': null, '150': 2, '70': 1, '30': null },
      'Tier-7': { '500': null, '275': null, '150': 2, '70': 1, '30': null }
    }
  },
  SULAWESI: {
    name: 'SULAWESI',
    unitNames: 'P3BSUL',
    volts: ['500', '275', '150', '70', '30'],
    cells: {
      'Tier-1': { '500': null, '275': 5, '150': 5, '70': 4, '30': 4 },
      'Tier-2': { '500': null, '275': 4, '150': 4, '70': 3, '30': 3 },
      'Tier-3': { '500': null, '275': null, '150': 3, '70': 2, '30': 2 },
      'Tier-4': { '500': null, '275': null, '150': 2, '70': 2, '30': 2 },
      'Tier-5': { '500': null, '275': null, '150': 2, '70': 2, '30': 2 },
      'Tier-6': { '500': null, '275': null, '150': 2, '70': 2, '30': 2 },
      'Tier-7': { '500': null, '275': null, '150': 2, '70': 2, '30': 2 }
    }
  },
  NTB: {
    name: 'NTB (Nusa Tenggara Barat)',
    unitNames: 'Dikosongkan sementara',
    isEmpty: true,
    volts: ['500', '275', '150', '70', '30'],
    cells: {}
  },
  NTT: {
    name: 'NTT (Nusa Tenggara Timur)',
    unitNames: 'Dikosongkan sementara',
    isEmpty: true,
    volts: ['500', '275', '150', '70', '30'],
    cells: {}
  },
  MMU: {
    name: 'MMU (Maluku & Maluku Utara)',
    unitNames: 'Dikosongkan sementara',
    isEmpty: true,
    volts: ['500', '275', '150', '70', '30'],
    cells: {}
  },
  PPB: {
    name: 'PPB (Papua & Papua Barat)',
    unitNames: 'Dikosongkan sementara',
    isEmpty: true,
    volts: ['500', '275', '150', '70', '30'],
    cells: {}
  }
};

let guideActiveRegion = 'JAMALI';

// ==========================================================================
// POINT PEMBEBANAN (REF HISTORY JAN 2026) CONFIG
// ==========================================================================
const BEBAN_SUBSISTEM_CONFIG = {
  JAMALI: {
    name: 'JAMALI (Jawa, Madura, Bali)',
    unitNames: 'JBT, JBM, JBB',
    trafo: {
      1: '<80',
      2: '80 s.d <160',
      3: '160 s.d <240',
      4: '240 s.d <320',
      5: '>= 320'
    },
    transmisi: {
      1: '<330',
      2: '330 s.d <660',
      3: '660 s.d <990',
      4: '990 s.d <1320',
      5: '>= 1320'
    },
    batasBawah: {
      trafo: [80, 160, 240, 320, 320],
      transmisi: [330, 660, 990, 1320, 1320]
    }
  },
  SUMATERA: {
    name: 'SUMATERA',
    unitNames: 'P3BS',
    trafo: {
      1: '<70',
      2: '70 s.d <140',
      3: '140 s.d <210',
      4: '210 s.d <280',
      5: '>= 280'
    },
    transmisi: {
      1: '<55',
      2: '55 s.d <110',
      3: '110 s.d <165',
      4: '165 s.d <220',
      5: '>= 220'
    },
    batasBawah: {
      trafo: [70, 140, 210, 280, 280],
      transmisi: [55, 110, 165, 220, 220]
    }
  },
  KALIMANTAN: {
    name: 'KALIMANTAN',
    unitNames: 'P3BKAL',
    trafo: {
      1: '<16',
      2: '16 s.d <32',
      3: '32 s.d <48',
      4: '48 s.d <64',
      5: '>= 64'
    },
    transmisi: {
      1: '<30',
      2: '30 s.d <60',
      3: '60 s.d <90',
      4: '90 s.d <120',
      5: '>= 120'
    },
    batasBawah: {
      trafo: [16, 32, 48, 64, 64],
      transmisi: [30, 60, 90, 120, 120]
    }
  },
  SULAWESI: {
    name: 'SULAWESI',
    unitNames: 'P3BSUL',
    trafo: {
      1: '<10',
      2: '10 s.d <20',
      3: '20 s.d <30',
      4: '30 s.d <40',
      5: '>= 40'
    },
    transmisi: {
      1: '<45',
      2: '45 s.d <90',
      3: '90 s.d <135',
      4: '135 s.d <180',
      5: '>= 180'
    },
    batasBawah: {
      trafo: [10, 20, 30, 40, 40],
      transmisi: [45, 90, 135, 180, 180]
    }
  },
  NTB: {
    name: 'NTB (Nusa Tenggara Barat)',
    unitNames: 'UIW NTB',
    trafo: {
      1: '<8',
      2: '8 s.d <16',
      3: '16 s.d <24',
      4: '24 s.d <32',
      5: '>= 32'
    },
    transmisi: {
      1: '<18',
      2: '18 s.d <36',
      3: '36 s.d <54',
      4: '54 s.d <72',
      5: '>= 72'
    },
    batasBawah: {
      trafo: [8, 16, 24, 32, 32],
      transmisi: [18, 36, 54, 72, 72]
    }
  },
  NTT: {
    name: 'NTT (Nusa Tenggara Timur)',
    unitNames: 'UIW NTT',
    trafo: {
      1: '<10',
      2: '10 s.d <20',
      3: '20 s.d <30',
      4: '30 s.d <40',
      5: '>= 40'
    },
    transmisi: {
      1: '<18',
      2: '18 s.d <36',
      3: '36 s.d <54',
      4: '54 s.d <72',
      5: '>= 72'
    },
    batasBawah: {
      trafo: [10, 20, 30, 40, 40],
      transmisi: [18, 36, 54, 72, 72]
    }
  },
  MMU: {
    name: 'MMU (Maluku & Maluku Utara)',
    unitNames: 'UIW MMU',
    trafo: {
      1: '<5',
      2: '5 s.d <10',
      3: '10 s.d <15',
      4: '15 s.d <20',
      5: '>= 20'
    },
    transmisi: {
      1: '<10',
      2: '10 s.d <20',
      3: '20 s.d <30',
      4: '30 s.d <40',
      5: '>= 40'
    },
    batasBawah: {
      trafo: [5, 10, 15, 20, 20],
      transmisi: [10, 20, 30, 40, 40]
    }
  },
  PPB: {
    name: 'PPB (Papua & Papua Barat)',
    unitNames: 'UIW PPB',
    trafo: {
      1: '<5',
      2: '5 s.d <10',
      3: '10 s.d <15',
      4: '15 s.d <20',
      5: '>= 20'
    },
    transmisi: {
      1: '<10',
      2: '10 s.d <20',
      3: '20 s.d <30',
      4: '30 s.d <40',
      5: '>= 40'
    },
    batasBawah: {
      trafo: [5, 10, 15, 20, 20],
      transmisi: [10, 20, 30, 40, 40]
    }
  }
};

function getSubSistemForUnit(unit) {
  if (!unit) return "JAMALI";
  const u = String(unit).toUpperCase();
  if (u.includes("JBB") || u.includes("JBT") || u.includes("JBM") || u.includes("JAWA") || u.includes("JAMALI")) return "JAMALI";
  if (u.includes("P3BS") || u.includes("SUMATERA") || u.includes("BABEL")) return "SUMATERA";
  if (u.includes("KAL") || u.includes("KALIMANTAN") || u.includes("P3BKAL")) return "KALIMANTAN";
  if (u.includes("SUL") || u.includes("SULAWESI") || u.includes("P3BSUL")) return "SULAWESI";
  if (u.includes("NTB")) return "NTB";
  if (u.includes("NTT")) return "NTT";
  if (u.includes("MMU") || u.includes("MALUKU")) return "MMU";
  if (u.includes("PPB") || u.includes("PAPUA")) return "PPB";
  return "JAMALI";
}

function openDimensionGuideModal(forceDim) {
  const modal = document.getElementById('dimension-guide-modal');
  if (!modal) return;

  const dim = forceDim || (state.activeDimension === 'pelanggan' ? 'pelanggan' : (state.activeDimension === 'beban' ? 'beban' : 'tier'));

  // Auto-detect region from current active unit
  const activeUnit = state.selectedUnit || 'UITJBB';
  guideActiveRegion = getSubSistemForUnit(activeUnit);

  switchGuideDimensionTab(dim);

  modal.style.display = 'flex';
}

function switchGuideDimensionTab(dim) {
  const badgeEl = document.getElementById('guide-modal-badge');
  const titleEl = document.getElementById('guide-modal-title');
  const subtitleEl = document.getElementById('guide-modal-subtitle');
  const tierContent = document.getElementById('guide-content-tier');
  const bebanContent = document.getElementById('guide-content-beban');
  const pelangganContent = document.getElementById('guide-content-pelanggan');

  const tabTier = document.getElementById('guide-tab-tier');
  const tabBeban = document.getElementById('guide-tab-beban');
  const tabPelanggan = document.getElementById('guide-tab-pelanggan');

  if (tabTier) tabTier.classList.toggle('active', dim === 'tier');
  if (tabBeban) tabBeban.classList.toggle('active', dim === 'beban');
  if (tabPelanggan) tabPelanggan.classList.toggle('active', dim === 'pelanggan');

  if (dim === 'beban') {
    if (badgeEl) badgeEl.textContent = 'Ketentuan Sumbu X';
    if (titleEl) titleEl.textContent = 'Point Pembebanan (Ref History Jan 2026)';
    if (subtitleEl) subtitleEl.textContent = 'Standar Penentuan Kolom Sumbu X (Point 1 s.d. 5) Berdasarkan Batas Kapasitas Bay Trafo & Transmisi';
    if (tierContent) tierContent.style.display = 'none';
    if (bebanContent) bebanContent.style.display = 'block';
    if (pelangganContent) pelangganContent.style.display = 'none';

    renderGuideBebanTable();

  } else if (dim === 'pelanggan') {
    if (badgeEl) badgeEl.textContent = 'Kriteria Kategori';
    if (titleEl) titleEl.textContent = 'Kriteria Kategori Pelanggan Prioritas';
    if (subtitleEl) subtitleEl.textContent = 'Hasil Diskusi Rapat PLN - Bobot Dampak Sumbu X: Kategori 1 (X=5) s.d. Kategori 5 (X=1)';
    if (tierContent) tierContent.style.display = 'none';
    if (bebanContent) bebanContent.style.display = 'none';
    if (pelangganContent) pelangganContent.style.display = 'block';

  } else {
    // Default tier
    if (badgeEl) badgeEl.textContent = 'Ketentuan Sumbu X';
    if (titleEl) titleEl.textContent = 'Tabel Penilaian Tier Gardu Induk (PLN)';
    if (subtitleEl) subtitleEl.textContent = 'Matriks Konversi Region & Tegangan Operasi ke Kolom Matriks Risiko (Sumbu X: 1 s.d. 5)';
    if (tierContent) tierContent.style.display = 'block';
    if (bebanContent) bebanContent.style.display = 'none';
    if (pelangganContent) pelangganContent.style.display = 'none';

    switchGuideRegion(guideActiveRegion);
  }
}

function renderGuideBebanTable() {
  const tbody = document.getElementById('guide-beban-table-body');
  const tfoot = document.getElementById('guide-beban-table-foot');
  if (!tbody) return;

  const activeUnit = state.selectedUnit || 'UITJBB';
  const activeSubSistem = getSubSistemForUnit(activeUnit);

  const indText = document.getElementById('guide-beban-indicator-text');
  if (indText) {
    indText.textContent = `Wilayah Aktif: ${activeUnit} • Sub Sistem Terpilih: ${activeSubSistem}`;
  }

  const subSistems = ['JAMALI', 'SUMATERA', 'KALIMANTAN', 'SULAWESI', 'NTB', 'NTT', 'MMU', 'PPB'];

  tbody.innerHTML = subSistems.map(subKey => {
    const cfg = BEBAN_SUBSISTEM_CONFIG[subKey];
    const isActive = (subKey === activeSubSistem);
    const rowClass = isActive ? 'active-subsistem-row' : '';
    const badge = isActive ? '<span class="badge-active-sub">Aktif</span>' : '';

    return `
      <tr class="${rowClass}">
        <td class="td-tier td-subsistem-name" style="text-align:left; font-weight:700;">
          ${subKey} ${badge}
        </td>
        <td style="color:#0369a1;">${cfg.trafo[1]}</td>
        <td style="color:#0369a1;">${cfg.trafo[2]}</td>
        <td style="color:#0369a1;">${cfg.trafo[3]}</td>
        <td style="color:#0369a1;">${cfg.trafo[4]}</td>
        <td style="color:#0369a1; font-weight:700;">${cfg.trafo[5]}</td>
        <td style="color:#4338ca;">${cfg.transmisi[1]}</td>
        <td style="color:#4338ca;">${cfg.transmisi[2]}</td>
        <td style="color:#4338ca;">${cfg.transmisi[3]}</td>
        <td style="color:#4338ca;">${cfg.transmisi[4]}</td>
        <td style="color:#4338ca; font-weight:700;">${cfg.transmisi[5]}</td>
      </tr>
    `;
  }).join('');

  if (tfoot) {
    tfoot.innerHTML = `
      <tr style="border-top: 2px solid #cbd5e1; background: #f1f5f9;">
        <td colspan="11" style="text-align:left; font-weight:700; color:#1e293b; padding: 8px 12px;">
          Batas Bawah
        </td>
      </tr>
      ${subSistems.map(subKey => {
        const cfg = BEBAN_SUBSISTEM_CONFIG[subKey];
        const isActive = (subKey === activeSubSistem);
        const rowClass = isActive ? 'active-subsistem-row' : '';
        const badge = isActive ? '<span class="badge-active-sub">Aktif</span>' : '';
        return `
          <tr class="${rowClass}">
            <td class="td-tier td-subsistem-name" style="text-align:left; font-weight:700;">
              ${subKey} ${badge}
            </td>
            ${cfg.batasBawah.trafo.map(v => `<td style="color:#0284c7; font-weight:600;">${v}</td>`).join('')}
            ${cfg.batasBawah.transmisi.map(v => `<td style="color:#4f46e5; font-weight:600;">${v}</td>`).join('')}
          </tr>
        `;
      }).join('')}
    `;
  }
}

function closeDimensionGuideModal(event) {
  if (event && event.target && event.target.id !== 'dimension-guide-modal') {
    return;
  }
  const modal = document.getElementById('dimension-guide-modal');
  if (modal) modal.style.display = 'none';
}

function switchGuideRegion(reg) {
  guideActiveRegion = reg;
  const tabs = document.querySelectorAll('.guide-region-tab');
  tabs.forEach(tab => {
    if (tab.dataset.region === reg) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  const cfg = REGION_VOLT_CONFIG[reg] || REGION_VOLT_CONFIG.JAMALI;
  const indText = document.getElementById('guide-unit-indicator-text');
  if (indText) {
    indText.textContent = cfg.isEmpty
      ? `Wilayah Aktif: ${state.selectedUnit || 'UITJBB'} • Region: ${cfg.name} (Data Point Tier belum diisi / dikosongkan)`
      : `Wilayah Aktif: ${state.selectedUnit || 'UITJBB'} • Region: ${cfg.name} (Unit: ${cfg.unitNames})`;
  }

  renderGuideTierTable(reg);
}

function renderGuideTierTable(reg) {
  const table = document.getElementById('guide-region-table');
  if (!table) return;

  const cfg = REGION_VOLT_CONFIG[reg] || REGION_VOLT_CONFIG.JAMALI;
  const tiers = ['Tier-1', 'Tier-2', 'Tier-3', 'Tier-4', 'Tier-5', 'Tier-6', 'Tier-7'];

  let headerHtml = `
    <thead>
      <tr>
        <th class="th-tier">${reg}</th>
        ${cfg.volts.map(v => `<th>${v} kV</th>`).join('')}
      </tr>
    </thead>
  `;

  if (cfg.isEmpty) {
    const emptyRowsHtml = tiers.map(t => `
      <tr>
        <td class="td-tier">${t}</td>
        ${cfg.volts.map(() => `<td><span class="cell-empty-dash">-</span></td>`).join('')}
      </tr>
    `).join('');

    table.innerHTML = headerHtml + `
      <tbody>
        ${emptyRowsHtml}
        <tr>
          <td colspan="${cfg.volts.length + 1}" class="guide-empty-notice">
            Data <strong>Point Tier (GI)</strong> untuk wilayah <strong>${reg}</strong> sementara masih dikosongkan.
          </td>
        </tr>
      </tbody>
    `;
    return;
  }

  let rowsHtml = tiers.map(t => {
    const cells = cfg.cells[t] || {};
    const colsHtml = cfg.volts.map(v => {
      const val = cells[v];
      if (val !== null && val !== undefined) {
        return `<td><span class="cell-pill-matrix cell-pill-${val}" title="Sumbu X = Kolom ${val}">${val}</span></td>`;
      } else {
        return `<td><span class="cell-empty-dash">-</span></td>`;
      }
    }).join('');

    return `
      <tr>
        <td class="td-tier">${t}</td>
        ${colsHtml}
      </tr>
    `;
  }).join('');

  table.innerHTML = headerHtml + `<tbody>${rowsHtml}</tbody>`;
}

// ==========================================================================
// 15. SCATTERPLOT TRAJECTORY OVERLAY & 30-MOVE AUDIT TRAIL LOGS
// ==========================================================================
function renderTrajectoryOverlay(trajectories) {
  const overlay = document.getElementById('scatter-overlay');
  if (!overlay) return;

  // Clear existing trajectory elements
  overlay.querySelectorAll('.scatter-trajectory-svg, .ghost-dot-prev, .dashed-ring-prev, .solid-ring-curr, .trajectory-date-pill').forEach(el => el.remove());

  if (!trajectories || trajectories.length === 0) return;

  // HANYA tampilkan trajectory jika satu titik diklik / dipilih
  if (!state.selectedTrajectoryItemId) {
    return;
  }

  const visibleTrajectories = trajectories.filter(t => t.item.id === state.selectedTrajectoryItemId);
  if (visibleTrajectories.length === 0) return;

  const overlayWidth = overlay.clientWidth || 600;
  const overlayHeight = overlay.clientHeight || 500;

  // SVG layer for directional arrow lines
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'scatter-trajectory-svg');
  svg.setAttribute('viewBox', `0 0 ${overlayWidth} ${overlayHeight}`);
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');

  svg.innerHTML = `
    <defs>
      <!-- Arrowheads pointing towards current dot -->
      <marker id="arrowhead-improve" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 8 3.5, 0 7" fill="#16a34a" />
      </marker>
      <marker id="arrowhead-degrade" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 8 3.5, 0 7" fill="#dc2626" />
      </marker>
      <marker id="arrowhead-default" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 8 3.5, 0 7" fill="#0284c7" />
      </marker>
    </defs>
  `;

  visibleTrajectories.forEach((t) => {
    const isImprove = (t.moveInfo.direction === 'improve');
    const arrowColor = isImprove ? '#16a34a' : '#dc2626';
    const markerId = isImprove ? 'arrowhead-improve' : 'arrowhead-degrade';

    // Pixel coordinates in overlay space
    const pX1 = (t.prevX / 100) * overlayWidth;
    const pY1 = (t.prevY / 100) * overlayHeight;
    const pX2 = (t.currX / 100) * overlayWidth;
    const pY2 = (t.currY / 100) * overlayHeight;

    const dx = pX2 - pX1;
    const dy = pY2 - pY1;
    const dist = Math.hypot(dx, dy);

    // Calculate line start & end so arrowhead points cleanly at the edge of the destination dot
    let startX = pX1;
    let startY = pY1;
    let endX = pX2;
    let endY = pY2;

    if (dist > 18) {
      // Offset start by 8px (so line starts outside previous ghost dot)
      startX = pX1 + (dx / dist) * 8;
      startY = pY1 + (dy / dist) * 8;
      // Offset end by 12px (so arrowhead tip sits right outside destination dot)
      endX = pX2 - (dx / dist) * 12;
      endY = pY2 - (dy / dist) * 12;
    }

    // 1. Clean Directional Arrow Line (Panah Riwayat)
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', startX);
    line.setAttribute('y1', startY);
    line.setAttribute('x2', endX);
    line.setAttribute('y2', endY);
    line.setAttribute('stroke', arrowColor);
    line.setAttribute('stroke-width', '2.5');
    line.setAttribute('stroke-dasharray', '5 3');
    line.setAttribute('marker-end', `url(#${markerId})`);
    line.setAttribute('class', 'trajectory-arrow-line');
    line.style.filter = `drop-shadow(0 2px 4px ${isImprove ? 'rgba(22, 163, 74, 0.4)' : 'rgba(220, 38, 38, 0.4)'})`;
    svg.appendChild(line);

    // 2. Ghost Dot Previous (T-1 origin)
    const ghost = document.createElement('div');
    ghost.className = 'ghost-dot-prev';
    ghost.style.left = `${t.prevX}%`;
    ghost.style.top = `${t.prevY}%`;
    ghost.title = `Posisi Riwayat (${t.moveInfo.date}): Dari ${t.moveInfo.prevCell.title} ${t.moveInfo.prevCell.num}`;
    ghost.innerHTML = `<span class="ghost-dot-label">T-1</span>`;
    overlay.appendChild(ghost);

    // 3. Compact Date Badge along the arrow
    const midX = (t.prevX + t.currX) / 2;
    const midY = (t.prevY + t.currY) / 2;
    const datePill = document.createElement('div');
    datePill.className = `trajectory-date-pill ${isImprove ? 'pill-improve' : 'pill-degrade'}`;
    datePill.style.left = `${midX}%`;
    datePill.style.top = `${midY}%`;
    datePill.innerHTML = `
      <span>${t.moveInfo.date}</span>
      <span class="t-arrow-tag">${isImprove ? '▼ Membaik' : '▲ Meningkat'}</span>
    `;
    overlay.appendChild(datePill);
  });

  overlay.insertBefore(svg, overlay.firstChild);
}

function toggleTrajectoryMode() {
  state.showTrajectory = !state.showTrajectory;
  const btn = document.getElementById('btn-toggle-trajectory');
  if (btn) {
    btn.classList.toggle('active', state.showTrajectory);
  }
  const items = getActiveLevelItems();
  renderScatterDots(items);
}

function toggleScatterHistory(itemId, event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }

  if (state.selectedTrajectoryItemId === itemId) {
    state.selectedTrajectoryItemId = null;
  } else {
    state.selectedTrajectoryItemId = itemId;
  }

  // Update button state and text in popup
  const btn = document.getElementById('btn-popup-toggle-history');
  if (btn) {
    const isActive = (state.selectedTrajectoryItemId === itemId);
    btn.classList.toggle('active', isActive);
    btn.innerHTML = isActive ? '✓ Sembunyikan Jejak (-1)' : '⚡ Tampilkan Jejak Riwayat (-1)';
  }

  const bpBtn = document.getElementById('bp-btn-popup-toggle-history');
  if (bpBtn) {
    const isActive = (state.selectedTrajectoryItemId === itemId);
    bpBtn.classList.toggle('active', isActive);
    bpBtn.innerHTML = isActive ? '✓ Sembunyikan Jejak (-1)' : '⚡ Tampilkan Jejak Riwayat (-1)';
  }

  // Re-render trajectory overlay immediately
  if (state.currentTrajectories && state.currentTrajectories.length > 0) {
    renderTrajectoryOverlay(state.currentTrajectories);
  } else {
    const items = getActiveLevelItems();
    renderScatterDots(items);
  }

  // REPOSITION POPUP: Reposition popup so it never blocks the trajectory arrow or past point!
  const tt = document.getElementById('gi-floating-tooltip');
  if (tt && tt.style.display !== 'none') {
    const activeItem = state.currentTrajectories?.find(t => t.item && t.item.id === itemId)?.item;
    positionTooltip(tt, null, activeItem);
  }
}

function closeScatterPopupAndHistory(event) {
  if (event) {
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
  }

  state.pinnedPopupId = null;
  state.selectedTrajectoryItemId = null;
  state.selectedSubstationId = null;
  state.activeBayPopupId = null;

  hideSubstationTooltip();
  hideBayPopup();

  // Clear dot active highlights
  unhighlightScatterDots();
  if (state.unitMarkers) {
    state.unitMarkers.forEach(marker => {
      marker.setRadius(6);
      marker.setStyle({ weight: 1.5 });
    });
  }

  // Remove trajectory overlay elements from scatterplot
  const overlay = document.getElementById('scatter-overlay');
  if (overlay) {
    overlay.querySelectorAll('.scatter-trajectory-svg, .ghost-dot-prev, .dashed-ring-prev, .solid-ring-curr, .trajectory-date-pill').forEach(el => el.remove());
  }
}

// Expose globally for inline onclick handlers
window.toggleScatterHistory = toggleScatterHistory;
window.closeScatterPopupAndHistory = closeScatterPopupAndHistory;
window.switchGuideDimensionTab = switchGuideDimensionTab;
window.openDimensionGuideModal = openDimensionGuideModal;

// --------------------------------------------------------------------------
// MODAL 30 RIWAYAT PERGERAKAN (TABLE VIEW)
// --------------------------------------------------------------------------
let currentHistoryEvents = [];

function openItemHistoryModal(itemId, level) {
  const modal = document.getElementById('item-history-modal');
  if (!modal) return;

  const currentLevel = level || state.hierarchyLevel;
  let item = null;

  if (currentLevel === 'gi') {
    const list = SUBSTATIONS_BY_UNIT[state.selectedUnit] || [];
    item = list.find(s => s.id === itemId) || { id: itemId, name: itemId, unit: state.selectedUnit };
  } else if (currentLevel === 'bay') {
    const bays = (typeof getBaysForSubstation === 'function' && state.selectedGI) ? getBaysForSubstation(state.selectedGI) : [];
    item = bays.find(b => b.id === itemId) || { id: itemId, name: itemId, unit: state.selectedUnit };
  } else {
    const assets = (typeof getAssetsForBay === 'function' && state.selectedBay) ? getAssetsForBay(state.selectedBay) : [];
    item = assets.find(a => a.id === itemId) || { id: itemId, name: itemId, unit: state.selectedUnit };
  }

  state.historyModalItem = item;
  state.historyFilter = 'all';
  state.historySearch = '';

  const nameEl = document.getElementById('history-item-name');
  const subEl = document.getElementById('history-item-sub');
  if (nameEl) nameEl.textContent = item.name || itemId;
  if (subEl) {
    const unit = item.unit || state.selectedUnit || '-';
    const tegangan = item.tegangan ? `${String(item.tegangan).replace(/\D/g, '')} kV` : '500 kV';
    const upt = item.upt || '-';
    const ultg = item.ultg || '-';
    subEl.textContent = `Audit Trail Perubahan Sel Matriks & Indeks Kondisi • ${unit} • ${tegangan} • UPT: ${upt} • ULTG: ${ultg}`;
  }

  // Generate 30 events
  currentHistoryEvents = (typeof getItemHistory30 === 'function') ? getItemHistory30(item) : [];

  // Summary stats
  const totalEl = document.getElementById('h-stat-total');
  const trendEl = document.getElementById('h-stat-trend');
  const currEl = document.getElementById('h-stat-current');
  const updateEl = document.getElementById('h-stat-last-update');

  const improveCount = currentHistoryEvents.filter(e => e.direction === 'improve').length;
  const improvePercent = Math.round((improveCount / (currentHistoryEvents.length || 1)) * 100);

  if (totalEl) totalEl.textContent = `${currentHistoryEvents.length} Catatan`;
  if (trendEl) {
    trendEl.textContent = improvePercent >= 50 ? `🟢 Membaik (${improvePercent}%)` : `🔴 Meningkat (${100 - improvePercent}%)`;
    trendEl.className = improvePercent >= 50 ? 'h-val text-green' : 'h-val text-red';
  }
  if (currEl) currEl.textContent = `${item.cellNum || 22} - ${item.cellTitle || item.riskCategory || 'High'}`;
  if (updateEl && currentHistoryEvents[0]) updateEl.textContent = currentHistoryEvents[0].date.split(',')[0];

  // Reset filter buttons
  document.querySelectorAll('.h-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === 'all');
  });
  const searchInput = document.getElementById('history-search-input');
  if (searchInput) searchInput.value = '';

  renderHistoryTimeline();
  modal.style.display = 'flex';
}

function closeItemHistoryModal(event) {
  if (event && event.target && event.target.id !== 'item-history-modal') {
    return;
  }
  const modal = document.getElementById('item-history-modal');
  if (modal) modal.style.display = 'none';
}

function filterHistoryTimeline(filterType) {
  state.historyFilter = filterType;
  document.querySelectorAll('.h-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filterType);
  });
  renderHistoryTimeline();
}

function handleHistorySearch(q) {
  state.historySearch = (q || '').toLowerCase();
  renderHistoryTimeline();
}

function renderHistoryTimeline() {
  const container = document.getElementById('history-timeline-container');
  if (!container) return;

  let filtered = [...currentHistoryEvents];

  if (state.historyFilter !== 'all') {
    filtered = filtered.filter(e => e.direction === state.historyFilter);
  }

  if (state.historySearch) {
    filtered = filtered.filter(e => 
      e.workType.toLowerCase().includes(state.historySearch) ||
      e.note.toLowerCase().includes(state.historySearch) ||
      e.date.toLowerCase().includes(state.historySearch)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 30px; color: var(--text-muted); font-size: 12px;">Tidak ada riwayat pergerakan yang cocok dengan filter.</div>`;
    return;
  }

  container.innerHTML = filtered.map(ev => {
    const isImprove = ev.direction === 'improve';
    const cardClass = isImprove ? 'card-improve' : 'card-degrade';
    const pillClass = isImprove ? 'pill-improve' : 'pill-degrade';

    return `
      <div class="timeline-card ${cardClass}">
        <div class="t-seq-badge">#${ev.num}</div>
        <div class="t-card-content">
          <div class="t-card-top">
            <div class="t-date-group">
              <span class="t-date">${ev.date}</span>
              <span class="t-work-tag">${ev.workType}</span>
            </div>
            <span class="t-dir-pill ${pillClass}">
              ${isImprove ? '🟢' : '🔴'} ${ev.directionLabel}
            </span>
          </div>

          <div class="t-movement-row">
            <span class="t-cell-pill" style="background: ${ev.fromCell.color || '#ed1c24'};">
              ${ev.fromCell.num} - ${ev.fromCell.title}
            </span>
            <span class="t-move-arrow">&rarr;</span>
            <span class="t-cell-pill" style="background: ${ev.toCell.color || '#f7941d'};">
              ${ev.toCell.num} - ${ev.toCell.title}
            </span>
          </div>

          <div class="t-params-row">
            <span>AHI: <strong>${ev.ahi}</strong></span>
            <span>Beban: <strong>${ev.beban}</strong></span>
            <span>Matriks: <strong>[${ev.fromRow},${ev.fromCol}] &rarr; [${ev.toRow},${ev.toCol}]</strong></span>
          </div>

          <p class="t-card-note">${ev.note}</p>
        </div>
      </div>
    `;
  }).join('');
}

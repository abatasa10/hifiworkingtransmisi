/**
 * MANTAPS · Introducing New Features Modal
 * Tailored for: Profil Aset Transmisi (Full Progressive Drill-Down)
 */
(function () {
  const STORAGE_KEY = 'mantaps_intro_profil_merk_v1';
  const INK = '#1b1b26';
  const PU = '#6d4aff';
  const BL = '#3b82f6';
  const GR = '#e7e7ef';
  const MD = '#9a9ab0';
  const RK = ['#4fae5a', '#9ccf5e', '#f2e84a', '#f2c140', '#e8372a'];

  const r = (x, y, w, h, f, o = '', rx = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
  const c = (x, y, R, f, o = '') => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${o}/>`;
  const t = (x, y, s, sz = 12, f = INK, a = 'start', w = 500) => `<text x="${x}" y="${y}" font-size="${sz}" font-weight="${w}" fill="${f}" text-anchor="${a}">${s}</text>`;
  const l = (x1, y1, x2, y2, s = MD, w = 2, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
  const sk = (x, y, w, f = GR) => r(x, y, w, 8, f, '', 4);
  const card = r(20, 14, 480, 232, '#fff', '', 16);
  const tag = (x, y, s, f = PU) => r(x, y, 8 + s.length * 6.4, 18, f, '', 9) + t(x + 4 + s.length * 3.2, y + 13, s, 11, '#fff', 'middle', 600);
  const hdr = (s) => card + r(20, 14, 480, 34, '#f4f4fa', '', 16) + r(20, 34, 480, 14, '#f4f4fa', '', 0) + c(40, 31, 4, '#ff6b6b') + c(54, 31, 4, '#ffc857') + c(68, 31, 4, '#5ad17a') + t(260, 35, s, 12, MD, 'middle');
  const rows = (x, y, n, w, g = 24) => Array.from({ length: n }, (_, i) => sk(x, y + i * g, w - (i % 3) * 30) + sk(x + w + 14, y + i * g, 50, i === 2 ? '#cfc4ff' : GR)).join('');

  const ART = [
    // 0: Welcome
    () =>
      hdr('MANTAPS · Profil Aset Transmisi') +
      t(40, 78, 'Profil Aset Transmisi', 20, PU, 'start', 700) +
      t(40, 98, 'Seamless Progressive Drill-Down (6 Level)', 11, MD) +
      [0, 1, 2].map(i => r(40 + i * 150, 116, 140, 110, '#f4f4fa', '', 10)).join('') +
      [[70, 150], [100, 170], [130, 145], [90, 196], [120, 205]].map((p, i) => c(p[0], p[1] + 6, 5, RK[i % 5])).join('') +
      [0, 1, 2, 3].map(i => r(205, 130 + i * 22, 110 - i * 16, 12, i === 0 ? PU : '#cfc4ff', '', 4)).join('') +
      [0, 1, 2, 3, 4].map(i => r(366 + i * 17, 214 - (i % 2 ? 20 : 50) - i * 8, 12, 20 + (i % 2 ? 20 : 50) + i * 8, i === 4 ? PU : '#cfc4ff', '', 3)).join('') +
      tag(430, 60, 'NEW'),
    // 1: Tampilan Awal Clean
    () =>
      hdr('Tampilan Awal Clean · Indonesia') +
      r(40, 62, 440, 162, '#eef5fc', '', 12) +
      r(54, 74, 210, 34, '#fff', 'stroke="#dbeafe" stroke-width="1.5"', 17) +
      c(72, 91, 10, '#1d63ed') + t(88, 95, 'Statistik Nasional', 11, INK, 'start', 600) +
      [[110, 132], [150, 148], [190, 126], [230, 166], [290, 162], [350, 142], [410, 152]].map(p => c(p[0], p[1], 11, 'rgba(29,99,237,0.22)') + c(p[0], p[1], 5, '#1d63ed', 'stroke="#fff" stroke-width="1.5"')).join('') +
      tag(388, 76, 'Clean UI', '#1d63ed'),
    // 2: Filter 1 Baris & Pencarian
    () =>
      hdr('Filter Ringkas & Berjenjang') +
      r(40, 62, 440, 38, '#f4f4fa', '', 10) +
      r(52, 70, 120, 22, '#fff', 'stroke="#cbd5e1"', 6) + t(64, 85, 'Cari UI/UPT/GI...', 10, MD) +
      r(180, 70, 74, 22, '#fff', 'stroke="#cbd5e1"', 6) + t(190, 85, 'Jenis Aset', 10, INK) +
      r(262, 70, 64, 22, '#fff', 'stroke="#cbd5e1"', 6) + t(274, 85, 'Merk', 10, INK) +
      r(334, 70, 64, 22, '#fff', 'stroke="#cbd5e1"', 6) + t(346, 85, 'AHI', 10, INK) +
      r(406, 70, 64, 22, PU, '', 6) + t(438, 85, 'Lainnya', 10, '#fff', 'middle', 600) +
      r(40, 114, 440, 106, '#f8fafc', 'stroke="#cbd5e1" stroke-dasharray="5 4"', 10) +
      ['Tegangan', 'Unit Pelaksana', 'ULTG', 'GI & Bay'].map((s, i) => r(58 + i * 102, 146, 90, 28, '#fff', 'stroke="#e2e8f0"', 8) + t(103 + i * 102, 164, s, 11, INK, 'middle', 600)).join(''),
    // 3: Hide & Seek + Perbesar Peta
    () =>
      hdr('Overlay Hide & Seek + Perbesar Peta') +
      r(40, 62, 440, 162, '#eef5fc', '', 12) +
      r(54, 76, 130, 28, '#fff', 'stroke="#dbeafe"', 14) + t(119, 94, 'Statistik Nasional', 10, INK, 'middle', 600) +
      r(360, 76, 106, 28, '#fff', 'stroke="#dbeafe"', 14) + t(413, 94, 'Info Wilayah', 10, PU, 'middle', 600) +
      r(54, 184, 96, 26, '#fff', 'stroke="#dbeafe"', 13) + t(102, 201, 'Unit Induk', 10, INK, 'middle', 600) +
      r(356, 184, 110, 26, PU, '', 13) + t(411, 201, 'Perbesar Peta', 10, '#fff', 'middle', 600),
    // 4: 4 Pilar Analitik
    () =>
      hdr('4 Pilar Analitik Aset') +
      ['Sebaran Aset', 'Profil Merk', 'Jenis Aset', 'Umur Aset'].map((s, i) =>
        r(40 + i * 110, 64, 102, 26, i === 1 ? PU : '#f4f4fa', '', 13) + t(91 + i * 110, 81, s, 10, i === 1 ? '#fff' : INK, 'middle', 600)
      ).join('') +
      r(40, 104, 210, 120, '#f4f4fa', '', 12) +
      [0, 1, 2, 3].map(i => r(58, 124 + i * 22, 140 - i * 24, 13, i === 0 ? PU : BL, '', 4)).join('') +
      r(270, 104, 210, 120, '#f4f4fa', '', 12) +
      [0, 1, 2, 3].map(i => r(288, 124 + i * 22, 125 - i * 18, 13, '#f97316', '', 4)).join(''),
    // 5: Kategori Lainnya 19 Merk
    () =>
      hdr('Rincian Kategori Lainnya (19 Merk)') +
      ['ABB', 'Siemens', 'Toshiba', 'GE', 'Lainnya (19)'].map((s, i) =>
        t(44, 92 + i * 28, s, 11, INK, 'start', i === 4 ? 700 : 500) +
        r(130, 80 + i * 28, [170, 140, 115, 95, 195][i], 16, i === 4 ? '#f97316' : PU, '', 8)
      ).join('') +
      tag(340, 192, 'Klik 19 Merk', '#f97316'),
    // 6: Detail Merk & Perbandingan
    () =>
      hdr('Detail Merk & Bandingkan') +
      c(120, 148, 48, 'none', `stroke="${GR}" stroke-width="18"`) +
      c(120, 148, 48, 'none', `stroke="${PU}" stroke-width="18" stroke-dasharray="140 300"`) +
      t(120, 152, 'HI', 14, INK, 'middle', 700) +
      r(210, 74, 270, 148, '#f4f4fa', '', 12) +
      t(228, 98, 'Komposisi HI & Umur Operasi', 12, INK, 'start', 600) +
      rows(228, 114, 4, 150, 24),
    // 7: Daftar Unit & Detail Aset
    () =>
      hdr('Daftar Unit, Detail Aset & Export CSV') +
      r(40, 64, 300, 160, '#f4f4fa', '', 12) + rows(56, 82, 5, 150, 28) +
      r(360, 64, 120, 38, PU, '', 10) + t(420, 88, 'Export CSV', 12, '#fff', 'middle', 600) +
      r(360, 116, 120, 108, '#f4f4fa', '', 10) + t(420, 142, 'Decision Support', 10, PU, 'middle', 600) + sk(376, 158, 86) + sk(376, 176, 70) + sk(376, 194, 80)
  ];

  const GROUPS = [
    {
      name: 'Peta & Filter',
      items: [
        { title: 'Tampilan Awal Clean & Peta Nasional', desc: 'Peta Indonesia penuh dengan pill Statistik Nasional (↗) dan titik hub biru yang siap diklik.', artIndex: 1 },
        { title: 'Filter Bar Ringkas & Filter Lainnya', desc: 'Filter utama tersusun 1 baris rapi, sementara filter tegangan hingga Bay tersimpan di panel lipat.', artIndex: 2 },
        { title: 'Overlay Hide & Seek + Perbesar Peta', desc: 'Statistik, Legenda Unit Induk, dan Info Wilayah dapat dilipat agar peta dapat diperbesar dengan leluasa.', artIndex: 3 }
      ]
    },
    {
      name: 'Analitik 4 Pilar',
      items: [
        { title: 'Sebaran Aset, Profil Merk, Jenis & Umur', desc: 'Empat pilar analisis lengkap yang mengikuti scope Unit Induk, UPT, ULTG, GI, maupun Provinsi.', artIndex: 4 },
        { title: 'Kategori Lainnya (19 Merk)', desc: 'Klik baris atau bar Lainnya untuk menelusuri rincian 19 merk minor lengkap dengan metrik HI dan umur.', artIndex: 5 }
      ]
    },
    {
      name: 'Drill-Down Detail',
      items: [
        { title: 'Profil Merk & Bandingkan Merk', desc: 'Evaluasi mendalam tiap merk dengan distribusi HI, sebaran umur, peta GI, dan perbandingan antarmerk.', artIndex: 6 },
        { title: 'Daftar Unit, Detail Aset & Export CSV', desc: 'Telusuri daftar unit hingga riwayat inspeksi, pemeliharaan, Decision Support, dan ekspor ke CSV.', artIndex: 7 }
      ]
    }
  ];

  const P = [{ g: 'Selamat datang', gi: 0, n: '', t: 'Introducing Profil Aset Transmisi', d: 'Analisis kondisi aset transmisi PLN MANTAPS secara menyeluruh dengan Seamless Progressive Drill-Down 6 Level.', a: 0 }];
  GROUPS.forEach((g, gi) => g.items.forEach((f, i) => P.push({ g: g.name, gi: gi + 1, n: `${i + 1} dari ${g.items.length}`, t: f.title, d: f.desc, a: f.artIndex })));

  const SPK = [[6, 12, 22], [88, 10, 16], [10, 70, 12], [92, 64, 20], [50, 4, 12], [30, 90, 14]];
  const spark = s => `<svg width="${s}" height="${s}" viewBox="-12 -12 24 24"><path d="M0-11C1-3 3-1 11 0C3 1 1 3 0 11C-1 3-3 1-11 0C-3-1-1-3 0-11Z" fill="currentColor"/></svg>`;

  let cur = 0;

  function injectStyles() {
    if (document.getElementById('mantaps-intro-styles')) return;
    const style = document.createElement('style');
    style.id = 'mantaps-intro-styles';
    style.textContent = `
      .mantaps-intro-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(13,13,18,.74);backdrop-filter:blur(6px);display:none;place-items:center;padding:24px;font-family:Inter,system-ui,sans-serif;color:#f4f4f8}
      .mantaps-intro-backdrop.is-open{display:grid}
      .mantaps-intro-modal{width:100%;max-width:1040px;height:min(640px,calc(100vh - 48px));min-height:520px;background:#26262d;border-radius:18px;overflow:hidden;display:grid;grid-template-columns:290px minmax(0,1fr);box-shadow:0 30px 80px rgba(0,0,0,.6);border:1px solid #34343e;position:relative}
      .mantaps-intro-side{background:#202026;padding:26px 20px 16px;display:flex;flex-direction:column;border-right:1px solid #34343e;min-height:0}
      .mantaps-intro-brand{font-weight:700;letter-spacing:.14em;font-size:12px;color:#8b6dff;margin:0 0 10px}
      .mantaps-intro-side h1{font-size:21px;line-height:1.25;font-weight:600;margin:0 0 8px;cursor:pointer;color:#f4f4f8}
      .mantaps-intro-tag{margin:0 0 18px;color:#a6a6b5;font-size:12.5px}
      .mantaps-intro-nav{flex:1;overflow-y:auto;min-height:0;margin:0 -6px;padding:0 6px}
      .mantaps-intro-g>button.gh{width:100%;display:flex;justify-content:space-between;align-items:center;min-height:42px;border:0;background:none;text-align:left;color:#f4f4f8;font-weight:600;padding:0 10px;border-radius:8px;cursor:pointer;font-size:13.5px}
      .mantaps-intro-g>button.gh:hover{background:#2c2c35}
      .mantaps-intro-g>button.gh span{color:#a6a6b5;font-weight:400;font-size:12px}
      .mantaps-intro-g .its{display:none;margin:0 0 8px}
      .mantaps-intro-g.open .its{display:block}
      .mantaps-intro-g .its button{display:block;width:100%;text-align:left;border:0;background:none;color:#a6a6b5;padding:8px 12px;min-height:36px;border-radius:8px;font-size:13px;line-height:1.3;cursor:pointer}
      .mantaps-intro-g .its button:hover{background:#2c2c35;color:#f4f4f8}
      .mantaps-intro-g .its button.on{background:#4a4f78;color:#fff}
      .mantaps-intro-main{display:flex;flex-direction:column;min-width:0;min-height:0}
      .mantaps-intro-stage{background:#6d4aff;position:relative;flex:0 0 52%;overflow:hidden;display:grid;place-items:center;background-image:radial-gradient(circle at 20% 15%,#8466ff 0,transparent 55%),radial-gradient(circle at 85% 95%,#4f35d6 0,transparent 55%)}
      .mantaps-intro-stage svg.art{width:min(92%,600px);height:auto;max-height:92%;animation:mantapsIntroIn .4s ease both}
      @keyframes mantapsIntroIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
      .mantaps-intro-sp{position:absolute;color:#fff;animation:mantapsIntroTw 3s ease-in-out infinite;pointer-events:none}
      @keyframes mantapsIntroTw{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}
      .mantaps-intro-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:18px;z-index:3;cursor:pointer}
      .mantaps-intro-x:hover{background:rgba(255,255,255,.3)}
      .mantaps-intro-info{padding:22px 28px 18px;flex:1;display:flex;flex-direction:column;min-height:0}
      .mantaps-intro-lab{font-size:12px;color:#8b6dff;font-weight:600;margin:0 0 6px;letter-spacing:.04em}
      .mantaps-intro-info h2{font-size:20px;font-weight:600;margin:0 0 6px;line-height:1.3;color:#fff}
      .mantaps-intro-info p.d{margin:0;color:#a6a6b5;font-size:14px;max-width:620px;line-height:1.5}
      .mantaps-intro-ctl{margin-top:auto;display:flex;align-items:center;gap:14px;padding-top:12px}
      .mantaps-intro-dots{display:flex;gap:5px;flex:1;flex-wrap:wrap}
      .mantaps-intro-dots button{width:8px;height:8px;border-radius:50%;border:0;background:#4a4a56;padding:0;cursor:pointer}
      .mantaps-intro-dots button.on{background:#8b6dff;width:22px;border-radius:4px}
      .mantaps-intro-pg{color:#a6a6b5;font-size:13px;font-variant-numeric:tabular-nums;min-width:50px;text-align:right}
      .mantaps-intro-b{min-height:38px;padding:0 16px;border-radius:8px;border:1px solid #34343e;background:#2f2f38;color:#f4f4f8;font-weight:500;font-size:13.5px;cursor:pointer}
      .mantaps-intro-b:hover{background:#383843}
      .mantaps-intro-b.p{background:#6d4aff;border-color:#6d4aff;color:#fff}
      .mantaps-intro-b.p:hover{background:#7d5dff}
      .mantaps-intro-b:disabled{opacity:.4;cursor:default}
      .btn-intro-features{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:9999px;border:1px solid #ddd6fe;background:#f5f3ff;color:#5b21b6;font-size:12px;font-weight:700;cursor:pointer;transition:all .15s ease}
      .btn-intro-features:hover{background:#ede9fe;border-color:#c4b5fd}
      @media(max-width:820px){.mantaps-intro-backdrop{padding:10px;place-items:start center}.mantaps-intro-modal{grid-template-columns:1fr;height:auto;min-height:0}.mantaps-intro-side{max-height:240px;border-right:0;border-bottom:1px solid #34343e;padding:18px 14px 8px}.mantaps-intro-stage{flex:none;height:260px}.mantaps-intro-info{min-height:220px}}
    `;
    document.head.appendChild(style);
  }

  function buildDOM() {
    if (document.getElementById('mantapsIntroBackdrop')) return;
    const backdrop = document.createElement('div');
    backdrop.id = 'mantapsIntroBackdrop';
    backdrop.className = 'mantaps-intro-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Fitur baru MANTAPS Profil Aset');
    backdrop.innerHTML = `
      <div class="mantaps-intro-modal">
        <aside class="mantaps-intro-side">
          <div class="mantaps-intro-brand">MANTAPS · PROFIL ASET</div>
          <h1 id="introHd" tabindex="0">Introducing New Features</h1>
          <p class="mantaps-intro-tag">Smarter Monitoring, Better Insights, Stronger Asset Management.</p>
          <nav class="mantaps-intro-nav" id="introNav" aria-label="Navigasi fitur"></nav>
        </aside>
        <section class="mantaps-intro-main">
          <div class="mantaps-intro-stage" id="introStage">
            <button type="button" class="mantaps-intro-x" id="introClose" aria-label="Tutup">&#10005;</button>
            <div id="introArt" style="width:100%;display:grid;place-items:center;"></div>
          </div>
          <div class="mantaps-intro-info">
            <div class="mantaps-intro-lab" id="introLab"></div>
            <h2 id="introTi"></h2>
            <p class="d" id="introDs"></p>
            <div class="mantaps-intro-ctl">
              <button type="button" class="mantaps-intro-b" id="introPv">Previous</button>
              <div class="mantaps-intro-dots" id="introDt"></div>
              <span class="mantaps-intro-pg" id="introPn"></span>
              <button type="button" class="mantaps-intro-b p" id="introNx">Next</button>
            </div>
          </div>
        </section>
      </div>
    `;
    document.body.appendChild(backdrop);

    const stage = document.getElementById('introStage');
    SPK.forEach(p => {
      const e = document.createElement('div');
      e.className = 'mantaps-intro-sp';
      e.style.cssText = `left:${p[0]}%;top:${p[1]}%;animation-delay:${(p[0] % 5) * 0.4}s`;
      e.innerHTML = spark(p[2]);
      e.setAttribute('aria-hidden', 'true');
      stage.appendChild(e);
    });

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeIntroducingModal();
    });
    document.getElementById('introPv').onclick = () => go(cur - 1);
    document.getElementById('introNx').onclick = () => (cur === P.length - 1 ? closeIntroducingModal() : go(cur + 1));
    document.getElementById('introHd').onclick = () => go(0);
    document.getElementById('introClose').onclick = closeIntroducingModal;

    document.addEventListener('keydown', (e) => {
      if (!backdrop.classList.contains('is-open')) return;
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
      if (e.key === 'Escape') closeIntroducingModal();
    });
  }

  function render() {
    const p = P[cur];
    document.getElementById('introArt').innerHTML = `<svg class="art" viewBox="0 0 520 260" role="img" aria-label="Ilustrasi: ${p.t}"><defs><marker id="ar" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="${PU}"/></marker></defs><g>${ART[p.a]()}</g></svg>`;
    document.getElementById('introLab').textContent = cur ? `${p.g.toUpperCase()}  ·  ${p.n}` : 'MANTAPS · PROFIL ASET';
    document.getElementById('introTi').textContent = p.t;
    document.getElementById('introDs').textContent = p.d;
    document.getElementById('introPn').textContent = `${cur + 1} / ${P.length}`;
    document.getElementById('introPv').disabled = cur === 0;
    document.getElementById('introNx').textContent = cur === P.length - 1 ? 'Selesai' : 'Next';
    document.getElementById('introDt').innerHTML = P.map((_, i) => `<button type="button" class="${i === cur ? 'on' : ''}" onclick="window.__introGo(${i})" aria-label="Halaman ${i + 1}"></button>`).join('');
    document.getElementById('introNav').innerHTML = GROUPS.map((g, gi) => {
      const base = 1 + GROUPS.slice(0, gi).reduce((a, x) => a + x.items.length, 0);
      return `<div class="mantaps-intro-g ${p.gi === gi + 1 ? 'open' : ''}"><button type="button" class="gh" onclick="window.__introTg(${gi})" aria-expanded="${p.gi === gi + 1}">${g.name}<span>${g.items.length}</span></button><div class="its">${g.items.map((f, i) => {
        const idx = base + i;
        return `<button type="button" class="${idx === cur ? 'on' : ''}" onclick="window.__introGo(${idx})">${f.title}</button>`;
      }).join('')}</div></div>`;
    }).join('');
  }

  function go(i) {
    cur = Math.max(0, Math.min(P.length - 1, i));
    render();
  }

  function tg(gi) {
    const first = 1 + GROUPS.slice(0, gi).reduce((a, x) => a + x.items.length, 0);
    go(P[cur].gi === gi + 1 ? cur : first);
  }

  function openIntroducingModal() {
    injectStyles();
    buildDOM();
    cur = 0;
    render();
    document.getElementById('mantapsIntroBackdrop').classList.add('is-open');
  }

  function closeIntroducingModal() {
    const el = document.getElementById('mantapsIntroBackdrop');
    if (el) el.classList.remove('is-open');
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch (_) {}
  }

  window.__introGo = go;
  window.__introTg = tg;
  window.openIntroducingModal = openIntroducingModal;
  window.closeIntroducingModal = closeIntroducingModal;

  document.addEventListener('DOMContentLoaded', () => {
    injectStyles();
    buildDOM();
    let seen = false;
    try { seen = localStorage.getItem(STORAGE_KEY) === '1'; } catch (_) {}
    if (!seen) openIntroducingModal();
  });
})();

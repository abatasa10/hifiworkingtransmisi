/**
 * MANTAPS · Introducing New Features Modal (Real App Captures)
 * Tailored for: Profil Aset Transmisi (Full Progressive Drill-Down)
 */
(function () {
  const STORAGE_KEY = 'mantaps_intro_profil_merk_v1';

  const GROUPS = [
    {
      name: 'Peta & Filter',
      items: [
        { title: 'Tampilan Awal Clean & Peta Nasional', desc: 'Peta Indonesia penuh dengan pill Statistik Nasional (↗) dan titik hub biru yang siap diklik.', image: 'assets/intro/1-clean.jpg' },
        { title: 'Filter Bar Ringkas & Filter Lainnya', desc: 'Filter utama tersusun 1 baris rapi, sementara filter tegangan hingga Bay tersimpan di panel lipat.', image: 'assets/intro/2-filter.jpg' },
        { title: 'Overlay Hide & Seek + Perbesar Peta', desc: 'Statistik, Legenda Unit Induk, dan Info Wilayah dapat dilipat agar peta dapat diperbesar dengan leluasa.', image: 'assets/intro/3-hide-seek.jpg' }
      ]
    },
    {
      name: 'Analitik 4 Pilar',
      items: [
        { title: 'Sebaran Aset, Profil Merk, Jenis & Umur', desc: 'Empat pilar analisis lengkap yang mengikuti scope Unit Induk, UPT, ULTG, GI, maupun Provinsi.', image: 'assets/intro/4-pillars.jpg' },
        { title: 'Kategori Lainnya (19 Merk)', desc: 'Klik baris atau bar Lainnya untuk menelusuri rincian 19 merk minor lengkap dengan metrik HI dan umur.', image: 'assets/intro/5-lainnya.jpg' }
      ]
    },
    {
      name: 'Drill-Down Detail',
      items: [
        { title: 'Profil Merk & Bandingkan Merk', desc: 'Evaluasi mendalam tiap merk dengan distribusi HI, sebaran umur, peta GI, dan perbandingan antarmerk.', image: 'assets/intro/6-detail-merk.jpg' },
        { title: 'Daftar Unit, Detail Aset & Export CSV', desc: 'Telusuri daftar unit hingga riwayat inspeksi, pemeliharaan, Decision Support, dan ekspor ke CSV.', image: 'assets/intro/7-daftar-unit.jpg' }
      ]
    }
  ];

  const P = [{ g: 'Selamat datang', gi: 0, n: '', t: 'Introducing Profil Aset Transmisi', d: 'Analisis kondisi aset transmisi PLN MANTAPS secara menyeluruh dengan Seamless Progressive Drill-Down 6 Level.', image: 'assets/intro/0-welcome.jpg' }];
  GROUPS.forEach((g, gi) => g.items.forEach((f, i) => P.push({ g: g.name, gi: gi + 1, n: `${i + 1} dari ${g.items.length}`, t: f.title, d: f.desc, image: f.image })));

  const SPK = [[5, 10, 18], [92, 12, 14], [8, 78, 12], [93, 74, 16]];
  const spark = s => `<svg width="${s}" height="${s}" viewBox="-12 -12 24 24"><path d="M0-11C1-3 3-1 11 0C3 1 1 3 0 11C-1 3-3 1-11 0C-3-1-1-3 0-11Z" fill="currentColor"/></svg>`;

  let cur = 0;

  function injectStyles() {
    if (document.getElementById('mantaps-intro-styles')) return;
    const style = document.createElement('style');
    style.id = 'mantaps-intro-styles';
    style.textContent = `
      .mantaps-intro-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(13,13,18,.74);backdrop-filter:blur(6px);display:none;place-items:center;padding:24px;font-family:Inter,system-ui,sans-serif;color:#f4f4f8}
      .mantaps-intro-backdrop.is-open{display:grid}
      .mantaps-intro-modal{width:100%;max-width:1060px;height:min(660px,calc(100vh - 48px));min-height:540px;background:#26262d;border-radius:18px;overflow:hidden;display:grid;grid-template-columns:290px minmax(0,1fr);box-shadow:0 30px 80px rgba(0,0,0,.6);border:1px solid #34343e;position:relative}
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
      .mantaps-intro-stage{background:#6d4aff;position:relative;flex:0 0 58%;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:22px 26px;background-image:radial-gradient(circle at 20% 15%,#8466ff 0,transparent 55%),radial-gradient(circle at 85% 95%,#4f35d6 0,transparent 55%)}
      .mantaps-intro-frame{position:relative;z-index:2;width:100%;max-width:660px;border-radius:12px;overflow:hidden;box-shadow:0 20px 50px rgba(13,13,18,.45);border:1px solid rgba(255,255,255,.25);background:#fff;animation:mantapsIntroIn .35s ease both}
      .mantaps-intro-frame img{width:100%;height:auto;max-height:310px;object-fit:cover;object-position:top;display:block}
      @keyframes mantapsIntroIn{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
      .mantaps-intro-sp{position:absolute;color:#fff;animation:mantapsIntroTw 3s ease-in-out infinite;pointer-events:none}
      @keyframes mantapsIntroTw{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}
      .mantaps-intro-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.3);color:#fff;font-size:18px;z-index:3;cursor:pointer}
      .mantaps-intro-x:hover{background:rgba(0,0,0,.45)}
      .mantaps-intro-info{padding:20px 28px 18px;flex:1;display:flex;flex-direction:column;min-height:0}
      .mantaps-intro-lab{font-size:12px;color:#8b6dff;font-weight:600;margin:0 0 6px;letter-spacing:.04em}
      .mantaps-intro-info h2{font-size:20px;font-weight:600;margin:0 0 6px;line-height:1.3;color:#fff}
      .mantaps-intro-info p.d{margin:0;color:#a6a6b5;font-size:14px;max-width:640px;line-height:1.5}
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
      @media(max-width:820px){.mantaps-intro-backdrop{padding:10px;place-items:start center}.mantaps-intro-modal{grid-template-columns:1fr;height:auto;min-height:0}.mantaps-intro-side{max-height:240px;border-right:0;border-bottom:1px solid #34343e;padding:18px 14px 8px}.mantaps-intro-stage{flex:none;height:250px;padding:14px}.mantaps-intro-info{min-height:210px}}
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
          <p className="mantaps-intro-tag" class="mantaps-intro-tag">Smarter Monitoring, Better Insights, Stronger Asset Management.</p>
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
    document.getElementById('introArt').innerHTML = `<div class="mantaps-intro-frame"><img src="${p.image}" alt="${p.t}"></div>`;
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

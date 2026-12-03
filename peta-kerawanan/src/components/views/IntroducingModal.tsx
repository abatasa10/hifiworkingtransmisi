import React, { useEffect, useState } from 'react';

interface FeatureSlide {
  group: string;
  groupIndex: number;
  countLabel: string;
  title: string;
  desc: string;
  artIndex: number;
}

interface FeatureGroup {
  name: string;
  items: { title: string; desc: string; artIndex: number }[];
}

interface IntroducingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INK = '#1b1b26';
const PU = '#6d4aff';
const BL = '#3b82f6';
const GR = '#e7e7ef';
const MD = '#9a9ab0';
const RK = ['#4fae5a', '#9ccf5e', '#f2e84a', '#f2c140', '#e8372a'];

const r = (x: number, y: number, w: number, h: number, f: string, o = '', rx = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
const c = (x: number, y: number, R: number, f: string, o = '') =>
  `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${o}/>`;
const t = (x: number, y: number, s: string, sz = 12, f = INK, a = 'start', w = 500) =>
  `<text x="${x}" y="${y}" font-size="${sz}" font-weight="${w}" fill="${f}" text-anchor="${a}">${s}</text>`;
const l = (x1: number, y1: number, x2: number, y2: number, s = MD, w = 2, o = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const sk = (x: number, y: number, w: number, f = GR) => r(x, y, w, 8, f, '', 4);
const card = r(20, 14, 480, 232, '#fff', '', 16);
const tag = (x: number, y: number, s: string, f = PU) =>
  r(x, y, 8 + s.length * 6.4, 18, f, '', 9) + t(x + 4 + s.length * 3.2, y + 13, s, 11, '#fff', 'middle', 600);
const hdr = (s: string) =>
  card + r(20, 14, 480, 34, '#f4f4fa', '', 16) + r(20, 34, 480, 14, '#f4f4fa', '', 0) +
  c(40, 31, 4, '#ff6b6b') + c(54, 31, 4, '#ffc857') + c(68, 31, 4, '#5ad17a') + t(260, 35, s, 12, MD, 'middle');
const rows = (x: number, y: number, n: number, w: number, g = 24) =>
  Array.from({ length: n }, (_, i) => sk(x, y + i * g, w - (i % 3) * 30) + sk(x + w + 14, y + i * g, 50, i === 2 ? '#cfc4ff' : GR)).join('');
const mat = (x: number, y: number, s: number) => {
  let o = '';
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const k = Math.min(4, Math.floor((i + (4 - j)) / 1.8));
      o += r(x + i * s, y + j * s, s - 2, s - 2, RK[k], '', 3);
    }
  }
  return o;
};

const ARTBOARDS: (() => string)[] = [
  // 0: Welcome Peta Risiko
  () =>
    hdr('MANTAPS · Peta Risiko') +
    t(40, 78, 'Peta Risiko 2026', 20, PU, 'start', 700) +
    t(40, 98, 'Monitoring Sistem & Kerawanan Transmisi JAMALI', 11, MD) +
    [0, 1, 2].map(i => r(40 + i * 150, 116, 140, 110, '#f4f4fa', '', 10)).join('') +
    [[70, 150], [100, 170], [130, 145], [90, 196], [120, 205], [60, 190]].map((p, i) => c(p[0], p[1] + 6, 5, RK[i % 5])).join('') +
    mat(210, 126, 16) +
    [0, 1, 2, 3, 4].map(i => r(366 + i * 17, 214 - (i % 2 ? 20 : 50) - i * 8, 12, 20 + (i % 2 ? 20 : 50) + i * 8, i === 4 ? PU : '#cfc4ff', '', 3)).join('') +
    tag(430, 60, 'NEW'),
  // 1: Peta Kerawanan Nasional & JAMALI
  () =>
    hdr('Peta Sistem Kerawanan') +
    `<g fill="none" stroke="#e6e3fa" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"><polyline points="80,92 170,82 262,100"/><polyline points="170,84 164,150 158,214"/><polyline points="164,150 232,170 262,212"/></g>` +
    [[100, 92, 0], [136, 86, 1], [176, 84, 3], [222, 94, 4], [166, 128, 2], [162, 170, 0], [204, 172, 1], [236, 176, 2], [160, 206, 0], [196, 98, 1]]
      .map(p => c(p[0], p[1], 7, RK[p[2]], 'stroke="#fff" stroke-width="2"')).join('') +
    c(222, 94, 15, 'none', 'stroke="#e8372a" stroke-width="2"') +
    r(238, 56, 98, 26, '#1b1b26', '', 8) +
    t(287, 73, 'Area berisiko', 11, '#fff', 'middle') +
    t(372, 84, 'Tingkat kerawanan', 11, MD) +
    [['Tinggi', 4], ['Sedang', 2], ['Rendah', 0]]
      .map((p, i) => r(372, 96 + (i as number) * 30, 100, 22, '#f4f4fa', '', 11) + c(386, 107 + (i as number) * 30, 5, RK[p[1] as number]) + t(398, 111 + (i as number) * 30, p[0] as string, 11)).join(''),
  // 2: Hierarki UP2B & Subsistem
  () =>
    hdr('Hierarki Sistem · UP2B & Subsistem') +
    r(200, 60, 120, 30, PU, '', 10) + t(260, 80, 'Sistem JAMALI', 12, '#fff', 'middle', 600) +
    [110, 410].map(x => l(260, 90, x, 120, MD, 2) + r(x - 50, 120, 100, 30, BL, '', 10) + t(x, 140, 'UP2B / P2B', 12, '#fff', 'middle', 600)).join('') +
    [[60, 110], [160, 110], [360, 410], [460, 410]].map(p => l(p[1], 150, p[0], 184, MD, 2)).join('') +
    [60, 160, 360, 460].map(x => r(x - 40, 184, 80, 30, '#e6dfff', '', 10) + t(x, 204, 'Subsistem', 11, PU, 'middle', 600)).join('') +
    tag(40, 56, 'Drill-Down'),
  // 3: Matriks Kerawanan
  () =>
    hdr('Matriks Kerawanan Sistem') +
    mat(44, 64, 30) +
    l(44, 222, 194, 222, PU, 3) + t(44, 238, 'Dampak / Beban', 10, MD) +
    l(36, 214, 36, 64, MD, 2) +
    [['Risiko Kritis (7)', 1], ['Kerawanan Subsistem', 1], ['Tier Gardu', 0], ['Prioritas Mitigasi', 1]].map((p, i) =>
      r(236, 66 + i * 36, 175, 28, p[1] ? '#efeaff' : '#f4f4fa', '', 14) +
      t(252, 85 + i * 36, p[0] as string, 12, p[1] ? PU : INK, 'start', p[1] ? 600 : 500) +
      (p[1] ? tag(420, 70 + i * 36, 'Aktif') : '')
    ).join(''),
  // 4: SLD 500 kV & Subsistem
  () =>
    hdr('Single Line Diagram (SLD)') +
    r(40, 64, 210, 160, '#f4f4fa', '', 12) + t(54, 86, 'SLD Grid 500 kV', 12, INK, 'start', 600) +
    l(64, 120, 226, 120, PU, 4) +
    [85, 145, 205].map(x => l(x, 120, x, 160, BL, 2) + c(x, 168, 9, '#fff', `stroke="${PU}" stroke-width="2.5"`) + c(x, 184, 9, '#fff', `stroke="${BL}" stroke-width="2.5"`)).join('') +
    `<path d="M250 150 C270 150 270 150 290 150" fill="none" stroke="${PU}" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#ar)"/>` +
    r(290, 64, 190, 160, '#f4f4fa', '', 12) + t(304, 86, 'Status Bay & IBT', 12, INK, 'start', 600) +
    rows(304, 106, 4, 95, 24),
  // 5: Daftar IBT & Aset Kritis
  () =>
    hdr('Daftar IBT & Aset Kritis') +
    r(40, 62, 440, 34, '#f4f4fa', '', 10) + t(54, 84, 'Monitoring Interbus Transformer', 12, INK, 'start', 600) +
    tag(390, 70, 'IBT 500/150', RK[4]) +
    ['Gardu Induk', 'Kapasitas MVA', 'Status Beban', 'Tingkat Risiko'].map((s, i) =>
      t(54 + (i % 2) * 230, 122 + Math.floor(i / 2) * 46, s, 11, MD) + sk(54 + (i % 2) * 230, 130 + Math.floor(i / 2) * 46, 130)
    ).join('') +
    r(34, 106, 452, 104, 'none', `stroke="${PU}" stroke-width="2" stroke-dasharray="6 5"`, 12) +
    tag(40, 222, 'Terhubung ke SLD'),
  // 6: Laporan & SLD Server Mode
  () =>
    hdr('Laporan & SLD Server Mode') +
    r(40, 64, 300, 160, '#f4f4fa', '', 12) + rows(56, 82, 5, 150, 28) +
    r(360, 64, 120, 38, PU, '', 10) + t(420, 88, 'Export', 13, '#fff', 'middle', 600) +
    `<path d="M372 78 v12 m-5-5 l5 5 5-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    [0, 1].map(i => r(372 + i * 54, 130, 42, 56, '#fff', `stroke="${i ? BL : PU}" stroke-width="2.5"`, 6) + r(380 + i * 54, 144, 26, 5, i ? BL : PU, '', 2) + r(380 + i * 54, 156, 20, 5, GR, '', 2) + r(380 + i * 54, 168, 24, 5, GR, '', 2)).join('') +
    l(340, 158, 368, 158, PU, 2.5, 'stroke-dasharray="4 4"')
];

const GROUPS: FeatureGroup[] = [
  {
    name: 'Peta & Hierarki',
    items: [
      {
        title: 'Peta Kerawanan Nasional & JAMALI',
        desc: 'Visualisasi geografis titik kerawanan sistem transmisi (Tinggi, Sedang, Rendah) untuk identifikasi cepat area prioritas.',
        artIndex: 1
      },
      {
        title: 'Drill-Down UP2B & Subsistem',
        desc: 'Telusuri sistem kelistrikan secara berjenjang dari Peta Nasional → Sistem JAMALI → UP2B/P2B → Subsistem & Gardu Induk.',
        artIndex: 2
      },
      {
        title: 'Matriks Kerawanan Sistem',
        desc: 'Ringkasan 7 risiko utama sistem dan subsistem yang dapat diklik untuk langsung menyorot titik terdampak pada SLD.',
        artIndex: 3
      }
    ]
  },
  {
    name: 'SLD & Monitoring',
    items: [
      {
        title: 'SLD 500 kV & Subsistem Interaktif',
        desc: 'Single Line Diagram interaktif dengan informasi busbar, bay penghantar, dan status operasi secara real-time.',
        artIndex: 4
      },
      {
        title: 'Daftar IBT & Aset Kritis',
        desc: 'Pemantauan Interbus Transformer (IBT) 500/150 kV beserta keterkaitannya dengan subsistem rawan.',
        artIndex: 5
      },
      {
        title: 'Laporan & Upload SLD Server Mode',
        desc: 'Rekapitulasi laporan kerawanan sistem dan integrasi SLD Server Mode untuk pengelolaan skema jaringan.',
        artIndex: 6
      }
    ]
  }
];

const SLIDES: FeatureSlide[] = [
  {
    group: 'Selamat datang',
    groupIndex: 0,
    countLabel: '',
    title: 'Introducing Peta Risiko MANTAPS',
    desc: 'Pemantauan kerawanan sistem tenaga listrik 500 kV & 150 kV berbasis Buku Kerawanan 2026 dengan drill-down interaktif.',
    artIndex: 0
  }
];

GROUPS.forEach((g, gi) => {
  g.items.forEach((item, idx) => {
    SLIDES.push({
      group: g.name,
      groupIndex: gi + 1,
      countLabel: `${idx + 1} dari ${g.items.length}`,
      title: item.title,
      desc: item.desc,
      artIndex: item.artIndex
    });
  });
});

const SPARKLES = [
  [6, 12, 22],
  [88, 10, 16],
  [10, 70, 12],
  [92, 64, 20],
  [50, 4, 12],
  [30, 90, 14]
];

export const IntroducingModal: React.FC<IntroducingModalProps> = ({ isOpen, onClose }) => {
  const [cur, setCur] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setCur(prev => Math.min(SLIDES.length - 1, prev + 1));
      if (e.key === 'ArrowLeft') setCur(prev => Math.max(0, prev - 1));
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const slide = SLIDES[cur];

  const handleGroupClick = (gi: number) => {
    const firstIdx = 1 + GROUPS.slice(0, gi).reduce((acc, g) => acc + g.items.length, 0);
    setCur(slide.groupIndex === gi + 1 ? cur : firstIdx);
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#0d0d12]/75 backdrop-blur-xs select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Fitur baru Peta Risiko MANTAPS"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[1040px] h-[min(640px,calc(100vh-48px))] min-h-[520px] bg-[#26262d] text-[#f4f4f8] rounded-[18px] overflow-hidden grid grid-cols-1 md:grid-cols-[290px_minmax(0,1fr)] shadow-[0_30px_80px_rgba(0,0,0,0.6)] border border-[#34343e] relative"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
      >
        {/* Sidebar */}
        <aside className="bg-[#202026] px-5 pt-7 pb-4 flex flex-col border-b md:border-b-0 md:border-r border-[#34343e] min-h-0 max-h-[260px] md:max-h-none">
          <div className="font-bold tracking-[0.14em] text-[12px] text-[#8b6dff] mb-2.5">MANTAPS · PETA RISIKO</div>
          <h1
            className="text-[21px] leading-[1.25] font-semibold m-0 mb-2 cursor-pointer hover:text-white"
            onClick={() => setCur(0)}
          >
            Introducing New Features
          </h1>
          <p className="m-0 mb-4 text-[#a6a6b5] text-[12.5px]">
            Smarter Monitoring, Better Insights, Stronger Grid Resilience.
          </p>

          <nav className="flex-1 overflow-y-auto min-h-0 -mx-1.5 px-1.5" aria-label="Navigasi fitur">
            {GROUPS.map((g, gi) => {
              const isOpenGroup = slide.groupIndex === gi + 1;
              const baseIdx = 1 + GROUPS.slice(0, gi).reduce((acc, grp) => acc + grp.items.length, 0);
              return (
                <div key={g.name} className="mb-1">
                  <button
                    type="button"
                    onClick={() => handleGroupClick(gi)}
                    aria-expanded={isOpenGroup}
                    className="w-full flex justify-between items-center min-h-[40px] border-0 bg-transparent text-left text-[#f4f4f8] font-semibold px-2.5 rounded-lg hover:bg-[#2c2c35] cursor-pointer"
                  >
                    <span>{g.name}</span>
                    <span className="text-[#a6a6b5] font-normal text-xs">{g.items.length}</span>
                  </button>
                  {isOpenGroup && (
                    <div className="mb-2">
                      {g.items.map((item, idx) => {
                        const slideIdx = baseIdx + idx;
                        const active = slideIdx === cur;
                        return (
                          <button
                            key={item.title}
                            type="button"
                            onClick={() => setCur(slideIdx)}
                            className={`block w-full text-left border-0 px-3 py-2 rounded-lg text-[13px] leading-[1.3] cursor-pointer ${
                              active
                                ? 'bg-[#4a4f78] text-white'
                                : 'bg-transparent text-[#a6a6b5] hover:bg-[#2c2c35] hover:text-[#f4f4f8]'
                            }`}
                          >
                            {item.title}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <section className="flex flex-col min-w-0 min-h-0">
          <div
            className="relative flex-[0_0_52%] overflow-hidden grid place-items-center"
            style={{
              backgroundColor: PU,
              backgroundImage:
                'radial-gradient(circle at 20% 15%, #8466ff 0, transparent 55%), radial-gradient(circle at 85% 95%, #4f35d6 0, transparent 55%)'
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="absolute top-3 right-3 w-9 h-9 rounded-full border-0 bg-white/20 hover:bg-white/30 text-white text-base z-10 cursor-pointer flex items-center justify-center"
            >
              &#10005;
            </button>

            {SPARKLES.map((sp, i) => (
              <div
                key={i}
                aria-hidden="true"
                className="absolute text-white animate-pulse pointer-events-none"
                style={{ left: `${sp[0]}%`, top: `${sp[1]}%`, opacity: 0.75 }}
              >
                <svg width={sp[2]} height={sp[2]} viewBox="-12 -12 24 24">
                  <path d="M0-11C1-3 3-1 11 0C3 1 1 3 0 11C-1 3-3 1-11 0C-3-1-1-3 0-11Z" fill="currentColor" />
                </svg>
              </div>
            ))}

            <div
              className="w-[min(92%,600px)] max-h-[92%] flex items-center justify-center"
              dangerouslySetInnerHTML={{
                __html: `<svg viewBox="0 0 520 260" class="w-full h-auto" role="img" aria-label="Ilustrasi: ${slide.title}">
                  <defs><marker id="ar" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="${PU}"/></marker></defs>
                  <g>${ARTBOARDS[slide.artIndex]()}</g>
                </svg>`
              }}
            />
          </div>

          <div className="px-7 pt-5 pb-4 flex-1 flex flex-col min-h-0">
            <div className="text-xs text-[#8b6dff] font-semibold mb-1.5 tracking-[0.04em]">
              {cur ? `${slide.group.toUpperCase()}  ·  ${slide.countLabel}` : 'MANTAPS · PETA RISIKO'}
            </div>
            <h2 className="text-[20px] font-semibold m-0 mb-1.5 leading-[1.3] text-white">{slide.title}</h2>
            <p className="m-0 text-[#a6a6b5] text-[14px] max-w-[620px] leading-relaxed">{slide.desc}</p>

            <div className="mt-auto flex items-center gap-3.5 pt-3">
              <button
                type="button"
                disabled={cur === 0}
                onClick={() => setCur(prev => Math.max(0, prev - 1))}
                className="min-h-[38px] px-4 rounded-lg border border-[#34343e] bg-[#2f2f38] hover:bg-[#383843] disabled:opacity-40 disabled:cursor-default text-sm font-medium cursor-pointer"
              >
                Previous
              </button>
              <div className="flex gap-1.5 flex-1 flex-wrap">
                {SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Halaman ${idx + 1}`}
                    onClick={() => setCur(idx)}
                    className={`h-2 rounded-full border-0 p-0 cursor-pointer transition-all ${
                      idx === cur ? 'w-5.5 bg-[#8b6dff]' : 'w-2 bg-[#4a4a56]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[#a6a6b5] text-[13px] tabular-nums min-w-[50px] text-right">
                {cur + 1} / {SLIDES.length}
              </span>
              <button
                type="button"
                onClick={() => (cur === SLIDES.length - 1 ? onClose() : setCur(prev => prev + 1))}
                className="min-h-[38px] px-4 rounded-lg border border-[#6d4aff] bg-[#6d4aff] hover:bg-[#7d5dff] text-white text-sm font-medium cursor-pointer"
              >
                {cur === SLIDES.length - 1 ? 'Selesai' : 'Next'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

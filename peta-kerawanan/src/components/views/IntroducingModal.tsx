import React, { useEffect, useState } from 'react';

interface FeatureSlide {
  group: string;
  groupIndex: number;
  countLabel: string;
  title: string;
  desc: string;
  image: string;
}

interface FeatureGroup {
  name: string;
  items: { title: string; desc: string; image: string }[];
}

interface IntroducingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GROUPS: FeatureGroup[] = [
  {
    name: 'Peta & Hierarki',
    items: [
      {
        title: 'Peta Kerawanan Nasional & JAMALI',
        desc: 'Visualisasi geografis titik kerawanan sistem transmisi (Tinggi, Sedang, Rendah) untuk identifikasi cepat area prioritas.',
        image: './intro/1-jamali.jpg'
      },
      {
        title: 'Drill-Down UP2B & Subsistem',
        desc: 'Telusuri sistem kelistrikan secara berjenjang dari Peta Nasional → Sistem JAMALI → UP2B/P2B → Subsistem & Gardu Induk.',
        image: './intro/2-upb.jpg'
      },
      {
        title: 'Matriks Kerawanan Sistem',
        desc: 'Ringkasan 7 risiko utama sistem dan subsistem yang dapat diklik untuk langsung menyorot titik terdampak pada SLD.',
        image: './intro/3-matriks.jpg'
      }
    ]
  },
  {
    name: 'SLD & Monitoring',
    items: [
      {
        title: 'SLD 500 kV & Subsistem Interaktif',
        desc: 'Single Line Diagram interaktif dengan informasi busbar, bay penghantar, dan status operasi secara real-time.',
        image: './intro/4-sld.jpg'
      },
      {
        title: 'Daftar IBT & Aset Kritis',
        desc: 'Pemantauan Interbus Transformer (IBT) 500/150 kV beserta keterkaitannya dengan subsistem rawan.',
        image: './intro/5-ibt.jpg'
      },
      {
        title: 'Laporan & Upload SLD Server Mode',
        desc: 'Rekapitulasi laporan kerawanan sistem dan integrasi SLD Server Mode untuk pengelolaan skema jaringan.',
        image: './intro/6-report.jpg'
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
    image: './intro/0-welcome.jpg'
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
      image: item.image
    });
  });
});

const SPARKLES = [
  [5, 10, 18],
  [92, 12, 14],
  [8, 78, 12],
  [93, 74, 16]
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
        className="w-full max-w-[1060px] h-[min(660px,calc(100vh-48px))] min-h-[540px] bg-[#26262d] text-[#f4f4f8] rounded-[18px] overflow-hidden grid grid-cols-1 md:grid-cols-[290px_minmax(0,1fr)] shadow-[0_30px_80px_rgba(0,0,0,0.6)] border border-[#34343e] relative"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
      >
        {/* Sidebar */}
        <aside className="bg-[#202026] px-5 pt-7 pb-4 flex flex-col border-b md:border-b-0 md:border-r border-[#34343e] min-h-0 max-h-[250px] md:max-h-none">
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
            className="relative flex-[0_0_58%] overflow-hidden flex items-center justify-center p-5 sm:p-6"
            style={{
              backgroundColor: '#6d4aff',
              backgroundImage:
                'radial-gradient(circle at 20% 15%, #8466ff 0, transparent 55%), radial-gradient(circle at 85% 95%, #4f35d6 0, transparent 55%)'
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="absolute top-3 right-3 w-9 h-9 rounded-full border-0 bg-black/30 hover:bg-black/45 text-white text-base z-10 cursor-pointer flex items-center justify-center"
            >
              &#10005;
            </button>

            {SPARKLES.map((sp, i) => (
              <div
                key={i}
                aria-hidden="true"
                className="absolute text-white animate-pulse pointer-events-none"
                style={{ left: `${sp[0]}%`, top: `${sp[1]}%`, opacity: 0.7 }}
              >
                <svg width={sp[2]} height={sp[2]} viewBox="-12 -12 24 24">
                  <path d="M0-11C1-3 3-1 11 0C3 1 1 3 0 11C-1 3-3 1-11 0C-3-1-1-3 0-11Z" fill="currentColor" />
                </svg>
              </div>
            ))}

            <div className="relative z-[2] w-full max-w-[660px] max-h-full rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(13,13,18,0.45)] border border-white/25 bg-white">
              <img
                key={slide.image}
                src={slide.image}
                alt={slide.title}
                className="w-full h-auto max-h-[310px] object-cover object-top block"
              />
            </div>
          </div>

          <div className="px-7 pt-5 pb-4 flex-1 flex flex-col min-h-0">
            <div className="text-xs text-[#8b6dff] font-semibold mb-1.5 tracking-[0.04em]">
              {cur ? `${slide.group.toUpperCase()}  ·  ${slide.countLabel}` : 'MANTAPS · PETA RISIKO'}
            </div>
            <h2 className="text-[20px] font-semibold m-0 mb-1.5 leading-[1.3] text-white">{slide.title}</h2>
            <p className="m-0 text-[#a6a6b5] text-[14px] max-w-[640px] leading-relaxed">{slide.desc}</p>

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

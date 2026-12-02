# Profil Merk Aset Transmisi — MVP 1 (Dashboard MANTAPS PLN)

Versi **MVP 1** dari modul **Profil Merk Aset Transmisi** yang berfokus pada analisis merk/pabrikan peralatan transmisi dengan tampilan awal yang bersih (*clean initial view*) berkaca dari aplikasi MANTAPS eksisting.

## 🎯 Ruang Lingkup MVP 1

1. **Tampilan Awal Clean (Peta Nasional)**
   - Peta Indonesia penuh dengan floating pill **Statistik Nasional Sistem Transmisi** (`↗`) dan titik-titik hub biru bersih.
   - Klik `↗` atau salah satu titik biru di peta untuk masuk ke mode analitik interaktif.

2. **Mode Analitik — Fokus Profil Merk**
   - Filter bar ringkas 1 baris (Pencarian, Jenis Aset, Merk, AHI, Unit Induk, panel lipat *Filter Lainnya*, dan Reset).
   - Overlay peta *Hide & Seek* (Statistik Nasional, Legenda Unit Induk, Kartu Info Wilayah) serta tombol **Perbesar Peta / Perkecil Peta**.
   - Panel **Profil Merk** langsung ditampilkan di bawah peta:
     - Komposisi populasi per merk (5 merk utama + grup *Lainnya*).
     - Prioritas perbaikan (Unit HI 4–5 per merk).
     - Tabel rincian merk (baris *Lainnya* dapat diklik untuk membuka daftar 19 merk minor).

3. **Detail Merk (4 Fokus Utama)**
   Klik merk mana pun untuk membuka halaman detail merk dengan 4 bagian utama:
   - **Ringkasan** (KPI, distribusi Health Index, dan tren HI 2021–2026)
   - **Sebaran Lokasi** (Peta GIS Gardu Induk unit merk tersebut)
   - **Umur Aset** (Distribusi & analisis kelompok umur operasi)
   - **Daftar Aset** (Tabel unit lengkap dengan pencarian, filter status, dan export CSV)

## 🚀 Menjalankan Lokal
```bash
cd profile-asset-merk-mvp1
python3 -m http.server 7790
```
Buka browser di **http://localhost:7790/**.

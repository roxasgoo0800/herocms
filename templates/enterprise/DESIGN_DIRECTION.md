# Creative & Product Direction: Nusantara Cloud Systems (`templates/enterprise`)

## 1. Tujuan Produk & Persona Pengguna
Template **Enterprise Corporate & Service Suite (`tpl_corporate_multipage`)** dirancang untuk perusahaan teknologi B2B, konsultan arsitektur sistem, penyedia infrastruktur managed cloud, serta firma penasihat transformasi sistem perusahaan.

- **Persona Utama**:
  1. **CTO / VP Engineering / Head of Infrastructure**: Menilai kapabilitas teknis, kejelasan lingkup kerja (deliverables), model keterlibatan, dan studi kasus arsitektur nyata sebelum menyetujui vendor review.
  2. **Procurement / Operations Director**: Memeriksa kredibilitas legal perusahaan, profil pimpinan, rekam jejak lintas sektor industri, kebijakan privasi data, serta kelengkapan proses pengajuan konsultasi/NDA.
  3. **Risk & Compliance Lead**: Meninjau wawasan tata kelola keamanan, standar pemrosesan data, serta dokumentasi kebijakan privasi perusahaan.

## 2. Identitas Visual (Anti-Clone Tokopedia/KaryaLoka)
- **Konsep Estetika**: *Architectural Civic Swiss & Precision Slate* (Berbeda tegas dari *Warm Artisan Editorial* milik KaryaLoka `toko`).
- **Dials Sistem Desain (`antislop`)**: `ENERGY 2 / RHYTHM 3 / MOTION 1`
  - **ENERGY 2**: Tenang, objektif, terstruktur dengan garis batas arsitektural tipis (`1px hairline`), angka tabular monospasi, dan hierarki tipografi yang tegas tanpa gradien mencolok atau kaca buram berlebihan.
  - **RHYTHM 3**: Ritme halaman bervariasi antar-pita: Hero asimetris dengan indeks kapabilitas 4 sel mendatar, ledger spesifikasi layanan vertikal bersusun tabel, matriks interaktif sektor industri, grid studi kasus tak-seragam (1 sorotan utama lebar penuh + sekunder), roster pimpinan, wawasan teknis berstruktur editorial, dan pita penutup kontras gelap.
  - **MOTION 1**: Transisi hover halus pada tautan/kartu (`0.16s ease`), tanpa animasi loop tak berujung, mematuhi `prefers-reduced-motion`.

## 3. Sistem Warna Terkalibrasi WCAG 2.2 AA
### Mode Terang (*Architectural Drafting Paper*)
- Canvas: `#f4f6f9` (Alabaster Cool Slate)
- Surface / Card: `#ffffff` & `#e8edf4` (Muted Steel Panel)
- Anchor Band Gelap: `#0b1324` (Midnight Executive Slate)
- Teks Primer: `#0f172a` | Teks Sekunder: `#334155` | Teks Redup Terbaca: `#475569`
- Aksen Kontrol / CTA: `#1d4ed8` (Cobalt Enterprise, `#ffffff` teks di atasnya)
- Teks Aksen Terkalibrasi: `#1e40af`
- Garis Batas Halus & Tegas: `#d5dce6` & `#64748b`

### Mode Gelap (*Command Center Midnight*)
- Canvas: `#090e1a`
- Surface / Panel: `#10182b` & `#18233c`
- Teks Primer: `#f1f5f9` | Teks Sekunder: `#cbd5e1` | Teks Redup: `#94a3b8`
- Aksen Teks & Indikator Mode Gelap: `#93c5fd`
- Aksen Tombol Primer: `#2563eb` (`#ffffff` teks di atasnya)

## 4. Sistem Tipografi Self-Hosted (CSP-Safe)
- **Display & Headings**: `'Plus Jakarta Sans Variable'` (`700`–`800`, tracking rapat `-0.025em`) — tegas, modern, geometris profesional.
- **Body Copy & Formulir**: `'IBM Plex Sans Variable'` (`400`–`600`, `line-height: 1.65`) — kejelasan baca tinggi untuk proposal teknis, wawasan panjang, dan tabel spesifikasi.
- **Kode Indeks & Monospace**: `'JetBrains Mono Variable'` — khusus indeks `01`, kode layanan `SRV-01`, tanggal rilis, dan referensi konsultasi (`tabnum`).

## 5. Peta Halaman Lengkap (12+ Rute Fungsional)
1. `/` — Beranda Korporat (Hero asimetris, 4 pilar arsitektur, ledger layanan, selektor sektor, studi kasus pilihan, pimpinan & metodologi, ringkasan wawasan, CTA konsultasi).
2. `/about/` — Profil Perusahaan (Latar praktik rekayasa, prinsip tata kelola, model kerja, kota operasional).
3. `/team/` (alias `/leadership/`) — Jajaran Pimpinan & Arsitek Utama dengan filter bidang spesialisasi.
4. `/services/` — Katalog Layanan dengan pencarian teks, filter domain, dan tabel perbandingan model keterlibatan.
5. `/services/:slug/` (kompatibel `/service-detail/` & query `?service=`) — Spesifikasi Detail Layanan lengkap beserta prasyarat, daftar artefak, FAQ teknis accordion, unduhan ringkasan lingkup `.txt` lokal yang nyata, serta tautan konsultasi pra-isi.
6. `/industries/` (alias `/solutions/`) — Solusi & Kepatuhan Lintas Sektor Industri interaktif (Perbankan/Pembiayaan, Logistik Pelabuhan, Sektor Publik, Manufaktur/Distribusi).
7. `/portfolio/` & `/case-studies/` — Arsip Studi Kasus dengan pencarian + filter sektor industri.
8. `/case-studies/:slug/` (alias `/portfolio/:slug/`) — Detail Studi Kasus mendalam (Konteks klien, Tantangan teknis, Keputusan arsitektur, Fase implementasi, Hasil terverifikasi, Studi kasus terkait).
9. `/insights/` & `/insights/:slug/` — Wawasan & Catatan Teknis Enterprise dengan filter topik, pencarian, estimasi waktu baca nyata, daftar isi bagian, dan navigasi antar-artikel.
10. `/contact/` — Kontak Kantor, Jam Operasional, Alamat Resmi & Formulir Pesan Cepat tervalidasi.
11. `/consultation/` — Formulir Pengajuan Tinjauan Arsitektur terstruktur (Pilih Layanan, Sektor, Skala Tim, Target Waktu, Prasyarat NDA) -> menghasilkan nomor referensi pengajuan & pratinjau brief siap salin/kirim email tanpa klaim pengiriman CRM fiktif.
12. `/privacy-policy/` — Kebijakan Privasi Pemrosesan Data Korporat & Penyimpanan Lokal Browser.
13. `/offline/` & `404` fallback.

## 6. Batasan Kejujuran Konten (`C-5` / Anti-Slop)
- Tidak ada angka metrik palsu (`99.98% uptime` generik tanpa dasar, `120+ klien`, testimoni anonim berfoto stok, atau sertifikasi ISO palsu). Setiap studi kasus menyebutkan cakupan kerja dan dampak operasional spesifik dalam batas narasi arsitektur yang masuk akal dan dapat diedit pelanggan lewat Visual CMS.
- Pengiriman formulir menggunakan `src/services/inquirySubmission.ts` sebagai batas integrasi backend/webhook yang terdokumentasi jujur.

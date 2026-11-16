export interface AtelierWork {
  slug: string;
  indexNo: string;
  title: string;
  client: string;
  year: string;
  discipline: string;
  dimensionTag: string;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  overview: string;
  outcome: string;
  deliverables: string[];
}

export const ATELIER_WORKS: AtelierWork[] = [
  {
    slug: 'katalog-pameran-arsitektur-2026',
    indexNo: '01',
    title: 'Katalog Pameran Arsitektur 2026',
    client: 'Bienal Desain Nusantara',
    year: '2026',
    discipline: 'Arsitektur Web',
    dimensionTag: '12-Col Swiss Grid',
    imageUrl: './images/atelier-bienal.jpg',
    imageAlt: 'Instalasi ruang pameran brutalist dengan patung geometris merah pada Bienal Desain Nusantara',
    summary: 'Situs katalog pameran interaktif dengan sistem grid editorial ketat dan performa pemuatan instan.',
    overview:
      'Merancang antarmuka pameran digital 64 karya kuratorial menggunakan hirarki tipografi brutalist, penjelajahan denah paviliun secara real-time, serta caching offline untuk pengunjung galeri fisik.',
    outcome: 'Waktu pemuatan awal 0.6 detik dan 94% kepuasan kurator pameran internasional.',
    deliverables: ['Sistem Grid Pameran', 'Katalog Digital 64 Karya', 'Wayfinding Galeri & PWA']
  },
  {
    slug: 'identitas-penerbit-aksara',
    indexNo: '02',
    title: 'Identitas Penerbit Aksara',
    client: 'Penerbit Aksara Mandiri',
    year: '2025',
    discipline: 'Identitas',
    dimensionTag: '42 Edisi Terpadu',
    imageUrl: './images/work-aksara.svg',
    imageAlt: 'Spesimen sistem tipografi Swiss dan desain punggung buku Penerbit Aksara Mandiri',
    summary: 'Pembaruan sistem tipografi, sampul buku serial, dan panduan merek lintas kanal cetak maupun digital.',
    overview:
      'Mengonsolidasikan 18 tahun arsip terbitan sastra dan non-fiksi ke dalam rasio grid DIN standar dengan pairing huruf serif klasik dan grotesk geometris berkarakter tajam.',
    outcome: 'Konsistensi 42 edisi terbitan terpadu dalam satu sistem desain terotomasi.',
    deliverables: ['Panduan Tipografi DIN', 'Templat Punggung & Sampul', 'Sistem Toko Buku Web']
  },
  {
    slug: 'situs-arsip-audio-lokal',
    indexNo: '03',
    title: 'Situs Arsip Audio Lokal',
    client: 'Kolektif Suara Kota',
    year: '2025',
    discipline: 'Editorial',
    dimensionTag: '128 Track Binaural',
    imageUrl: './images/work-audio.svg',
    imageAlt: 'Antarmuka gelombang suara konsol hitam pekat untuk Situs Arsip Audio Lokal',
    summary: 'Platform dokumenter sejarah suara kota dengan pemutaran audio tersinkronisasi transkrip editorial.',
    overview:
      'Menghadirkan rekaman lapangan lingkungan urban Nusantara dengan antarmuka transkrip interaktif berpenanda waktu, indeks geografis presisi, dan mode dengarkan tanpa koneksi.',
    outcome: 'Menghimpun 128 rekaman sejarah lisan dengan aksesibilitas transkrip penuh WCAG AA.',
    deliverables: ['Pemutar Audio Tersinkronisasi', 'Transkrip Time-Coded', 'Indeks Arsip Kota']
  }
];

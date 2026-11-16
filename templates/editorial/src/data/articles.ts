export interface EditorialArticle {
  slug: string;
  category: 'arsitektur' | 'keamanan' | 'frontend' | 'infrastruktur';
  categoryLabel: string;
  title: string;
  deck: string;
  pullQuote: string;
  imageUrl: string;
  imageAlt: string;
  authorId: string;
  authorName: string;
  publishedAt: string;
  paragraphs: string[];
}

export interface EditorialAuthor {
  id: string;
  name: string;
  role: string;
  bio: string;
}

export const AUTHORS: EditorialAuthor[] = [
  {
    id: 'dimas-prakoso',
    name: 'Dimas Prakoso',
    role: 'Editor Infrastruktur & Sistem',
    bio: 'Menulis kajian arsitektur kontainer Linux, jaringan reverse proxy, dan pola keandalan layanan terdistribusi.'
  },
  {
    id: 'nadia-kusuma',
    name: 'Nadia Kusuma',
    role: 'Redaktur Web & Keamanan Aplikasi',
    bio: 'Berfokus pada standar web native, kinerja bundel browser, serta verifikasi keamanan HTTP pada aplikasi multi-penyewa.'
  }
];

export const ARTICLES: EditorialArticle[] = [
  {
    slug: 'isolasi-tenant-postgresql-rls',
    category: 'keamanan',
    categoryLabel: 'Keamanan',
    title: 'Menegakkan Batas Penyewa di Tingkat Engine dengan PostgreSQL Row-Level Security',
    deck: 'Mengapa pemeriksaan hak akses di lapisan aplikasi saja tidak cukup untuk sistem multi-tenant dan bagaimana kebijakan RLS menutup celah kebocoran kueri.',
    pullQuote: 'Memindahkan batas isolasi penyewa langsung ke engine PostgreSQL menjadikan satu kesalahan kueri tidak lagi berakibat kebocoran lintas organisasi.',
    imageUrl: './images/cover-isolation.jpg',
    imageAlt: 'Lempengan batu berlapis dengan garis merah tegas sebagai metafora isolasi data per tenant',
    authorId: 'dimas-prakoso',
    authorName: 'Dimas Prakoso',
    publishedAt: '14 November 2026',
    paragraphs: [
      'Dalam arsitektur multi-tenant yang berbagi satu klaster basis data, kesalahan paling berbahaya sering kali bersumber dari satu kueri SELECT atau UPDATE yang lupa menyertakan klausa penyaring tenant_id.',
      'Row-Level Security (RLS) memindahkan tanggung jawab penegakan batas data langsung ke engine PostgreSQL. Setelah kebijakan diaktifkan pada tabel situs atau konten, setiap sesi koneksi wajib menetapkan variabel konteks sebelum membaca baris mana pun.',
      'Pendekatan pertahanan berlapis ini tetap membutuhkan pengujian integrasi yang memverifikasi bahwa peran aplikasi tidak memiliki hak bypass terhadap kebijakan tabel.'
    ]
  },
  {
    slug: 'css-native-dan-isolasi-template',
    category: 'frontend',
    categoryLabel: 'Frontend',
    title: 'Mengapa Proyek Template Independen Lebih Andal Menggunakan CSS Native Modular',
    deck: 'Memisahkan variabel desain, tata letak grid, dan aturan responsif per proyek menghindari benturan gaya dan menjaga ukuran bundel tetap ramping.',
    pullQuote: 'Setiap publikasi web berhak memiliki sistem tipografi dan token CSS miliknya sendiri tanpa menanggung beban utilitas global.',
    imageUrl: './images/art-zero-js.jpg',
    imageAlt: 'Balok tipografi logam cetak klasik dan prisma kaca di atas kertas bertekstur',
    authorId: 'nadia-kusuma',
    authorName: 'Nadia Kusuma',
    publishedAt: '10 November 2026',
    paragraphs: [
      'Saat sebuah platform mengelola banyak tema situs pelanggan sekaligus, mencampur seluruh kode tampilan dalam satu aplikasi induk menyebabkan ketergantungan silang yang rapuh.',
      'Dengan memperlakukan setiap template sebagai proyek Vite tersendiri lengkap dengan token CSS Custom Properties, pembaruan desain pada satu template tidak pernah merusak template lain.',
      'Hasil bundel statisnya pun jauh lebih ringkas karena tidak memuat ratusan utilitas kelas yang tidak terpakai.'
    ]
  },
  {
    slug: 'traefik-v3-label-routing-dinamis',
    category: 'infrastruktur',
    categoryLabel: 'Infrastruktur',
    title: 'Perutean Dinamis Subdomain Pelanggan Menggunakan Label Kontainer Traefik v3',
    deck: 'Cara daemon kontrol mendaftarkan kontainer baru ke jaringan edge dan menerapkan validasi regex ketat untuk mencegah injeksi aturan router.',
    pullQuote: 'Otomasi ingress harus selalu berdiri di atas validator DNS yang ketat sebelum menyentuh konfigurasi router.',
    imageUrl: './images/art-traefik-tls.svg',
    imageAlt: 'Diagram validasi subdomain RFC-1123 dan perutean Traefik v3',
    authorId: 'dimas-prakoso',
    authorName: 'Dimas Prakoso',
    publishedAt: '6 November 2026',
    paragraphs: [
      'Keunggulan reverse proxy berbasis penyedia Docker adalah kemampuannya mendeteksi kontainer baru tanpa harus me-reload konfigurasi secara manual.',
      'Namun, memasukkan string subdomain langsung dari input pengguna ke label rule Traefik tanpa validasi ketat dapat membuka celah injeksi ekspresi Host.',
      'Validasi format DNS RFC-1123 yang ketat di sisi orchestrator memastikan hanya karakter huruf kecil, angka, dan tanda hubung yang sah yang dapat diteruskan menjadi aturan router.'
    ]
  },
  {
    slug: 'arsitektur-bff-dan-cache-redis',
    category: 'arsitektur',
    categoryLabel: 'Arsitektur',
    title: 'Pola Invalidasi Cache Redis yang Deterministik pada Layanan BFF Go',
    deck: 'Menghindari data basi di dasbor pelanggan dengan prefiks kunci terstruktur setiap kali operasi mutasi berhasil ditulis ke basis data.',
    pullQuote: 'Caching cepat tidak berarti mengorbankan kebenaran data; kunci terpartisi per tenant membuat pembersihan cache selalu tepat sasaran.',
    imageUrl: './images/art-redis-cache.svg',
    imageAlt: 'Diagram pola invalidasi kunci cache Redis per prefiks tenant',
    authorId: 'nadia-kusuma',
    authorName: 'Nadia Kusuma',
    publishedAt: '2 November 2026',
    paragraphs: [
      'Menyimpan daftar situs dan artikel di Redis mempercepat waktu muat dasbor secara drastis, tetapi strategi invalidasi yang setengah matang justru membingungkan pengguna saat data baru tidak langsung muncul.',
      'Kuncinya adalah mengelompokkan seluruh kunci cache per menu di bawah satu prefiks tenant yang seragam, sehingga setiap operasi tulis cukup membersihkan prefiks tersebut dalam satu langkah atomik.'
    ]
  }
];

export function estimateReadingMinutes(paragraphs: string[]): number {
  const words = paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

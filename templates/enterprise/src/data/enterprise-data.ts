export interface ServiceFaqItem {
  q: string;
  a: string;
}

export interface ServiceSpec {
  slug: string;
  code: string;
  category: 'cloud' | 'platform' | 'security' | 'integration';
  categoryLabel: string;
  title: string;
  summary: string;
  overview: string;
  idealFor: string;
  prerequisites: string[];
  deliverables: string[];
  timeline: string;
  engagementModel: string;
  scopeFocus: string;
  faqs: ServiceFaqItem[];
}

export interface IndustrySolution {
  id: 'fintech' | 'logistics' | 'public' | 'manufacturing';
  code: string;
  name: string;
  tagline: string;
  summary: string;
  challenges: string[];
  architectureApproach: string;
  governanceFocus: string;
  recommendedServices: string[];
  relatedCaseSlugs: string[];
}

export interface CaseStudyRecord {
  id: string;
  slug: string;
  sector: 'fintech' | 'logistics' | 'public' | 'manufacturing';
  sectorLabel: string;
  clientType: string;
  year: string;
  duration: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  metricValue: string;
  metricLabel: string;
  challenge: string;
  objective: string;
  architecture: string;
  phases: string[];
  outcomes: string[];
  stack: string[];
}

export interface LeadershipProfile {
  id: string;
  initials: string;
  name: string;
  role: string;
  practice: 'cloud' | 'platform' | 'security' | 'delivery';
  practiceLabel: string;
  summary: string;
  focusAreas: string[];
  location: string;
}

export interface InsightSection {
  id: string;
  heading: string;
  body: string;
}

export interface InsightArticle {
  slug: string;
  code: string;
  category: 'arsitektur' | 'keamanan' | 'operasional';
  categoryLabel: string;
  title: string;
  subtitle: string;
  publishedAt: string;
  authorId: string;
  coverImage: string;
  coverAlt: string;
  summary: string;
  sections: InsightSection[];
}

export const ENTERPRISE_GOVERNANCE_PILLARS = [
  {
    code: '01 / INFRASTRUKTUR',
    title: 'Topologi Jaringan & Kontainer Terisolasi',
    desc: 'Pemisahan jaringan internal per layanan dengan manajemen rahasia terpusat dan kuota sumber daya terukur.'
  },
  {
    code: '02 / TATA KELOLA DATA',
    title: 'Kebijakan Isolasi Data Lintas Unit',
    desc: 'Rancangan skema relasional dengan pembatasan akses baris di tingkat engine database dan jalur migrasi terdokumentasi.'
  },
  {
    code: '03 / KEAMANAN RILIS',
    title: 'Verifikasi Keamanan Sebelum Produksi',
    desc: 'Pengetatan header HTTP, manajemen sesi aman, dan pengujian celah akses secara sistematis sebelum deployment.'
  },
  {
    code: '04 / SERAH TERIMA',
    title: 'Dokumentasi & Kemandirian Tim Klien',
    desc: 'Setiap proyek ditutup dengan runbook operasional, diagram arsitektur, dan sesi transfer pengetahuan terstruktur.'
  }
];

export const ENTERPRISE_SERVICES: ServiceSpec[] = [
  {
    slug: 'cloud-foundation',
    code: 'SRV-01',
    category: 'cloud',
    categoryLabel: 'Infrastruktur Cloud',
    title: 'Fondasi Infrastruktur Cloud & Orkestrasi Layanan',
    summary:
      'Perancangan topologi jaringan privat, orkestrasi kontainer dengan batas sumber daya jelas, dan manajemen sertifikat TLS otomatis untuk beban kerja produksi.',
    overview:
      'Ditujukan bagi organisasi yang ingin menata ulang lingkungan server dari konfigurasi manual menuju infrastruktur deklaratif yang mudah diaudit, direplikasi antar-lingkungan, dan dipulihkan ketika terjadi gangguan perangkat keras.',
    idealFor: 'Tim infrastruktur yang sedang memindahkan aplikasi inti dari server tunggal ke klaster terkelola.',
    prerequisites: [
      'Daftar aplikasi berjalan beserta kebutuhan runtime dan basis data saat ini.',
      'Akses peninjauan ke topologi jaringan, DNS, serta kebijakan akses tim pengembang.'
    ],
    deliverables: [
      'Cetak biru topologi jaringan privat dan gerbang ingress ber-TLS',
      'Templat konfigurasi Infrastructure-as-Code dan skrip deployment ulang',
      'Kebijakan alokasi CPU, memori, dan pemisahan lingkungan staging dengan produksi',
      'Panduan operasional pemulihan insiden dan prosedur rotasi kredensial'
    ],
    timeline: '4 hingga 6 minggu',
    engagementModel: 'Ruang Lingkup Tetap + Transfer Pengetahuan',
    scopeFocus: 'Reproduksibilitas Lingkungan & Pemulihan Terstruktur',
    faqs: [
      {
        q: 'Apakah klien tetap memegang kendali penuh atas infrastruktur setelah proyek selesai?',
        a: 'Ya. Seluruh kode konfigurasi, skrip automasi, dan dokumentasi berada di repositori milik klien tanpa ketergantungan lisensi pengelola eksklusif.'
      },
      {
        q: 'Bagaimana proses transisi agar operasional berjalan tidak terganggu?',
        a: 'Kami menyusun fase penyediaan paralel terlebih dahulu dan memindahkan lalu lintas secara bertahap bersama tim operasional internal.'
      }
    ]
  },
  {
    slug: 'data-rls-architecture',
    code: 'SRV-02',
    category: 'platform',
    categoryLabel: 'Platform Data',
    title: 'Arsitektur Basis Data Multi-Tenant & Caching',
    summary:
      'Pemisahan data lintas unit bisnis atau organisasi klien di tingkat mesin basis data, dipadukan dengan lapisan cache memori yang terkendali.',
    overview:
      'Banyak sistem B2B bertumpu pada satu klaster database untuk berbagai anak perusahaan atau pelanggan korporat. Layanan ini memperkuat isolasi baris di tingkat SQL agar kesalahan kueri di aplikasi tidak berujung kebocoran data lintas unit.',
    idealFor: 'Platform B2B, sistem akuntansi multi-cabang, dan perangkat lunak vertikal dengan banyak penyewa data.',
    prerequisites: [
      'Skema entity-relationship dan daftar entitas inti yang menyimpan data sensitif pelanggan.',
      'Gambaran pola baca/tulis harian serta integrasi pelaporan yang terhubung.'
    ],
    deliverables: [
      'Skema migrasi basis data lengkap dengan kebijakan Row-Level Security per tenant',
      'Aturan penamaan kunci cache Redis yang mencegah bentrokan konteks',
      'Indeks kueri prioritas dan panduan penyetelan kinerja transaksi baca-tulis',
      'Kontrak skema API dan skenario uji integrasi isolasi data'
    ],
    timeline: '3 hingga 5 minggu',
    engagementModel: 'Pendampingan Skuad Teknis',
    scopeFocus: 'Isolasi Data Deterministik & Tata Kelola Skema',
    faqs: [
      {
        q: 'Apakah implementasi kebijakan baris memaksa penulisan ulang seluruh kode aplikasi?',
        a: 'Umumnya tidak. Penyesuaian dilakukan terpusat pada lapisan konteks transaksi koneksi basis data dan audit rute kueri kritis.'
      },
      {
        q: 'Apakah kebijakan cadangan (backup) dan pemulihan per unit ikut dibahas?',
        a: 'Ya, cakupan kerja mencakup desain retensi snapshot, enkripsi cadangan, dan simulasi uji pemulihan berkala.'
      }
    ]
  },
  {
    slug: 'security-hardening',
    code: 'SRV-03',
    category: 'security',
    categoryLabel: 'Keamanan Sistem',
    title: 'Hardening Aplikasi, Autentikasi & Audit Keamanan',
    summary:
      'Tinjauan kode dan konfigurasi server, pengetatan mekanisme autentikasi serta otorisasi, dan penyusunan rangkaian uji regresi keamanan otomatis.',
    overview:
      'Sebelum aplikasi korporat dibuka ke mitra eksternal atau jaringan publik, tim keamanan kami meninjau titik masuk autentikasi, unggahan berkas, manajemen sesi, serta permukaan kontainer untuk memetakan temuan prioritas yang dapat segera diperbaiki.',
    idealFor: 'Aplikasi portal mitra, sistem layanan publik, dan layanan finansial menjelang rilis besar.',
    prerequisites: [
      'Lingkungan uji (staging) terpisah yang mencerminkan konfigurasi produksi.',
      'Akses baca kode sumber dan spesifikasi hak akses peran pengguna.'
    ],
    deliverables: [
      'Rangkaian uji regresi keamanan HTTP untuk memvalidasi proteksi token, rute, dan input',
      'Rekomendasi perbaikan autentikasi, manajemen sesi, serta pembatasan percobaan masuk',
      'Daftar periksa hardening kontainer non-hak-istimewa dan header keamanan web',
      'Laporan temuan terurut tingkat risiko lengkap dengan verifikasi ulang pasca-perbaikan'
    ],
    timeline: '2 hingga 3 minggu',
    engagementModel: 'Audit Terstruktur & Verifikasi Ulang',
    scopeFocus: 'Pengurangan Permukaan Serangan & Kesiapan Audit',
    faqs: [
      {
        q: 'Apakah layanan ini menerbitkan sertifikasi kepatuhan resmi seperti ISO atau lembaga regulator?',
        a: 'Tidak. Kami berfokus pada pengerasan teknis dan pelaporan temuan sistem; sertifikasi kepatuhan resmi diterbitkan oleh lembaga auditor independen berlisensi.'
      },
      {
        q: 'Apakah tim pengembang mendapat contoh perbaikan untuk setiap temuan?',
        a: 'Ya. Setiap temuan disertai lokasi file/konfigurasi terkait dan pola remediasi yang siap diterapkan pengembang internal.'
      }
    ]
  },
  {
    slug: 'legacy-modernization',
    code: 'SRV-04',
    category: 'integration',
    categoryLabel: 'Modernisasi Sistem',
    title: 'Dekomposisi Sistem Warisan & Integrasi API Korporat',
    summary:
      'Pemisahan modul kritis dari aplikasi monolitik secara bertahap beserta penyusunan kontrak integrasi API antar-departemen tanpa mengganggu sistem lama.',
    overview:
      'Penggantian total aplikasi warisan sekaligus membawa risiko operasional besar. Kami mendampingi pemecahan modul paling padat transaksi ke layanan terpisah menggunakan pola gerbang perutean bertahap.',
    idealFor: 'Perusahaan distribusi, manufaktur, dan keuangan dengan sistem inti berusia lebih dari 5 tahun.',
    prerequisites: [
      'Pemetaan ketergantungan modul dan integrasi batch antar sistem yang berjalan saat ini.',
      'Penunjukan penanggung jawab domain bisnis dari pihak klien selama fase uji paralel.'
    ],
    deliverables: [
      'Peta prioritas pemecahan modul dan strategi peralihan bertahap (strangler pattern)',
      'Spesifikasi kontrak API OpenAPI antar layanan beserta mekanisme retry idempoten',
      'Lapisan adaptor sinkronisasi data antara sistem baru dan pangkalan data warisan',
      'Prosedur rollback per modul apabila metrik penyimpangan terdeteksi pada masa uji'
    ],
    timeline: '5 hingga 8 minggu per fase',
    engagementModel: 'Program Bertahap Berbasis Fase',
    scopeFocus: 'Kontinuitas Operasional & Integrasi Terkendali',
    faqs: [
      {
        q: 'Apakah sistem lama harus dimatikan saat modul baru diluncurkan?',
        a: 'Tidak. Kami menggunakan pola perutean paralel sehingga lalu lintas dapat dialihkan per fitur maupun per cabang secara aman.'
      }
    ]
  }
];

export const ENTERPRISE_INDUSTRIES: IndustrySolution[] = [
  {
    id: 'fintech',
    code: 'IND-01',
    name: 'Lembaga Keuangan & Pembiayaan',
    tagline: 'Jejak audit terpisah, konsistensi pencatatan transaksi, dan kontrol akses ketat per cabang.',
    summary:
      'Sektor keuangan dan pembiayaan menghadapi beban lonjakan akhir periode sekaligus tuntutan pemisahan hak akses antar kantor wilayah yang dapat dilacak setiap saat.',
    challenges: [
      'Proses rekonsiliasi akhir hari dan tutup buku sering membebani basis data transaksi utama.',
      'Pemisahan visibilitas data nasabah antar unit bisnis membutuhkan aturan terpusat yang sulit dibobol.',
      'Audit internal menuntut riwayat perubahan hak akses dan log transaksi yang tidak bercampur.'
    ],
    architectureApproach:
      'Pemisahan jalur pelaporan ke replika baca khusus, penerapan isolasi baris SQL per cabang, serta pengesahan transaksi asinkron yang idempoten.',
    governanceFocus: 'Integritas Buku Besar, Pemisahan Peran (RBAC) & Jejak Audit Berkelanjutan',
    recommendedServices: ['data-rls-architecture', 'security-hardening'],
    relatedCaseSlugs: ['pemisahan-akuntansi-keuangan']
  },
  {
    id: 'logistics',
    code: 'IND-02',
    name: 'Logistik Maritim, Pelabuhan & Rantai Pasok',
    tagline: 'Sinkronisasi manifest muatan di banyak titik operasi dengan konektivitas lapangan bervariasi.',
    summary:
      'Operator terminal, pelabuhan, dan jaringan distribusi membutuhkan antarmuka kerja yang tetap responsif pada jaringan terbatas tanpa kehilangan konsistensi data pusat.',
    challenges: [
      'Kualitas jaringan antara kantor pusat dan terminal daerah tidak seragam sepanjang hari.',
      'Perangkat operasional di pos lapangan banyak menggunakan komputer spesifikasi menengah atau lawas.',
      'Duplikasi pencatatan kontainer atau surat jalan saat sambungan putus-nyambung.'
    ],
    architectureApproach:
      'Antarmuka web statis berjejak ringan dengan antrean pengiriman idempoten serta sinkronisasi keadaan berbasis event di gerbang edge.',
    governanceFocus: 'Konsistensi Antrean Data & Ringannya Beban Bandwidth Terminal',
    recommendedServices: ['cloud-foundation', 'legacy-modernization'],
    relatedCaseSlugs: ['manifest-kargo-pelabuhan']
  },
  {
    id: 'public',
    code: 'IND-03',
    name: 'Layanan Publik & Instansi Regulasi',
    tagline: 'Portal informasi dan layanan pengajuan dokumen yang aksesibel di berbagai perangkat masyarakat.',
    summary:
      'Instansi publik melayani spektrum pengguna paling luas, mulai dari warga pengguna ponsel layar sempit hingga petugas verifikasi meja kerja dengan pembaca layar.',
    challenges: [
      'Formulir pengajuan dokumen sering rusak saat dibuka di ponsel 360px atau membingungkan saat terjadi galat.',
      'Portal informasi publik wajib mematuhi kontras warna dan navigasi keyboard standar aksesibilitas.',
      'Integrasi portal depan ke sistem verifikasi belakang harus terisolasi dari akses langsung.'
    ],
    architectureApproach:
      'Struktur multi-halaman semantik dengan validasi formulir terarah, fokus aksesibilitas keyboard, dan lapisan proxy API berbatas laju.',
    governanceFocus: 'Aksesibilitas WCAG 2.2 AA, Perlindungan Data Pemohon & Keandalan Portal',
    recommendedServices: ['security-hardening', 'cloud-foundation'],
    relatedCaseSlugs: ['portal-perizinan-publik']
  },
  {
    id: 'manufacturing',
    code: 'IND-04',
    name: 'Manufaktur & Gudang Distribusi',
    tagline: 'Keterhubungan sistem lantai produksi, kontrol stok gudang, dan perencanaan pengadaan tanpa silo.',
    summary:
      'Fasilitas produksi modern menggabungkan perangkat pemindai gudang, pencatatan batch, dan ERP pusat yang kerap tersendat karena skrip sinkronisasi malam hari.',
    challenges: [
      'Selisih pencatatan stok antara lini perakitan, zona gudang barang jadi, dan tim penjualan.',
      'Skrip ekspor-impor batch malam sering gagal senyap tanpa mekanisme pemantauan yang jelas.',
      'Kebutuhan akses cepat bagi supervisor lini untuk mengecek status ketersediaan bahan baku.'
    ],
    architectureApproach:
      'Lapisan integrasi API terstandar dengan antrean pembaruan stok bertahap dan dasbor status batch berbasis peran internal.',
    governanceFocus: 'Akurasi Pergerakan Batch & Ketertelusuran Rantai Produksi',
    recommendedServices: ['legacy-modernization', 'data-rls-architecture'],
    relatedCaseSlugs: ['sinkronisasi-inventori-pabrik']
  }
];

export const CASE_STUDIES: CaseStudyRecord[] = [
  {
    id: 'cs-koperasi-inti',
    slug: 'pemisahan-akuntansi-keuangan',
    sector: 'fintech',
    sectorLabel: 'Keuangan & Pembiayaan',
    clientType: 'Lembaga Pembiayaan Regional',
    year: '2025',
    duration: '10 Minggu • 3 Fase',
    title: 'Pemisahan Modul Pelaporan Akuntansi Inti ke Layanan Terisolasi',
    imageUrl: './images/case-finance.jpg',
    imageAlt: 'Eksekutif dan arsitek sistem meninjau cetak biru infrastruktur di ruang rapat Jakarta',
    metricValue: 'Arsitektur Read-Replica',
    metricLabel: 'Laporan Cabang Terisolasi',
    challenge:
      'Aplikasi monolitik inti mengalami antrean kunci tabel yang panjang setiap periode tutup buku bulanan, sementara log akses lintas kantor cabang tercampur di satu basis data tunggal.',
    objective:
      'Memisahkan beban baca pelaporan dari basis data transaksi utama dan memastikan setiap kantor cabang hanya mengakses baris datanya masing-masing.',
    architecture:
      'Dekomposisi modul pelaporan menjadi layanan API independen terhubung ke replika baca PostgreSQL, dilengkapi kebijakan Row-Level Security serta mekanisme antrean ekspor bertahap.',
    phases: [
      'Pemetaan kueri paling padat pada periode tutup buku dan inventarisasi laporan per cabang.',
      'Penerapan replika baca serta pengujian kebijakan isolasi baris SQL pada data uji tersamarkan.',
      'Peralihan lalu lintas pelaporan secara paralel di luar jam transaksi aktif dan pelatihan tim IT.'
    ],
    outcomes: [
      'Proses penyusunan laporan cabang tidak lagi mengunci transaksi loket pada jam sibuk tutup buku.',
      'Setiap cabang memiliki jejak audit kueri terpisah yang siap ditelusuri auditor internal.',
      'Tim teknik internal menerima skrip migrasi lengkap beserta dokumentasi pemulihan replika.'
    ],
    stack: ['PostgreSQL RLS', 'Go API Services', 'Redis Cache Namespacing', 'OpenAPI 3.1']
  },
  {
    id: 'cs-pelabuhan-timur',
    slug: 'manifest-kargo-pelabuhan',
    sector: 'logistics',
    sectorLabel: 'Logistik & Pelabuhan',
    clientType: 'Operator Distribusi Pelabuhan',
    year: '2025',
    duration: '8 Minggu • Rollout Bertahap',
    title: 'Modernisasi Portal Manifest Kargo untuk 14 Terminal Regional',
    imageUrl: './images/case-logistics.jpg',
    imageAlt: 'Terminal kontainer pelabuhan komersial dan derek bongkar muat di perairan Indonesia',
    metricValue: '14 Terminal Regional',
    metricLabel: 'Antarmuka Ringan Multi-Situs',
    challenge:
      'Kondisi konektivitas internet antar terminal pelabuhan berbeda-beda, sementara operator dermaga tetap harus memperbarui data manifest peti kemas di perangkat meja kerja spesifikasi standar.',
    objective:
      'Membangun antarmuka portal web yang sangat ringan, tahan terhadap gangguan jaringan sesaat, dan meminimalkan pengiriman ulang data ganda ke server pusat.',
    architecture:
      'Front-end web modern dengan asset caching aman, penanda kunci idempoten pada tiap pengajuan manifest, dan gerbang sinkronisasi terdistribusi.',
    phases: [
      'Observasi alur kerja petugas pencatatan peti kemas dan pemetaan titik putus koneksi di lapangan.',
      'Perancangan antarmuka ringan dengan fokus entri cepat berbasis keyboard dan indikasi status jaringan jelas.',
      'Uji coba di dua terminal percontohan sebelum diperluas ke dua belas lokasi lainnya.'
    ],
    outcomes: [
      'Antarmuka utama tetap terbuka cepat dan terbaca konsisten pada browser perangkat kerja standar.',
      'Mekanisme pengajuan idempoten mencegah penggandaan entri manifest saat koneksi kembali stabil.',
      'Operator menerima petunjuk jelas ketika koneksi terputus alih-alih halaman galat mendadak.'
    ],
    stack: ['Vue 3 SPA', 'Service Worker Cache', 'Idempotent Sync API', 'Traefik Edge Routing']
  },
  {
    id: 'cs-layanan-publik',
    slug: 'portal-perizinan-publik',
    sector: 'public',
    sectorLabel: 'Sektor Publik & Regulasi',
    clientType: 'Unit Layanan Administrasi Daerah',
    year: '2024',
    duration: '6 Minggu • Audit & Rilis Ulang',
    title: 'Desain Ulang Portal Pengajuan Dokumen Berstandar Aksesibilitas',
    imageUrl: './images/case-public.jpg',
    imageAlt: 'Aula pusat layanan administrasi modern berarsitektur beton bersih dan pencahayaan alami',
    metricValue: 'WCAG 2.2 AA',
    metricLabel: 'Responsif 360px - Desktop',
    challenge:
      'Pemohon warga kesulitan mengisi formulir layanan melalui ponsel layar kecil karena tabel memaksa gulir horizontal dan pesan kesalahan tidak menjelaskan kolom mana yang perlu diperbaiki.',
    objective:
      'Menyusun ulang struktur informasi publik serta pengalaman formulir multi-langkah yang aksesibel untuk semua ukuran layar maupun navigasi keyboard.',
    architecture:
      'Pengembangan komponen formulir semantik berstandar WCAG dengan atribut aria-invalid/aria-describedby, manajemen fokus galat, dan pemisahan API proxy verifikasi berkas.',
    phases: [
      'Audit keterbacaan kontras, ukuran sentuh kontrol, dan uji alur pengisian di layar ponsel 360px.',
      'Pemecahan formulir panjang menjadi tahapan jelas beserta ringkasan tinjauan sebelum kirim.',
      'Verifikasi navigasi keyboard penuh dan pelatihan penyunting konten internal portal.'
    ],
    outcomes: [
      'Seluruh alur layanan dapat diselesaikan di layar ponsel sempit tanpa tumpukan teks terpotong.',
      'Pesan validasi mengarahkan fokus langsung ke kolom terkait disertai instruksi perbaikan yang jelas.',
      'Struktur heading dan metadata mempermudah pemohon menemukan halaman syarat dari mesin pencari.'
    ],
    stack: ['Semantic HTML5', 'WCAG AA Tokens', 'Rate-Limited Proxy', 'CSP Strict Headers']
  },
  {
    id: 'cs-manufaktur-pabrik',
    slug: 'sinkronisasi-inventori-pabrik',
    sector: 'manufacturing',
    sectorLabel: 'Manufaktur & Gudang',
    clientType: 'Jaringan Pabrik Komponen Industri',
    year: '2025',
    duration: '9 Minggu • 2 Pabrik & 3 Gudang',
    title: 'Integrasi Pergerakan Batch Gudang & Perencanaan Pasokan Antara Sistem Lama',
    imageUrl: './images/case-manufacturing.jpg',
    imageAlt: 'Fasilitas gudang terotomasi modern dengan rak baja dan sel kerja robotik presisi',
    metricValue: '5 Fasilitas Terhubung',
    metricLabel: 'Sinkronisasi Event Bertahap',
    challenge:
      'Data stok antara sistem lini perakitan dan ERP pengadaan baru sinkron melalui berkas CSV tengah malam, menyulitkan perencana memeriksa ketersediaan komponen di siang hari.',
    objective:
      'Menghubungkan pembaruan stok antar 2 pabrik dan 3 gudang distribusi melalui kontrak API terukur tanpa mengganti sistem ERP utama secara mendadak.',
    architecture:
      'Lapisan adaptor event pergerakan stok yang mencatat riwayat transaksi secara berurutan dan mengirimkan pembaruan ringkas setiap perubahan batch terkonfirmasi.',
    phases: [
      'Inventarisasi format data batch gudang serta titik konsiliasi harian antara tim gudang dan pengadaan.',
      'Pembangunan adaptor integrasi dengan antrean pengulangan aman ketika terjadi gangguan jaringan antar situs.',
      'Implementasi tampilan pengecekan status batch per fasilitas untuk koordinator lapangan.'
    ],
    outcomes: [
      'Koordinator gudang dan tim pengadaan melihat status batch material yang konsisten tanpa menunggu rekap tengah malam.',
      'Kegagalan pengiriman pesan antar sistem tercatat eksplisit sehingga tidak ada transaksi hilang senyap.',
      'Dokumentasi kontrak API mempermudah penambahan fasilitas gudang baru di masa mendatang.'
    ],
    stack: ['Event Queue Adapter', 'PostgreSQL', 'OpenAPI Contract', 'Structured Observability']
  }
];

export const LEADERSHIP_TEAM: LeadershipProfile[] = [
  {
    id: 'ldr-rama',
    initials: 'RW',
    name: 'Rama Wijaya',
    role: 'Principal Cloud & Infrastructure Architect',
    practice: 'cloud',
    practiceLabel: 'Infrastruktur Cloud',
    summary:
      'Memimpin perancangan topologi jaringan privat, manajemen orkestrasi beban kerja produksi, serta strategi pemulihan bencana untuk sistem B2B.',
    focusAreas: ['Topologi Klaster & Ingress', 'Infrastructure-as-Code', 'Rencana Pemulihan Bencana'],
    location: 'Jakarta Selatan'
  },
  {
    id: 'ldr-nadia',
    initials: 'NK',
    name: 'Nadia Kusuma',
    role: 'Head of Data Architecture & Multi-Tenancy',
    practice: 'platform',
    practiceLabel: 'Platform Data',
    summary:
      'Berfokus pada desain isolasi basis data relasional, optimasi kueri skala transaksi menengah-besar, dan strategi migrasi skema tanpa downtime.',
    focusAreas: ['PostgreSQL Row-Level Security', 'Redis Key Namespace', 'Skema Zero-Downtime'],
    location: 'Bandung & Jakarta'
  },
  {
    id: 'ldr-dimas',
    initials: 'DP',
    name: 'Dimas Pradipta',
    role: 'Lead Application Security & Hardening Engineer',
    practice: 'security',
    practiceLabel: 'Keamanan Sistem',
    summary:
      'Mengawal tinjauan keamanan rute API, kontrol otorisasi berbasis peran, manajemen sesi aman, dan pengujian penetrasi pra-rilis.',
    focusAreas: ['Audit Rute & Autentikasi', 'Pengetatan Header CSP', 'Hardening Runtime'],
    location: 'Jakarta Selatan'
  },
  {
    id: 'ldr-sinta',
    initials: 'SM',
    name: 'Sinta Maharani',
    role: 'Director of Program Delivery & Governance',
    practice: 'delivery',
    practiceLabel: 'Tata Kelola Program',
    summary:
      'Memastikan transisi antara fase desain arsitektur hingga serah terima tim klien berjalan dengan dokumentasi dan jadwal yang terukur.',
    focusAreas: ['Tata Kelola Perubahan', 'Runbook & Pelatihan Tim', 'Kepatuhan Kontrak Deliverables'],
    location: 'Jakarta & Surabaya'
  }
];

export const ENTERPRISE_INSIGHTS: InsightArticle[] = [
  {
    slug: 'memilih-strategi-isolasi-data-multitenant',
    code: 'INS-01',
    category: 'arsitektur',
    categoryLabel: 'Arsitektur Data',
    title: 'Memilih Strategi Isolasi Data Multi-Tenant Sebelum Skalabilitas Meningkat',
    subtitle:
      'Kapan cukup memakai kolom pemisah di aplikasi, kapan wajib mengaktifkan Row-Level Security di mesin basis data, dan konsekuensi biaya operasinya.',
    publishedAt: '14 Oktober 2025',
    authorId: 'ldr-nadia',
    coverImage: './images/case-finance.jpg',
    coverAlt: 'Diskusi perencanaan arsitektur basis data multi-tenant tim manajemen dan insinyur',
    summary:
      'Pertimbangan praktis bagi pemimpin teknik saat memilih pemisahan database per penyewa versus kebijakan baris di dalam skema terpadu.',
    sections: [
      {
        id: 'akar-risiko',
        heading: 'Mengapa Penyaringan di Aplikasi Saja Berisiko',
        body: 'Mengandalkan klausa WHERE tenant_id = ? secara manual di setiap titik kueri rapuh terhadap perubahan jangka panjang. Satu rute laporan baru atau skrip migrasi yang lupa menyertakan parameter tenant dapat membuka data organisasi lain.'
      },
      {
        id: 'peran-rls',
        heading: 'Lapisan Pengaman Deterministik dengan Row-Level Security',
        body: 'Dengan memindahkan penegakan identitas penyewa ke session context basis data menggunakan PostgreSQL Row-Level Security, engine SQL menolak membaca atau mengubah baris di luar tenant aktif meskipun terjadi kelalaian di kode aplikasi.'
      },
      {
        id: 'langkah-serah-terima',
        heading: 'Dampaknya terhadap Pengujian & Operasional',
        body: 'Tim pengembang tetap perlu menguji jalur bypass admin dengan sangat hati-hati serta menjaga indeks komposit tetap dimulai dari tenant_id agar rencana eksekusi kueri tetap efisien.'
      }
    ]
  },
  {
    slug: 'dekomposisi-monolit-bertahap-tanpa-gangguan-layanan',
    code: 'INS-02',
    category: 'arsitektur',
    categoryLabel: 'Modernisasi Sistem',
    title: 'Dekomposisi Monolit Bertahap Tanpa Mematikan Sistem Inti Berjalan',
    subtitle:
      'Menghindari proyek tulis ulang total berisiko tinggi lewat pemindahan rute secara terkendali berdasarkan domain yang paling padat beban.',
    publishedAt: '28 September 2025',
    authorId: 'ldr-rama',
    coverImage: './images/about-studio.jpg',
    coverAlt: 'Arsitek sistem menelaah diagram dekomposisi modul dan topologi jaringan',
    summary:
      'Panduan eksekutif memecah modul pelaporan atau autentikasi kritis terlebih dahulu sebelum menyentuh logika buku besar utama.',
    sections: [
      {
        id: 'mitos-rewrite',
        heading: 'Risiko Penulisan Ulang Menyeluruh (Big Bang Rewrite)',
        body: 'Mengganti seluruh aplikasi bisnis berusia bertahun-tahun sekaligus hampir selalu tertunda karena aturan bisnis kecil yang hanya tersimpan di kode lama ikut terlewat hingga masa peluncuran.'
      },
      {
        id: 'pola-strangler',
        heading: 'Mengisolasi Domain dengan Lapisan Proxy Rute',
        body: 'Pendekatan bertahap dimulai dari mengaudit batas domain yang paling sering menimbulkan antrean, menyinkronkan data pembacaan lewat kontrak API stabil, lalu mengarahkan rute tersebut ke layanan baru tanpa mengubah pengalaman pengguna.'
      }
    ]
  },
  {
    slug: 'daftar-periksa-kesiapan-keamanan-sebelum-rilis-produksi',
    code: 'INS-03',
    category: 'keamanan',
    categoryLabel: 'Keamanan Sistem',
    title: 'Daftar Periksa Kesiapan Keamanan Aplikasi Sebelum Cutover Produksi',
    subtitle:
      'Lima pemeriksaan mendasar pada autentikasi, isolasi rute, header respons HTTP, dan manajemen rahasia yang wajib dilalui sebelum tanggal tayang.',
    publishedAt: '09 September 2025',
    authorId: 'ldr-dimas',
    coverImage: './images/hero-datacenter.jpg',
    coverAlt: 'Ruang operasi jaringan dengan tampilan pemantauan keamanan infrastruktur',
    summary:
      'Prosedur praktis yang menghubungkan tim pengembangan, operasi jaringan, dan tim keamanan pada pekan terakhir sebelum deployment produksi.',
    sections: [
      {
        id: 'kontrol-sesi',
        heading: '1. Validasi Kontrol Akses & Pembatasan Percobaan Masuk',
        body: 'Pastikan setiap endpoint administratif memverifikasi izin di server, memiliki pembatasan laju permintaan pada halaman masuk, dan tidak menyimpan kredensial panjang umur di penyimpanan browser yang mudah dibaca skrip.'
      },
      {
        id: 'header-dan-rahasia',
        heading: '2. Pengetatan Header Keamanan & Pemisahan Rahasia Kontainer',
        body: 'Content-Security-Policy, X-Frame-Options, dan X-Content-Type-Options perlu diverifikasi di level reverse proxy maupun aplikasi agar konsisten lintas rute HTML dan API.'
      }
    ]
  },
  {
    slug: 'merancang-portal-b2b-tahan-jaringan-dan-aksesibel',
    code: 'INS-04',
    category: 'operasional',
    categoryLabel: 'Operasional & Aksesibilitas',
    title: 'Merancang Portal Operasional B2B yang Andal di Jaringan Terbatas',
    subtitle:
      'Menggabungkan ukuran bundel hemat, antarmuka keyboard penuh, dan perilaku offline terukur bagi petugas operasional lintas wilayah.',
    publishedAt: '19 Agustus 2025',
    authorId: 'ldr-sinta',
    coverImage: './images/case-logistics.jpg',
    coverAlt: 'Operasi terminal kargo yang bergantung pada konsistensi sistem antar wilayah',
    summary:
      'Mengapa performa front-end dan kepatuhan standar WCAG secara langsung memengaruhi kecepatan kerja tim operasional di lokasi terpencil.',
    sections: [
      {
        id: 'beban-halaman',
        heading: 'Beban Aset Kecil Membantu Produktivitas Lapangan',
        body: 'Pada sistem pelacakan operasional di cabang daerah, pengunduhan skrip jutaan byte memperlambat pergantian tugas harian. Pemecahan bundel per halaman dan pemanfaatan cache aset terhash mempercepat interaksi rutin secara nyata.'
      },
      {
        id: 'navigasi-keyboard',
        heading: 'Formulir yang Ramah Keyboard dan Jelas Status Galatnya',
        body: 'Operator entri data maupun staf layanan publik bekerja jauh lebih cepat saat urutan tab logis terjaga, label tertaut eksplisit ke input, dan status offline dibedakan jelas dari pengiriman yang berhasil.'
      }
    ]
  }
];

export const ENTERPRISE_GLOBAL_FAQS: ServiceFaqItem[] = [
  {
    q: 'Bagaimana tahapan awal untuk menjadwalkan tinjauan arsitektur bersama tim kami?',
    a: 'Anda dapat mengirimkan konteks sistem melalui halaman Pengajuan Konsultasi. Tim kami meninjau cakupan awal selama 1 hari kerja dan menyusun agenda diskusi bersama arsitek domain terkait.'
  },
  {
    q: 'Apakah proyek konsultasi dapat dimulai dengan penandatanganan NDA?',
    a: 'Ya. Penandatanganan Non-Disclosure Agreement (NDA) menjadi bagian standar sebelum tim kami menerima akses baca ke dokumentasi arsitektur maupun kode sumber.'
  },
  {
    q: 'Apakah Nusantara Cloud Systems menyediakan layanan pemeliharaan setelah serah terima?',
    a: 'Model dasar kami memprioritaskan transfer pengetahuan agar tim internal Anda mandiri. Jika dibutuhkan, opsi pendampingan kuartalan atau audit berkala tersedia secara terpisah.'
  }
];

export const DEFAULT_ENTERPRISE_BUSINESS = {
  siteName: 'Nusantara Cloud Systems',
  brandMark: 'NC',
  tagline: 'Rekayasa Infrastruktur & Sistem Enterprise',
  roleOrHeadline: 'Arsitektur Cloud Andal untuk Sistem Bisnis Kritis',
  bioIntro:
    'Kami merancang, menata ulang, dan mengamankan infrastruktur perangkat lunak terdistribusi dengan batas tanggung jawab jelas serta tata kelola yang dapat diaudit oleh tim internal Anda.',
  ctaLabel: 'Ajukan Konsultasi',
  contactEmail: 'arsitektur@nusantaracloud.id',
  contactPhone: '+62 21 5098 4410',
  whatsappNumber: '6281122334455',
  officeAddress: 'Menara Karya Lantai 14, Jl. H.R. Rasuna Said, Jakarta Selatan 12950',
  city: 'Jakarta Selatan',
  operatingHours: 'Senin - Jumat, 09.00 - 18.00 WIB',
  responseSlaNote: 'Respons tinjauan awal dalam 1 hari kerja'
};

export function calculateArticleReadingMinutes(article: InsightArticle): number {
  const words = [
    article.title,
    article.subtitle,
    article.summary,
    ...article.sections.flatMap(s => [s.heading, s.body])
  ]
    .join(' ')
    .trim()
    .split(/\s+/).length;
  return Math.max(2, Math.ceil(words / 160));
}

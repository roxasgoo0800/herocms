export interface ServiceSpec {
  slug: string;
  code: string;
  category: 'cloud' | 'platform' | 'security';
  title: string;
  summary: string;
  deliverables: string[];
  timeline: string;
  engagementModel: string;
  slaTarget: string;
}

export const ENTERPRISE_SERVICES: ServiceSpec[] = [
  {
    slug: 'cloud-foundation',
    code: 'SRV-01',
    category: 'cloud',
    title: 'Fondasi Infrastruktur Cloud & Orkestrasi Kontainer',
    summary: 'Perancangan topologi jaringan terisolasi, otomatisasi provisioning kontainer, dan reverse proxy TLS otomatis untuk beban kerja produksi.',
    deliverables: [
      'Arsitektur jaringan privat & gateway ingress ber-TLS 1.3',
      'Pipeline Infrastructure-as-Code yang dapat direproduksi',
      'Kebijakan batas CPU, memori cgroups v2, dan isolasi proses per layanan',
      'Buku panduan operasional & prosedur pemulihan bencana'
    ],
    timeline: '4 hingga 6 minggu',
    engagementModel: 'Fixed Scope + Transfer Pengetahuan Tim',
    slaTarget: '99.98% Uptime • <20ms Edge Overhead'
  },
  {
    slug: 'data-rls-architecture',
    code: 'SRV-02',
    category: 'platform',
    title: 'Arsitektur Basis Data Multi-Tenant & Caching',
    summary: 'Pemisahan data lintas organisasi di tingkat engine database menggunakan Row-Level Security serta lapisan cache terdistribusi.',
    deliverables: [
      'Skema migrasi PostgreSQL dengan kebijakan isolasi baris',
      'Pola invalidasi cache Redis yang deterministik per tenant',
      'Strategi indeks kueri & pengujian beban terukur',
      'Dokumentasi kontrak API dan skema transaksi'
    ],
    timeline: '3 hingga 5 minggu',
    engagementModel: 'Engineering Squad Pendampingan',
    slaTarget: '100% SQL Row Isolation • p99 < 14ms'
  },
  {
    slug: 'security-hardening',
    code: 'SRV-03',
    category: 'security',
    title: 'Hardening Aplikasi, Autentikasi & Pengujian Penetrasi',
    summary: 'Audit kode sumber, pengetatan header HTTP, proteksi CSRF/JWT, serta pengujian regresi keamanan otomatis sebelum rilis.',
    deliverables: [
      'Rangkaian uji penetrasi HTTP otomatis per layanan',
      'Evaluasi manajemen sesi, rotasi token, dan pembatasan laju',
      'Hardening kontainer non-root UID 10001 dan sistem file read-only',
      'Laporan temuan terstruktur beserta prioritas remediasi'
    ],
    timeline: '2 hingga 3 minggu',
    engagementModel: 'Audit Terjadwal & Verifikasi Ulang',
    slaTarget: 'Zero High-Severity Findings Gate'
  }
];

export interface CaseStudyRecord {
  id: string;
  sector: 'fintech' | 'logistics' | 'public';
  clientType: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  metricValue: string;
  metricLabel: string;
  challenge: string;
  architecture: string;
  outcome: string;
}

export const CASE_STUDIES: CaseStudyRecord[] = [
  {
    id: 'cs-koperasi-inti',
    sector: 'fintech',
    clientType: 'Lembaga Pembiayaan Regional',
    title: 'Pemisahan Beban Kerja Akuntansi Inti ke Layanan Mikro Terisolasi',
    imageUrl: './images/case-finance.jpg',
    imageAlt: 'Ruang rapat tim rekayasa sistem lembaga pembiayaan regional',
    metricValue: '68%',
    metricLabel: 'Pengurangan Antrean Tutup Buku',
    challenge: 'Aplikasi monolitik mengalami antrean transaksi panjang saat proses tutup buku akhir bulan dan sulit diaudit per cabang.',
    architecture: 'Pemecahan modul pelaporan ke layanan Go independen dengan isolasi kontainer cgroups dan replika baca PostgreSQL.',
    outcome: 'Waktu pemrosesan laporan cabang terpangkas dan setiap cabang memiliki jejak audit terpisah.'
  },
  {
    id: 'cs-pelabuhan-timur',
    sector: 'logistics',
    clientType: 'Operator Distribusi Pelabuhan',
    title: 'Portal Manifest Kargo Real-Time untuk 14 Terminal Daerah',
    imageUrl: './images/case-port.svg',
    imageAlt: 'Diagram sinkronisasi portal manifest kargo 14 terminal pelabuhan',
    metricValue: '14 Terminal',
    metricLabel: 'Sinkronisasi Edge Berkelanjutan',
    challenge: 'Koneksi jaringan antar terminal tidak seragam dan operator membutuhkan antarmuka ringan di perangkat desktop lawas.',
    architecture: 'Frontend statis terkompresi tanpa dependensi berat dipadukan dengan sinkronisasi event antrean dan cache edge.',
    outcome: 'Operator terminal dapat memperbarui status muatan secara konsisten dengan konsumsi bandwidth minimal.'
  },
  {
    id: 'cs-layanan-publik',
    sector: 'public',
    clientType: 'Instansi Layanan Perizinan',
    title: 'Portal Pengajuan Dokumen Multi-Halaman Berstandar Aksesibilitas',
    imageUrl: './images/case-public.svg',
    imageAlt: 'Skema antarmuka portal pengajuan dokumen publik responsif',
    metricValue: 'WCAG AA',
    metricLabel: 'Responsif 360px - Desktop',
    challenge: 'Pemohon kesulitan mengisi formulir di layar ponsel karena struktur tabel dan navigasi yang tidak responsif.',
    architecture: 'Penyusunan ulang antarmuka menggunakan HTML semantik, validasi formulir bertahap, dan navigasi keyboard penuh.',
    outcome: 'Seluruh alur pengajuan dapat diakses dari layar 360px hingga desktop tanpa gulir horizontal.'
  }
];

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface CredibilityPillar {
  code: string;
  title: string;
  description: string;
}

export interface EngagementStage {
  step: string;
  phaseName: string;
  title: string;
  durationHint: string;
  summary: string;
  keyArtifact: string;
}

export interface EnterpriseService {
  id: string;
  slug: string;
  code: string;
  category: 'infrastruktur' | 'data' | 'keamanan' | 'modernisasi';
  categoryLabel: string;
  title: string;
  shortTitle: string;
  summary: string;
  overview: string;
  heroImage: string;
  heroImageAlt: string;
  architectureDiagram: string;
  architectureDiagramCaption: string;
  businessProblems: string[];
  architectureApproach: {
    step: string;
    title: string;
    detail: string;
  }[];
  deliverables: string[];
  scopeBoundaries: string[];
  engagementDuration: string;
  targetAudience: string;
  relatedCaseStudySlugs: string[];
  relatedServiceSlugs: string[];
  faqs: ServiceFaqItem[];
}

export interface EnterpriseIndustry {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortDescription: string;
  overview: string;
  heroImage: string;
  heroImageAlt: string;
  regulatoryFocus: string;
  typicalChallenges: string[];
  architecturePriorities: string[];
  recommendedServiceSlugs: string[];
  featuredCaseStudySlug: string;
  faqs: ServiceFaqItem[];
}

export interface CaseStudyOutcome {
  label: string;
  qualitativeResult: string;
  verificationBasis: string;
  sourceStatus: 'illustrative';
}

export interface CaseStudyItem {
  id: string;
  slug: string;
  code: string;
  sectorId: string;
  sectorLabel: string;
  serviceSlugs: string[];
  title: string;
  clientDescriptor: string;
  clientDisclosureType: 'sample' | 'anonymized';
  engagementType: string;
  duration: string;
  deliveryMode: string;
  coverImage: string;
  coverAlt: string;
  architectureDiagram: string;
  summary: string;
  challenge: string;
  constraints: string[];
  architectureDecisions: {
    title: string;
    rationale: string;
  }[];
  implementationPhases: {
    phase: string;
    title: string;
    scope: string;
  }[];
  outcomes: CaseStudyOutcome[];
  deliverablesHandedOver: string[];
  lessonsLearned: string;
}

export interface LeadershipProfile {
  id: string;
  initials: string;
  portraitImage: string;
  name: string;
  role: string;
  practice: 'cloud' | 'platform' | 'security' | 'delivery';
  practiceLabel: string;
  summary: string;
  extendedBio: string;
  focusAreas: string[];
  advisoryScope: string[];
  location: string;
  isSampleProfile: boolean;
}

export interface InsightSection {
  id: string;
  heading: string;
  paragraphs: string[];
  codeSnippet?: {
    caption: string;
    language: string;
    code: string;
  };
  callout?: {
    title: string;
    body: string;
  };
}

export interface InsightArticle {
  id: string;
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
  keyTakeaways: string[];
  sections: InsightSection[];
}

export function resolveEnterpriseAssetUrl(assetPath: string): string {
  if (!assetPath) return '';
  if (/^(https?:|data:|blob:)/i.test(assetPath)) return assetPath;
  let baseUrl = '/';
  if (typeof window !== 'undefined') {
    const match = window.location.pathname.match(/^\/preview\/templates\/[^/]+\//);
    if (match) {
      baseUrl = match[0];
    }
  }
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanAsset = assetPath.replace(/^\.?\//, '');
  if (normalizedBase !== '/' && assetPath.startsWith(normalizedBase)) {
    return assetPath;
  }
  return `${normalizedBase}${cleanAsset}`;
}

export function calculateArticleReadingMinutes(article: InsightArticle): number {
  const words = [
    article.title,
    article.subtitle,
    article.summary,
    ...article.keyTakeaways,
    ...article.sections.flatMap(sec => [
      sec.heading,
      ...sec.paragraphs,
      sec.codeSnippet?.code || '',
      sec.callout?.body || ''
    ])
  ]
    .join(' ')
    .trim()
    .split(/\s+/).length;
  return Math.max(3, Math.ceil(words / 185));
}

export const ENTERPRISE_CREDIBILITY_PILLARS: CredibilityPillar[] = [
  {
    code: 'FOKUS PRAKTIK // 01',
    title: 'Arsitektur Cloud & Infrastruktur Kritis',
    description: 'Perancangan topologi multi-zona, isolasi beban kerja kontainer, dan otomasi infrastruktur tervalidasi.'
  },
  {
    code: 'FOKUS PRAKTIK // 02',
    title: 'Tata Kelola Data & Isolasi Multi-Tenant',
    description: 'Penegakan Row-Level Security (RLS) PostgreSQL dan pemisahan namespace cache untuk platform B2B.'
  },
  {
    code: 'FOKUS PRAKTIK // 03',
    title: 'Keamanan Rilis & Supply Chain Perangkat Lunak',
    description: 'Integrasi SAST, audit SBOM, tanda tangan artefak kontainer, serta kebijakan gerbang API Zero-Trust.'
  },
  {
    code: 'FOKUS PRAKTIK // 04',
    title: 'Pendekatan Pendampingan & Serah Terima Penuh',
    description: 'Keterlibatan langsung arsitek prinsipal dari tahap audit hingga transfer penguasaan ke tim internal.'
  }
];

export const ENTERPRISE_ENGAGEMENT_STAGES: EngagementStage[] = [
  {
    step: 'TAHAP 01',
    phaseName: 'Discover',
    title: 'Audit Sistem & Pemetaan Risiko',
    durationHint: 'Minggu 1 - 2',
    summary:
      'Inspeksi topologi berjalan, identifikasi titik tunggal kegagalan (SPOF), evaluasi skema database, serta penyelarasan batasan kepatuhan dan kapasitas tim internal.',
    keyArtifact: 'Dokumen Baseline Audit & Peta Risiko Sistem'
  },
  {
    step: 'TAHAP 02',
    phaseName: 'Architect',
    title: 'Rancang Bangun & Kontrak Teknis',
    durationHint: 'Minggu 3 - 4',
    summary:
      'Penyusunan Architecture Decision Records (ADR), kontrak antarmuka API, kebijakan isolasi data, serta rencana cutover bertahap yang disepakati bersama pimpinan teknis.',
    keyArtifact: 'Cetak Biru Arsitektur Target & Dokumen ADR'
  },
  {
    step: 'TAHAP 03',
    phaseName: 'Deliver',
    title: 'Implementasi Terukur & Validasi Beban',
    durationHint: 'Minggu 5 - 10',
    summary:
      'Pembangunan modul infrastruktur kode (IaC), implementasi pipeline CI/CD bertanda tangan, migrasi beban kerja bertahap, dan simulasi pemulihan gangguan (failover drill).',
    keyArtifact: 'Repositori IaC Teruji & Laporan Simulasi Failover'
  },
  {
    step: 'TAHAP 04',
    phaseName: 'Enable',
    title: 'Serah Terima Operasional & Pendampingan',
    durationHint: 'Minggu 11 - 12',
    summary:
      'Lokakarya pengoperasian runbook darurat, pelatihan pembacaan dasbor observabilitas, dan serah terima penuh repositori agar tim klien mandiri tanpa ketergantungan vendor.',
    keyArtifact: 'Buku Pedoman Operasional (Runbook) & Sesi Transfer'
  }
];

export const ENTERPRISE_SERVICES: EnterpriseService[] = [
  {
    id: 'srv-cloud-foundation',
    slug: 'cloud-foundation',
    code: 'CAP-01',
    category: 'infrastruktur',
    categoryLabel: 'Infrastruktur Cloud & Runtime',
    title: 'Arsitektur Cloud Landing Zone & Orkestrasi Kontainer',
    shortTitle: 'Cloud Landing Zone & Runtime',
    summary:
      'Perancangan fondasi jaringan multi-zona, manajemen klaster kontainer terisolasi, serta otomasi Infrastruktur sebagai Kode (IaC) yang siap diaudit.',
    overview:
      'Banyak organisasi tumbuh cepat dengan konfigurasi server yang dibuat secara manual di konsol cloud. Ketika beban transaksi meningkat atau audit kepatuhan dimulai, ketiadaan standar jaringan, batas resource kontainer, dan prosedur pemulihan bencana memicu risiko berhentinya layanan. Praktik ini menata ulang fondasi cloud Anda menjadi arsitektur yang terdokumentasi dan dapat direproduksi.',
    heroImage: resolveEnterpriseAssetUrl('images/service-cloud-topology.jpg'),
    heroImageAlt: 'Arsitek infrastruktur meninjau topologi jaringan dan rak server di ruang rekayasa enterprise',
    architectureDiagram: resolveEnterpriseAssetUrl('images/diagrams/arch-cloud-foundation.svg'),
    architectureDiagramCaption: 'Diagram 01: Topologi Multi-Zone Cloud Landing Zone dengan pemisahan ingress, klaster komputasi, dan lapisan data.',
    businessProblems: [
      'Konfigurasi jaringan dan firewall antar-lingkungan (staging vs produksi) sering menyimpang karena perubahan manual.',
      'Ketiadaan kuota memori dan CPU pada kontainer menyebabkan satu layanan yang mengalami lonjakan trafik mengganggu layanan lain.',
      'Proses pemulihan saat gangguan zona cloud belum pernah diuji secara terukur dengan prosedur runbook yang jelas.',
      'Waktu penyediaan lingkungan baru membutuhkan berminggu-minggu karena belum terstandarisasi dalam modul IaC.'
    ],
    architectureApproach: [
      {
        step: '01',
        title: 'Audit Topologi & Pemetaan Beban Kerja',
        detail:
          'Inventarisasi seluruh akun cloud, tabel routing VPC, eksposur port publik, pola komunikasi antar-servis, serta titik tunggal kegagalan (SPOF).'
      },
      {
        step: '02',
        title: 'Desain Jaringan Berjenjang & Kebijakan Runtime',
        detail:
          'Pemisahan tegas antara lapisan edge ingress, subnet aplikasi privat, dan subnet persistensi database beserta aturan cgroups dan non-root runtime.'
      },
      {
        step: '03',
        title: 'Kodifikasi Modul Infrastruktur & Observabilitas',
        detail:
          'Penyusunan modul Terraform/OpenTofu berversi, integrasi metrik OpenTelemetry, serta penyusunan runbook failover yang diuji bersama tim internal.'
      }
    ],
    deliverables: [
      'Dokumen Architecture Decision Record (ADR) & Peta Topologi Jaringan',
      'Repositori Modul Infrastructure-as-Code (Terraform / OpenTofu)',
      'Konfigurasi Reverse Proxy Edge, TLS 1.3 & Kebijakan Rate-Limiting',
      'Standar Hardening Runtime Kontainer (Non-Root, Read-Only FS, Resource Quotas)',
      'Dasbor Observabilitas Terpadu (Logs, Metrics, Distributed Traces)',
      'Buku Pedoman Operasional (Runbook) Insiden & Simulasi Failover'
    ],
    scopeBoundaries: [
      'Tim kami tidak mengambil alih kepemilikan akun billing cloud milik klien; seluruh kredensial root tetap berada di bawah kendali organisasi Anda.',
      'Penyediaan lisensi perangkat lunak komersial pihak ketiga berada di luar ruang lingkup jasa konsultasi arsitektur.'
    ],
    engagementDuration: '6 - 10 Minggu (Audit, Rancang Bangun & Pendampingan Cutover)',
    targetAudience: 'CTO, VP of Engineering, dan Kepala Infrastruktur pada organisasi dengan beban kerja produksi multi-layanan.',
    relatedCaseStudySlugs: ['konsolidasi-infrastruktur-perbankan-regional', 'telemetri-rantai-pasok-logistik-nasional'],
    relatedServiceSlugs: ['data-rls-architecture', 'security-hardening'],
    faqs: [
      {
        question: 'Apakah migrasi ke Landing Zone baru mengharuskan penghentian total layanan?',
        answer:
          'Tidak. Kami merancang strategi peralihan bertahap menggunakan paralelisasi lingkungan dan pengalihan trafik terukur di lapisan ingress sehingga gangguan dapat ditekan seminimal mungkin.'
      },
      {
        question: 'Apakah tim internal kami akan bergantung pada konsultan setelah proyek selesai?',
        answer:
          'Seluruh kode infrastruktur, dokumentasi ADR, dan skrip otomasi diserahkan penuh ke repositori internal Anda disertai sesi lokakarya operasional bersama tim insinyur Anda.'
      }
    ]
  },
  {
    id: 'srv-data-rls',
    slug: 'data-rls-architecture',
    code: 'CAP-02',
    category: 'data',
    categoryLabel: 'Tata Kelola Data & Platform B2B',
    title: 'Rekayasa Basis Data Multi-Tenant & Isolasi Row-Level Security',
    shortTitle: 'Tata Kelola Data & RLS',
    summary:
      'Implementasi isolasi data tingkat baris (PostgreSQL RLS), partisi skema berkinerja tinggi, dan pola caching Redis terisolasi untuk aplikasi SaaS B2B.',
    overview:
      'Pada aplikasi multi-tenant yang melayani puluhan hingga ratusan organisasi klien, mengandalkan filter klausa WHERE di level kode aplikasi saja menyimpan risiko kebocoran data lintas penyewa jika terjadi satu kelalaian kueri. Kami membantu tim rekayasa menegakkan isolasi langsung di mesin basis data PostgreSQL dan lapisan cache Redis.',
    heroImage: resolveEnterpriseAssetUrl('images/case-finance.jpg'),
    heroImageAlt: 'Sesi tinjauan arsitektur basis data dan tata kelola data multi-tenant bersama pimpinan teknis',
    architectureDiagram: resolveEnterpriseAssetUrl('images/diagrams/arch-data-rls.svg'),
    architectureDiagramCaption: 'Diagram 02: Penegakan konteks sesi transaksi PostgreSQL RLS dan kanonikalisasi ruang nama kunci Redis.',
    businessProblems: [
      'Kekhawatiran kebocoran data antar-klien B2B akibat kueri ORM atau laporan analitik yang lupa menyertakan filter identitas organisasi.',
      'Penurunan performa kueri secara drastis pada tabel transaksi besar karena indeks komposit belum selaras dengan pola akses tenant.',
      'Polusi cache Redis dan risiko tabrakan kunci (key collision) antar-tenant pada layanan berkecepatan tinggi.',
      'Proses migrasi skema database yang sering mengunci tabel produksi pada jam operasional sibuk.'
    ],
    architectureApproach: [
      {
        step: '01',
        title: 'Audit Skema, Kueri Lambat & Jalur Akses Tenant',
        detail:
          'Analisis rencana eksekusi kueri (EXPLAIN ANALYZE), pemetaan relasi tabel, serta identifikasi endpoint yang belum mengikat konteks organisasi secara ketat.'
      },
      {
        step: '02',
        title: 'Penerapan Kebijakan PostgreSQL RLS & Indeks Komposit',
        detail:
          'Perancangan kebijakan Row-Level Security berbasis variabel sesi transaksi (`current_setting`) disertai penataan indeks komposit berawalan `tenant_id`.'
      },
      {
        step: '03',
        title: 'Isolasi Namespace Redis & Strategi Migrasi Zero-Lock',
        detail:
          'Standarisasi pola kunci cache `tenant:{id}:{resource}`, aturan invalidasi terarah, serta pola migrasi skema expand-and-contract.'
      }
    ],
    deliverables: [
      'Cetak Biru Skema Multi-Tenant & Kebijakan PostgreSQL RLS',
      'Paket Pengujian Otomatis Verifikasi Isolasi Lintas-Tenant',
      'Middleware Propagasi Konteks Tenant untuk Backend (Go / Node / TypeScript)',
      'Standar Penamaan Kunci, TTL & Invalidasi Cache Redis',
      'Panduan Migrasi Database Expand-and-Contract Tanpa Penguncian Tabel'
    ],
    scopeBoundaries: [
      'Pembersihan data historis yang korup di sistem sumber dilakukan oleh tim pemilik data klien dengan panduan skrip validasi dari kami.',
      'Layanan ini berfokus pada arsitektur OLTP, caching, dan tata kelola akses data operasional.'
    ],
    engagementDuration: '4 - 8 Minggu (Audit Skema, Implementasi RLS & Uji Beban)',
    targetAudience: 'Principal Engineer, Database Architect, dan tim produk SaaS B2B yang melayani klien institusional.',
    relatedCaseStudySlugs: ['konsolidasi-infrastruktur-perbankan-regional', 'portal-layanan-publik-terpadu'],
    relatedServiceSlugs: ['cloud-foundation', 'security-hardening'],
    faqs: [
      {
        question: 'Apakah pengaktifan Row-Level Security (RLS) akan memperlambat performa PostgreSQL?',
        answer:
          'Jika dirancang dengan indeks komposit yang tepat dan ekspresi kebijakan yang menggunakan fungsi transaksi stabil, overhead RLS tetap terukur dan jauh lebih aman dibandingkan pemfilteran ad-hoc.'
      },
      {
        question: 'Bagaimana koneksi database pooling (seperti PgBouncer) bekerja dengan variabel sesi RLS?',
        answer:
          'Kami menggunakan pola transaksi lokal (`SET LOCAL`) di dalam blok transaksi sehingga variabel konteks otomatis dibersihkan saat koneksi dikembalikan ke pool.'
      }
    ]
  },
  {
    id: 'srv-security-hardening',
    slug: 'security-hardening',
    code: 'CAP-03',
    category: 'keamanan',
    categoryLabel: 'Keamanan Aplikasi & DevSecOps',
    title: 'Hardening Keamanan API, Identitas Zero-Trust & Audit Pipeline CI/CD',
    shortTitle: 'Keamanan API & DevSecOps',
    summary:
      'Penguatan autentikasi antar-layanan, mitigasi kerentanan OWASP API, perlindungan rantai pasok perangkat lunak, serta pengujian keamanan terotomatisasi.',
    overview:
      'Keamanan sistem modern tidak lagi cukup mengandalkan pengujian penetrasi tahunan menjelang rilis. Kami membangun kontrol keamanan langsung ke dalam arsitektur autentikasi API, manajemen rahasia (secrets), serta pipeline CI/CD sehingga setiap perubahan kode tervalidasi secara otomatis sebelum mencapai lingkungan produksi.',
    heroImage: resolveEnterpriseAssetUrl('images/about-studio.jpg'),
    heroImageAlt: 'Diskusi tinjauan keamanan arsitektur dan cetak biru pertahanan sistem berlapis',
    architectureDiagram: resolveEnterpriseAssetUrl('images/diagrams/arch-security-supplychain.svg'),
    architectureDiagramCaption: 'Diagram 03: Gerbang verifikasi rantai pasok perangkat lunak dari komit kode hingga penegakan kebijakan runtime.',
    businessProblems: [
      'Token autentikasi dan kredensial layanan masih tersebar di variabel lingkungan statis tanpa mekanisme rotasi berkala.',
      'Endpoint API rentan terhadap manipulasi otorisasi tingkat objek (BOLA/IDOR) dan serangan injeksi parameter.',
      'Pipeline CI/CD membangun dan men-deploy image kontainer tanpa pemindaian kerentanan dependensi maupun verifikasi tanda tangan artefak.',
      'Ketiadaan jejak audit (audit trail) yang terstruktur untuk melacak aksi sensitif pengguna administratif.'
    ],
    architectureApproach: [
      {
        step: '01',
        title: 'Pemodelan Ancaman (Threat Modeling) & Audit Permukaan API',
        detail:
          'Penelusuran alur autentikasi, manajemen sesi JWT/OAuth2, validasi input di gerbang masuk, serta pemeriksaan konfigurasi CORS dan header keamanan HTTP.'
      },
      {
        step: '02',
        title: 'Penguatan Otorisasi & Manajemen Kredensial Terpusat',
        detail:
          'Implementasi kebijakan akses berbasis peran dan atribut (RBAC/ABAC), rotasi kunci kriptografi, serta penghapusan kredensial statis dari repositori.'
      },
      {
        step: '03',
        title: 'Otomatisasi Gerbang Keamanan di Pipeline CI/CD',
        detail:
          'Pemasangan pemindaian SAST, pembuatan Software Bill of Materials (SBOM), dan rangkaian pengujian keamanan HTTP otomatis sebelum rilis.'
      }
    ],
    deliverables: [
      'Laporan Threat Modeling & Matriks Mitigasi Risiko API',
      'Standar Header Keamanan HTTP, Kebijakan CSP & Konfigurasi CORS Ketat',
      'Suite Pengujian Keamanan Otomatis (Black-Box HTTP Security Tests)',
      'Pipeline CI/CD dengan Pemindaian Dependensi & Verifikasi Artefak',
      'Skema Pencatatan Jejak Audit (Immutable Security Audit Log)'
    ],
    scopeBoundaries: [
      'Kami menyediakan rekayasa penguatan sistem dan otomatisasi pengujian keamanan internal; apabila regulasi Anda mewajibkan sertifikat audit pihak ketiga berlisensi khusus, kami mendampingi kesiapan teknis tim Anda menghadapi auditor tersebut.'
    ],
    engagementDuration: '4 - 6 Minggu (Threat Modeling, Remediasi & Otomatisasi Gate)',
    targetAudience: 'CISO, Head of Engineering, dan tim platform yang mempersiapkan sistem untuk audit kepatuhan korporat.',
    relatedCaseStudySlugs: ['portal-layanan-publik-terpadu', 'konsolidasi-infrastruktur-perbankan-regional'],
    relatedServiceSlugs: ['cloud-foundation', 'data-rls-architecture'],
    faqs: [
      {
        question: 'Apakah gerbang keamanan otomatis di CI/CD akan memperlambat kecepatan rilis tim pengembang?',
        answer:
          'Kami mengonfigurasi pemindaian bertingkat: pemeriksaan cepat berjalan pada setiap Pull Request dalam hitungan menit, sedangkan pengujian mendalam dijalankan secara paralel sebelum promosi ke produksi.'
      }
    ]
  },
  {
    id: 'srv-legacy-modernization',
    slug: 'legacy-modernization',
    code: 'CAP-04',
    category: 'modernisasi',
    categoryLabel: 'Modernisasi Aplikasi & Integrasi',
    title: 'Dekomposisi Monolit & Modernisasi Sistem Inti Secara Bertahap',
    shortTitle: 'Modernisasi Sistem Inti',
    summary:
      'Transformasi sistem warisan (legacy) menggunakan pola Strangler Fig, lapisan anti-korupsi (ACL), dan kontrak API modern tanpa menghentikan operasional bisnis.',
    overview:
      'Mengganti sistem inti yang telah berjalan bertahun-tahun dengan penulisan ulang total (big-bang rewrite) sering berakhir dengan pembengkakan biaya dan penundaan rilis. Kami menerapkan pendekatan evolusioner: mengisolasi domain berisiko tinggi, membangun lapisan adapter yang bersih, dan memindahkan lalu lintas pengguna secara bertahap.',
    heroImage: resolveEnterpriseAssetUrl('images/case-Manufacturing.jpg'.toLowerCase()),
    heroImageAlt: 'Fasilitas operasional modern yang mengintegrasikan sistem kendali industri dengan platform cloud',
    architectureDiagram: resolveEnterpriseAssetUrl('images/diagrams/arch-legacy-strangler.svg'),
    architectureDiagramCaption: 'Diagram 04: Pola Strangler Fig dan Anti-Corruption Layer (ACL) untuk dekomposisi sistem warisan tanpa penghentian operasi.',
    businessProblems: [
      'Perubahan kecil pada satu modul di aplikasi monolit lama memicu regresi tak terduga di modul bisnis lainnya.',
      'Ketergantungan pada versi runtime atau pustaka usang yang sudah tidak lagi menerima pembaruan keamanan.',
      'Integrasi antar-departemen masih mengandalkan sinkronisasi file batch manual yang rawan selisih data.',
      'Kesulitan merekrut dan melakukan onboarding insinyur baru karena dokumentasi arsitektur lama tidak lagi sesuai dengan kode aktual.'
    ],
    architectureApproach: [
      {
        step: '01',
        title: 'Pemetaan Konteks Domain (Domain-Driven Discovery)',
        detail:
          'Mengidentifikasi batas domain bisnis (bounded contexts), ketergantungan tabel database bersama, dan alur integrasi eksternal yang paling kritis.'
      },
      {
        step: '02',
        title: 'Pembangunan Anti-Corruption Layer & Proxy Routing',
        detail:
          'Menyediakan gerbang perutean dan lapisan penerjemah kontrak data agar modul baru tidak tercemar oleh struktur skema warisan.'
      },
      {
        step: '03',
        title: 'Ekstraksi Bertahap & Pensiun Modul Lama',
        detail:
          'Memindahkan fungsi bisnis satu per satu dengan pengujian paritas keluaran (shadow traffic validation) hingga modul lama dapat dinonaktifkan dengan aman.'
      }
    ],
    deliverables: [
      'Peta Konteks Domain (Bounded Context Map) & Matriks Ketergantungan',
      'Spesifikasi Kontrak OpenAPI / gRPC & Skema Event Antar-Layanan',
      'Implementasi Lapisan Anti-Corruption Layer (ACL) & Canary Routing',
      'Rencana Cutover Bertahap & Prosedur Rollback Instan'
    ],
    scopeBoundaries: [
      'Fokus kami adalah arsitektur transisi, ekstraksi modul prioritas, dan pembekalan tim internal; pengembangan fitur bisnis harian berikutnya dilanjutkan bersama tim rekayasa Anda.'
    ],
    engagementDuration: '8 - 14 Minggu (Pemetaan Domain, Pilot Ekstraksi & Cutover)',
    targetAudience: 'VP of Engineering, Enterprise Architect, dan pemimpin transformasi digital di perusahaan mapan.',
    relatedCaseStudySlugs: ['modernisasi-erp-manufaktur-presisi', 'telemetri-rantai-pasok-logistik-nasional'],
    relatedServiceSlugs: ['cloud-foundation', 'data-rls-architecture'],
    faqs: [
      {
        question: 'Apakah seluruh sistem monolit harus dipecah menjadi microservices?',
        answer:
          'Tidak. Kami sangat menghindari pemecahan layanan yang berlebihan. Banyak sistem justru mencapai stabilitas terbaik melalui arsitektur Modular Monolith yang rapi dan hanya mengekstrak layanan yang benar-benar membutuhkan skala independen.'
      }
    ]
  }
];

export const ENTERPRISE_INDUSTRIES: EnterpriseIndustry[] = [
  {
    id: 'fintech',
    slug: 'fintech',
    code: 'SEC-01',
    name: 'Lembaga Keuangan & Infrastruktur Pembayaran',
    shortDescription:
      'Arsitektur buku besar (ledger) berintegritas tinggi, isolasi data nasabah/mitra B2B, serta kesiapan jejak audit untuk ekosistem finansial.',
    overview:
      'Institusi keuangan dan penyedia gerbang pembayaran B2B menghadapi tuntutan ganda: kecepatan pemrosesan transaksi harian dan kepatuhan ketat terhadap audit tata kelola TI. Kami merancang arsitektur pencatatan transaksi yang idempoten, rekonsiliasi terotomatisasi, dan isolasi jaringan berlapis.',
    heroImage: resolveEnterpriseAssetUrl('images/case-finance.jpg'),
    heroImageAlt: 'Ruang rapat eksekutif lembaga keuangan di Jakarta dengan tinjauan cetak biru arsitektur',
    regulatoryFocus: 'Tata Kelola TI Perbankan, Residensi Data Domestik & Jejak Audit Transaksi',
    typicalChallenges: [
      'Menjamin idempotensi transaksi dan konsistensi buku besar saat terjadi pengulangan request akibat gangguan jaringan mitra.',
      'Memisahkan akses data antar-mitra korporat (multi-tenant B2B) tanpa menduplikasi infrastruktur database secara berlebihan.',
      'Menyediakan laporan jejak audit yang tidak dapat dimodifikasi (immutable audit trail) untuk pemeriksaan kepatuhan.'
    ],
    architecturePriorities: [
      'Desain skema buku besar (double-entry ledger) dengan kunci idempotensi ketat di level database.',
      'Isolasi jaringan privat untuk layanan inti pemrosesan pembayaran dengan validasi mTLS.',
      'Otomatisasi pengujian pemulihan bencana lintas zona ketersediaan.'
    ],
    recommendedServiceSlugs: ['data-rls-architecture', 'security-hardening', 'cloud-foundation'],
    featuredCaseStudySlug: 'konsolidasi-infrastruktur-perbankan-regional',
    faqs: [
      {
        question: 'Bagaimana pendekatan Nusantara Cloud Systems terhadap kewajiban penempatan data di dalam negeri?',
        answer:
          'Seluruh desain Landing Zone kami mendukung penempatan penuh di region cloud domestik Indonesia maupun infrastruktur on-premise / hybrid milik institusi Anda.'
      }
    ]
  },
  {
    id: 'logistics',
    slug: 'logistics',
    code: 'SEC-02',
    name: 'Logistik, Kepelabuhanan & Rantai Pasok',
    shortDescription:
      'Integrasi telemetri armada, sinkronisasi manifes pergudangan lintas pulau, dan ketahanan aplikasi terhadap konektivitas lapangan yang fluktuatif.',
    overview:
      'Operasi rantai pasok di kepulauan Nusantara melibatkan ratusan titik serah terima dari terminal pelabuhan hingga gudang distribusi regional. Kami membangun arsitektur event-driven dan antrean pesan yang tahan terhadap putus-nyambungnya jaringan di lapangan.',
    heroImage: resolveEnterpriseAssetUrl('images/case-logistics.jpg'),
    heroImageAlt: 'Terminal peti kemas dan infrastruktur logistik maritim dengan derek gantry',
    regulatoryFocus: 'Integrasi Pertukaran Data Manifes Elektronik & Ketahanan Operasional 24/7',
    typicalChallenges: [
      'Lonjakan pesan status pengiriman dan telemetri posisi pada jam bongkar muat yang membebani database relasional utama.',
      'Sinkronisasi data inventaris dari perangkat di area dermaga atau gudang terpencil dengan sinyal seluler tidak stabil.',
      'Keterlambatan pertukaran dokumen EDI/API dengan sistem mitra pelayaran dan bea cukai.'
    ],
    architecturePriorities: [
      'Pemisahan jalur tulis telemetri berkecepatan tinggi menggunakan message broker dan pemrosesan asinkron.',
      'Mekanisme antrean sinkronisasi offline-first dengan resolusi konflik berbasis stempel waktu.',
      'Observabilitas terpusat untuk memantau antrean pesan yang tertunda di setiap simpul regional.'
    ],
    recommendedServiceSlugs: ['cloud-foundation', 'legacy-modernization', 'data-rls-architecture'],
    featuredCaseStudySlug: 'telemetri-rantai-pasok-logistik-nasional',
    faqs: [
      {
        question: 'Apakah arsitektur ini dapat diintegrasikan dengan perangkat pemindai gudang yang sudah ada?',
        answer:
          'Ya. Kami merancang gerbang API ringan dan adapter protokol yang kompatibel dengan perangkat genggam logistik eksisting tanpa mengharuskan penggantian perangkat keras.'
      }
    ]
  },
  {
    id: 'public',
    slug: 'public',
    code: 'SEC-03',
    name: 'Sektor Publik, BUMN & Layanan Esensial',
    shortDescription:
      'Standarisasi interoperabilitas antar-unit, penguatan keamanan aplikasi publik, serta efisiensi kapasitas saat lonjakan pendaftaran atau pelaporan.',
    overview:
      'Instansi layanan publik dan badan usaha strategis melayani jutaan warga serta ribuan unit kerja dengan karakteristik trafik yang sering melonjak tajam pada periode tertentu. Kami membantu menata arsitektur caching, keamanan gerbang API, dan kemandirian pengelolaan oleh tim TI internal.',
    heroImage: resolveEnterpriseAssetUrl('images/case-public.jpg'),
    heroImageAlt: 'Gedung layanan publik modern dengan ruang pelayanan terpadu yang terang dan terstruktur',
    regulatoryFocus: 'Standar Interoperabilitas Data Nasional, Keamanan Informasi & Kemandirian Operasional',
    typicalChallenges: [
      'Lonjakan trafik ekstrem pada masa pendaftaran atau pelaporan periodik yang menyebabkan antrean panjang di database.',
      'Silo aplikasi antar-direktorat yang sulit berbagi data referensi secara aman dan terstandar.',
      'Keterbatasan dokumentasi teknis saat terjadi pergantian vendor pengembang.'
    ],
    architecturePriorities: [
      'Implementasi caching berlapis dan pemisahan jalur baca/tulis untuk menahan lonjakan akses publik.',
      'Standarisasi gerbang pertukaran data internal dengan skema OpenAPI dan kontrol akses ketat.',
      'Dokumentasi arsitektur lengkap dan pelatihan intensif bagi tim pranata komputer / TI internal.'
    ],
    recommendedServiceSlugs: ['security-hardening', 'cloud-foundation', 'data-rls-architecture'],
    featuredCaseStudySlug: 'portal-layanan-publik-terpadu',
    faqs: [
      {
        question: 'Dapatkah sistem dirancang untuk berjalan di pusat data internal (on-premise) milik instansi?',
        answer:
          'Tentu. Seluruh cetak biru kontainer dan orkestrasi kami berbasis standar terbuka (Linux containers, PostgreSQL, Redis, reverse proxy standar) yang dapat dijalankan di pusat data internal maupun cloud domestik.'
      }
    ]
  },
  {
    id: 'manufacturing',
    slug: 'manufacturing',
    code: 'SEC-04',
    name: 'Manufaktur Presisi & Kawasan Industri',
    shortDescription:
      'Modernisasi integrasi ERP lantai produksi, konsolidasi pelaporan multi-pabrik, dan pemisahan jaringan teknologi operasional (OT/IT).',
    overview:
      'Perusahaan manufaktur sering mengoperasikan sistem ERP inti yang telah dikustomisasi selama lebih dari satu dekade, sementara lini produksi membutuhkan integrasi real-time dengan sistem perencanaan modern. Kami merancang lapisan integrasi yang menjembatani sistem lantai produksi dengan platform analitik dan B2B.',
    heroImage: resolveEnterpriseAssetUrl('images/case-manufacturing.jpg'),
    heroImageAlt: 'Sel otomasi robotika presisi dan insinyur operasional di fasilitas manufaktur modern',
    regulatoryFocus: 'Segmentasi Keamanan Jaringan OT/IT & Ketertelusuran Batch Produksi',
    typicalChallenges: [
      'Sistem ERP lama menjadi lambat ketika diakses langsung oleh portal distributor dan aplikasi pelaporan real-time.',
      'Risiko keamanan jika jaringan mesin produksi (OT) terhubung langsung ke aplikasi korporat tanpa zona penyangga.',
      'Proses tutup buku dan konsolidasi inventaris antar-pabrik masih memakan waktu berhari-hari.'
    ],
    architecturePriorities: [
      'Penerapan pola Anti-Corruption Layer dan replika baca untuk melindungi kinerja sistem ERP inti.',
      'Segmentasi jaringan zona penyangga (DMZ) antara perangkat lantai pabrik dan klaster aplikasi cloud.',
      'Otomatisasi pipeline konsolidasi data produksi lintas fasilitas.'
    ],
    recommendedServiceSlugs: ['legacy-modernization', 'cloud-foundation', 'security-hardening'],
    featuredCaseStudySlug: 'modernisasi-erp-manufaktur-presisi',
    faqs: [
      {
        question: 'Apakah proses modernisasi akan mengganggu jadwal giliran kerja (shift) pabrik?',
        answer:
          'Seluruh integrasi dilakukan melalui lapisan baca asinkron dan diuji secara paralel di luar jalur kritis mesin produksi, sehingga jadwal shift pabrik tetap berjalan normal.'
      }
    ]
  }
];

export const ENTERPRISE_CASE_STUDIES: CaseStudyItem[] = [
  {
    id: 'cs-finance-rls',
    slug: 'konsolidasi-infrastruktur-perbankan-regional',
    code: 'REF-2026-FIN',
    sectorId: 'fintech',
    sectorLabel: 'Keuangan & Pembayaran B2B',
    serviceSlugs: ['data-rls-architecture', 'cloud-foundation', 'security-hardening'],
    title: 'Konsolidasi Platform Penyelesaian Transaksi Multi-Mitra & Isolasi Data RLS',
    clientDescriptor: 'Skenario Referensi: Platform Layanan Keuangan & Settlement B2B (Jakarta)',
    clientDisclosureType: 'sample',
    engagementType: 'Arsitektur Data Multi-Tenant & Hardening Infrastruktur',
    duration: '10 Minggu (3 Fase Implementasi)',
    deliveryMode: 'Kolaborasi Arsitek Prinsipal & Tim Inti Klien',
    coverImage: resolveEnterpriseAssetUrl('images/case-finance.jpg'),
    coverAlt: 'Tim arsitek dan eksekutif meninjau cetak biru sistem penyelesaian transaksi keuangan',
    architectureDiagram: resolveEnterpriseAssetUrl('images/diagrams/arch-data-rls.svg'),
    summary:
      'Penataan ulang arsitektur basis data multi-tenant menggunakan PostgreSQL Row-Level Security (RLS) dan kanonikalisasi namespace cache Redis untuk menggantikan puluhan skema terpisah yang sulit dipelihara.',
    challenge:
      'Organisasi mengelola platform penyelesaian transaksi untuk puluhan mitra institusional. Sebelumnya, setiap mitra baru dibuatkan instance skema terpisah secara manual sehingga proses migrasi tabel, pemantauan koneksi, dan audit keamanan menjadi sangat rumit serta rawan kesalahan konfigurasi.',
    constraints: [
      'Isolasi data antar-mitra wajib ditegakkan di tingkat mesin database, bukan sekadar di kode aplikasi.',
      'Seluruh perubahan skema harus dapat dijalankan tanpa menghentikan layanan transaksi mitra aktif.',
      'Kredensial dan kunci enkripsi harus dikelola dengan jejak audit yang siap diperiksa tim kepatuhan internal.'
    ],
    architectureDecisions: [
      {
        title: 'Penyatuan Skema dengan Kebijakan PostgreSQL RLS Berbasis Transaksi',
        rationale:
          'Setiap transaksi database wajib menyetel variabel konteks `app.current_tenant_id` melalui middleware terverifikasi. Kueri tanpa konteks otomatis ditolak (fail-closed).'
      },
      {
        title: 'Partisi Tabel Buku Besar Berdasarkan Periode & Indeks Komposit Tenant',
        rationale:
          'Menjaga ukuran indeks aktif tetap ramping di memori dan memastikan pemindaian laporan bulanan tiap mitra tidak mengganggu transaksi harian.'
      },
      {
        title: 'Standarisasi Ruang Nama Cache Redis & Pengujian Isolasi Otomatis',
        rationale:
          'Menerapkan pembungkus klien Redis yang memvalidasi prefiks `tenant:{id}:*` serta menambahkan suite pengujian penetrasi otomatis di pipeline CI.'
      }
    ],
    implementationPhases: [
      {
        phase: 'Fase 01 (Minggu 1-3)',
        title: 'Audit Skema, Pemodelan RLS & Prototipe Beban',
        scope: 'Pemetaan seluruh kueri lintas-tabel, perancangan kebijakan RLS, dan simulasi beban dengan data sintetis.'
      },
      {
        phase: 'Fase 02 (Minggu 4-7)',
        title: 'Implementasi Middleware, Isolasi Redis & Suite Security Gate',
        scope: 'Integrasi middleware konteks transaksi, penataan cache Redis, serta pembuatan pengujian otomatis lintas-tenant.'
      },
      {
        phase: 'Fase 03 (Minggu 8-10)',
        title: 'Migrasi Bertahap per Kelompok Mitra & Serah Terima Runbook',
        scope: 'Cutover bertahap menggunakan pola dual-read verification dan pelatihan operasional bagi tim DBA internal.'
      }
    ],
    outcomes: [
      {
        label: 'Isolasi Data Tingkat Mesin Database',
        qualitativeResult: 'Seluruh tabel sensitif dilindungi kebijakan RLS paksa (FORCE ROW LEVEL SECURITY) yang teruji otomatis pada setiap Pull Request.',
        verificationBasis: 'Suite pengujian isolasi lintas-tenant pada pipeline CI/CD',
        sourceStatus: 'illustrative'
      },
      {
        label: 'Penyederhanaan Siklus Migrasi Skema',
        qualitativeResult: 'Perubahan struktur tabel tidak lagi dieksekusi manual satu per satu di puluhan skema terpisah, melainkan melalui satu alur migrasi terkontrol.',
        verificationBasis: 'Perbandingan alur kerja operasional rilis sebelum dan sesudah konsolidasi',
        sourceStatus: 'illustrative'
      },
      {
        label: 'Kesiapan Audit Tata Kelola Internal',
        qualitativeResult: 'Tersedianya dokumentasi ADR lengkap, peta aliran data, dan log akses administratif yang terstruktur.',
        verificationBasis: 'Tinjauan kelengkapan artefak serah terima arsitektur',
        sourceStatus: 'illustrative'
      }
    ],
    deliverablesHandedOver: [
      'Dokumen ADR Konsolidasi Skema & Kebijakan RLS',
      'Middleware Go/TypeScript untuk Propagasi Konteks Tenant',
      'Suite Pengujian Keamanan Lintas-Tenant Otomatis',
      'Runbook Migrasi Expand-and-Contract & Prosedur Rollback'
    ],
    lessonsLearned:
      'Keberhasilan konsolidasi multi-tenant sangat bergantung pada disiplin pembungkusan koneksi transaksi di lapisan repositori kode sehingga pengembang fitur tidak perlu menulis ulang logika konteks keamanan secara manual.'
  },
  {
    id: 'cs-logistics-telemetry',
    slug: 'telemetri-rantai-pasok-logistik-nasional',
    code: 'REF-2026-LOG',
    sectorId: 'logistics',
    sectorLabel: 'Logistik & Rantai Pasok Maritim',
    serviceSlugs: ['cloud-foundation', 'legacy-modernization'],
    title: 'Rekayasa Ulang Jalur Telemetri Armada & Sinkronisasi Manifes Lintas Terminal',
    clientDescriptor: 'Skenario Referensi: Operator Logistik & Distribusi Antarpulau (Surabaya & Jakarta)',
    clientDisclosureType: 'sample',
    engagementType: 'Arsitektur Event-Driven & Ketahanan Infrastruktur',
    duration: '12 Minggu (3 Fase Implementasi)',
    deliveryMode: 'Pendampingan Arsitektur & Implementasi Bersama',
    coverImage: resolveEnterpriseAssetUrl('images/case-logistics.jpg'),
    coverAlt: 'Operasi terminal peti kemas dan kapal kargo di pelabuhan logistik Nusantara',
    architectureDiagram: resolveEnterpriseAssetUrl('images/diagrams/arch-cloud-foundation.svg'),
    summary:
      'Pemisahan jalur pencatatan telemetri posisi armada dari database transaksional utama menggunakan antrean pesan asinkron dan sinkronisasi adaptif untuk area pelabuhan dengan koneksi terbatas.',
    challenge:
      'Saat jam sibuk bongkar muat di beberapa terminal pelabuhan, ribuan pembaruan status kontainer dan lokasi armada masuk secara bersamaan ke database utama yang juga melayani penerbitan dokumen jalan. Hal ini memicu antrean penguncian baris (lock contention) dan memperlambat operasional loket terminal.',
    constraints: [
      'Perangkat genggam petugas lapangan di area dermaga sering mengalami putus koneksi seluler selama beberapa menit.',
      'Sistem penerbitan surat jalan tidak boleh terhambat oleh lonjakan trafik pembaruan lokasi GPS armada.',
      'Tim operasional membutuhkan visibilitas langsung apabila terdapat antrean sinkronisasi terminal yang tertunda.'
    ],
    architectureDecisions: [
      {
        title: 'Pemisahan Jalur Ingesti Telemetri dan Transaksi Dokumen Inti',
        rationale:
          'Menempatkan gerbang ingesti ringan di lapisan depan yang menyalurkan pembaruan status ke antrean pesan terpartisi sebelum diproses secara batch ke penyimpanan analitik.'
      },
      {
        title: 'Protokol Sinkronisasi Idempoten Berbasis Urutan Stempel Waktu',
        rationale:
          'Memastikan paket data yang dikirim ulang oleh perangkat lapangan saat sinyal kembali stabil tidak menghasilkan duplikasi status manifes.'
      },
      {
        title: 'Standarisasi Kontainerisasi & Dasbor Observabilitas Simpul Terminal',
        rationale:
          'Menyeragamkan konfigurasi layanan di seluruh regional dengan metrik kesehatan antrean yang mudah dipantau tim NOC.'
      }
    ],
    implementationPhases: [
      {
        phase: 'Fase 01 (Minggu 1-3)',
        title: 'Pemetaan Beban Puncak & Desain Kontrak Event Manifes',
        scope: 'Analisis pola trafik jam bongkar muat dan perancangan skema pesan idempoten.'
      },
      {
        phase: 'Fase 02 (Minggu 4-8)',
        title: 'Pembangunan Layanan Ingesti Asinkron & Uji Ketahanan Jaringan',
        scope: 'Implementasi worker pemroses antrean dan simulasi kondisi jaringan terputus-putus.'
      },
      {
        phase: 'Fase 03 (Minggu 9-12)',
        title: 'Rollout Bertahap per Terminal & Pelatihan Tim Operasional',
        scope: 'Penerapan pada terminal percontohan sebelum perluasan ke simpul distribusi lainnya.'
      }
    ],
    outcomes: [
      {
        label: 'Perlindungan Kinerja Database Dokumen Utama',
        qualitativeResult: 'Beban penulisan telemetri periodik tidak lagi membebani tabel penerbitan dokumen jalan di jam sibuk operasional.',
        verificationBasis: 'Pemisahan arsitektural jalur tulis telemetri dari database OLTP utama',
        sourceStatus: 'illustrative'
      },
      {
        label: 'Ketahanan Sinkronisasi Area Sinyal Lemah',
        qualitativeResult: 'Pembaruan manifes dari perangkat lapangan tersinkronisasi kembali secara berurutan tanpa duplikasi catatan saat koneksi pulih.',
        verificationBasis: 'Validasi protokol kunci idempotensi pada skenario uji putus-sambung jaringan',
        sourceStatus: 'illustrative'
      }
    ],
    deliverablesHandedOver: [
      'Cetak Biru Arsitektur Event-Driven & Skema Kontrak Manifes',
      'Konfigurasi Klaster Kontainer & Kebijakan Auto-Healing',
      'Dasbor Pemantauan Antrean Regional (OpenTelemetry / Prometheus)',
      'Prosedur Penanganan Insiden Sinkronisasi Lapangan'
    ],
    lessonsLearned:
      'Dalam sistem logistik lapangan, merancang antarmuka API yang toleran terhadap pengiriman ulang (retry-safe) jauh lebih efektif daripada menuntut konektivitas jaringan yang selalu sempurna.'
  },
  {
    id: 'cs-public-portal',
    slug: 'portal-layanan-publik-terpadu',
    code: 'REF-2026-PUB',
    sectorId: 'public',
    sectorLabel: 'Sektor Publik & Layanan Esensial',
    serviceSlugs: ['security-hardening', 'cloud-foundation', 'data-rls-architecture'],
    title: 'Penguatan Keamanan Gerbang API & Arsitektur Caching Portal Layanan Publik',
    clientDescriptor: 'Skenario Referensi: Portal Layanan Terpadu & Perizinan Institusional (Nasional)',
    clientDisclosureType: 'sample',
    engagementType: 'Hardening Keamanan API, Caching Berlapis & Kesiapan Lonjakan Trafik',
    duration: '8 Minggu (3 Fase Implementasi)',
    deliveryMode: 'Audit Teknis, Rekayasa Penguatan & Transfer Pengetahuan',
    coverImage: resolveEnterpriseAssetUrl('images/case-public.jpg'),
    coverAlt: 'Area layanan publik modern dengan tata ruang bersih dan akses informasi digital',
    architectureDiagram: resolveEnterpriseAssetUrl('images/diagrams/arch-security-supplychain.svg'),
    summary:
      'Penataan arsitektur edge caching, perlindungan rute API dari penyalahgunaan otomatis, serta penerapan pipeline rilis terverifikasi untuk portal layanan dengan lonjakan akses musiman.',
    challenge:
      'Portal layanan mengalami peningkatan akses berkali-kali lipat pada tanggal pengumuman dan batas akhir pengajuan dokumen. Sebelumnya, setiap kunjungan halaman depan memicu kueri berulang ke database utama, sementara endpoint unggah dokumen belum memiliki validasi tipe konten dan batas laju (rate limiting) yang memadai.',
    constraints: [
      'Antarmuka publik harus tetap ringan dan dapat diakses dengan cepat dari berbagai wilayah dengan kualitas jaringan beragam.',
      'Seluruh dokumen yang diunggah pengguna wajib melalui validasi ketat dan disimpan terpisah dari direktori eksekusi aplikasi.',
      'Tim TI internal instansi harus dapat mengelola aturan perutean dan rilis pembaruan secara mandiri.'
    ],
    architectureDecisions: [
      {
        title: 'Penerapan Edge Caching & Pemisahan Aset Statis Ber-Hash',
        rationale:
          'Menyajikan halaman informasi publik dan aset statis melalui reverse proxy dengan header cache terukur sehingga database hanya memproses transaksi formulir aktif.'
      },
      {
        title: 'Gerbang Validasi Unggahan & Rate-Limiting Berjenjang',
        rationale:
          'Menerapkan pembatasan laju per alamat IP/sesi pada endpoint sensitif serta memvalidasi signature biner berkas sebelum dipindahkan ke object storage terisolasi.'
      },
      {
        title: 'Standarisasi Pipeline Build Kontainer & Pengujian Keamanan HTTP',
        rationale:
          'Menambahkan pengujian otomatis untuk memastikan header keamanan (CSP, HSTS, X-Content-Type-Options) dan proteksi directory traversal selalu aktif di setiap rilis.'
      }
    ],
    implementationPhases: [
      {
        phase: 'Fase 01 (Minggu 1-2)',
        title: 'Audit Keamanan Aplikasi & Analisis Titik Hambat Performa',
        scope: 'Pengujian permukaan API, evaluasi konfigurasi reverse proxy, dan profil kueri database.'
      },
      {
        phase: 'Fase 02 (Minggu 3-6)',
        title: 'Implementasi Edge Caching, Hardening Upload & Pipeline CI',
        scope: 'Penataan konfigurasi ingress, isolasi penyimpanan berkas, dan pembuatan suite pengujian keamanan.'
      },
      {
        phase: 'Fase 03 (Minggu 7-8)',
        title: 'Simulasi Uji Beban Terjadwal & Lokakarya Tim Pranata Komputer',
        scope: 'Pengujian ketahanan menghadapi lonjakan trafik simulasi dan serah terima pedoman operasional.'
      }
    ],
    outcomes: [
      {
        label: 'Efisiensi Beban Baca pada Basis Data Utama',
        qualitativeResult: 'Permintaan halaman informasi statis dan katalog pengumuman dilayani langsung dari lapisan cache tanpa membebani koneksi database transaksional.',
        verificationBasis: 'Arsitektur pemisahan cache aset publik dan transaksi sesi pengguna',
        sourceStatus: 'illustrative'
      },
      {
        label: 'Standarisasi Pengujian Keamanan Pra-Rilis',
        qualitativeResult: 'Setiap kandidat rilis diverifikasi otomatis terhadap konfigurasi header keamanan, batas ukuran payload, dan proteksi lintas-direktori.',
        verificationBasis: 'Integrasi suite pengujian keamanan otomatis pada alur rilis',
        sourceStatus: 'illustrative'
      }
    ],
    deliverablesHandedOver: [
      'Konfigurasi Reverse Proxy Ingress, Rate-Limiting & Security Headers',
      'Modul Validasi & Isolasi Penyimpanan Dokumen Unggahan',
      'Suite Pengujian Keamanan HTTP Otomatis',
      'Modul Pelatihan & Runbook Operasional bagi Tim TI Internal'
    ],
    lessonsLearned:
      'Kesiapan menghadapi lonjakan akses publik ditentukan oleh pemisahan tegas antara konten yang dapat di-cache secara agresif dan transaksi personal yang benar-benar membutuhkan koneksi database.'
  },
  {
    id: 'cs-manufacturing-erp',
    slug: 'modernisasi-erp-manufaktur-presisi',
    code: 'REF-2026-MFG',
    sectorId: 'manufacturing',
    sectorLabel: 'Manufaktur Presisi & Distribusi Industri',
    serviceSlugs: ['legacy-modernization', 'cloud-foundation'],
    title: 'Ekstraksi Bertahap Modul Pemesanan B2B & Lapisan Anti-Korupsi Sistem ERP Inti',
    clientDescriptor: 'Skenario Referensi: Grup Manufaktur Komponen Industri (Koridor Bekasi - Karawang)',
    clientDisclosureType: 'sample',
    engagementType: 'Modernisasi Sistem Warisan (Strangler Fig) & Integrasi API',
    duration: '14 Minggu (3 Fase Implementasi)',
    deliveryMode: 'Arsitektur Transisi & Pendampingan Ekstraksi Modul',
    coverImage: resolveEnterpriseAssetUrl('images/case-manufacturing.jpg'),
    coverAlt: 'Lini otomasi industri dan pemantauan produksi pada fasilitas manufaktur presisi',
    architectureDiagram: resolveEnterpriseAssetUrl('images/diagrams/arch-legacy-strangler.svg'),
    summary:
      'Penerapan pola Strangler Fig dan Anti-Corruption Layer (ACL) untuk memodernisasi portal pemesanan distributor dan visibilitas stok tanpa mengganti sistem ERP lantai pabrik secara mendadak.',
    challenge:
      'Perusahaan mengandalkan sistem ERP inti yang telah berjalan lebih dari sepuluh tahun untuk penjadwalan produksi dan akuntansi pabrik. Ketika manajemen ingin meluncurkan portal pemesanan mandiri bagi ratusan distributor B2B, koneksi langsung ke database ERP lama menimbulkan risiko perlambatan proses penjadwalan pabrik.',
    constraints: [
      'Operasi penjadwalan produksi harian di lantai pabrik tidak boleh terganggu selama proses pengembangan berlangsung.',
      'Skema penamaan tabel yang rumit dari ERP lama tidak boleh bocor ke dalam model domain aplikasi B2B baru.',
      'Tim internal membutuhkan pola arsitektur yang dapat mereka gunakan kembali untuk mengekstrak modul-modul berikutnya.'
    ],
    architectureDecisions: [
      {
        title: 'Pembangunan Anti-Corruption Layer (ACL) Berbasis Kontrak Domain Bersih',
        rationale:
          'Menerjemahkan struktur data ERP warisan ke dalam skema API modern yang bersih sehingga layanan portal distributor sepenuhnya terisolasi dari perubahan internal ERP.'
      },
      {
        title: 'Replika Baca Terjadwal & Antrean Pesanan Asinkron',
        rationale:
          'Melayani pengecekan ketersediaan stok dari penyimpanan baca yang disinkronkan secara terukur, serta mengirim pesanan tervalidasi ke ERP inti melalui antrean terkelola.'
      },
      {
        title: 'Perutean Canary Bertahap Berdasarkan Kelompok Distributor',
        rationale:
          'Memungkinkan uji coba portal baru pada sepuluh mitra distributor percontohan sebelum dialihkan penuh untuk seluruh jaringan distribusi.'
      }
    ],
    implementationPhases: [
      {
        phase: 'Fase 01 (Minggu 1-4)',
        title: 'Pemetaan Konteks Domain & Desain Kontrak ACL',
        scope: 'Identifikasi batas domain katalog, stok, dan faktur serta spesifikasi kontrak OpenAPI.'
      },
      {
        phase: 'Fase 02 (Minggu 5-10)',
        title: 'Pembangunan Layanan Adapter ACL & Portal Pemesanan Modular',
        scope: 'Implementasi lapisan translasi data, antrean sinkronisasi pesanan, dan pengujian paritas data.'
      },
      {
        phase: 'Fase 03 (Minggu 11-14)',
        title: 'Pilot Canary Bersama Distributor & Serah Terima Cetak Biru',
        scope: 'Peralihan bertahap mitra distributor dan pembekalan tim rekayasa internal untuk fase ekstraksi selanjutnya.'
      }
    ],
    outcomes: [
      {
        label: 'Isolasi Beban Sistem ERP Lantai Pabrik',
        qualitativeResult: 'Aktivitas pencarian katalog dan pengecekan stok oleh distributor B2B tidak lagi membebani proses transaksi internal pabrik.',
        verificationBasis: 'Pemisahan jalur baca portal eksternal melalui lapisan ACL dan replika data',
        sourceStatus: 'illustrative'
      },
      {
        label: 'Kemandirian Siklus Rilis Modul Baru',
        qualitativeResult: 'Tim pengembang dapat memperbarui fitur portal distributor tanpa harus melakukan kompilasi ulang pada sistem monolit ERP lama.',
        verificationBasis: 'Dekopel siklus deployment layanan baru dari repositori warisan',
        sourceStatus: 'illustrative'
      }
    ],
    deliverablesHandedOver: [
      'Peta Bounded Context & Cetak Biru Transisi Strangler Fig',
      'Layanan Adapter Anti-Corruption Layer (ACL) & Dokumentasi OpenAPI',
      'Konfigurasi Canary Routing & Skrip Verifikasi Paritas Data',
      'Panduan Standar Ekstraksi Modul untuk Tim Rekayasa Internal'
    ],
    lessonsLearned:
      'Modernisasi sistem industri paling aman dicapai dengan membangun dinding pembatas (Anti-Corruption Layer) yang rapi terlebih dahulu sebelum menulis ulang logika bisnis.'
  }
];

export const ENTERPRISE_LEADERSHIP: LeadershipProfile[] = [
  {
    id: 'lead-hendra',
    initials: 'HW',
    portraitImage: resolveEnterpriseAssetUrl('images/portraits/leader-hendra.svg'),
    name: 'Ir. Hendra Wijaya, M.Kom.',
    role: 'Managing Partner & Principal Cloud Architect',
    practice: 'cloud',
    practiceLabel: 'Arsitektur Cloud & Infrastruktur',
    summary:
      'Memimpin praktik perancangan Cloud Landing Zone, ketahanan topologi multi-zona, dan tata kelola infrastruktur untuk klien sektor keuangan serta logistik nasional.',
    extendedBio:
      'Berpengalaman lebih dari 14 tahun dalam perancangan infrastruktur sistem terdistribusi di Indonesia dan Asia Tenggara. Hendra memfokuskan pendekatannya pada arsitektur yang sederhana, dapat diaudit, dan bebas dari ketergantungan berlebih terhadap fitur proprietari satu vendor cloud.',
    focusAreas: ['Multi-Zone Cloud Architecture', 'Infrastructure as Code', 'Disaster Recovery Engineering'],
    advisoryScope: ['Tinjauan Arsitektur Dewan Direksi / CTO', 'Perencanaan Kapasitas & Pemulihan Bencana', 'Audit Kesiapan Produksi (Production Readiness Review)'],
    location: 'Jakarta',
    isSampleProfile: true
  },
  {
    id: 'lead-nirmala',
    initials: 'NP',
    portraitImage: resolveEnterpriseAssetUrl('images/portraits/leader-nirmala.svg'),
    name: 'Nirmala Pramesti, S.T., M.Sc.',
    role: 'Head of Data Architecture & Multi-Tenant Systems',
    practice: 'platform',
    practiceLabel: 'Rekayasa Platform & Basis Data',
    summary:
      'Spesialis arsitektur PostgreSQL berkinerja tinggi, kebijakan isolasi Row-Level Security (RLS), serta desain penyimpanan data terdistribusi untuk platform SaaS B2B.',
    extendedBio:
      'Nirmala mendampingi tim rekayasa dalam menata skema database berskala besar, merancang strategi partisi tabel tanpa waktu henti, serta menegakkan isolasi data tingkat baris untuk memenuhi persyaratan kepatuhan institusional.',
    focusAreas: ['PostgreSQL RLS & Partitioning', 'Redis Cache Isolation', 'Zero-Downtime Schema Migration'],
    advisoryScope: ['Audit Skema & Kueri Berkinerja Tinggi', 'Desain Isolasi Multi-Tenant B2B', 'Strategi Konsolidasi Basis Data'],
    location: 'Jakarta & Bandung',
    isSampleProfile: true
  },
  {
    id: 'lead-baskoro',
    initials: 'BD',
    portraitImage: resolveEnterpriseAssetUrl('images/portraits/leader-baskoro.svg'),
    name: 'Baskoro Danuarta, S.Kom.',
    role: 'Principal Security & DevSecOps Architect',
    practice: 'security',
    practiceLabel: 'Keamanan Aplikasi & Supply Chain',
    summary:
      'Mengarahkan praktik pemodelan ancaman (threat modeling), penguatan gerbang API Zero-Trust, dan otomatisasi pengujian keamanan di pipeline CI/CD.',
    extendedBio:
      'Baskoro berfokus pada penyatuan standar keamanan langsung ke dalam alur kerja harian pengembang perangkat lunak. Ia merancang pengujian keamanan otomatis dan kebijakan kontainer non-root yang praktis dijalankan oleh tim internal.',
    focusAreas: ['OWASP API Security', 'Software Supply Chain (SBOM)', 'Container Runtime Hardening'],
    advisoryScope: ['Threat Modeling Arsitektur API', 'Hardening Pipeline CI/CD & Kontainer', 'Pendampingan Kesiapan Audit Keamanan'],
    location: 'Jakarta',
    isSampleProfile: true
  },
  {
    id: 'lead-larasati',
    initials: 'LK',
    portraitImage: resolveEnterpriseAssetUrl('images/portraits/leader-larasati.svg'),
    name: 'Larasati Kusuma, S.T., MBA',
    role: 'Director of Program Delivery & Legacy Modernization',
    practice: 'delivery',
    practiceLabel: 'Modernisasi Sistem & Tata Kelola Program',
    summary:
      'Mengawal eksekusi dekomposisi sistem warisan, penyelarasan lintas-pemangku kepentingan, serta keberhasilan serah terima operasional ke tim internal klien.',
    extendedBio:
      'Larasati menjembatani keputusan arsitektur teknis dengan prioritas investasi bisnis. Ia memimpin program modernisasi ERP dan sistem inti menggunakan pola bertahap yang meminimalkan gangguan terhadap operasional harian perusahaan.',
    focusAreas: ['Strangler Fig Modernization', 'Technical Program Governance', 'Engineering Enablement & Handover'],
    advisoryScope: ['Peta Jalan Modernisasi Sistem Inti', 'Tata Kelola Risiko Cutover Produksi', 'Desain Organisasi & Serah Terima Runbook'],
    location: 'Surabaya & Jakarta',
    isSampleProfile: true
  }
];

export const ENTERPRISE_INSIGHTS: InsightArticle[] = [
  {
    id: 'ins-01',
    slug: 'pola-isolasi-data-multi-tenant-postgresql-rls',
    code: 'WP-2026-01',
    category: 'arsitektur',
    categoryLabel: 'Arsitektur Data & Multi-Tenancy',
    title: 'Menegakkan Isolasi Data Multi-Tenant dengan PostgreSQL Row-Level Security (RLS)',
    subtitle:
      'Mengapa filter klausa WHERE di lapisan aplikasi tidak cukup untuk platform B2B, dan bagaimana merancang kebijakan RLS berbasis transaksi yang aman.',
    publishedAt: '12 Oktober 2026',
    authorId: 'lead-nirmala',
    coverImage: resolveEnterpriseAssetUrl('images/insight-engineering-desk.jpg'),
    coverAlt: 'Meja kerja arsitek sistem dengan cetak biru diagram aliran data dan laptop',
    summary:
      'Panduan arsitektural merancang isolasi baris data PostgreSQL menggunakan variabel sesi transaksi lokal serta strategi indeks komposit untuk menjaga performa kueri.',
    keyTakeaways: [
      'Kebijakan RLS di level mesin database bertindak sebagai jaring pengaman terakhir apabila pengembang lupa menyertakan filter organisasi pada kueri aplikasi.',
      'Gunakan `SET LOCAL` di dalam blok transaksi agar konteks tenant tidak bocor ke sesi lain saat menggunakan connection pooler.',
      'Selalu pasangkan kebijakan RLS dengan indeks komposit yang menempatkan `tenant_id` sebagai kolom pertama.'
    ],
    sections: [
      {
        id: 'risiko-filter-aplikasi',
        heading: '1. Risiko Mengandalkan Filter di Lapisan Aplikasi Semata',
        paragraphs: [
          'Sebagian besar aplikasi SaaS B2B memulai perjalanannya dengan pendekatan shared-schema: seluruh penyewa (tenant) berbagi tabel yang sama dan dibedakan oleh kolom `tenant_id`. Selama fase awal, tim pengembang mengandalkan fungsi repositori atau ORM untuk menambahkan klausa `WHERE tenant_id = ?` pada setiap kueri.',
          'Masalah muncul ketika kompleksitas produk meningkat. Penambahan fitur ekspor laporan, kueri agregasi lintas-tabel, atau endpoint pencarian baru membuka peluang terlewatnya satu filter kondisi. Dalam konteks enterprise, satu celah kueri sudah cukup untuk menggugurkan kepercayaan klien institusional.'
        ],
        callout: {
          title: 'Prinsip Pertahanan Berlapis (Defense-in-Depth)',
          body: 'Aplikasi tetap wajib memvalidasi hak akses organisasi di lapisan handler HTTP/gRPC, namun mesin database PostgreSQL harus menolak pengembalian baris data apabila konteks sesi tenant tidak cocok atau belum disetel.'
        }
      },
      {
        id: 'implementasi-rls-transaksi',
        heading: '2. Pola Kebijakan RLS Berbasis Konteks Transaksi Lokal',
        paragraphs: [
          'Agar kompatibel dengan connection pooling modern, jangan gunakan pengaturan sesi global yang bertahan sepanjang umur koneksi TCP. Sebaliknya, bungkus setiap operasi basis data dalam transaksi dan setel parameter konfigurasi kustom menggunakan `SET LOCAL`.'
        ],
        codeSnippet: {
          caption: 'Contoh deklarasi kebijakan PostgreSQL RLS yang bersifat fail-closed:',
          language: 'sql',
          code: `ALTER TABLE ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE ledger_entries FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON ledger_entries
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
  )
  WITH CHECK (
    tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
  );`
        }
      },
      {
        id: 'indeks-dan-redis',
        heading: '3. Penyelarasan Indeks Komposit & Ruang Nama Cache Redis',
        paragraphs: [
          'Setelah RLS aktif, setiap pemindaian tabel akan mengevaluasi predikat `tenant_id`. Pastikan seluruh indeks pencarian utama didefinisikan secara komposit dengan `tenant_id` di posisi terdepan, misalnya `(tenant_id, created_at DESC)`.',
          'Selain lapisan SQL, terapkan disiplin yang sama pada lapisan penyimpanan sementara (caching). Setiap kunci Redis wajib dienkapsulasi melalui helper kanonik dengan pola `tenant:{tenant_id}:{domain}:{key}` untuk mencegah polusi data lintas-organisasi.'
        ]
      }
    ]
  },
  {
    id: 'ins-02',
    slug: 'strategi-strangler-fig-modernisasi-monolit-tanpa-downtime',
    code: 'WP-2026-02',
    category: 'arsitektur',
    categoryLabel: 'Modernisasi Sistem Inti',
    title: 'Dekomposisi Sistem Warisan Secara Terukur dengan Pola Strangler Fig & ACL',
    subtitle:
      'Kerangka kerja praktis bagi CTO dan VP of Engineering untuk memodernisasi modul bisnis kritis tanpa menjebak organisasi dalam proyek penulisan ulang total.',
    publishedAt: '28 Oktober 2026',
    authorId: 'lead-larasati',
    coverImage: resolveEnterpriseAssetUrl('images/case-manufacturing.jpg'),
    coverAlt: 'Operasional manufaktur terotomasi yang terintegrasi dengan platform perangkat lunak modern',
    summary:
      'Pendekatan evolusioner menggantikan modul sistem warisan satu per satu melalui perutean proxy, lapisan Anti-Corruption Layer (ACL), dan validasi trafik bayangan.',
    keyTakeaways: [
      'Penulisan ulang total (big-bang rewrite) hampir selalu gagal karena target bisnis terus bergerak selama tahun-tahun pengembangan.',
      'Anti-Corruption Layer (ACL) mencegah struktur tabel lama yang rumit mencemari desain domain pada layanan baru.',
      'Gunakan perutean canary dan perbandingan respons bayangan (shadow reads) sebelum memutus ketergantungan pada modul lama.'
    ],
    sections: [
      {
        id: 'jebakan-big-bang',
        heading: '1. Mengapa Penulisan Ulang Total Sering Membeku di Tengah Jalan',
        paragraphs: [
          'Ketika sistem inti berusia lebih dari satu dekade mulai sulit dimodifikasi, godaan terbesar tim teknis adalah mengusulkan pembangunan sistem pengganti dari nol. Sayangnya, sistem lama tersebut menyimpan ratusan aturan bisnis tepi (edge cases) yang tidak pernah tertulis di dokumentasi mana pun selain di dalam kode sumber itu sendiri.',
          'Akibatnya, tim modernisasi menghabiskan belasan bulan hanya untuk mengejar paritas fitur dengan sistem lama, sementara kebutuhan bisnis baru tetap harus ditambahkan ke kedua sistem secara paralel.'
        ]
      },
      {
        id: 'peran-acl',
        heading: '2. Membangun Anti-Corruption Layer (ACL) sebagai Jembatan',
        paragraphs: [
          'Langkah pertama dalam pola Strangler Fig bukanlah memecah database, melainkan menempatkan proxy perutean di depan sistem dan membangun Anti-Corruption Layer. ACL bertugas menerjemahkan struktur data lama ke dalam kontrak domain baru yang bersih.'
        ],
        codeSnippet: {
          caption: 'Konfigurasi konseptual perutean bertahap pada lapisan ingress:',
          language: 'yaml',
          code: `# Rute modul katalog B2B telah diekstrak ke layanan modern
/api/v2/distributor/catalog/*  ->  service://b2b-catalog-modern:8080

# Rute akuntansi pabrik masih dilayani oleh ERP inti melalui ACL
/api/v2/factory/ledger/*       ->  service://erp-acl-adapter:8090`
        }
      },
      {
        id: 'kriteria-ekstraksi',
        heading: '3. Memilih Modul Pertama yang Tepat untuk Diekstraksi',
        paragraphs: [
          'Jangan memulai modernisasi dari modul yang paling jarang berubah atau justru modul akuntansi paling rumit. Pilihlah domain yang memiliki frekuensi perubahan bisnis tinggi dan batas ketergantungan data yang jelas, seperti portal pemesanan mitra atau layanan notifikasi status pengiriman.'
        ]
      }
    ]
  },
  {
    id: 'ins-03',
    slug: 'gerbang-keamanan-ci-cd-dan-rantai-pasok-kontainer',
    code: 'WP-2026-03',
    category: 'keamanan',
    categoryLabel: 'Keamanan & DevSecOps',
    title: 'Merancang Gerbang Keamanan CI/CD & Integritas Rantai Pasok Kontainer',
    subtitle:
      'Mengintegrasikan pemindaian statis, inventarisasi SBOM, dan pengujian keamanan HTTP otomatis ke dalam alur rilis tanpa menghambat produktivitas pengembang.',
    publishedAt: '05 November 2026',
    authorId: 'lead-baskoro',
    coverImage: resolveEnterpriseAssetUrl('images/about-studio.jpg'),
    coverAlt: 'Tim arsitek keamanan meninjau cetak biru pertahanan sistem dan alur rilis perangkat lunak',
    summary:
      'Standar praktis pengamanan pipeline build hingga runtime kontainer non-root untuk organisasi yang menargetkan kesiapan audit keamanan enterprise.',
    keyTakeaways: [
      'Pisahkan proses integrasi kode pada cabang pengembangan dari proses pembuatan image rilis produksi yang hanya dipicu oleh tag versi terverifikasi.',
      'Kontainer produksi wajib berjalan sebagai pengguna non-root dengan sistem berkas root read-only dan batasan memori eksplisit.',
      'Pengujian keamanan black-box otomatis di pipeline CI menangkap regresi header keamanan dan celah otorisasi sebelum kode digabungkan.'
    ],
    sections: [
      {
        id: 'keamanan-sebagai-kode',
        heading: '1. Menggeser Pemeriksaan Keamanan ke Setiap Pull Request',
        paragraphs: [
          'Audit penetrasi periodik tetap penting, namun mengandalkan pengujian manual semata membuat celah konfigurasi baru terdeteksi berminggu-minggu setelah kode ditulis. Dengan menyematkan rangkaian pengujian keamanan HTTP otomatis langsung di repositori, setiap perubahan rute API langsung diuji terhadap skenario injeksi, manipulasi token JWT, dan traversal direktori.'
        ]
      },
      {
        id: 'hardening-kontainer',
        heading: '2. Standar Minimal Hardening Runtime Kontainer Produksi',
        paragraphs: [
          'Sebuah image kontainer yang bersih dari kerentanan pustaka tetap berisiko tinggi apabila dijalankan dengan hak akses root di dalam host. Standar kami mewajibkan pembuatan image multi-stage minimal dan deklarasi pengguna non-privilese.'
        ],
        codeSnippet: {
          caption: 'Potongan Dockerfile multi-stage dengan pengguna non-root dan biner statis:',
          language: 'dockerfile',
          code: `FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app
COPY --from=builder --chown=nonroot:nonroot /out/service-api /app/service-api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/app/service-api"]`
        }
      },
      {
        id: 'tata-kelola-rilis',
        heading: '3. Disiplin Rilis Berbasis Tag SemVer & Artefak Terverifikasi',
        paragraphs: [
          'Hindari mempublikasikan image kontainer produksi dari setiap push ke cabang pengembangan. Gunakan skema penandaan versi semantik per-layanan sehingga setiap image yang berjalan di klaster produksi dapat ditelusuri kembali secara presisi ke komit kode dan laporan pengujiannya.'
        ]
      }
    ]
  },
  {
    id: 'ins-04',
    slug: 'observabilitas-dan-kesiapan-operasional-sistem-terdistribusi',
    code: 'WP-2026-04',
    category: 'operasional',
    categoryLabel: 'Keandalan Operasional & SRE',
    title: 'Kesiapan Operasional (Production Readiness): Dari Telemetri ke Runbook Insiden',
    subtitle:
      'Mengapa dasbor metrik yang penuh grafik sering gagal membantu saat insiden nyata terjadi, dan cara menyusun indikator kesehatan layanan yang dapat ditindaklanjuti.',
    publishedAt: '14 November 2026',
    authorId: 'lead-hendra',
    coverImage: resolveEnterpriseAssetUrl('images/service-cloud-topology.jpg'),
    coverAlt: 'Insinyur keandalan sistem memantau topologi layanan dan metrik operasional di ruang kontrol',
    summary:
      'Kerangka daftar periksa kesiapan produksi mencakup propagasi korelasi trace, anggaran latensi, graceful shutdown, dan buku pedoman penanganan insiden.',
    keyTakeaways: [
      'Setiap peringatan (alert) yang membangunkan insinyur piket wajib memiliki tautan langsung ke prosedur tindakan di dalam runbook.',
      'Propagasi `X-Request-ID` atau konteks OpenTelemetry lintas-layanan memangkas waktu pelacakan akar masalah secara signifikan.',
      'Pastikan setiap layanan menangani sinyal `SIGTERM` dengan menyelesaikan transaksi aktif sebelum menutup koneksi database.'
    ],
    sections: [
      {
        id: 'tiga-pilar-kontekstual',
        heading: '1. Menyatukan Log Terstruktur, Metrik & Jejak Distribusi',
        paragraphs: [
          'Banyak tim mengumpulkan jutaan baris log teks bebas tanpa struktur JSON yang konsisten. Saat terjadi lonjakan galat HTTP 5xx, insinyur kesulitan mengaitkan log di gerbang API dengan kueri yang gagal di layanan hilir.',
          'Dengan menyertakan atribut `trace_id`, `tenant_id`, dan `service_version` secara terstruktur pada setiap entri log, tim operasional dapat menelusuri perjalanan satu transaksi dari ujung ke ujung dalam hitungan detik.'
        ]
      },
      {
        id: 'graceful-shutdown',
        heading: '2. Mencegah Kegagalan Transaksi Saat Deployment Berjalan',
        paragraphs: [
          'Pada lingkungan kontainer yang sering melakukan pembaruan bergulir (rolling update), kegagalan menangani sinyal penghentian proses akan memutus koneksi klien yang sedang berlangsung.'
        ],
        callout: {
          title: 'Standar Graceful Termination',
          body: 'Saat menerima sinyal SIGTERM, layanan harus segera menandai endpoint kesiapan (readiness probe) sebagai tidak menerima trafik baru, memberikan jeda bagi load balancer memperbarui tabel rute, dan menyelesaikan transaksi database aktif sebelum keluar.'
        }
      },
      {
        id: 'budaya-runbook',
        heading: '3. Serah Terima Runbook yang Hidup dan Teruji',
        paragraphs: [
          'Arsitektur yang baik diukur dari seberapa tenang tim internal Anda saat menghadapi gangguan komponen di luar jam kerja. Oleh karena itu, setiap program pendampingan kami selalu ditutup dengan simulasi latihan pemulihan (game day) menggunakan runbook yang telah disusun bersama.'
        ]
      }
    ]
  }
];

export const ENTERPRISE_GLOBAL_FAQS: ServiceFaqItem[] = [
  {
    question: 'Bagaimana model kerja sama konsultasi di Nusantara Cloud Systems?',
    answer:
      'Kami bekerja dalam dua skema utama: (1) Audit & Cetak Biru Arsitektur berdurasi 3-4 minggu untuk menghasilkan peta jalan teknis dan dokumen ADR, atau (2) Pendampingan Implementasi & Serah Terima selama 6-14 minggu di mana arsitek prinsipal kami bekerja berdampingan dengan tim rekayasa Anda.'
  },
  {
    question: 'Apakah kami dapat menandatangani NDA sebelum membagikan detail topologi sistem?',
    answer:
      'Tentu. Anda dapat mencentang opsi kebutuhan Perjanjian Kerahasiaan (NDA) pada formulir Pengajuan Konsultasi. Tim kami akan mengirimkan draf NDA korporat standar sebelum sesi tinjauan arsitektur mendalam dimulai.'
  },
  {
    question: 'Apakah seluruh artefak kode dan dokumentasi menjadi milik organisasi kami?',
    answer:
      'Ya, sepenuhnya. Seluruh dokumen Architecture Decision Record (ADR), skrip Infrastructure-as-Code, suite pengujian keamanan, dan runbook operasional diserahkan ke repositori internal organisasi Anda tanpa penguncian lisensi.'
  },
  {
    question: 'Apakah Nusantara Cloud Systems mendukung infrastruktur on-premise maupun multi-cloud?',
    answer:
      'Ya. Kami merancang arsitektur berbasis standar terbuka (Linux containers, PostgreSQL, Redis, OpenTelemetry, Terraform) yang dapat dioperasikan di pusat data internal (on-premise), cloud domestik Indonesia, maupun penyedia cloud global.'
  }
];

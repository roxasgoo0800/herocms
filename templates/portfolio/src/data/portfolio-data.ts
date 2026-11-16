export interface PortfolioProject {
  slug: string;
  domain: 'infrastructure' | 'backend' | 'security';
  title: string;
  summary: string;
  problem: string;
  architecture: string;
  metric: string;
  imageUrl: string;
  imageAlt: string;
  stack: string[];
  repoUrl: string;
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: 'container-orchestrator-sdk',
    domain: 'infrastructure',
    title: 'Daemon Orkestrasi Kontainer Tenant Go + Docker SDK',
    summary: 'Layanan kontrol headless untuk provisioning kontainer Nginx non-root dengan batas memori cgroups v2 dan rute Traefik dinamis.',
    problem: 'Menjalankan ratusan situs pelanggan di satu VM memerlukan isolasi proses, batasan memori ketat, dan konfigurasi ingress otomatis tanpa campur tangan manual.',
    architecture: 'Daemon Go berkomunikasi langsung dengan Docker socket melalui API terautentikasi secret internal, menyiapkan direktori publik terisolasi, dan menulis label Traefik per subdomain.',
    metric: 'Provision < 450ms • cgroups v2',
    imageUrl: './images/work-orchestrator.jpg',
    imageAlt: 'Visualisasi arsitektur klaster kontainer terisolasi multi-node',
    stack: ['Go', 'Docker Engine SDK', 'Traefik v3', 'Redis'],
    repoUrl: 'https://github.com/rizalfahmi'
  },
  {
    slug: 'multi-tenant-rls-ledger',
    domain: 'backend',
    title: 'Lapisan Isolasi Data PostgreSQL Row-Level Security',
    summary: 'Skema basis data multi-penyewa yang menjamin pemisahan data di tingkat engine SQL disertai invalidasi cache Redis berbasis prefiks tenant.',
    problem: 'Kueri aplikasi yang lupa menyertakan klausa tenant berisiko membocorkan data antar organisasi.',
    architecture: 'Kebijakan RLS PostgreSQL dipadukan dengan lapisan repository Go yang menetapkan konteks tenant serta kunci cache terpartisi per tenant.',
    metric: '100% Enforced at SQL Engine',
    imageUrl: './images/work-rls-ledger.svg',
    imageAlt: 'Diagram isolasi baris data PostgreSQL Row-Level Security dan partisi cache Redis',
    stack: ['PostgreSQL 16', 'Row-Level Security', 'Redis', 'Go Gin'],
    repoUrl: 'https://github.com/rizalfahmi'
  },
  {
    slug: 'blackbox-http-pentest-runner',
    domain: 'security',
    title: 'Suite Uji Penetrasi HTTP Otomatis Per-Service',
    summary: 'Rangkaian verifikasi keamanan pra-komit untuk menguji injeksi rute Traefik, traversal direktori, brute-force login, dan header CORS.',
    problem: 'Perubahan konfigurasi middleware atau validator input sering kali lolos dari uji unit biasa.',
    architecture: 'Paket pengujian Go testing yang mengirim payload berbahaya terukur ke setiap endpoint aktif sebelum PR dapat digabungkan.',
    metric: 'Zero High/Critical Release Gate',
    imageUrl: './images/work-pentest-suite.svg',
    imageAlt: 'Output suite pengujian penetrasi HTTP otomatis per microservice',
    stack: ['Go Testing', 'HTTP Security', 'CWE-20/CWE-93', 'CI Gate'],
    repoUrl: 'https://github.com/rizalfahmi'
  }
];

export const EXPERIENCE_ITEMS = [
  {
    period: '2024 - Sekarang',
    role: 'Principal Systems & Platform Engineer',
    org: 'Stack Studio / HeroCMS Platform',
    notes: 'Merancang arsitektur orkestrasi kontainer multi-tenant, layanan BFF Go, dan pipeline rilis mandiri per microservice.'
  },
  {
    period: '2022 - 2024',
    role: 'Backend & Cloud Infrastructure Engineer',
    org: 'Layanan Komputasi Terdistribusi Regional',
    notes: 'Mengelola klaster Docker produksi, integrasi penyimpanan objek S3 MinIO, serta optimasi kueri PostgreSQL.'
  },
  {
    period: '2020 - 2022',
    role: 'Software Engineer',
    org: 'Studio Rekayasa Aplikasi Web',
    notes: 'Membangun aplikasi web Vue/TypeScript dengan fokus aksesibilitas keyboard, tata letak responsif, dan pengurangan ukuran bundel.'
  }
];

export const SKILL_GROUPS = [
  {
    domain: 'infrastructure',
    label: 'Infrastruktur & Kontainer',
    items: ['Docker Engine SDK', 'Linux cgroups v2', 'Traefik v3 Reverse Proxy', 'Nginx Alpine Non-Root', 'Cloudflare Tunnel']
  },
  {
    domain: 'backend',
    label: 'Backend & Penyimpanan Data',
    items: ['Golang (Gin, net/http)', 'PostgreSQL 16 + RLS', 'Redis 7 Cache & Mutex', 'MinIO S3 Object Storage', 'Kafka / Redpanda']
  },
  {
    domain: 'security',
    label: 'Keamanan & Frontend',
    items: ['JWT & Stateful Session', 'CSRF Double-Submit Cookie', 'TypeScript & Vite', 'Native CSS3 Architecture', 'Automated HTTP Pentesting']
  }
];

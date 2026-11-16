export interface LessonItem {
  id: string;
  title: string;
  duration: string;
  summary: string;
  keyTakeaway: string;
}

export interface CourseItem {
  slug: string;
  category: 'docker' | 'database' | 'security';
  categoryLabel: string;
  level: string;
  totalDuration: string;
  title: string;
  instructor: string;
  instructorRole: string;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  lessons: LessonItem[];
}

export const COURSES: CourseItem[] = [
  {
    slug: 'docker-isolation-cgroups',
    category: 'docker',
    categoryLabel: 'Infrastruktur Kontainer',
    level: 'Menengah',
    totalDuration: '48 menit',
    title: 'Orkestrasi Kontainer Produksi & Isolasi Kernel cgroups v2',
    instructor: 'Bagas Wirawan',
    instructorRole: 'Principal Infrastructure Architect',
    imageUrl: './images/course-docker.jpg',
    imageAlt: 'Ilustrasi 3D kontainer Linux terisolasi dengan batas kernel cgroups v2',
    summary: 'Pelajari cara menjalankan layanan web pelanggan secara terisolasi dengan batas RAM/CPU serta root filesystem read-only.',
    lessons: [
      {
        id: 'd-1',
        title: '01. Namespaces, cgroups v2, dan Kontainer Non-Root',
        duration: '14 menit',
        summary: 'Memahami bagaimana proses di dalam kontainer dibatasi agar tidak memengaruhi host maupun kontainer tetangga.',
        keyTakeaway: 'Selalu tetapkan UID non-root (misal 10001) serta batasi memori swap agar kontainer tetap terkendali.'
      },
      {
        id: 'd-2',
        title: '02. Merancang Image Nginx Alpine yang Ramping & Aman',
        duration: '18 menit',
        summary: 'Menyiapkan direktori sementara di /tmp dan menghapus hak kapabilitas kernel yang tidak diperlukan.',
        keyTakeaway: 'ReadonlyRootfs dipadukan dengan mount tmpfs pada /tmp dan /run mencegah modifikasi biner saat runtime.'
      },
      {
        id: 'd-3',
        title: '03. Perutean Dinamis Subdomain via Label Traefik v3',
        duration: '16 menit',
        summary: 'Menghubungkan jaringan edge dan memvalidasi nama host agar tidak terjadi injeksi aturan router.',
        keyTakeaway: 'Terapkan validasi pola subdomain RFC-1123 sebelum meneruskan input pengguna ke label router.'
      }
    ]
  },
  {
    slug: 'postgresql-rls-multi-tenant',
    category: 'database',
    categoryLabel: 'Basis Data',
    level: 'Menengah',
    totalDuration: '28 menit',
    title: 'Pemodelan Multi-Tenant PostgreSQL dengan Row-Level Security',
    instructor: 'Sinta Rahmawati',
    instructorRole: 'Database Reliability Lead',
    imageUrl: './images/course-database.svg',
    imageAlt: 'Diagram skema kebijakan isolasi baris PostgreSQL RLS dan partisi cache Redis',
    summary: 'Membangun pemisahan data antar penyewa langsung di engine PostgreSQL dilengkapi pola cache Redis.',
    lessons: [
      {
        id: 'p-1',
        title: '01. Desain Skema Tenant & Kebijakan RLS Dasar',
        duration: '15 menit',
        summary: 'Mengaktifkan ROW LEVEL SECURITY pada tabel utama dan menulis ekspresi USING berbasis sesi.',
        keyTakeaway: 'Pastikan user aplikasi tidak berstatus SUPERUSER agar kebijakan RLS selalu dievaluasi.'
      },
      {
        id: 'p-2',
        title: '02. Pola Invalidasi Cache Redis Berbasis Prefiks',
        duration: '13 menit',
        summary: 'Mengelola pembacaan cepat melalui Redis sekaligus menjaga konsistensi setelah pembaruan data.',
        keyTakeaway: 'Gunakan kunci berprefiks tenant:<id>:menu: agar pembersihan cache berlangsung deterministik.'
      }
    ]
  },
  {
    slug: 'web-security-pentest-workflow',
    category: 'security',
    categoryLabel: 'Keamanan Web',
    level: 'Lanjutan',
    totalDuration: '36 menit',
    title: 'Verifikasi Keamanan API Go & Pengujian Penetrasi Otomatis',
    instructor: 'Bagas Wirawan',
    instructorRole: 'Principal Infrastructure Architect',
    imageUrl: './images/course-security.svg',
    imageAlt: 'Diagram proteksi CSRF, rate limiting, dan suite pengujian penetrasi HTTP otomatis',
    summary: 'Menyusun proteksi CSRF double-submit cookie, header keamanan HTTP, dan suite pengujian black-box.',
    lessons: [
      {
        id: 's-1',
        title: '01. Proteksi CSRF, CORS Terbatas, dan Rate Limiting',
        duration: '17 menit',
        summary: 'Menolak origin liar saat kredensial aktif dan mewajibkan token CSRF pada metode mutasi.',
        keyTakeaway: 'Hindari Access-Control-Allow-Origin: * saat endpoint memakai cookie sesi atau kredensial.'
      },
      {
        id: 's-2',
        title: '02. Menulis Suite Uji Penetrasi HTTP Pra-Commit',
        duration: '19 menit',
        summary: 'Menguji traversal jalur direktori dan payload injeksi secara otomatis setiap kali layanan diubah.',
        keyTakeaway: 'Gabungkan pengujian keamanan ke alur kerja sebelum commit agar regresi segera terdeteksi.'
      }
    ]
  }
];

const PROGRESS_KEY = 'akademi_progress_v1';
const NOTES_KEY = 'akademi_notes_v1';

export function getCompletedLessonIds(): string[] {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setLessonCompleted(lessonId: string, done: boolean): string[] {
  const current = new Set(getCompletedLessonIds());
  if (done) current.add(lessonId);
  else current.delete(lessonId);
  const next = Array.from(current);
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function saveLessonNote(lessonId: string, text: string): void {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[lessonId] = text;
    localStorage.setItem(NOTES_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getLessonNote(lessonId: string): string {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return typeof map[lessonId] === 'string' ? map[lessonId] : '';
  } catch {
    return '';
  }
}

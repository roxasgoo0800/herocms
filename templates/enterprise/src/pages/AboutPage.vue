<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

const deliveryMethodology = [
  {
    step: 'TAHAP 01',
    title: 'Audit Sistem & Batas Risiko',
    desc: 'Peninjauan kode, topologi jaringan, hak akses data, serta daftar ketergantungan pihak ketiga.'
  },
  {
    step: 'TAHAP 02',
    title: 'Desain Arsitektur & Kontrak Lingkup',
    desc: 'Penyusunan cetak biru tertulis, spesifikasi antarmuka layanan, dan jadwal uji migrasi terukur.'
  },
  {
    step: 'TAHAP 03',
    title: 'Implementasi Bertahap & Uji Beban',
    desc: 'Eksekusi paralel pada lingkungan staging beserta verifikasi skenario kegagalan jaringan maupun rollback.'
  },
  {
    step: 'TAHAP 04',
    title: 'Serah Terima & Kemandirian Operasional',
    desc: 'Penyerahan repositori konfigurasi penuh, runbook penanganan insiden, dan pelatihan langsung tim internal.'
  }
];
</script>

<template>
  <section class="section-block" data-cms-id="section_about_intro">
    <div class="container hero-split" style="padding: 0; align-items: center;">
      <div>
        <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Profil Perusahaan' }]" />
        <h1 class="display-title" style="max-width: 19ch;">Disiplin Rekayasa yang Dapat Diaudit Jangka Panjang</h1>
        <p class="lead-copy" style="max-width: 58ch; margin-top: 16px;">
          <span data-config="siteName">{{ cms.brandName }}</span> mendampingi tim teknologi perusahaan dalam menata infrastruktur produksi, tata kelola akses data, dan transisi sistem warisan menuju operasional yang lebih tenang.
        </p>
        <div class="hero-actions">
          <RouterLink to="/team/" class="btn-primary">Lihat Jajaran Pimpinan</RouterLink>
          <RouterLink to="/consultation/" class="btn-secondary">Ajukan Diskusi Arsitektur</RouterLink>
        </div>
      </div>

      <figure class="enterprise-hero-media">
        <div class="hero-media-frame">
          <img
            :src="'./images/about-studio.jpg'"
            alt="Arsitek sistem senior memeriksa cetak biru topologi jaringan di ruang kerja studio"
            width="1280"
            height="714"
            loading="eager"
          />
        </div>
        <figcaption class="hero-media-caption">
          <span class="mono-label">ENGINEERING GOVERNANCE PRACTICE</span>
          <span class="mono-label" style="color: var(--text-muted);">{{ cms.contactInfo.city.toUpperCase() }}</span>
        </figcaption>
      </figure>
    </div>
  </section>

  <section class="section-block section-surface" data-cms-id="section_about_principles">
    <div class="container">
      <span class="mono-label">PRINSIP KERJA</span>
      <h2 class="section-title" style="margin-top: 8px; margin-bottom: 28px;">Standar Tata Kelola Proyek Korporat</h2>

      <div class="two-col-grid">
        <article class="surface-card">
          <span class="mono-label">PRINSIP 01</span>
          <h3 class="card-title">Tidak Ada Ketergantungan Tertutup</h3>
          <p class="body-copy">
            Seluruh konfigurasi infrastruktur, migrasi skema SQL, dan automasi rilis ditulis sebagai kode standar milik organisasi klien.
          </p>
        </article>
        <article class="surface-card">
          <span class="mono-label">PRINSIP 02</span>
          <h3 class="card-title">Isolasi Keamanan Sejak Tahap Desain</h3>
          <p class="body-copy">
            Pemisahan hak akses, kontrol batas laju, dan pemeriksaan regresi keamanan dirancang bersama sebelum fitur dirilis ke jaringan produksi.
          </p>
        </article>
        <article class="surface-card">
          <span class="mono-label">PRINSIP 03</span>
          <h3 class="card-title">Keputusan Berbasis Bukti Terukur</h3>
          <p class="body-copy">
            Kami menghindari optimasi spekulatif maupun klaim metrik pemasaran yang tidak didukung hasil pengukuran langsung pada sistem Anda.
          </p>
        </article>
        <article class="surface-card">
          <span class="mono-label">PRINSIP 04</span>
          <h3 class="card-title">Fokus Kemandirian Tim Internal</h3>
          <p class="body-copy">
            Keberhasilan keterlibatan diukur dari kesiapan tim pengembang serta staf operasi klien memelihara sistem secara mandiri pasca-serah-terima.
          </p>
        </article>
      </div>
    </div>
  </section>

  <section class="section-block" data-cms-id="section_about_methodology">
    <div class="container">
      <div class="section-header-split">
        <div>
          <span class="mono-label">METODOLOGI PENGIRIMAN</span>
          <h2 class="section-title" style="margin-top: 8px;">Empat Tahap Kolaborasi Terstruktur</h2>
        </div>
        <RouterLink to="/services/" class="btn-secondary">Lihat Daftar Artefak Layanan</RouterLink>
      </div>

      <div class="governance-strip-grid" style="border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); background: var(--bg-surface);">
        <article v-for="m in deliveryMethodology" :key="m.step" class="governance-cell">
          <span class="mono-label">{{ m.step }}</span>
          <h3 class="gov-cell-title">{{ m.title }}</h3>
          <p class="meta-copy">{{ m.desc }}</p>
        </article>
      </div>

      <div class="spec-panel" style="margin-top: 32px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 18px;">
        <div>
          <h3 class="card-title">Komitmen Perlindungan Data &amp; Kerahasiaan Klien</h3>
          <p class="body-copy" style="margin-top: 4px;">
            Tinjau kebijakan penyimpanan data pengajuan proyek, perjanjian kerahasiaan NDA, dan penggunaan penyimpanan lokal di browser.
          </p>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
          <RouterLink to="/privacy-policy/" class="btn-secondary">Kebijakan Privasi</RouterLink>
          <RouterLink to="/consultation/" class="btn-primary">
            <span>Ajukan Konsultasi</span>
            <EnterpriseIcon name="arrow-right" :size="16" />
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

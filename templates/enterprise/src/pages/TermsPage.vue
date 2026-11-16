<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';

const cms = useCmsStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_terms">
    <div class="container container--reading">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Ketentuan Layanan' }]" />

      <span class="mono-label">DOKUMEN HUKUM &amp; TATA KELOLA</span>
      <h1 class="display-title" style="margin-top: 8px;">Ketentuan Penggunaan Situs &amp; Kerangka Konsultasi</h1>
      <p class="lead-copy" style="margin-top: 14px;">
        Ketentuan ini mengatur penggunaan informasi publik pada situs {{ cms.brandName }} serta prinsip awal dalam proses pengajuan diskusi teknis dan konsultasi arsitektur.
      </p>

      <div class="prose-reading" style="margin-top: 32px;">
        <section>
          <h2>1. Sifat Informasi Teknis &amp; Skenario Referensi</h2>
          <p>
            Seluruh esai wawasan teknis, diagram topologi, dan studi kasus pada situs ini disajikan sebagai referensi arsitektur dan contoh pendekatan rekayasa. Demi mematuhi kewajiban kerahasiaan (NDA) terhadap mitra institusional, studi kasus disajikan sebagai skenario referensi teranonimisasi dengan hasil target yang bersifat ilustratif.
          </p>
        </section>

        <section>
          <h2>2. Pengajuan Konsultasi &amp; Batas Kontrak</h2>
          <p>
            Pengiriman formulir pada halaman Kontak maupun Pengajuan Konsultasi merupakan langkah inisiasi diskusi awal dan belum membentuk ikatan kontrak kerja sama jasa (Statement of Work). Ruang lingkup pekerjaan, jadwal serah terima artefak, serta biaya profesional baru berlaku efektif setelah penandatanganan Perjanjian Kerahasiaan (NDA) dan Kontrak Kerja Sama resmi oleh kedua belah pihak.
          </p>
        </section>

        <section>
          <h2>3. Hak Kekayaan Intelektual &amp; Kepemilikan Artefak Klien</h2>
          <p>
            Dalam penugasan konsultasi resmi, seluruh Architecture Decision Records (ADR), modul Infrastructure-as-Code, dan buku pedoman operasional (runbook) yang disusun khusus untuk infrastruktur klien diserahkan penuh sesuai ketentuan kontrak agar tim internal klien dapat mengoperasikan sistem secara mandiri.
          </p>
        </section>

        <section>
          <h2>4. Korespondensi Resmi</h2>
          <p>
            Apabila Anda memerlukan klarifikasi mengenai ketentuan ini atau membutuhkan draf NDA korporat standar sebelum sesi tinjauan arsitektur, silakan menghubungi kantor praktik kami melalui email {{ cms.contactInfo.email }} atau telepon {{ cms.contactInfo.phone }}.
          </p>
        </section>
      </div>
    </div>
  </section>
</template>

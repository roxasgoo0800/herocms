<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';

const cms = useCmsStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_privacy_policy">
    <div class="container container--reading">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Kebijakan Privasi' }]" />

      <span class="mono-label">TATA KELOLA DATA KORPORAT</span>
      <h1 class="display-title" style="margin-top: 8px;">Kebijakan Privasi &amp; Kerahasiaan Data</h1>
      <p class="lead-copy" style="margin-top: 14px;">
        Dokumen ini menjelaskan bagaimana {{ cms.brandName }} memperlakukan data pengajuan konsultasi, informasi kontak bisnis, serta penyimpanan preferensi tampilan pada situs ini.
      </p>

      <div class="prose-reading" style="margin-top: 32px;">
        <section>
          <h2>1. Data Formulir Konsultasi &amp; Kontak</h2>
          <p>
            Pada mode frontend statis standar, data yang Anda isikan melalui halaman Kontak atau Pengajuan Konsultasi diproses langsung di browser untuk menyusun ringkasan dokumen pengajuan. Tidak ada pengiriman diam-diam ke peladen pihak ketiga tanpa konfigurasi endpoint backend dari pengelola situs.
          </p>
        </section>

        <section>
          <h2>2. Penandatanganan Perjanjian Kerahasiaan (NDA)</h2>
          <p>
            Sebelum membahas topologi infrastruktur rinci atau memberikan akses tinjauan repositori sumber, organisasi dapat memilih opsi NDA terlebih dahulu. Pertukaran berkas teknis dilaksanakan melalui saluran resmi yang disepakati kedua belah pihak.
          </p>
        </section>

        <section>
          <h2>3. Penyimpanan Lokal Browser (Local Storage) &amp; Cache Offline</h2>
          <ul>
            <li>Preferensi mode tampilan (terang atau gelap) disimpan secara lokal melalui kunci penyimpanan browser agar konsisten saat mengunjungi ulang situs.</li>
            <li>Service Worker PWA hanya menyimpan aset antarmuka statis (HTML, stylesheet, font self-hosted, dan gambar) untuk ketersediaan baca offline tanpa menyimpan data sesi rahasia.</li>
          </ul>
        </section>

        <section>
          <h2>4. Permintaan Klarifikasi &amp; Pembaruan Kontak</h2>
          <p>
            Untuk pertanyaan mengenai pengolahan informasi proyek atau penghapusan korespondensi email kerja, hubungi penanggung jawab data kami melalui alamat {{ cms.contactInfo.email }} atau telepon {{ cms.contactInfo.phone }}.
          </p>
        </section>
      </div>
    </div>
  </section>
</template>

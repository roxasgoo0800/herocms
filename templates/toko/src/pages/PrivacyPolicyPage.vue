<script setup lang="ts">
import { useStoreCmsStore } from '../stores/storeCmsStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';

const cms = useStoreCmsStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_privacy_policy">
    <div class="container container--reading">
      <BreadcrumbsNav
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Kebijakan Privasi' }
        ]"
      />

      <div class="prose-policy">
        <div>
          <span class="store-kicker">Privasi &amp; Data Perangkat</span>
          <h1 class="store-section-title" style="margin-top: 4px;">
            Kebijakan Privasi {{ cms.brandName }}
          </h1>
          <p class="lead-copy" style="margin-top: 10px;">
            Kami menjaga transparansi penuh mengenai data apa saja yang disimpan saat Anda menjelajahi katalog, mengisi keranjang, atau menyusun ringkasan pesanan di {{ cms.brandName }}.
          </p>
        </div>

        <article class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">1. Penyimpanan Lokal di Perangkat (Local Storage)</h2>
          <p class="body-copy">
            Daftar keranjang belanja, produk favorit (wishlist), riwayat pencarian terakhir, produk yang baru dilihat, serta pilihan mode tampilan (Terang/Gelap) disimpan secara lokal di peramban perangkat Anda menggunakan <code>localStorage</code> dan <code>sessionStorage</code> agar tidak hilang saat halaman dimuat ulang.
          </p>
          <p class="body-copy">
            Data tersebut tidak dikirim ke pelacak periklanan pihak ketiga dan dapat Anda hapus kapan saja melalui menu hapus keranjang, hapus favorit, atau pengaturan privasi browser.
          </p>
        </article>

        <article class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">2. Data Checkout &amp; Konsultasi Pelanggan</h2>
          <p class="body-copy">
            Informasi yang Anda isikan pada formulir checkout atau halaman kontak (nama penerima, nomor WhatsApp, alamat pengiriman, email opsional, serta catatan pesanan) digunakan semata-mata untuk menyusun format pesan konfirmasi pesanan resmi kepada admin {{ cms.brandName }} melalui WhatsApp (+{{ cms.contactInfo.whatsappNumber }}) atau email ({{ cms.contactInfo.email }}).
          </p>
          <p class="body-copy">
            Etalase ini tidak memproses atau menyimpan data kartu kredit, PIN perbankan, maupun kredensial pembayaran otomatis apa pun di dalam browser.
          </p>
        </article>

        <article class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">3. Cache Aset Publik PWA</h2>
          <p class="body-copy">
            Saat berjalan sebagai Progressive Web App (PWA) terpasang, Service Worker hanya menyimpan aset statis publik (tampilan antarmuka, font lokal, foto katalog) guna mendukung penjelajahan offline. Informasi pribadi atau transaksi sensitif tidak pernah disimpan dalam cache Service Worker.
          </p>
        </article>

        <article class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">4. Hubungi Penanggung Jawab Data</h2>
          <p class="body-copy">
            Pertanyaan mengenai penghapusan riwayat pesanan atau koreksi data pengiriman yang telah dikirimkan ke admin dapat disampaikan ke {{ cms.contactInfo.email }} atau WhatsApp +{{ cms.contactInfo.whatsappNumber }} pada jam kerja ({{ cms.contactInfo.operatingHours }}).
          </p>
          <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 6px;">
            <RouterLink to="/terms/" class="btn-primary">Baca Syarat &amp; Ketentuan</RouterLink>
            <RouterLink to="/contact/" class="btn-secondary">Hubungi Kami</RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

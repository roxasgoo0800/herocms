<script setup lang="ts">
import { useStoreCmsStore } from '../stores/storeCmsStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';

const cms = useStoreCmsStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_return_policy">
    <div class="container container--reading">
      <BreadcrumbsNav
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Kebijakan Pengembalian' }
        ]"
      />

      <div class="prose-policy">
        <div>
          <span class="store-kicker">Garansi Kepuasan &amp; Tukar Varian</span>
          <h1 class="store-section-title" style="margin-top: 4px;">Kebijakan Pengembalian &amp; Penukaran {{ cms.brandName }}</h1>
          <p class="lead-copy" style="margin-top: 10px;">
            Setiap pembelian dilindungi masa penukaran varian atau klaim cacat produksi selama {{ cms.businessSettings.returnWindowDays }} hari kalender sejak tanggal paket diterima menurut pelacakan kurir.
          </p>
        </div>

        <div class="two-col-equal">
          <article class="summary-box" style="display: grid; gap: 10px;">
            <h2 class="store-sub-title">Kriteria yang Memenuhi Syarat</h2>
            <p class="body-copy">1. Ukuran busana linen tidak sesuai dan ingin ditukar ke ukuran lain yang masih tersedia.</p>
            <p class="body-copy">2. Barang diterima dalam kondisi cacat jahitan, retak keramik saat transit, atau salah kirim varian.</p>
            <p class="body-copy">3. Produk belum pernah dipakai di luar ruangan, belum dicuci, serta label dan kelengkapan kemasan masih utuh.</p>
          </article>

          <article class="summary-box" style="display: grid; gap: 10px;">
            <h2 class="store-sub-title">Pengecualian Pengembalian</h2>
            <p class="body-copy">1. Kemasan biji atau bubuk kopi sangrai yang segel kantungnya sudah dibuka tidak dapat ditukar demi menjaga higienitas pangan.</p>
            <p class="body-copy">2. Produk dengan perubahan warna alami pada kuningan atau kulit samak nabati akibat pemakaian atau terkena air tidak dianggap cacat material.</p>
            <p class="body-copy">3. Pesanan kustom ukiran atau cetak logo perusahaan.</p>
          </article>
        </div>

        <div class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">Prosedur Pengajuan Klaim</h2>
          <p class="body-copy">
            <strong>Langkah 1:</strong> Rekam video pembukaan paket tanpa jeda dan foto bagian produk yang bermasalah.
          </p>
          <p class="body-copy">
            <strong>Langkah 2:</strong> Kirimkan nomor referensi order beserta foto ke WhatsApp +{{ cms.contactInfo.whatsappNumber }} atau email {{ cms.contactInfo.email }}.
          </p>
          <p class="body-copy">
            <strong>Langkah 3:</strong> Untuk kesalahan pengiriman atau barang rusak di jalan, seluruh biaya kirim pulang-pergi ditanggung oleh pihak {{ cms.brandName }}. Untuk penukaran ukuran atas permintaan pembeli, ongkos kirim pengembalian ditanggung pembeli.
          </p>
          <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 6px;">
            <RouterLink to="/contact/" class="btn-primary">Ajukan Penukaran / Hubungi Admin</RouterLink>
            <RouterLink to="/shipping-policy/" class="btn-secondary">Lihat Kebijakan Pengiriman</RouterLink>
            <RouterLink to="/privacy-policy/" class="btn-secondary">Kebijakan Privasi</RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

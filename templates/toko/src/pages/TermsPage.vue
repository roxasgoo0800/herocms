<script setup lang="ts">
import { formatRupiah } from '../data/products';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';

const cms = useStoreCmsStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_terms">
    <div class="container container--reading">
      <BreadcrumbsNav
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Syarat & Ketentuan' }
        ]"
      />

      <div class="prose-policy">
        <div>
          <span class="store-kicker">Ketentuan Layanan Toko</span>
          <h1 class="store-section-title" style="margin-top: 4px;">
            Syarat &amp; Ketentuan Pemesanan {{ cms.brandName }}
          </h1>
          <p class="lead-copy" style="margin-top: 10px;">
            Dengan menggunakan katalog, keranjang belanja, dan formulir pemesanan di {{ cms.brandName }}, Anda menyetujui ketentuan operasional berikut.
          </p>
        </div>

        <article class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">1. Ketersediaan Batch &amp; Harga Produk</h2>
          <p class="body-copy">
            Seluruh produk diproduksi dalam jumlah batch terukur. Jumlah stok per varian yang tercantum pada halaman produk mencerminkan ketersediaan batch berjalan, dan akan diverifikasi ulang oleh admin bengkel sebelum pembayaran dilakukan.
          </p>
          <p class="body-copy">
            Harga ditampilkan dalam Rupiah Indonesia (IDR). Perbedaan material alami seperti serat linen, patina kuningan padat, dan guratan kulit samak nabati adalah ciri keaslian bahan alami, bukan cacat produksi.
          </p>
        </article>

        <article class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">2. Alur Pemesanan &amp; Verifikasi Pembayaran</h2>
          <p class="body-copy">
            Nomor referensi pesanan yang dihasilkan dari halaman checkout merupakan ringkasan prapemesanan. Pembayaran dilakukan secara manual melalui QRIS toko resmi, transfer bank, atau pembayaran di bengkel ({{ cms.contactInfo.address }}, {{ cms.contactInfo.city }}) setelah menerima konfirmasi admin via WhatsApp.
          </p>
          <p class="body-copy">
            Pesanan yang belum dikonfirmasi pembayaran dalam 24 jam dapat dialihkan kembali ke stok umum apabila stok varian terbatas.
          </p>
        </article>

        <article class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">3. Pengiriman &amp; Penukaran Varian</h2>
          <p class="body-copy">
            Pengiriman reguler dihitung berdasarkan berat aktual per 1 kilogram dari {{ cms.contactInfo.city }} dengan jadwal pengemasan hari sama hingga pukul {{ cms.businessSettings.dispatchCutoff }}. Program gratis ongkir Pulau Jawa berlaku untuk subtotal minimal {{ formatRupiah(cms.businessSettings.freeShippingThreshold) }}.
          </p>
          <p class="body-copy">
            Penukaran ukuran/varian berlaku dalam {{ cms.businessSettings.returnWindowDays }} hari kalender sejak barang diterima sesuai syarat pada
            <RouterLink to="/return-policy/" style="color: var(--accent-text); font-weight: 600;">Kebijakan Pengembalian</RouterLink>.
          </p>
        </article>

        <article class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">4. Ketentuan Kebijakan Terkait</h2>
          <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 4px;">
            <RouterLink to="/shipping-policy/" class="btn-secondary">Kebijakan Pengiriman</RouterLink>
            <RouterLink to="/return-policy/" class="btn-secondary">Kebijakan Pengembalian</RouterLink>
            <RouterLink to="/privacy-policy/" class="btn-primary">Kebijakan Privasi</RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

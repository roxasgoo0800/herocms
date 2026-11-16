<script setup lang="ts">
import { formatRupiah } from '../data/products';
import { SHIPPING_ZONES } from '../data/storefront';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';

const cms = useStoreCmsStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_shipping_policy">
    <div class="container container--reading">
      <BreadcrumbsNav
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Kebijakan Pengiriman' }
        ]"
      />

      <div class="prose-policy">
        <div>
          <span class="store-kicker">Pengemasan &amp; Logistik</span>
          <h1 class="store-section-title" style="margin-top: 4px;">Kebijakan Pengiriman {{ cms.brandName }}</h1>
          <p class="lead-copy" style="margin-top: 10px;">
            Seluruh pesanan dikirim langsung dari bengkel kami di {{ cms.contactInfo.city }} menggunakan pembulatan berat aktual per 1 kilogram agar perhitungan ongkos kirim adil dan transparan.
          </p>
        </div>

        <div class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">Jadwal Pengemasan Harian</h2>
          <p class="body-copy">
            <strong>Batas Konfirmasi Hari Sama:</strong> Pesanan yang dikonfirmasi dan diselesaikan pembayarannya sebelum pukul {{ cms.businessSettings.dispatchCutoff }} pada hari kerja ({{ cms.contactInfo.operatingHours }}) diproses serta diserahkan ke pihak ekspedisi di hari yang sama.
          </p>
          <p class="body-copy">
            <strong>Gratis Ongkir Pulau Jawa:</strong> Otomatis berlaku di keranjang dan checkout untuk pengiriman reguler wilayah Pulau Jawa dan Jabodetabek dengan subtotal produk minimal {{ formatRupiah(cms.businessSettings.freeShippingThreshold) }}.
          </p>
        </div>

        <div class="summary-box" style="overflow-x: auto;">
          <h2 class="store-sub-title" style="margin-bottom: 14px;">Tarif &amp; Estimasi Zona Pengiriman</h2>
          <table class="policy-table">
            <thead>
              <tr>
                <th>Wilayah Tujuan</th>
                <th>Estimasi Tiba</th>
                <th>1 kg Pertama</th>
                <th>Per kg Berikutnya</th>
                <th>Catatan Kurir</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="z in SHIPPING_ZONES" :key="z.id">
                <td><strong>{{ z.label }}</strong></td>
                <td>{{ z.etaDays }}</td>
                <td class="price-tabular">{{ formatRupiah(z.baseRateFirstKg) }}</td>
                <td class="price-tabular">{{ formatRupiah(z.extraPerKg) }}</td>
                <td>{{ z.courierNote }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="summary-box" style="display: grid; gap: 10px;">
          <h2 class="store-sub-title">Standar Perlindungan Paket</h2>
          <p class="body-copy">
            Produk kulit samak nabati dan keramik batu dikemas menggunakan kertas bebas asam, bantalan bergelombang berlapis ganda, serta segel plastik pelindung hujan untuk pengiriman luar pulau. Nomor resi dikirimkan melalui WhatsApp setelah kurir memindai paket.
          </p>
          <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 6px;">
            <RouterLink to="/catalog/" class="btn-primary">Belanja Katalog</RouterLink>
            <RouterLink to="/return-policy/" class="btn-secondary">Lihat Kebijakan Pengembalian</RouterLink>
            <RouterLink to="/terms/" class="btn-secondary">Syarat &amp; Ketentuan</RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useUmkmStore } from '../stores/umkmStore';

const store = useUmkmStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_location_hours">
    <div class="container two-col-grid" style="align-items: start;">
      <div style="display:grid; gap:20px;">
        <figure class="kedai-hero-figure">
          <div class="kedai-hero-media">
            <img :src="'./images/hero-kedai.jpg'" alt="Suasana area duduk outlet Kedai Sinar Pagi" loading="eager" />
          </div>
        </figure>
        <div class="craft-card">
          <h1 class="section-title">Lokasi Outlet Utama</h1>
          <p class="lead-copy" data-config="businessAddress">{{ store.siteConfig.businessAddress }}</p>
          <p class="body-copy">
            Tersedia area duduk dalam ruangan ber-AC, teras taman teduh, serta akses parkir sepeda dan motor yang aman.
          </p>
        </div>
      </div>

      <div class="info-board">
        <h2 class="item-title">Jadwal Pelayanan</h2>
        <p class="body-copy">
          <strong>Operasional:</strong>
          <span data-config="openingHours">{{ store.siteConfig.openingHours }}</span>
        </p>
        <p class="body-copy"><strong>Gelombang Roti Segar:</strong> Pukul 07.00 WIB dan 14.00 WIB</p>
        <p class="body-copy"><strong>Pengambilan Pre-Order:</strong> Mulai pukul 08.00 WIB</p>
        <p class="body-copy"><strong>WhatsApp Kasir:</strong> +<span data-config="whatsappNumber">{{ store.siteConfig.whatsappNumber }}</span></p>
        <RouterLink to="/order/" class="btn-primary" style="width:fit-content;">Buat Pesanan Sekarang</RouterLink>
      </div>
    </div>
  </section>
</template>

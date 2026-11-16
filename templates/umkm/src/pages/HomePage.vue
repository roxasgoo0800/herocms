<script setup lang="ts">
import { useUmkmStore } from '../stores/umkmStore';
import { UMKM_MENU } from '../data/menu';

const store = useUmkmStore();
const featuredMenu = [UMKM_MENU[0], UMKM_MENU[2], UMKM_MENU[4]];
</script>

<template>
  <section class="section-block umkm-hero-band" data-cms-id="section_hero">
    <div class="container craft-split">
      <div>
        <span class="ochre-label">BUKA SETIAP PAGI &bull; BANDUNG</span>
        <h1 class="craft-title" style="margin-top: 12px;" data-config="roleOrHeadline">
          {{ store.siteConfig.roleOrHeadline }}
        </h1>
        <p class="lead-copy" style="margin-top: 16px; max-width: 54ch;" data-config="bioIntro">
          {{ store.siteConfig.bioIntro }}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:24px;">
          <RouterLink to="/menu/" class="btn-primary">Lihat Menu &amp; Harga</RouterLink>
          <RouterLink to="/order/" class="btn-secondary">Pesan Paket / Meja</RouterLink>
        </div>

        <dl class="umkm-outlet-facts">
          <div>
            <dt>ALAMAT OUTLET</dt>
            <dd data-config="businessAddress">{{ store.siteConfig.businessAddress }}</dd>
          </div>
          <div>
            <dt>JAM OPERASIONAL</dt>
            <dd data-config="openingHours">{{ store.siteConfig.openingHours }}</dd>
          </div>
        </dl>
      </div>

      <figure class="kedai-hero-figure">
        <div class="kedai-hero-media">
          <img
            :src="'./images/hero-kedai.jpg'"
            alt="Suasana pagi di Kedai Sinar Pagi dengan seduhan V60 dan roti panggang ragi alami"
            loading="eager"
          />
        </div>
        <figcaption class="kedai-hero-caption">
          <span>SEDIA ROTI HANGAT PUKUL 07.00 &amp; 14.00 WIB</span>
          <RouterLink to="/location/">Petunjuk Lokasi &rarr;</RouterLink>
        </figcaption>
      </figure>
    </div>
  </section>

  <section class="section-block" data-cms-id="section_featured_menu">
    <div class="container">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:16px; margin-bottom:24px; flex-wrap:wrap;">
        <div>
          <span class="ochre-label">RACIKAN HARI INI</span>
          <h2 class="section-title" style="margin-top: 6px;">Sajian Favorit Pagi Ini</h2>
          <p class="body-copy">Diproduksi dalam batch harian terbatas agar kesegaran kopi sangrai dan roti tetap terjaga.</p>
        </div>
        <RouterLink to="/menu/" class="btn-secondary">Lihat Semua {{ UMKM_MENU.length }} Menu</RouterLink>
      </div>

      <div class="three-col-grid">
        <article v-for="item in featuredMenu" :key="item.id" class="menu-visual-card">
          <div class="menu-visual-media">
            <img :src="item.imageUrl" :alt="item.imageAlt" loading="lazy" />
          </div>
          <div class="menu-visual-body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="ochre-label">{{ item.categoryLabel.toUpperCase() }}</span>
              <span class="body-copy" style="font-size:0.78rem;">{{ item.availability }}</span>
            </div>
            <h3 class="item-title">{{ item.name }}</h3>
            <p class="body-copy">{{ item.desc }}</p>
            <div class="menu-price-row">
              <span class="price-tag">{{ item.priceText }}</span>
              <RouterLink :to="`/order/?item=${encodeURIComponent(item.name)}`" class="btn-secondary" style="min-height:40px;">
                Pesan
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section-block umkm-story-band" data-cms-id="section_craft_commitment">
    <div class="container two-col-grid" style="align-items: center;">
      <figure class="kedai-hero-figure">
        <div class="kedai-hero-media" style="aspect-ratio: 4 / 3;">
          <img :src="'./images/menu-roti.jpg'" alt="Loaf roti gandum fermentasi 18 jam hangat di atas rak kuningan" loading="lazy" />
        </div>
      </figure>
      <div>
        <span class="ochre-label">BAHAN BAKU PETANI LOKAL</span>
        <h2 class="section-title" style="margin-top: 8px;">Fermentasi Ragi Alami 18 Jam &amp; Biji Sangrai Mingguan</h2>
        <p class="lead-copy" style="margin-top: 12px;">
          Kami bermitra langsung dengan petani kopi Priangan dan penggilingan gandum nusantara agar setiap cangkir dan potong roti konsisten kualitasnya.
        </p>
        <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:20px;">
          <RouterLink to="/about/" class="btn-primary">Baca Cerita Usaha</RouterLink>
          <RouterLink to="/order/" class="btn-secondary">Pesan Paket Rapat</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

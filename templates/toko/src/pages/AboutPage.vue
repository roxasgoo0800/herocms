<script setup lang="ts">
import { WORKSHOP_PARTNERS } from '../data/storefront';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';

const cms = useStoreCmsStore();

const materialStories = [
  {
    id: 'canvas-wax',
    tag: 'Kanvas & Jahit Beban',
    title: 'Kanvas Katun Waxed 16oz & Kuningan YKK',
    summary:
      'Setiap lembar kanvas katun padat diberi lapisan lilin tipis agar tahan gerimis kota dan nyaman dipakai harian tanpa lapisan plastik PVC yang mudah retak.',
    imageUrl: './images/detail-tas-kanvas-zipper.jpg',
    imageAlt: 'Detail ritsleting kuningan YKK dan jahitan ganda kanvas waxed 16oz',
    productPath: '/product/tas-kanvas-harian/'
  },
  {
    id: 'veg-leather',
    tag: 'Kulit Nabati Full-Grain',
    title: 'Kulit Sapi Samak Nabati 2,2mm',
    summary:
      'Disamak memakai ekstrak tumbuhan alami tanpa pelapis sintetis sehingga tetap lentur dan menua dengan kilau patina cokelat hangat seiring pemakaian di meja kerja.',
    imageUrl: './images/detail-alas-meja-roll.jpg',
    imageAlt: 'Gulungan kulit samak nabati 2,2mm memperlihatkan tepian halus',
    productPath: '/product/alas-meja-kulit/'
  },
  {
    id: 'linen-weave',
    tag: 'Tenun Tropis Pra-Cuci',
    title: 'Campuran Linen-Katun Sejuk & Kancing Kelapa',
    summary:
      'Kain tenun dicuci enzim sebelum pemotongan pola supaya ukuran tidak menyusut sesudah pencucian rumah, dipasangkan dengan kancing batok kelapa alami.',
    imageUrl: './images/detail-kemeja-linen-pocket.jpg',
    imageAlt: 'Detail tenunan linen-katun dan kancing batok kelapa alami',
    productPath: '/product/kemeja-linen-harian/'
  },
  {
    id: 'stoneware-gayo',
    tag: 'Seduhan & Keramik Lokal',
    title: 'Stoneware Bakar 1.240 C & Arabika Aceh Tengah',
    summary:
      'Dripper keramik Plered dibakar suhu tinggi agar tidak menyimpan aroma minyak kopi lama, disandingkan dengan biji sangrai batch kecil mingguan dari petani Aceh Gayo.',
    imageUrl: './images/detail-seduh-keramik.jpg',
    imageAlt: 'Perangkat seduh kopi stoneware lokal dan cangkir cicip',
    productPath: '/product/set-seduh-keramik/'
  }
];

const workshopProcess = [
  {
    step: '01',
    title: 'Seleksi Bahan Baku Lokal',
    detail: 'Memeriksa ketebalan gulungan kanvas, kelenturan kulit nabati, dan kadar air biji kopi per batch pengiriman.'
  },
  {
    step: '02',
    title: 'Pola & Pemotongan Terukur',
    detail: 'Produksi dirancang dalam jumlah batch terukur agar hampir seluruh sisa kain dan kulit tetap termanfaatkan untuk aksesori kecil.'
  },
  {
    step: '03',
    title: 'Jahit Ganda & Finishing Manual',
    detail: 'Pengujian kekuatan tarikan tali bahu, pemolesan lilin lebah tepian kulit, serta pembakaran dua tahap pada keramik.'
  },
  {
    step: '04',
    title: 'Penimbangan Nyata & Kode SKU',
    detail: 'Setiap varian ditimbang gram aktualnya dan dicatat pada nomor SKU agar ongkos kirim tetap transparan saat checkout.'
  }
];
</script>

<template>
  <section class="section-block" data-cms-id="section_about_hero">
    <div class="container">
      <BreadcrumbsNav :items="[{ label: 'Beranda', to: '/' }, { label: 'Tentang Kami' }]" />

      <div class="two-col-layout" style="align-items: center; margin-bottom: 56px;">
        <div style="display: grid; gap: 16px;">
          <span class="store-kicker">Profil Bengkel &amp; Prinsip Produksi</span>
          <h1 class="store-display-title">Barang Harian yang Dibangun dari Material Jujur</h1>
          <p class="lead-copy">
            {{ cms.brandName }} beroperasi dari bengkel kami di {{ cms.contactInfo.address }}, {{ cms.contactInfo.city }}. Kami bekerja langsung bersama penjahit kanvas, perajin kulit nabati, penenun linen, dan penyangrai kopi untuk menghasilkan barang harian yang tahan bertahun-tahun tanpa produksi massal berlebih.
          </p>
          <p class="body-copy">
            Setiap produk hanya dibuat dalam batch kecil dengan penomoran SKU yang jelas, rincian berat gram aktual, serta pemeriksaan jahitan satu per satu sebelum dikirimkan kepada pembeli.
          </p>
          <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 4px;">
            <RouterLink to="/catalog/" class="btn-primary">Lihat Koleksi Produk</RouterLink>
            <RouterLink to="/contact/" class="btn-secondary">Kunjungi atau Hubungi Bengkel</RouterLink>
          </div>
        </div>

        <figure class="lookbook-frame">
          <div class="lookbook-media" style="aspect-ratio: 16 / 10;">
            <img
              :src="'./images/about-craft-journal.jpg'"
              :alt="`Buku catatan penjilidan benang dan pena kuningan studio ${cms.brandName}`"
              width="1200"
              height="750"
            />
          </div>
          <figcaption class="lookbook-caption">
            <span>DOKUMENTASI MATERIAL HARIAN | BANDUNG</span>
            <span>{{ cms.contactInfo.operatingHours }}</span>
          </figcaption>
        </figure>
      </div>

      <!-- 4 Materials Narrative Section -->
      <div style="margin-bottom: 56px;" data-cms-id="section_about_materials">
        <div class="section-head-row" style="margin-bottom: 24px;">
          <div>
            <span class="store-kicker">Pemilihan Material Utama</span>
            <h2 class="store-section-title" style="margin-top: 6px;">Empat Bahan Baku yang Menua dengan Baik</h2>
          </div>
        </div>

        <div class="two-col-equal" style="gap: 20px;">
          <article v-for="mat in materialStories" :key="mat.id" class="about-material-card">
            <div class="about-material-media">
              <img :src="mat.imageUrl" :alt="mat.imageAlt" width="640" height="480" loading="lazy" />
            </div>
            <div class="about-material-body">
              <span class="store-kicker">{{ mat.tag }}</span>
              <h3 class="store-sub-title">{{ mat.title }}</h3>
              <p class="body-copy">{{ mat.summary }}</p>
              <RouterLink :to="mat.productPath" class="footer-link" style="font-weight: 700; color: var(--accent-text); margin-top: 4px;">
                Lihat Produk Terkait
              </RouterLink>
            </div>
          </article>
        </div>
      </div>

      <!-- 4-Step Workshop Production Process -->
      <div class="about-process-band" data-cms-id="section_about_process">
        <div style="margin-bottom: 24px;">
          <span class="store-kicker">Standar Pengerjaan Bengkel</span>
          <h2 class="store-section-title" style="margin-top: 6px;">Dari Meja Bahan ke Alamat Anda</h2>
        </div>

        <div class="about-process-grid">
          <article v-for="proc in workshopProcess" :key="proc.step" class="summary-box" style="display: grid; gap: 8px;">
            <span class="spec-mono" style="color: var(--accent-text); font-weight: 700;">TAHAP {{ proc.step }}</span>
            <h3 style="font-family: var(--font-serif); font-size: 1.05rem; font-weight: 600;">{{ proc.title }}</h3>
            <p class="body-copy">{{ proc.detail }}</p>
          </article>
        </div>
      </div>

      <!-- 4 Independent Artisan Workshops -->
      <div
        class="section-cream-band"
        style="padding: 36px; border-radius: var(--radius-lg); border: 1px solid var(--border-subtle); margin-top: 56px;"
        data-cms-id="section_about_workshops"
      >
        <div style="margin-bottom: 24px;">
          <span class="store-kicker">Jaringan Pengrajin Independen</span>
          <h2 class="store-section-title" style="margin-top: 6px;">Empat Mitra Produksi Utama</h2>
        </div>

        <div class="two-col-equal">
          <article
            v-for="partner in WORKSHOP_PARTNERS"
            :key="partner.id"
            class="summary-box"
            style="display: grid; gap: 8px;"
          >
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="spec-mono" style="color: var(--accent-text); font-weight: 700;">{{ partner.indexLabel }}</span>
              <span class="body-copy" style="font-size: 0.82rem;">{{ partner.location }}</span>
            </div>
            <h3 class="store-sub-title">{{ partner.name }}</h3>
            <p style="font-size: 0.86rem; font-weight: 600; color: var(--text-primary);">{{ partner.craftFocus }}</p>
            <p class="body-copy">{{ partner.summary }}</p>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

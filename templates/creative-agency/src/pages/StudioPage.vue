<script setup lang="ts">
const studioPrinciples = [
  { code: 'P-01', title: 'Disiplin Grid Swiss', desc: 'Setiap karya disusun dari konstruksi rasio proporsional sebelum elemen warna diterapkan.' },
  { code: 'P-02', title: 'Kolaborasi Lintas Disiplin', desc: 'Desainer tipografi bekerja bersebelahan dengan insinyur frontend Vue/CSS native sejak hari pertama.' },
  { code: 'P-03', title: 'Ketahanan Arsip Publik', desc: 'Aset visual, font, dan dokumen dioptimalkan agar terbaca cepat di perangkat apa pun.' }
];
</script>

<template>
  <section class="section-block" data-cms-id="section_studio_profile">
    <div class="container">
      <div class="asymmetric-grid" style="margin-bottom: 36px;">
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 18px;">
          <div>
            <span class="accent-tag">TENTANG STUDIO · EST. 2019</span>
            <h1 class="atelier-display" style="margin-top: 8px;">Disiplin Bentuk &amp; Kinerja Digital</h1>
            <p class="lead-copy" style="margin-top: 14px;">
              Berbasis di Jakarta &amp; Yogyakarta, Ruang Bentuk Atelier memproduksi sistem identitas visual, monograf pameran, dan aplikasi web statis berlatensi rendah.
            </p>
          </div>
          <div class="atelier-hero-actions">
            <RouterLink to="/works/" class="btn-primary">Jelajahi Arsip Karya</RouterLink>
            <RouterLink to="/contact/" class="btn-secondary">Ajukan Brief</RouterLink>
          </div>
        </div>

        <figure class="atelier-hero-figure">
          <div class="atelier-hero-frame">
            <span class="exhibition-stamp">STUDIO SPACE · JKT</span>
            <img :src="'./images/atelier-bienal.jpg'" alt="Ruang pameran dan galeri studio brutalist Ruang Bentuk Atelier" />
          </div>
          <figcaption class="atelier-figure-caption">
            <div>
              <div class="accent-tag">PRAKTIK &amp; RISET MATERIAL</div>
              <div class="body-copy">Galeri kerja eksperimental identitas cetak dan arsitektur web.</div>
            </div>
          </figcaption>
        </figure>
      </div>

      <div class="two-col-grid">
        <article class="poster-card">
          <span class="accent-tag">FILOSOFI PRAKTIK</span>
          <h2 class="atelier-heading">Metodologi Tegas Berorientasi Produk</h2>
          <p class="body-copy">
            Kami menolak hiasan berlebih dan templat generik. Setiap komponen antarmuka dibangun di atas token tipografi, garis batas presisi, serta ketahanan aksesibilitas WCAG AA.
          </p>
        </article>
        <article class="poster-card">
          <span class="accent-tag">PRINSIP UTAMA</span>
          <div class="method-rows" style="gap: 12px;">
            <div v-for="p in studioPrinciples" :key="p.code" class="method-row" style="border-bottom-color: var(--rule-soft);">
              <span class="method-num">{{ p.code }}</span>
              <div>
                <div style="font-weight: 700; color: var(--ink-black);">{{ p.title }}</div>
                <p class="body-copy" style="font-size: 0.86rem;">{{ p.desc }}</p>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<template>
  <section class="section-block" data-cms-id="section_offline">
    <div class="container">
      <div class="poster-card">
        <span class="accent-tag">MODE OFFLINE PWA</span>
        <h1 class="atelier-heading">Portofolio &amp; Arsip Karya Tetap Tersedia</h1>
        <p class="lead-copy">
          Seluruh karya terpilih, detail studi proyek, serta metodologi desain studio tetap dapat dibuka saat browser berada dalam kondisi offline.
        </p>
        <p class="body-copy">
          Batasan layanan offline: Pengiriman email langsung atau integrasi endpoint formulir server memerlukan koneksi internet aktif.
        </p>
        <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:8px;">
          <RouterLink to="/works/" class="btn-primary">Buka Arsip Karya</RouterLink>
          <RouterLink to="/studio/" class="btn-secondary">Lihat Metodologi</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

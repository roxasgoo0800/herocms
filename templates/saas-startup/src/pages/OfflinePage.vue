<template>
  <section class="section-block" data-cms-id="section_offline">
    <div class="container">
      <div class="surface-box">
        <span class="card-title" style="color: var(--accent);">MODE OFFLINE PWA</span>
        <h1 class="saas-heading">Dokumentasi &amp; Kalkulator Tetap Dapat Diakses</h1>
        <p class="lead-copy">
          Spesifikasi kapabilitas runtime, kalkulator kuota kontainer, serta cuplikan REST API tetap tersedia saat offline melalui cache browser lokal.
        </p>
        <p class="body-copy">
          Batasan layanan offline: Panggilan provisioning API ke endpoint produksi dan pengiriman formulir sandbox memerlukan koneksi jaringan aktif.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:8px;">
          <RouterLink to="/pricing/" class="btn-primary">Buka Kalkulator Kuota</RouterLink>
          <RouterLink to="/docs/" class="btn-secondary">Lihat Dokumentasi API</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

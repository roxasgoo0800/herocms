<template>
  <section class="section-block" data-cms-id="section_features">
    <div class="container">
      <h1 class="saas-heading" style="margin-bottom: 24px;">Kapabilitas Platform Runtime</h1>
      <div class="two-col-grid">
        <article class="surface-box">
          <h2 class="card-title">Kontainer Non-Root Read-Only</h2>
          <p class="body-copy">
            Menjalankan Nginx Alpine sebagai UID 10001 dengan sistem file root terkunci dan mount tmpfs terbatasi.
          </p>
        </article>
        <article class="surface-box">
          <h2 class="card-title">Validasi Router Traefik Ketat</h2>
          <p class="body-copy">Memvalidasi format subdomain RFC-1123 untuk mencegah injeksi aturan router.</p>
        </article>
        <article class="surface-box">
          <h2 class="card-title">Isolasi Storage Per-Tenant</h2>
          <p class="body-copy">
            Setiap penyewa memiliki direktori terpisah untuk aset publik, draf, dan cadangan template.
          </p>
        </article>
        <article class="surface-box">
          <h2 class="card-title">Mode Pemeliharaan Instan</h2>
          <p class="body-copy">
            Alihkan situs ke halaman 503 terstruktur sambil menjaga arsip halaman aktif tetap aman.
          </p>
        </article>
      </div>
    </div>
  </section>
</template>

<template>
  <section class="section-block" data-cms-id="section_offline">
    <div class="container">
      <div class="craft-card">
        <span class="ochre-label">STATUS OFFLINE PWA</span>
        <h1 class="section-title">Menu &amp; Lokasi Tersedia Tanpa Internet</h1>
        <p class="lead-copy">
          Seluruh daftar menu kopi, roti panggang, paket acara, cerita usaha, serta alamat dan jam operasional outlet tetap dapat dibuka saat offline.
        </p>
        <p class="body-copy">
          Batasan layanan offline: Pengiriman pesanan ke aplikasi WhatsApp kasir membutuhkan koneksi internet aktif agar pesan terkirim ke pengelola.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:8px;">
          <RouterLink to="/menu/" class="btn-primary">Buka Menu &amp; Harga</RouterLink>
          <RouterLink to="/location/" class="btn-secondary">Lihat Alamat Outlet</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

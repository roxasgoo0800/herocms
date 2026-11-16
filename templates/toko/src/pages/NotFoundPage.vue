<template>
  <section class="section-block">
    <div class="container container--reading">
      <article class="summary-box" style="max-width: 560px; margin: 0 auto; text-align: center; display: grid; gap: 14px; justify-items: center;">
        <span class="store-kicker">404 | Halaman Tidak Ditemukan</span>
        <h1 class="store-section-title">Rute Toko Tidak Tersedia</h1>
        <p class="body-copy">Halaman yang Anda buka telah dipindahkan atau tidak tersedia. Silakan kembali ke beranda atau jelajahi katalog lengkap kami.</p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <RouterLink to="/" class="btn-primary">Beranda Toko</RouterLink>
          <RouterLink to="/catalog/" class="btn-secondary">Katalog Produk</RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>

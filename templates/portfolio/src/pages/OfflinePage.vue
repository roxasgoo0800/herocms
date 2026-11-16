<template>
  <section class="section-block">
    <div class="container">
      <article class="panel-card" style="max-width:640px; margin:0 auto;">
        <span class="mono-tag">STATUS KONEKTIVITAS PWA</span>
        <h1 class="section-heading">Akses Offline Portofolio</h1>
        <p class="body-text">Profil insinyur, pengalaman, daftar keahlian, dan arsip studi kasus telah tersedia dalam cache lokal agar tetap terbaca saat offline.</p>
        <p class="body-text"><strong>Fitur online:</strong> Tautan repositori GitHub eksternal dan pengiriman email.</p>
        <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:8px;">
          <RouterLink to="/" class="btn-primary">Ke Beranda</RouterLink>
          <RouterLink to="/projects/" class="btn-secondary">Lihat Studi Kasus</RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>

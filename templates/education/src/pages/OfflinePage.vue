<template>
  <section class="section-block" data-cms-id="section_offline">
    <div class="container">
      <div class="sheet-card">
        <span class="level-tag">AKSES OFFLINE PWA</span>
        <h1 class="lms-section-title">Status Pembelajaran Saat Offline</h1>
        <p class="lead-copy">
          Katalog kelas, daftar silabus modul, intisari materi teks, catatan pribadi per modul, dan status centang progres Anda tersimpan secara lokal di browser ini dan dapat dibuka tanpa internet.
        </p>
        <p class="body-copy">
          Catatan keterbatasan: Sinkronisasi sertifikat kelulusan antar perangkat, video streaming eksternal, dan pembaruan materi baru dari pengajar memerlukan koneksi internet aktif.
        </p>
        <div class="lesson-controls" style="justify-content:flex-start; gap:12px;">
          <RouterLink to="/courses/" class="btn-primary">Buka Katalog Tersimpan</RouterLink>
          <RouterLink to="/dashboard/" class="btn-secondary">Lihat Progres Lokal</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

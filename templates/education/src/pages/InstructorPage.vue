<template>
  <section class="section-block" data-cms-id="section_instructors">
    <div class="container">
      <span class="level-tag">PENGAJAR &amp; PRAKTISI</span>
      <h1 class="lms-section-title" style="margin: 10px 0 24px;">Tim Instruktur Rekayasa</h1>
      <div class="two-col-grid">
        <article class="sheet-card">
          <div class="instructor-head">
            <div class="instructor-avatar">BW</div>
            <div>
              <span class="level-tag">INFRASTRUKTUR &amp; KEAMANAN</span>
              <h2 class="course-title" style="margin-top: 6px;">Bagas Wirawan</h2>
              <p class="body-copy" style="font-size:0.82rem;">Principal Infrastructure Architect</p>
            </div>
          </div>
          <p class="body-copy">
            Praktisi sistem terdistribusi dan Linux container isolation. Mengampu kelas Orkestrasi Kontainer Produksi dan Verifikasi Keamanan API Go.
          </p>
          <RouterLink to="/course/?slug=docker-isolation-cgroups" class="btn-secondary" style="width:fit-content; margin-top:auto;">
            Lihat Kelas Diampu
          </RouterLink>
        </article>

        <article class="sheet-card">
          <div class="instructor-head">
            <div class="instructor-avatar instructor-avatar--teal">SR</div>
            <div>
              <span class="level-tag">BASIS DATA &amp; CACHING</span>
              <h2 class="course-title" style="margin-top: 6px;">Sinta Rahmawati</h2>
              <p class="body-copy" style="font-size:0.82rem;">Database Reliability Lead</p>
            </div>
          </div>
          <p class="body-copy">
            Database reliability engineer yang berfokus pada PostgreSQL Row-Level Security serta perancangan pola invalidasi Redis.
          </p>
          <RouterLink to="/course/?slug=postgresql-rls-multi-tenant" class="btn-secondary" style="width:fit-content; margin-top:auto;">
            Lihat Kelas Diampu
          </RouterLink>
        </article>
      </div>
    </div>
  </section>
</template>

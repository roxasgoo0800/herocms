<script setup lang="ts">
import { COURSES } from '../data/courses';
import { useEducationStore } from '../stores/educationStore';

const store = useEducationStore();
const flagshipCourse = COURSES[0];
</script>

<template>
  <section class="section-block lms-hero-section" data-cms-id="section_hero">
    <div class="container lms-hero-split">
      <div>
        <span class="level-tag">KURIKULUM STANDAR PRODUKSI</span>
        <h1 class="lms-display" data-config="roleOrHeadline" style="margin: 14px 0 16px;">
          {{ store.siteConfig.roleOrHeadline }}
        </h1>
        <p class="lead-copy" data-config="bioIntro" style="max-width: 56ch; margin-bottom: 24px;">
          {{ store.siteConfig.bioIntro }}
        </p>
        <div class="lesson-controls" style="justify-content: flex-start; gap: 12px;">
          <RouterLink to="/courses/" class="btn-primary">Jelajahi Katalog Kursus</RouterLink>
          <RouterLink to="/course/?slug=docker-isolation-cgroups" class="btn-secondary">Masuk Ruang Belajar</RouterLink>
        </div>

        <dl class="lms-stat-strip">
          <div>
            <dt>JALUR BELAJAR</dt>
            <dd>{{ COURSES.length }} Track Inti</dd>
          </div>
          <div>
            <dt>SILABUS MODUL</dt>
            <dd>{{ store.totalLessons }} Modul Lab</dd>
          </div>
          <div>
            <dt>PROGRES ANDA</dt>
            <dd>{{ store.overallProgressPct }}% ({{ store.doneLessons }}/{{ store.totalLessons }})</dd>
          </div>
        </dl>
      </div>

      <aside class="lms-spotlight-card" aria-label="Sorotan Kelas Utama">
        <div class="lms-spotlight-cover">
          <img :src="flagshipCourse.imageUrl" :alt="flagshipCourse.imageAlt" loading="eager" />
          <span class="lms-cover-badge">{{ flagshipCourse.categoryLabel }} &bull; {{ flagshipCourse.totalDuration }}</span>
        </div>
        <div class="lms-spotlight-body">
          <h2 class="course-title">{{ flagshipCourse.title }}</h2>
          <p class="body-copy">Pengajar: {{ flagshipCourse.instructor }} &mdash; {{ flagshipCourse.instructorRole }}</p>
          <ul class="lms-syllabus-peek">
            <li v-for="lesson in flagshipCourse.lessons" :key="lesson.id">
              <span>{{ lesson.title }}</span>
              <span class="peek-dur">{{ lesson.duration }}</span>
            </li>
          </ul>
          <RouterLink :to="`/course/?slug=${flagshipCourse.slug}`" class="btn-primary" style="width:100%;">
            Mulai Belajar Modul 01 &rarr;
          </RouterLink>
        </div>
      </aside>
    </div>
  </section>

  <section class="section-block" data-cms-id="section_courses">
    <div class="container">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:16px; flex-wrap:wrap; margin-bottom:24px;">
        <div>
          <span class="level-tag">KATALOG MODULAR</span>
          <h2 class="lms-section-title" style="margin-top: 8px;">Kelas Unggulan Praktisi</h2>
        </div>
        <RouterLink to="/courses/" class="btn-secondary">Lihat Semua {{ COURSES.length }} Kelas</RouterLink>
      </div>

      <div class="three-col-grid">
        <article v-for="course in COURSES" :key="course.slug" class="course-visual-card">
          <RouterLink :to="`/course/?slug=${course.slug}`" class="course-cover-link">
            <img :src="course.imageUrl" :alt="course.imageAlt" loading="lazy" />
          </RouterLink>
          <div class="course-card-content">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="level-tag">{{ course.categoryLabel }}</span>
              <span class="body-copy" style="font-size:0.78rem; font-weight:700;">{{ course.level }} &bull; {{ course.totalDuration }}</span>
            </div>
            <h3 class="course-title">{{ course.title }}</h3>
            <p class="body-copy">{{ course.summary }}</p>
            <p class="body-copy" style="font-size:0.84rem;"><strong>Pengajar:</strong> {{ course.instructor }} &bull; {{ course.lessons.length }} Modul</p>
            <div style="margin-top:auto;">
              <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:6px;">
                <span>Progres Belajar</span>
                <strong>
                  {{ store.getCourseProgress(course.slug).pct }}%
                  ({{ store.getCourseProgress(course.slug).done }}/{{ course.lessons.length }})
                </strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill" :style="{ width: `${store.getCourseProgress(course.slug).pct}%` }" />
              </div>
            </div>
            <RouterLink :to="`/course/?slug=${course.slug}`" class="btn-primary">
              Buka Kelas &amp; Silabus
            </RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section-block lms-practice-band" data-cms-id="section_instructor_cta">
    <div class="container two-col-grid">
      <article class="sheet-card">
        <span class="level-tag">PROGRES SISWA LOKAL</span>
        <h2 class="course-title">Dasbor Progres &amp; Catatan Modul</h2>
        <p class="body-copy">
          Saat ini Anda telah menyelesaikan {{ store.doneLessons }} dari {{ store.totalLessons }} total modul
          ({{ store.overallProgressPct }}%). Semua catatan belajar dan status silabus tersimpan aman di browser ini.
        </p>
        <RouterLink to="/dashboard/" class="btn-secondary" style="width:fit-content; margin-top:auto;">Buka Dasbor Siswa</RouterLink>
      </article>
      <article class="sheet-card">
        <span class="level-tag">TIM PENGAJAR PRAKTISI</span>
        <h2 class="course-title">Dibimbing Insinyur Infrastruktur Produksi</h2>
        <p class="body-copy">
          Pelajari pola cgroups v2, Row-Level Security PostgreSQL, serta pentesting API Go langsung dari praktisi sistem aktif.
        </p>
        <RouterLink to="/instructor/" class="btn-secondary" style="width:fit-content; margin-top:auto;">Kenali Tim Pengajar</RouterLink>
      </article>
    </div>
  </section>
</template>

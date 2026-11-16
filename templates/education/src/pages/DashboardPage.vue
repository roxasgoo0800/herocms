<script setup lang="ts">
import { COURSES } from '../data/courses';
import { useEducationStore } from '../stores/educationStore';

const store = useEducationStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_student_dashboard">
    <div class="container">
      <h1 class="lms-section-title" style="margin-bottom: 20px;">Dasbor Progres Belajar</h1>
      <div id="student-dashboard-mount">
        <div class="sheet-card" style="margin-bottom: 24px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
            <div>
              <h2 class="course-title">Progres Keseluruhan Kurikulum</h2>
              <p class="body-copy">
                {{ store.doneLessons }} dari {{ store.totalLessons }} modul telah Anda tandai selesai.
              </p>
            </div>
            <strong style="font-size:1.5rem; color:var(--teal);">{{ store.overallProgressPct }}%</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: `${store.overallProgressPct}%` }" />
          </div>
        </div>

        <div class="three-col-grid">
          <article v-for="course in COURSES" :key="course.slug" class="sheet-card">
            <span class="level-tag">{{ course.categoryLabel }}</span>
            <h3 class="course-title">{{ course.title }}</h3>
            <p class="body-copy">
              {{ store.getCourseProgress(course.slug).done }} / {{ course.lessons.length }} modul selesai
              ({{ store.getCourseProgress(course.slug).pct }}%)
            </p>
            <div class="progress-track">
              <div class="progress-fill" :style="{ width: `${store.getCourseProgress(course.slug).pct}%` }" />
            </div>
            <RouterLink :to="`/course/?slug=${course.slug}`" class="btn-secondary" style="margin-top:auto;">
              Lanjutkan Belajar
            </RouterLink>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

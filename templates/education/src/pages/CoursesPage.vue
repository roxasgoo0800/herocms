<script setup lang="ts">
import { computed, ref } from 'vue';
import { COURSES } from '../data/courses';
import { useEducationStore } from '../stores/educationStore';

const store = useEducationStore();
const selectedCategory = ref<'all' | 'docker' | 'database' | 'security'>('all');

const categories: { key: 'all' | 'docker' | 'database' | 'security'; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'docker', label: 'Kontainer Docker' },
  { key: 'database', label: 'Basis Data' },
  { key: 'security', label: 'Keamanan Web' }
];

const filteredCourses = computed(() =>
  selectedCategory.value === 'all' ? COURSES : COURSES.filter(c => c.category === selectedCategory.value)
);
</script>

<template>
  <section class="section-block" data-cms-id="section_course_catalog">
    <div class="container">
      <h1 class="lms-section-title" style="margin-bottom: 18px;">Katalog Kursus Terbuka</h1>
      <div class="filter-row" role="group" aria-label="Filter Kategori Kursus">
        <button
          v-for="cat in categories"
          :key="cat.key"
          type="button"
          class="filter-btn"
          :data-course-cat="cat.key"
          :aria-pressed="selectedCategory === cat.key ? 'true' : 'false'"
          @click="selectedCategory = cat.key"
        >
          {{ cat.label }}
        </button>
      </div>

      <div id="courses-catalog-mount" class="three-col-grid">
        <article v-for="course in filteredCourses" :key="course.slug" class="course-visual-card">
          <RouterLink :to="`/course/?slug=${course.slug}`" class="course-cover-link">
            <img :src="course.imageUrl" :alt="course.imageAlt" loading="lazy" />
          </RouterLink>
          <div class="course-card-content">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="level-tag">{{ course.categoryLabel }}</span>
              <span class="body-copy" style="font-size:0.78rem; font-weight:700;">{{ course.level }} &bull; {{ course.totalDuration }}</span>
            </div>
            <h2 class="course-title">{{ course.title }}</h2>
            <p class="body-copy">{{ course.summary }}</p>
            <p class="body-copy">
              <strong>Pengajar:</strong> {{ course.instructor }} &bull; {{ course.lessons.length }} Pelajaran
            </p>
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
</template>

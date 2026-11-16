<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { COURSES } from '../data/courses';
import { useEducationStore } from '../stores/educationStore';

const route = useRoute();
const store = useEducationStore();

const activeCourse = computed(() => {
  const slug = typeof route.query.slug === 'string' ? route.query.slug : COURSES[0].slug;
  return COURSES.find(c => c.slug === slug) || COURSES[0];
});

const activeLessonIdx = ref(0);
const activeLesson = computed(() => activeCourse.value.lessons[activeLessonIdx.value] || activeCourse.value.lessons[0]);
const progress = computed(() => store.getCourseProgress(activeCourse.value.slug));
const isDone = computed(() => store.isLessonCompleted(activeLesson.value.id));

const noteText = ref('');
const noteStatus = ref('Tersimpan di browser Anda');

watch(
  () => activeCourse.value.slug,
  () => {
    activeLessonIdx.value = 0;
  }
);

watch(
  () => activeLesson.value.id,
  lessonId => {
    noteText.value = store.readNote(lessonId);
    noteStatus.value = 'Tersimpan di browser Anda';
  },
  { immediate: true }
);

function handleSaveNote() {
  store.writeNote(activeLesson.value.id, noteText.value);
  noteStatus.value = 'Catatan diperbarui di penyimpanan lokal.';
}
</script>

<template>
  <section class="section-block" data-cms-id="section_course_player">
    <div class="container lesson-layout">
      <div id="course-player-stage" style="display:grid; gap:18px;">
        <span class="level-tag">{{ activeCourse.categoryLabel }} &bull; {{ activeCourse.level }}</span>
        <h1 class="lms-section-title">{{ activeCourse.title }}</h1>

        <div class="lesson-stage">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
            <span style="font-family:ui-monospace, monospace; font-size:0.8rem; color:#38bdf8;">
              MODUL AKTIF &bull; {{ activeLesson.duration }}
            </span>
            <span :style="{ fontSize: '0.82rem', color: isDone ? '#4ade80' : '#cbd5e1', fontWeight: 700 }">
              {{ isDone ? 'Selesai Dipelajari' : 'Belum Ditandai Selesai' }}
            </span>
          </div>
          <h2 style="font-size:1.3rem; color:#ffffff;">{{ activeLesson.title }}</h2>
          <p style="color:#cbd5e1; font-size:0.95rem;">{{ activeLesson.summary }}</p>
          <div style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:8px; padding:14px;">
            <strong style="color:#ffffff; font-size:0.86rem;">Intisari Praktis:</strong>
            <p style="color:#e2e8f0; font-size:0.9rem; margin-top:4px;">{{ activeLesson.keyTakeaway }}</p>
          </div>
          <div class="lesson-controls">
            <button
              id="toggle-lesson-done"
              type="button"
              class="btn-primary"
              @click="store.toggleLessonCompleted(activeLesson.id)"
            >
              {{ isDone ? 'Batalkan Tanda Selesai' : 'Tandai Modul Selesai' }}
            </button>
            <div style="display:flex; gap:8px;">
              <button
                id="prev-lesson-btn"
                type="button"
                class="btn-secondary"
                :disabled="activeLessonIdx === 0"
                @click="activeLessonIdx = Math.max(0, activeLessonIdx - 1)"
              >
                Sebelumnya
              </button>
              <button
                id="next-lesson-btn"
                type="button"
                class="btn-secondary"
                :disabled="activeLessonIdx >= activeCourse.lessons.length - 1"
                @click="activeLessonIdx = Math.min(activeCourse.lessons.length - 1, activeLessonIdx + 1)"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </div>

        <div class="sheet-card">
          <label for="lesson-note-box" class="course-title">Catatan Pribadi Modul Ini</label>
          <textarea
            id="lesson-note-box"
            v-model="noteText"
            class="note-textarea"
            placeholder="Tulis ringkasan atau perintah yang ingin Anda ingat untuk modul ini..."
          />
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <span id="note-save-status" class="body-copy">{{ noteStatus }}</span>
            <button id="save-note-btn" type="button" class="btn-secondary" @click="handleSaveNote">
              Simpan Catatan
            </button>
          </div>
        </div>
      </div>

      <aside id="course-syllabus-list">
        <div class="sheet-card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h2 class="course-title">Silabus Kurikulum</h2>
            <strong style="color:var(--teal);">{{ progress.pct }}%</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: `${progress.pct}%` }" />
          </div>
          <div style="display:grid; gap:10px; margin-top:8px;">
            <div
              v-for="(lesson, idx) in activeCourse.lessons"
              :key="lesson.id"
              class="syllabus-item"
              :class="{ 'is-active': idx === activeLessonIdx }"
            >
              <input
                type="checkbox"
                class="syllabus-check"
                :checked="store.isLessonCompleted(lesson.id)"
                :aria-label="`Tandai ${lesson.title} selesai`"
                @change="store.setLessonCompleted(lesson.id, ($event.target as HTMLInputElement).checked)"
              />
              <button
                type="button"
                class="syllabus-select-btn"
                @click="activeLessonIdx = idx"
              >
                <strong style="display:block; font-size:0.92rem;">{{ lesson.title }}</strong>
                <span class="body-copy" style="font-size:0.8rem;">{{ lesson.duration }}</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>

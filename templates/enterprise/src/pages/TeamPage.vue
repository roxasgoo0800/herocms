<script setup lang="ts">
import { computed, ref } from 'vue';
import type { LeadershipProfile } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

type PracticeFilter = 'all' | LeadershipProfile['practice'];
const activePractice = ref<PracticeFilter>('all');

const filteredLeaders = computed(() =>
  activePractice.value === 'all'
    ? cms.leadership
    : cms.leadership.filter(l => l.practice === activePractice.value)
);
</script>

<template>
  <section class="section-block" data-cms-id="section_team">
    <div class="container">
      <EnterpriseBreadcrumbs
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Perusahaan', to: '/about/' },
          { label: 'Pimpinan & Arsitek Utama' }
        ]"
      />

      <span class="mono-label">JAJARAN PIMPINAN PRAKTIK</span>
      <h1 class="display-title" style="margin-top: 8px; max-width: 22ch;">
        Kepemimpinan Teknis yang Terlibat Langsung di Setiap Proyek
      </h1>
      <p class="lead-copy" style="max-width: 64ch; margin-top: 14px;">
        Setiap program dikawal oleh arsitek domain sesuai disiplin infrastruktur cloud, tata kelola data, keamanan aplikasi, serta manajemen serah terima program.
      </p>

      <div class="filter-tabs" style="margin-top: 28px;" role="group" aria-label="Filter spesialisasi pimpinan">
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activePractice === 'all' ? 'true' : 'false'"
          @click="activePractice = 'all'"
        >
          Semua Praktik ({{ cms.leadership.length }})
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activePractice === 'cloud' ? 'true' : 'false'"
          @click="activePractice = 'cloud'"
        >
          Infrastruktur Cloud
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activePractice === 'platform' ? 'true' : 'false'"
          @click="activePractice = 'platform'"
        >
          Platform Data
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activePractice === 'security' ? 'true' : 'false'"
          @click="activePractice = 'security'"
        >
          Keamanan Sistem
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activePractice === 'delivery' ? 'true' : 'false'"
          @click="activePractice = 'delivery'"
        >
          Tata Kelola Program
        </button>
      </div>

      <div v-if="filteredLeaders.length > 0" class="two-col-grid">
        <article v-for="leader in filteredLeaders" :key="leader.id" class="leadership-card">
          <div class="leader-monogram-header">
            <span class="leader-monogram-box" aria-hidden="true">{{ leader.initials }}</span>
            <div>
              <span class="mono-label">{{ leader.practiceLabel }}</span>
              <h2 class="card-title" style="margin-top: 2px;">{{ leader.name }}</h2>
              <p class="meta-copy" style="color: var(--text-secondary); font-weight: 600;">{{ leader.role }}</p>
            </div>
          </div>
          <p class="body-copy">{{ leader.summary }}</p>
          <div style="padding-top: 12px; border-top: 1px solid var(--border-subtle); display: grid; gap: 6px;">
            <span class="meta-copy"><strong>Area Fokus:</strong> {{ leader.focusAreas.join(' • ') }}</span>
            <span class="meta-copy"><strong>Basis Koordinasi:</strong> {{ leader.location }}</span>
          </div>
        </article>
      </div>

      <div v-else class="surface-card" style="text-align: center; padding: 36px;">
        <h2 class="card-title">Belum Ada Pimpinan pada Filter Dipilih</h2>
        <div>
          <button type="button" class="btn-secondary" @click="activePractice = 'all'">Tampilkan Semua Praktik</button>
        </div>
      </div>

      <div class="spec-panel" style="margin-top: 40px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 18px;">
        <div>
          <span class="mono-label">KONSULTASI LANGSUNG DENGAN ARSITEK</span>
          <h2 class="section-title" style="font-size: 1.4rem; margin-top: 6px;">Butuh Sesi Tinjauan Teknis Awal?</h2>
          <p class="body-copy" style="margin-top: 6px;">Sampaikan topik sistem Anda agar kami menjadwalkan pertemuan dengan pimpinan domain yang tepat.</p>
        </div>
        <RouterLink to="/consultation/" class="btn-primary">
          <span>Ajukan Sesi Tinjauan</span>
          <EnterpriseIcon name="arrow-right" :size="16" />
        </RouterLink>
      </div>
    </div>
  </section>
</template>

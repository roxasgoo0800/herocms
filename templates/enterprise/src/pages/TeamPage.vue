<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import type { LeadershipProfile } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

type PracticeFilter = 'all' | LeadershipProfile['practice'];
const activePractice = ref<PracticeFilter>('all');
const selectedLeader = ref<LeadershipProfile | null>(null);

const filteredLeaders = computed(() =>
  activePractice.value === 'all'
    ? cms.leadership
    : cms.leadership.filter(l => l.practice === activePractice.value)
);

function openLeaderModal(leader: LeadershipProfile) {
  selectedLeader.value = leader;
}

function closeLeaderModal() {
  selectedLeader.value = null;
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && selectedLeader.value) {
    closeLeaderModal();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <section class="section-block" data-cms-id="section_team">
    <div class="container">
      <EnterpriseBreadcrumbs
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Perusahaan', to: '/company' },
          { label: 'Pimpinan & Arsitek Utama' }
        ]"
      />

      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
        <span class="mono-label">JAJARAN PIMPINAN PRAKTIK</span>
        <span class="status-tag status-tag--amber">PROFIL SAMPEL DEMO TEMPLATE</span>
      </div>

      <h1 class="display-title" style="margin-top: 10px; max-width: 22ch;">
        Kepemimpinan Teknis yang Terlibat Langsung di Setiap Penugasan
      </h1>
      <p class="lead-copy" style="max-width: 64ch; margin-top: 14px;">
        Setiap program dikawal langsung oleh arsitek domain sesuai disiplin infrastruktur cloud, tata kelola data multi-tenant, keamanan aplikasi, serta manajemen serah terima operasional.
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
          Platform Data &amp; RLS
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
          Modernisasi &amp; Delivery
        </button>
      </div>

      <div v-if="filteredLeaders.length > 0" class="two-col-grid">
        <article v-for="leader in filteredLeaders" :key="leader.id" class="leadership-card">
          <div class="leader-portrait-row">
            <div class="leader-portrait-thumb">
              <img
                :src="leader.portraitImage"
                :alt="`Potret ilustrasi ${leader.name}`"
                width="184"
                height="220"
                loading="lazy"
              />
            </div>
            <div>
              <span class="mono-label">{{ leader.practiceLabel }}</span>
              <h2 class="card-title" style="margin-top: 4px;">{{ leader.name }}</h2>
              <p class="meta-copy" style="color: var(--text-secondary); font-weight: 600; margin-top: 2px;">
                {{ leader.role }}
              </p>
              <span class="meta-copy" style="display: block; margin-top: 4px;">
                Basis Koordinasi: {{ leader.location }}
              </span>
            </div>
          </div>

          <p class="body-copy">{{ leader.summary }}</p>

          <div class="capability-deliverables-tags" style="margin-top: 2px;">
            <span v-for="area in leader.focusAreas" :key="area" class="deliverable-chip">
              {{ area }}
            </span>
          </div>

          <div
            style="
              margin-top: auto;
              padding-top: 14px;
              border-top: 1px solid var(--border-subtle);
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 12px;
            "
          >
            <button
              type="button"
              class="btn-secondary btn-sm"
              @click="openLeaderModal(leader)"
            >
              <span>Lihat Profil &amp; Cakupan Pendampingan</span>
            </button>
            <RouterLink :to="`/consultation`" class="text-arrow-link">
              <span>Jadwalkan Sesi</span>
              <EnterpriseIcon name="arrow-right" :size="14" />
            </RouterLink>
          </div>
        </article>
      </div>

      <div
        v-if="selectedLeader"
        class="ent-modal-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`Detail profil ${selectedLeader.name}`"
        @click.self="closeLeaderModal"
      >
        <div class="ent-modal-dialog">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;">
            <div>
              <span class="mono-label">{{ selectedLeader.practiceLabel }}</span>
              <h2 class="subsection-title" style="margin-top: 4px;">{{ selectedLeader.name }}</h2>
              <p class="meta-copy" style="font-weight: 600;">{{ selectedLeader.role }}</p>
            </div>
            <button
              type="button"
              class="btn-secondary btn-sm"
              aria-label="Tutup dialog profil"
              @click="closeLeaderModal"
            >
              <EnterpriseIcon name="x" :size="16" />
              <span>Tutup</span>
            </button>
          </div>

          <p class="body-copy" style="margin-top: 18px;">{{ selectedLeader.extendedBio }}</p>

          <div style="margin-top: 22px;">
            <span class="mono-label">CAKUPAN PENDAMPINGAN EKSEKUTIF</span>
            <ul class="editorial-checklist" style="margin-top: 10px;">
              <li v-for="scope in selectedLeader.advisoryScope" :key="scope">
                <EnterpriseIcon name="check" :size="16" />
                <span>{{ scope }}</span>
              </li>
            </ul>
          </div>

          <div
            style="
              margin-top: 26px;
              padding-top: 18px;
              border-top: 1px solid var(--border-subtle);
              display: flex;
              justify-content: space-between;
              align-items: center;
              flex-wrap: wrap;
              gap: 12px;
            "
          >
            <span class="status-tag status-tag--amber">Profil sampel representatif untuk demonstrasi template</span>
            <RouterLink to="/consultation" class="btn-primary btn-sm" @click="closeLeaderModal">
              <span>Ajukan Sesi Tinjauan Arsitektur</span>
              <EnterpriseIcon name="arrow-right" :size="14" />
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

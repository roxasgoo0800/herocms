<script setup lang="ts">
import { computed, ref } from 'vue';
import { ENTERPRISE_GLOBAL_FAQS, type EnterpriseService } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

type CategoryFilter = 'all' | EnterpriseService['category'];
const activeCategory = ref<CategoryFilter>('all');
const openFaqIdx = ref<number | null>(0);

const filteredServices = computed(() =>
  activeCategory.value === 'all'
    ? cms.services
    : cms.services.filter(s => s.category === activeCategory.value)
);
</script>

<template>
  <section class="section-block" data-cms-id="section_services">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Layanan & Kapabilitas' }]" />

      <div class="section-header-split">
        <div>
          <span class="mono-label">SPESIFIKASI LAYANAN KONSULTASI</span>
          <h1
            class="display-title"
            style="margin-top: 8px;"
            data-cms-child="section_services_heading"
            data-cms-field="content.title"
          >
            Praktik Rekayasa Sistem &amp; Arsitektur Enterprise
          </h1>
        </div>
        <div>
          <p
            class="lead-copy"
            data-cms-child="section_services_subtitle"
            data-cms-field="content.subtitle"
          >
            Empat kapabilitas inti dengan batas ruang lingkup, tahapan rekayasa, diagram arsitektur, serta artefak serah terima yang jelas bagi tim rekayasa internal Anda.
          </p>
        </div>
      </div>

      <div class="filter-tabs" role="group" aria-label="Filter kategori layanan">
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCategory === 'all' ? 'true' : 'false'"
          @click="activeCategory = 'all'"
        >
          Semua Praktik ({{ cms.services.length }})
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCategory === 'infrastruktur' ? 'true' : 'false'"
          @click="activeCategory = 'infrastruktur'"
        >
          Infrastruktur Cloud
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCategory === 'data' ? 'true' : 'false'"
          @click="activeCategory = 'data'"
        >
          Tata Kelola Data &amp; RLS
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCategory === 'keamanan' ? 'true' : 'false'"
          @click="activeCategory = 'keamanan'"
        >
          Keamanan &amp; DevSecOps
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeCategory === 'modernisasi' ? 'true' : 'false'"
          @click="activeCategory = 'modernisasi'"
        >
          Modernisasi Sistem Inti
        </button>
      </div>

      <div style="display: flex; flex-direction: column; gap: 36px;">
        <article
          v-for="srv in filteredServices"
          :key="srv.slug"
          class="surface-card"
        >
          <div class="two-col-grid" style="align-items: start;">
            <div>
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
                <span class="status-tag">{{ srv.code }}</span>
                <span class="mono-label">{{ srv.categoryLabel }}</span>
              </div>
              <h2 class="subsection-title" style="margin-top: 10px;">{{ srv.title }}</h2>
              <p class="body-copy" style="margin-top: 10px;">{{ srv.summary }}</p>
              <p class="body-copy" style="margin-top: 10px;">{{ srv.overview }}</p>

              <div class="spec-panel" style="margin-top: 20px;">
                <div class="spec-row">
                  <span class="spec-key">DURASI TIPIKAL</span>
                  <span class="spec-val">{{ srv.engagementDuration }}</span>
                </div>
                <div class="spec-row">
                  <span class="spec-key">PEMANGKU KEPENTINGAN</span>
                  <span class="spec-val" style="max-width: 38ch;">{{ srv.targetAudience }}</span>
                </div>
              </div>

              <div class="hero-actions" style="margin-top: 22px;">
                <RouterLink :to="`/services/${srv.slug}`" class="btn-primary">
                  <span>Buka Spesifikasi &amp; Diagram</span>
                  <EnterpriseIcon name="arrow-right" :size="15" />
                </RouterLink>
                <RouterLink :to="`/consultation?service=${srv.slug}`" class="btn-secondary">
                  <span>Ajukan Tinjauan Topik Ini</span>
                </RouterLink>
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 18px;">
              <div class="diagram-plate-frame">
                <img
                  :src="srv.architectureDiagram"
                  :alt="srv.architectureDiagramCaption"
                  width="960"
                  height="540"
                  loading="lazy"
                />
              </div>
              <div>
                <span class="mono-label">ARTEFAK SERAH TERIMA UTAMA</span>
                <ul class="editorial-checklist" style="margin-top: 10px;">
                  <li v-for="deliv in srv.deliverables.slice(0, 4)" :key="deliv">
                    <EnterpriseIcon name="check" :size="16" />
                    <span>{{ deliv }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </article>
      </div>

      <div class="surface-card" style="margin-top: 56px;">
        <span class="mono-label">TANYA JAWAB MODEL KERJA SAMA</span>
        <h2 class="subsection-title">Pertanyaan Umum Seputar Penugasan Konsultasi</h2>
        <div class="faq-stack" style="margin-top: 12px;">
          <div v-for="(faq, idx) in ENTERPRISE_GLOBAL_FAQS" :key="faq.question" class="faq-item">
            <button
              type="button"
              class="faq-trigger"
              :aria-expanded="openFaqIdx === idx ? 'true' : 'false'"
              @click="openFaqIdx = openFaqIdx === idx ? null : idx"
            >
              <span>{{ faq.question }}</span>
              <EnterpriseIcon :name="openFaqIdx === idx ? 'chevron-up' : 'chevron-down'" :size="18" />
            </button>
            <div v-if="openFaqIdx === idx" class="faq-body">
              <p>{{ faq.answer }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const route = useRoute();
const cms = useCmsStore();

const caseStudy = computed(() => {
  const slug = String(route.params.slug || '');
  return cms.caseStudies.find(c => c.slug === slug);
});

const relatedServices = computed(() => {
  if (!caseStudy.value) return [];
  return cms.services.filter(s => caseStudy.value!.serviceSlugs.includes(s.slug));
});

const adjacentCases = computed(() => {
  if (!caseStudy.value) return { prev: undefined, next: undefined };
  const idx = cms.caseStudies.findIndex(c => c.slug === caseStudy.value!.slug);
  return {
    prev: idx > 0 ? cms.caseStudies[idx - 1] : undefined,
    next: idx >= 0 && idx < cms.caseStudies.length - 1 ? cms.caseStudies[idx + 1] : undefined
  };
});
</script>

<template>
  <section class="section-block" data-cms-id="section_case_study_detail">
    <div class="container">
      <div v-if="!caseStudy" class="surface-card" style="text-align: center; padding: 48px;">
        <span class="status-tag">DOKUMEN TIDAK DITEMUKAN</span>
        <h1 class="section-title" style="margin-top: 10px;">Studi Kasus Tidak Tersedia</h1>
        <p class="body-copy" style="margin: 10px auto 0;">
          Tautan studi kasus yang Anda tuju tidak ditemukan dalam arsip referensi kami.
        </p>
        <div class="hero-actions" style="justify-content: center;">
          <RouterLink to="/case-studies" class="btn-primary">Buka Indeks Studi Kasus</RouterLink>
          <RouterLink to="/" class="btn-secondary">Ke Beranda</RouterLink>
        </div>
      </div>

      <template v-else>
        <EnterpriseBreadcrumbs
          :items="[
            { label: 'Beranda', to: '/' },
            { label: 'Studi Kasus', to: '/case-studies' },
            { label: caseStudy.code }
          ]"
        />

        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px;">
          <span class="status-tag">{{ caseStudy.sectorLabel }}</span>
          <span class="status-tag status-tag--amber">
            SKENARIO REFERENSI ARSITEKTUR (ILUSTRATIF)
          </span>
          <span class="mono-label">{{ caseStudy.code }}</span>
        </div>

        <h1 class="display-title" style="max-width: 24ch;">{{ caseStudy.title }}</h1>
        <p class="lead-copy" style="margin-top: 14px;">{{ caseStudy.summary }}</p>

        <div class="two-col-grid" style="margin-top: 32px; margin-bottom: 48px; align-items: start;">
          <figure class="case-hero-cover">
            <img
              :src="caseStudy.coverImage"
              :alt="caseStudy.coverAlt"
              width="1280"
              height="714"
              loading="eager"
            />
          </figure>

          <div class="spec-panel">
            <div class="spec-row">
              <span class="spec-key">DESKRIPSI KONTEKS</span>
              <span class="spec-val" style="max-width: 34ch;">{{ caseStudy.clientDescriptor }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">JENIS PENUGASAN</span>
              <span class="spec-val">{{ caseStudy.engagementType }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">DURASI PROGRAM</span>
              <span class="spec-val">{{ caseStudy.duration }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">MODEL EKSEKUSI</span>
              <span class="spec-val">{{ caseStudy.deliveryMode }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">STATUS DATA</span>
              <span class="spec-val">Skenario Referensi &bull; Hasil Bersifat Ilustratif</span>
            </div>
          </div>
        </div>

        <div class="two-col-grid" style="margin-bottom: 48px;">
          <div class="surface-card">
            <span class="mono-label">KONTEKS &amp; PERMASALAHAN AWAL</span>
            <h2 class="subsection-title">Tantangan Operasional &amp; Arsitektur</h2>
            <p class="body-copy">{{ caseStudy.challenge }}</p>
          </div>

          <div class="surface-card">
            <span class="mono-label">BATASAN SISTEM (CONSTRAINTS)</span>
            <h2 class="subsection-title">Syarat Mutlak yang Harus Dipenuhi</h2>
            <ul class="editorial-checklist" style="margin-top: 8px;">
              <li v-for="con in caseStudy.constraints" :key="con">
                <EnterpriseIcon name="shield" :size="17" />
                <span>{{ con }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="surface-card" style="margin-bottom: 48px;">
          <span class="mono-label">DIAGRAM TOPOLOGI REFERENSI</span>
          <h2 class="subsection-title" style="margin-top: 4px;">Arsitektur Target yang Diterapkan</h2>
          <div class="diagram-plate-frame" style="margin-top: 12px;">
            <img
              :src="caseStudy.architectureDiagram"
              :alt="`Diagram arsitektur ${caseStudy.title}`"
              width="960"
              height="540"
              loading="lazy"
            />
          </div>
        </div>

        <div style="margin-bottom: 48px;">
          <span class="mono-label">KEPUTUSAN ARSITEKTUR UTAMA (ADR)</span>
          <h2 class="section-title" style="margin-top: 8px; margin-bottom: 24px;">
            Rancang Bangun &amp; Rasionalisasi Teknis
          </h2>
          <div class="three-col-grid">
            <article
              v-for="(adr, idx) in caseStudy.architectureDecisions"
              :key="adr.title"
              class="surface-card"
            >
              <span class="mono-label">KEPUTUSAN 0{{ idx + 1 }}</span>
              <h3 class="card-title">{{ adr.title }}</h3>
              <p class="body-copy">{{ adr.rationale }}</p>
            </article>
          </div>
        </div>

        <div style="margin-bottom: 48px;">
          <span class="mono-label">TAHAPAN IMPLEMENTASI</span>
          <h2 class="section-title" style="margin-top: 8px; margin-bottom: 24px;">
            Urutan Eksekusi &amp; Mitigasi Risiko
          </h2>
          <div class="three-col-grid">
            <div
              v-for="ph in caseStudy.implementationPhases"
              :key="ph.phase"
              class="surface-card"
            >
              <span class="status-tag" style="align-self: flex-start;">{{ ph.phase }}</span>
              <h3 class="card-title">{{ ph.title }}</h3>
              <p class="body-copy">{{ ph.scope }}</p>
            </div>
          </div>
        </div>

        <div class="two-col-grid" style="margin-bottom: 48px;">
          <div class="surface-card">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
              <span class="mono-label">DAMPAK ARSITEKTURAL</span>
              <span class="status-tag status-tag--amber">TARGET ILUSTRATIF</span>
            </div>
            <h2 class="subsection-title">Kondisi Sistem Pasca-Implementasi</h2>
            <div style="display: grid; gap: 16px; margin-top: 8px;">
              <div
                v-for="out in caseStudy.outcomes"
                :key="out.label"
                style="padding-bottom: 14px; border-bottom: 1px solid var(--border-subtle);"
              >
                <h3 class="card-title" style="font-size: 1.05rem;">{{ out.label }}</h3>
                <p class="body-copy" style="margin-top: 4px;">{{ out.qualitativeResult }}</p>
                <span class="meta-copy" style="display: block; margin-top: 4px;">
                  Basis Verifikasi: {{ out.verificationBasis }}
                </span>
              </div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 24px;">
            <div class="surface-card">
              <span class="mono-label">ARTEFAK DISERAHKAN KE KLIEN</span>
              <h2 class="subsection-title">Kelengkapan Serah Terima</h2>
              <ul class="editorial-checklist" style="margin-top: 8px;">
                <li v-for="item in caseStudy.deliverablesHandedOver" :key="item">
                  <EnterpriseIcon name="check" :size="17" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>

            <div class="surface-card">
              <span class="mono-label">CATATAN PEMBELAJARAN REKAYASA</span>
              <p class="body-copy" style="font-style: italic;">"{{ caseStudy.lessonsLearned }}"</p>
            </div>
          </div>
        </div>

        <div v-if="relatedServices.length > 0" style="margin-bottom: 48px;">
          <span class="mono-label">KAPABILITAS YANG DIGUNAKAN</span>
          <div class="three-col-grid" style="margin-top: 12px;">
            <article v-for="srv in relatedServices" :key="srv.slug" class="surface-card">
              <span class="mono-label">{{ srv.code }}</span>
              <h3 class="card-title">{{ srv.title }}</h3>
              <RouterLink :to="`/services/${srv.slug}`" class="text-arrow-link" style="margin-top: auto;">
                <span>Lihat Spesifikasi Layanan</span>
                <EnterpriseIcon name="arrow-right" :size="14" />
              </RouterLink>
            </article>
          </div>
        </div>

        <div class="two-col-grid" style="padding-top: 24px; border-top: 1px solid var(--border-subtle);">
          <div>
            <template v-if="adjacentCases.prev">
              <span class="mono-label">STUDI KASUS SEBELUMNYA</span>
              <RouterLink
                :to="`/case-studies/${adjacentCases.prev.slug}`"
                class="card-title"
                style="display: block; margin-top: 6px;"
              >
                &larr; {{ adjacentCases.prev.title }}
              </RouterLink>
            </template>
          </div>
          <div style="text-align: right;">
            <template v-if="adjacentCases.next">
              <span class="mono-label">STUDI KASUS BERIKUTNYA</span>
              <RouterLink
                :to="`/case-studies/${adjacentCases.next.slug}`"
                class="card-title"
                style="display: block; margin-top: 6px;"
              >
                {{ adjacentCases.next.title }} &rarr;
              </RouterLink>
            </template>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

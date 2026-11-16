<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const route = useRoute();
const cms = useCmsStore();

const study = computed(() => {
  const slug = String(route.params.slug || '');
  return cms.caseStudies.find(cs => cs.slug === slug) || (!slug ? cms.caseStudies[0] : undefined);
});

const relatedStudies = computed(() => {
  if (!study.value) return [];
  return cms.caseStudies.filter(cs => cs.slug !== study.value!.slug).slice(0, 2);
});

watch(
  study,
  val => {
    if (val && typeof document !== 'undefined') {
      document.title = `${val.title} | ${cms.brandName}`;
    }
  },
  { immediate: true }
);
</script>

<template>
  <section class="section-block" data-cms-id="section_case_detail">
    <div class="container">
      <div v-if="!study" class="surface-card" style="max-width: 620px; margin: 0 auto; text-align: center;">
        <span class="status-tag">STUDI KASUS TIDAK DITEMUKAN</span>
        <h1 class="section-title">Studi Kasus Belum Tersedia</h1>
        <p class="body-copy">Studi kasus yang diminta tidak terdaftar di arsip aktif saat ini.</p>
        <div class="hero-actions" style="justify-content: center;">
          <RouterLink to="/portfolio/" class="btn-primary">Buka Arsip Studi Kasus</RouterLink>
          <RouterLink to="/" class="btn-secondary">Ke Beranda</RouterLink>
        </div>
      </div>

      <template v-else>
        <EnterpriseBreadcrumbs
          :items="[
            { label: 'Beranda', to: '/' },
            { label: 'Studi Kasus', to: '/portfolio/' },
            { label: study.clientType }
          ]"
        />

        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px;">
          <span class="status-tag">{{ study.sectorLabel }}</span>
          <span class="mono-label">{{ study.year }} • {{ study.duration }}</span>
        </div>

        <h1 class="display-title" style="max-width: 24ch;">{{ study.title }}</h1>
        <p class="lead-copy" style="max-width: 68ch; margin-top: 14px;">
          {{ study.objective }}
        </p>

        <figure class="case-hero-cover">
          <img :src="study.imageUrl" :alt="study.imageAlt" width="1280" height="714" loading="eager" />
        </figure>

        <div class="two-col-asymmetric" style="margin-top: 36px;">
          <div style="display: grid; gap: 28px;">
            <div class="surface-card">
              <span class="mono-label">01 / KONTEKS &amp; TANTANGAN</span>
              <h2 class="card-title" style="font-size: 1.25rem;">Permasalahan Operasional Awal</h2>
              <p class="body-copy">{{ study.challenge }}</p>
            </div>

            <div class="surface-card">
              <span class="mono-label">02 / KEPUTUSAN ARSITEKTUR</span>
              <h2 class="card-title" style="font-size: 1.25rem;">Pendekatan Teknis yang Diterapkan</h2>
              <p class="body-copy">{{ study.architecture }}</p>

              <div v-if="study.phases.length > 0" style="padding-top: 12px; border-top: 1px solid var(--border-subtle);">
                <span class="mono-label">TAHAPAN PELAKSANAAN</span>
                <ul style="display: grid; gap: 8px; margin-top: 10px;">
                  <li v-for="(ph, idx) in study.phases" :key="idx" class="body-copy" style="font-size: 0.94rem;">
                    <strong>Fase {{ idx + 1 }}:</strong> {{ ph }}
                  </li>
                </ul>
              </div>
            </div>

            <div class="surface-card">
              <span class="mono-label">03 / DAMPAK TERDOKUMENTASI</span>
              <h2 class="card-title" style="font-size: 1.25rem;">Hasil di Lingkungan Produksi</h2>
              <ul style="display: grid; gap: 10px;">
                <li v-for="(out, idx) in study.outcomes" :key="idx" class="body-copy" style="display: flex; gap: 10px; align-items: flex-start;">
                  <EnterpriseIcon name="check" :size="17" style="margin-top: 4px; flex-shrink: 0; color: var(--status-ready);" />
                  <span>{{ out }}</span>
                </li>
              </ul>
            </div>
          </div>

          <aside style="display: grid; gap: 20px;">
            <div class="spec-panel spec-panel--sticky">
              <span class="mono-label">RINGKASAN PROYEK</span>
              <div style="margin-top: 10px;">
                <div class="spec-row">
                  <span class="spec-key">TIPE KLIEN</span>
                  <span class="spec-val">{{ study.clientType }}</span>
                </div>
                <div class="spec-row">
                  <span class="spec-key">SEKTOR</span>
                  <span class="spec-val">{{ study.sectorLabel }}</span>
                </div>
                <div class="spec-row">
                  <span class="spec-key">DURASI</span>
                  <span class="spec-val">{{ study.duration }}</span>
                </div>
                <div class="spec-row">
                  <span class="spec-key">CAKUPAN</span>
                  <span class="spec-val">{{ study.metricValue }}</span>
                </div>
              </div>

              <div style="margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border-subtle);">
                <span class="mono-label">KOMPONEN &amp; STACK</span>
                <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px;">
                  <span v-for="st in study.stack" :key="st" class="footer-meta-chip">{{ st }}</span>
                </div>
              </div>

              <div style="margin-top: 22px; display: grid; gap: 10px;">
                <RouterLink :to="`/consultation/?sector=${study.sector}`" class="btn-primary" style="width: 100%;">
                  Diskusikan Kasus Serupa
                </RouterLink>
                <RouterLink to="/portfolio/" class="btn-secondary" style="width: 100%;">
                  Kembali ke Arsip
                </RouterLink>
              </div>
            </div>
          </aside>
        </div>

        <div v-if="relatedStudies.length > 0" style="margin-top: 56px; padding-top: 36px; border-top: 1px solid var(--border-subtle);">
          <h2 class="section-title" style="margin-bottom: 24px;">Studi Kasus Lainnya</h2>
          <div class="two-col-grid">
            <article v-for="rel in relatedStudies" :key="rel.id" class="case-visual-card">
              <div class="case-media-box">
                <img :src="rel.imageUrl" :alt="rel.imageAlt" width="1280" height="714" loading="lazy" />
              </div>
              <div class="case-card-body">
                <span class="status-tag">{{ rel.clientType }}</span>
                <h3 class="card-title">{{ rel.title }}</h3>
                <div class="case-outcome-line">
                  <span>{{ rel.sectorLabel }}</span>
                  <RouterLink :to="`/case-studies/${rel.slug}/`" class="btn-secondary">Buka Detail</RouterLink>
                </div>
              </div>
            </article>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

function getServiceBySlug(slug: string) {
  return cms.services.find(s => s.slug === slug);
}

function getCaseBySlug(slug: string) {
  return cms.caseStudies.find(c => c.slug === slug);
}
</script>

<template>
  <section class="section-block" data-cms-id="section_industries">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Industri & Solusi' }]" />

      <span class="mono-label">SPESIALISASI SEKTOR BISNIS</span>
      <h1 class="display-title" style="margin-top: 8px; max-width: 22ch;">
        Solusi Sistem Disesuaikan Konteks Regulasi &amp; Operasional Industri
      </h1>
      <p class="lead-copy" style="max-width: 64ch; margin-top: 14px;">
        Setiap sektor industri menghadapi kendala ketersediaan jaringan, tata kelola akses data, dan jadwal operasional yang berbeda. Pilih sektor di bawah untuk meninjau pendekatan arsitektur yang relevan.
      </p>

      <div style="display: grid; gap: 28px; margin-top: 36px;">
        <article
          v-for="ind in cms.industries"
          :key="ind.id"
          class="surface-card"
          style="padding: 28px;"
        >
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
            <span class="status-tag">{{ ind.code }} • {{ ind.name }}</span>
            <span class="mono-label">{{ ind.governanceFocus }}</span>
          </div>

          <h2 class="section-title" style="font-size: 1.5rem; margin-top: 6px;">{{ ind.tagline }}</h2>
          <p class="body-copy">{{ ind.summary }}</p>

          <div class="two-col-grid" style="margin-top: 12px; padding-top: 18px; border-top: 1px solid var(--border-subtle);">
            <div>
              <span class="mono-label">TANTANGAN UTAMA SEKTOR</span>
              <ul style="display: grid; gap: 8px; margin-top: 10px;">
                <li v-for="(ch, cIdx) in ind.challenges" :key="cIdx" class="body-copy" style="font-size: 0.92rem;">
                  &bull; {{ ch }}
                </li>
              </ul>
            </div>

            <div>
              <span class="mono-label">PENDEKATAN ARSITEKTUR</span>
              <p class="body-copy" style="margin-top: 10px;">{{ ind.architectureApproach }}</p>

              <div v-if="ind.recommendedServices.length > 0" style="margin-top: 16px;">
                <span class="mono-label">LAYANAN TERKAIT</span>
                <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
                  <RouterLink
                    v-for="srvSlug in ind.recommendedServices"
                    :key="srvSlug"
                    :to="`/services/${srvSlug}/`"
                    class="footer-meta-chip"
                    style="text-decoration: none; min-height: 38px; display: inline-flex; align-items: center;"
                  >
                    {{ getServiceBySlug(srvSlug)?.code || srvSlug }}: {{ getServiceBySlug(srvSlug)?.categoryLabel || srvSlug }}
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>

          <div class="case-outcome-line" style="margin-top: 10px;">
            <span class="meta-copy">Diskusikan kebutuhan khusus sektor {{ ind.name }} bersama tim kami.</span>
            <div style="display: flex; flex-wrap: wrap; gap: 10px;">
              <RouterLink
                v-if="ind.relatedCaseSlugs[0] && getCaseBySlug(ind.relatedCaseSlugs[0])"
                :to="`/case-studies/${ind.relatedCaseSlugs[0]}/`"
                class="btn-secondary"
              >
                Studi Kasus: {{ getCaseBySlug(ind.relatedCaseSlugs[0])?.clientType }}
              </RouterLink>
              <RouterLink :to="`/consultation/?sector=${ind.id}`" class="btn-primary">
                <span>Ajukan Konsultasi Sektor Ini</span>
                <EnterpriseIcon name="arrow-right" :size="16" />
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

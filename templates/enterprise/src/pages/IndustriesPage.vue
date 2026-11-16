<script setup lang="ts">
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

function getServiceTitle(slug: string): string {
  return cms.services.find(s => s.slug === slug)?.shortTitle || slug;
}
</script>

<template>
  <section class="section-block" data-cms-id="section_industries">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Sektor Industri' }]" />

      <div class="section-header-split">
        <div>
          <span class="mono-label">PRAKTIK SEKTORAL &amp; REGULASI</span>
          <h1 class="display-title" style="margin-top: 8px;">
            Pendekatan Arsitektur yang Disesuaikan dengan Konteks Industri
          </h1>
        </div>
        <div>
          <p class="lead-copy">
            Kami menyelaraskan desain jaringan, isolasi data, dan ketahanan operasional dengan kewajiban tata kelola serta pola beban kerja spesifik pada empat sektor utama di Indonesia.
          </p>
        </div>
      </div>

      <div class="sector-asymmetric-grid" style="margin-bottom: 56px;">
        <RouterLink
          v-for="ind in cms.industries"
          :key="ind.slug"
          :to="`/industries/${ind.slug}`"
          class="sector-visual-tile"
        >
          <img :src="ind.heroImage" :alt="ind.heroImageAlt" width="900" height="560" loading="lazy" />
          <div class="sector-tile-scrim" aria-hidden="true"></div>
          <div class="sector-tile-content">
            <span class="mono-label" style="color: #9ec0ff;">{{ ind.code }} // {{ ind.regulatoryFocus }}</span>
            <h2 class="subsection-title">{{ ind.name }}</h2>
            <p style="font-size: 0.94rem; color: #e2e8f0; max-width: 58ch; line-height: 1.58;">
              {{ ind.shortDescription }}
            </p>
            <span class="text-arrow-link text-arrow-link--light" style="margin-top: 6px;">
              <span>Buka Halaman Sektor</span>
              <EnterpriseIcon name="arrow-right" :size="15" />
            </span>
          </div>
        </RouterLink>
      </div>

      <div style="display: flex; flex-direction: column; gap: 32px;">
        <article
          v-for="ind in cms.industries"
          :key="ind.id"
          class="surface-card"
        >
          <div class="two-col-grid">
            <div>
              <span class="mono-label">{{ ind.code }} // {{ ind.regulatoryFocus }}</span>
              <h2 class="subsection-title" style="margin-top: 6px;">{{ ind.name }}</h2>
              <p class="body-copy" style="margin-top: 10px;">{{ ind.overview }}</p>

              <div style="margin-top: 18px;">
                <span class="mono-label">KAPABILITAS RELEVAN</span>
                <div class="capability-deliverables-tags" style="margin-top: 8px;">
                  <RouterLink
                    v-for="sSlug in ind.recommendedServiceSlugs"
                    :key="sSlug"
                    :to="`/services/${sSlug}`"
                    class="deliverable-chip"
                  >
                    {{ getServiceTitle(sSlug) }}
                  </RouterLink>
                </div>
              </div>

              <div class="hero-actions" style="margin-top: 22px;">
                <RouterLink :to="`/industries/${ind.slug}`" class="btn-primary btn-sm">
                  <span>Buka Cetak Biru Sektor</span>
                  <EnterpriseIcon name="arrow-right" :size="14" />
                </RouterLink>
                <RouterLink :to="`/case-studies/${ind.featuredCaseStudySlug}`" class="btn-secondary btn-sm">
                  <span>Lihat Studi Kasus Sektor</span>
                </RouterLink>
              </div>
            </div>

            <div style="display: grid; gap: 18px;">
              <div>
                <span class="mono-label">TANTANGAN LAPANGAN</span>
                <ul class="editorial-checklist" style="margin-top: 8px;">
                  <li v-for="ch in ind.typicalChallenges" :key="ch">
                    <EnterpriseIcon name="alert" :size="16" />
                    <span>{{ ch }}</span>
                  </li>
                </ul>
              </div>
              <div>
                <span class="mono-label">PRIORITAS ARSITEKTUR</span>
                <ul class="editorial-checklist" style="margin-top: 8px;">
                  <li v-for="pr in ind.architecturePriorities" :key="pr">
                    <EnterpriseIcon name="check" :size="16" />
                    <span>{{ pr }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

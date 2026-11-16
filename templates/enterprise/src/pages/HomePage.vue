<script setup lang="ts">
import { computed, ref } from 'vue';
import { calculateArticleReadingMinutes } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

const activeIndustryId = ref(cms.industries[0]?.id || 'fintech');

const activeIndustry = computed(
  () => cms.industries.find(ind => ind.id === activeIndustryId.value) || cms.industries[0]
);

const leadInsight = computed(() => cms.insights[0]);
const secondaryInsights = computed(() => cms.insights.slice(1, 4));

function onIndustryKeydown(e: KeyboardEvent, idx: number) {
  const list = cms.industries;
  if (!list.length) return;
  let next = -1;
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (idx + 1) % list.length;
  else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (idx - 1 + list.length) % list.length;
  else if (e.key === 'Home') next = 0;
  else if (e.key === 'End') next = list.length - 1;

  if (next >= 0) {
    e.preventDefault();
    activeIndustryId.value = list[next].id;
    document.getElementById(`ind-tab-${list[next].id}`)?.focus();
  }
}

function isInternal(url: string): boolean {
  return url.startsWith('/');
}

function getLeaderName(authorId: string): string {
  return cms.leadership.find(l => l.id === authorId)?.name || cms.brandName;
}
</script>

<template>
  <!-- Band 1: Architectural Hero + Governance Strip -->
  <section
    v-if="cms.isSectionVisible(['section_hero', 'hero_main'], ['hero'])"
    class="enterprise-hero-band"
    data-cms-id="section_hero"
  >
    <div class="container hero-split">
      <div>
        <p
          class="kicker-line"
          data-cms-child="section_hero_badge"
          data-cms-field="content.badge"
        >
          {{ cms.heroContent.kicker }}
        </p>
        <h1
          class="display-title"
          data-config="roleOrHeadline"
          data-cms-child="section_hero_heading"
          data-cms-field="content.headline"
        >
          {{ cms.heroContent.headline }}
        </h1>
        <p
          class="lead-copy"
          style="margin-top: 18px; max-width: 56ch;"
          data-config="bioIntro"
          data-cms-child="section_hero_text"
          data-cms-field="content.description"
        >
          {{ cms.heroContent.description }}
        </p>

        <div class="hero-actions">
          <RouterLink
            v-if="isInternal(cms.heroContent.primaryCtaUrl)"
            :to="cms.heroContent.primaryCtaUrl"
            class="btn-primary"
            data-cms-child="section_hero_btn1"
            data-cms-field="content.primaryCtaLabel"
          >
            <span>{{ cms.heroContent.primaryCtaLabel }}</span>
            <EnterpriseIcon name="arrow-right" :size="16" />
          </RouterLink>
          <a
            v-else
            :href="cms.heroContent.primaryCtaUrl"
            class="btn-primary"
            data-cms-child="section_hero_btn1"
            data-cms-field="content.primaryCtaLabel"
          >
            {{ cms.heroContent.primaryCtaLabel }}
          </a>

          <RouterLink
            v-if="cms.heroContent.secondaryCtaLabel && isInternal(cms.heroContent.secondaryCtaUrl)"
            :to="cms.heroContent.secondaryCtaUrl"
            class="btn-secondary"
            data-cms-child="section_hero_btn2"
            data-cms-field="content.secondaryCtaLabel"
          >
            {{ cms.heroContent.secondaryCtaLabel }}
          </RouterLink>
          <a
            v-else-if="cms.heroContent.secondaryCtaLabel"
            :href="cms.heroContent.secondaryCtaUrl"
            class="btn-secondary"
            data-cms-child="section_hero_btn2"
            data-cms-field="content.secondaryCtaLabel"
          >
            {{ cms.heroContent.secondaryCtaLabel }}
          </a>
        </div>

        <dl class="hero-scope-strip">
          <div v-for="scope in cms.heroContent.scopeItems" :key="scope.label">
            <dt>{{ scope.label }}</dt>
            <dd>{{ scope.value }}</dd>
          </div>
        </dl>
      </div>

      <figure class="enterprise-hero-media">
        <div class="hero-media-frame">
          <img
            :src="cms.heroContent.imageUrl"
            :alt="cms.heroContent.imageAlt"
            width="1280"
            height="714"
            loading="eager"
            fetchpriority="high"
          />
        </div>
        <figcaption class="hero-media-caption">
          <span class="mono-label">{{ cms.heroContent.captionLabel }}</span>
          <span class="mono-label" style="color: var(--text-muted);">{{ cms.heroContent.captionMeta }}</span>
        </figcaption>
      </figure>
    </div>

    <div
      v-if="cms.isSectionVisible(['section_governance', 'section_stats'], ['stats'])"
      class="governance-strip"
      data-cms-id="section_governance"
    >
      <div class="container governance-strip-grid">
        <article v-for="item in cms.governancePillars" :key="item.code" class="governance-cell">
          <span class="mono-label">{{ item.code }}</span>
          <h2 class="gov-cell-title">{{ item.title }}</h2>
          <p class="meta-copy">{{ item.desc }}</p>
        </article>
      </div>
    </div>
  </section>

  <!-- Band 2: Asymmetric Services Ledger -->
  <section
    v-if="cms.isSectionVisible(['section_services'], ['services'])"
    class="section-block"
    data-cms-id="section_services"
  >
    <div class="container services-asymmetric-wrap">
      <div class="services-sticky-intro">
        <span class="mono-label" data-cms-child="section_services_badge" data-cms-field="content.badge">
          {{ cms.servicesHeader.kicker }}
        </span>
        <h2
          class="section-title"
          style="margin-top: 8px;"
          data-cms-child="section_services_heading"
          data-cms-field="content.title"
        >
          {{ cms.servicesHeader.title }}
        </h2>
        <p
          class="body-copy"
          style="margin-top: 12px;"
          data-cms-child="section_services_text"
          data-cms-field="content.subtitle"
        >
          {{ cms.servicesHeader.subtitle }}
        </p>
        <div style="margin-top: 22px; display: flex; flex-wrap: wrap; gap: 10px;">
          <RouterLink to="/services/" class="btn-primary">Buka Katalog &amp; Perbandingan</RouterLink>
          <RouterLink to="/about/" class="btn-secondary">Model Tata Kelola</RouterLink>
        </div>
      </div>

      <div class="ledger-list">
        <article v-for="srv in cms.services" :key="srv.slug" class="ledger-item">
          <div>
            <span class="mono-label">{{ srv.code }}</span>
            <p class="meta-copy" style="margin-top: 4px; font-weight: 600;">{{ srv.categoryLabel }}</p>
          </div>
          <div>
            <h3 class="card-title">{{ srv.title }}</h3>
            <p class="body-copy" style="margin-top: 6px;">{{ srv.summary }}</p>
            <p class="meta-copy" style="margin-top: 8px;">
              <strong>Estimasi:</strong> {{ srv.timeline }} | <strong>Fokus:</strong> {{ srv.scopeFocus }}
            </p>
          </div>
          <div class="ledger-meta-col">
            <RouterLink :to="`/services/${srv.slug}/`" class="btn-secondary">
              Spesifikasi ({{ srv.deliverables.length }} Artefak)
            </RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- Band 3: Interactive Industry Practice Switcher -->
  <section
    v-if="cms.isSectionVisible(['section_industries'], ['industries'])"
    class="section-block section-surface"
    data-cms-id="section_industries"
  >
    <div class="container">
      <div class="section-header-split">
        <div>
          <span class="mono-label">SPESIALISASI SEKTOR</span>
          <h2 class="section-title" style="margin-top: 8px;">Solusi Terkalibrasi Lintas Industri</h2>
        </div>
        <RouterLink to="/industries/" class="btn-secondary">Lihat Semua Sektor</RouterLink>
      </div>

      <div class="industry-tabs-layout">
        <div class="industry-selector-stack" role="tablist" aria-label="Pilih sektor industri">
          <button
            v-for="(ind, idx) in cms.industries"
            :id="`ind-tab-${ind.id}`"
            :key="ind.id"
            type="button"
            class="industry-tab-row"
            role="tab"
            :aria-selected="activeIndustry?.id === ind.id ? 'true' : 'false'"
            :aria-controls="`ind-panel-${ind.id}`"
            :tabindex="activeIndustry?.id === ind.id ? 0 : -1"
            @click="activeIndustryId = ind.id"
            @keydown="onIndustryKeydown($event, idx)"
          >
            <div>
              <span class="mono-label">{{ ind.code }}</span>
              <strong style="display: block; font-size: 0.98rem; margin-top: 2px;">{{ ind.name }}</strong>
            </div>
            <EnterpriseIcon name="chevron-right" :size="16" />
          </button>
        </div>

        <div
          v-if="activeIndustry"
          :id="`ind-panel-${activeIndustry.id}`"
          class="spec-panel"
          role="tabpanel"
          :aria-labelledby="`ind-tab-${activeIndustry.id}`"
        >
          <span class="status-tag">{{ activeIndustry.code }} • {{ activeIndustry.name }}</span>
          <h3 class="section-title" style="font-size: 1.45rem; margin-top: 12px;">{{ activeIndustry.tagline }}</h3>
          <p class="body-copy" style="margin-top: 10px;">{{ activeIndustry.summary }}</p>

          <div style="margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border-subtle);">
            <span class="mono-label">PENDEKATAN ARSITEKTUR</span>
            <p class="body-copy" style="margin-top: 6px;">{{ activeIndustry.architectureApproach }}</p>
            <p class="meta-copy" style="margin-top: 10px;">
              <strong>Fokus Tata Kelola:</strong> {{ activeIndustry.governanceFocus }}
            </p>
          </div>

          <div class="hero-actions" style="margin-top: 20px;">
            <RouterLink
              v-if="activeIndustry.relatedCaseSlugs[0]"
              :to="`/case-studies/${activeIndustry.relatedCaseSlugs[0]}/`"
              class="btn-primary"
            >
              Baca Studi Kasus Sektor Ini
            </RouterLink>
            <RouterLink to="/industries/" class="btn-secondary">Analisis Tantangan Sektor</RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Band 4: Asymmetric Case Studies -->
  <section
    v-if="cms.isSectionVisible(['section_case_studies'], ['case-studies'])"
    class="section-block"
    data-cms-id="section_case_studies"
  >
    <div class="container">
      <div class="section-header-split">
        <div>
          <span class="mono-label" data-cms-child="section_case_studies_badge" data-cms-field="content.badge">
            {{ cms.caseStudiesHeader.kicker }}
          </span>
          <h2
            class="section-title"
            style="margin-top: 8px;"
            data-cms-child="section_case_studies_heading"
            data-cms-field="content.title"
          >
            {{ cms.caseStudiesHeader.title }}
          </h2>
          <p class="body-copy" style="margin-top: 8px; max-width: 64ch;">
            {{ cms.caseStudiesHeader.subtitle }}
          </p>
        </div>
        <RouterLink to="/portfolio/" class="btn-secondary">Semua Studi Kasus ({{ cms.caseStudies.length }})</RouterLink>
      </div>

      <div class="case-featured-grid">
        <article
          v-for="(cs, i) in cms.caseStudies.slice(0, 3)"
          :key="cs.id"
          class="case-visual-card"
          :class="{ 'case-visual-card--lead': i === 0 }"
        >
          <div class="case-media-box">
            <img :src="cs.imageUrl" :alt="cs.imageAlt" width="1280" height="714" loading="lazy" />
          </div>
          <div class="case-card-body">
            <div class="case-card-top">
              <span class="status-tag">{{ cs.clientType }}</span>
              <span class="case-metric-pill">{{ cs.metricValue }}</span>
            </div>
            <h3 class="card-title">{{ cs.title }}</h3>
            <p class="body-copy">{{ cs.architecture }}</p>
            <div class="case-outcome-line">
              <span><strong>Cakupan:</strong> {{ cs.duration }}</span>
              <RouterLink :to="`/case-studies/${cs.slug}/`" class="btn-secondary" style="min-height: 44px;">
                Tinjau Studi Kasus
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- Band 5: Leadership Practice Roster -->
  <section
    v-if="cms.isSectionVisible(['section_team'], ['team', 'leadership'])"
    class="section-block section-surface"
    data-cms-id="section_team"
  >
    <div class="container">
      <div class="section-header-split">
        <div>
          <span class="mono-label">KEPEMIMPINAN PRAKTIK</span>
          <h2 class="section-title" style="margin-top: 8px;">Arsitek Domain &amp; Penanggung Jawab Program</h2>
        </div>
        <RouterLink to="/team/" class="btn-secondary">Profil Pimpinan Lengkap</RouterLink>
      </div>

      <div class="two-col-grid">
        <article v-for="leader in cms.leadership" :key="leader.id" class="leadership-card">
          <div class="leader-monogram-header">
            <span class="leader-monogram-box" aria-hidden="true">{{ leader.initials }}</span>
            <div>
              <h3 class="card-title">{{ leader.name }}</h3>
              <p class="meta-copy" style="color: var(--accent-text); font-weight: 600;">{{ leader.role }}</p>
            </div>
          </div>
          <p class="body-copy">{{ leader.summary }}</p>
          <p class="meta-copy">
            <strong>Fokus:</strong> {{ leader.focusAreas.join(' • ') }}
          </p>
        </article>
      </div>
    </div>
  </section>

  <!-- Band 6: Editorial Insights & Technical Briefings -->
  <section
    v-if="cms.isSectionVisible(['section_insights'], ['insights'])"
    class="section-block"
    data-cms-id="section_insights"
  >
    <div class="container">
      <div class="section-header-split">
        <div>
          <span class="mono-label">WAWASAN TEKNIS</span>
          <h2 class="section-title" style="margin-top: 8px;">Catatan Arsitektur &amp; Tata Kelola Rilis</h2>
        </div>
        <RouterLink to="/insights/" class="btn-secondary">Arsip Wawasan ({{ cms.insights.length }})</RouterLink>
      </div>

      <div class="insights-split-grid">
        <article v-if="leadInsight" class="case-visual-card">
          <div class="case-media-box">
            <img :src="leadInsight.coverImage" :alt="leadInsight.coverAlt" width="1280" height="714" loading="lazy" />
          </div>
          <div class="case-card-body">
            <div class="case-card-top">
              <span class="status-tag">{{ leadInsight.categoryLabel }}</span>
              <span class="case-metric-pill">{{ calculateArticleReadingMinutes(leadInsight) }} menit baca</span>
            </div>
            <h3 class="card-title" style="font-size: 1.32rem;">{{ leadInsight.title }}</h3>
            <p class="body-copy">{{ leadInsight.subtitle }}</p>
            <div class="case-outcome-line">
              <span>{{ getLeaderName(leadInsight.authorId) }} • {{ leadInsight.publishedAt }}</span>
              <RouterLink :to="`/insights/${leadInsight.slug}/`" class="btn-primary">Baca Wawasan</RouterLink>
            </div>
          </div>
        </article>

        <div class="insight-list-stack">
          <article v-for="art in secondaryInsights" :key="art.slug" class="insight-list-row">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="mono-label">{{ art.code }} • {{ art.categoryLabel }}</span>
              <span class="meta-copy">{{ calculateArticleReadingMinutes(art) }} mnt • {{ art.publishedAt }}</span>
            </div>
            <h3 class="card-title">{{ art.title }}</h3>
            <p class="meta-copy">{{ art.summary }}</p>
            <div>
              <RouterLink :to="`/insights/${art.slug}/`" class="footer-link" style="font-weight: 700; color: var(--accent-text);">
                Baca Catatan Lengkap
              </RouterLink>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>

  <!-- Band 7: Midnight Executive CTA -->
  <section
    v-if="cms.isSectionVisible(['section_contact_cta', 'section_consultation_cta'], ['cta-banner'])"
    class="section-block-compact enterprise-contrast-band"
    data-cms-id="section_contact_cta"
  >
    <div class="container enterprise-cta-flex">
      <div>
        <span class="mono-label" style="color: #93c5fd;" data-cms-child="section_contact_cta_badge" data-cms-field="content.badge">
          {{ cms.ctaContent.kicker }}
        </span>
        <h2
          class="section-title"
          style="color: var(--text-on-contrast); margin-top: 8px;"
          data-cms-child="section_contact_cta_heading"
          data-cms-field="content.title"
        >
          {{ cms.ctaContent.title }}
        </h2>
        <p
          class="body-copy"
          style="color: var(--text-muted-on-contrast); max-width: 60ch; margin-top: 10px;"
          data-cms-child="section_contact_cta_text"
          data-cms-field="content.description"
        >
          {{ cms.ctaContent.description }}
        </p>
      </div>
      <div class="hero-actions" style="margin-top: 0;">
        <RouterLink :to="cms.ctaContent.primaryUrl" class="btn-primary" data-cms-child="section_contact_cta_btn1" data-cms-field="content.ctaLabel">
          <span>{{ cms.ctaContent.primaryLabel }}</span>
          <EnterpriseIcon name="arrow-right" :size="16" />
        </RouterLink>
        <RouterLink :to="cms.ctaContent.secondaryUrl" class="btn-contrast-outline">
          {{ cms.ctaContent.secondaryLabel }}
        </RouterLink>
      </div>
    </div>
  </section>
</template>

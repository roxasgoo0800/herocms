<script setup lang="ts">
import { computed, ref } from 'vue';
import { calculateArticleReadingMinutes } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

const focusedServiceSlug = ref<string>(cms.services[0]?.slug || 'cloud-foundation');

const activePreviewService = computed(
  () => cms.services.find(s => s.slug === focusedServiceSlug.value) || cms.services[0]
);

const signatureCase = computed(() => cms.caseStudies[0]);
const leadIndexCase = computed(() => cms.caseStudies[1] || cms.caseStudies[0]);
const secondaryIndexCases = computed(() => cms.caseStudies.slice(2, 4));

const featuredInsight = computed(() => cms.insights[0]);
const supportingInsights = computed(() => cms.insights.slice(1, 4));

function getAuthorName(authorId: string): string {
  return cms.leadership.find(l => l.id === authorId)?.name || cms.brandName;
}
</script>

<template>
  <div>
    <!-- SECTION 02 — Immersive Full-Bleed Hero -->
    <section
      class="hero-immersive"
      data-cms-id="section_hero"
      :style="{ '--hero-focal': cms.hero.heroFocalPoint }"
    >
      <div class="hero-backdrop-media" aria-hidden="true">
        <img
          :src="cms.hero.heroImage"
          :alt="cms.hero.heroImageAlt"
          width="1600"
          height="900"
          loading="eager"
          fetchpriority="high"
        />
      </div>
      <div class="hero-backdrop-overlay" aria-hidden="true"></div>

      <div class="container hero-immersive-inner">
        <div class="hero-editorial-column">
          <div
            class="hero-eyebrow-pill"
            data-cms-child="section_hero_badge"
            data-cms-field="content.eyebrow"
          >
            <span>{{ cms.hero.eyebrow }}</span>
          </div>

          <h1
            class="hero-display-title"
            data-cms-child="section_hero_heading"
            data-cms-field="content.title"
          >
            {{ cms.hero.title }}
          </h1>

          <p
            class="hero-lead-copy"
            data-cms-child="section_hero_subtitle"
            data-cms-field="content.subtitle"
          >
            {{ cms.hero.subtitle }}
          </p>

          <div class="hero-actions">
            <RouterLink
              :to="cms.hero.primaryCtaUrl"
              class="btn-primary"
              data-cms-child="section_hero_cta"
              data-cms-field="content.primaryButtonLabel"
            >
              <span>{{ cms.hero.primaryCtaLabel }}</span>
              <EnterpriseIcon name="arrow-right" :size="16" />
            </RouterLink>

            <RouterLink
              :to="cms.hero.secondaryCtaUrl"
              class="btn-outline-light"
              data-cms-child="section_hero_secondary_cta"
              data-cms-field="content.secondaryButtonLabel"
            >
              <span>{{ cms.hero.secondaryCtaLabel }}</span>
            </RouterLink>
          </div>
        </div>

        <div
          style="
            margin-top: 64px;
            padding-top: 24px;
            border-top: 1px solid rgba(216, 222, 230, 0.22);
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 24px;
          "
        >
          <div v-for="scope in cms.hero.scopeSummary" :key="scope.label">
            <span class="mono-label" style="color: #9ec0ff;">{{ scope.label }}</span>
            <p style="font-size: 0.94rem; color: #f8fafc; font-weight: 500; margin-top: 4px;">
              {{ scope.value }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 03 — Credibility / Expertise Strip -->
    <section class="credibility-strip" data-cms-id="section_credibility" aria-label="Fokus keahlian arsitektur">
      <div class="container">
        <div class="credibility-grid">
          <div
            v-for="pillar in cms.credibilityPillars"
            :key="pillar.code"
            class="credibility-cell"
          >
            <span class="credibility-index">{{ pillar.code }}</span>
            <h2 class="credibility-title">{{ pillar.title }}</h2>
            <p class="credibility-desc">{{ pillar.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 04 — Company Positioning / About Preview (42% / 58% Asymmetric Split) -->
    <section class="section-block" data-cms-id="section_positioning">
      <div class="container">
        <div class="positioning-split">
          <div class="positioning-left">
            <span
              class="mono-label"
              data-cms-child="positioning_eyebrow"
              data-cms-field="content.eyebrow"
            >
              {{ cms.positioningPreview.eyebrow }}
            </span>
            <h2
              class="section-title"
              data-cms-child="positioning_title"
              data-cms-field="content.title"
            >
              {{ cms.positioningPreview.title }}
            </h2>
            <p class="body-copy" style="margin-top: 8px;">
              {{ cms.positioningPreview.narrativeLead }}
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 18px; margin-top: 12px;">
              <RouterLink to="/company" class="text-arrow-link">
                <span>Pelajari Metodologi &amp; Tata Kelola</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </RouterLink>
              <RouterLink to="/company/leadership" class="text-arrow-link">
                <span>Jajaran Pimpinan Praktik</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </RouterLink>
            </div>
          </div>

          <div class="positioning-right">
            <figure class="editorial-photo-frame">
              <img
                :src="cms.positioningPreview.workshopImage"
                :alt="cms.positioningPreview.workshopImageAlt"
                width="1120"
                height="700"
                loading="lazy"
              />
              <figcaption class="editorial-inset-caption">
                <span>{{ cms.positioningPreview.workshopCaption }}</span>
                <span class="mono-label">JAKARTA // SURABAYA</span>
              </figcaption>
            </figure>

            <p class="body-copy">
              {{ cms.positioningPreview.narrativeBody }}
            </p>

            <div class="principles-trio">
              <div
                v-for="item in cms.positioningPreview.principles"
                :key="item.code"
                class="principle-item"
              >
                <span class="mono-label">{{ item.code }}</span>
                <h3 class="card-title" style="font-size: 1.08rem;">{{ item.title }}</h3>
                <p class="meta-copy">{{ item.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 05 — Core Services / Capability Architecture (36% / 64% Split) -->
    <section class="section-block section-block--surface" data-cms-id="section_services">
      <div class="container">
        <div class="capability-architecture-split">
          <div class="capability-sticky-col">
            <span class="mono-label">ARSITEKTUR KAPABILITAS</span>
            <h2 class="section-title">Empat Praktik Inti Rekayasa &amp; Ketahanan Sistem</h2>
            <p class="body-copy">
              Setiap penugasan dirancang menghasilkan artefak arsitektur yang nyata: dokumen ADR, kode infrastruktur teruji, kebijakan isolasi database, hingga runbook operasional.
            </p>

            <div v-if="activePreviewService" class="capability-preview-plate">
              <img
                :src="activePreviewService.architectureDiagram"
                :alt="activePreviewService.architectureDiagramCaption"
                width="960"
                height="540"
                loading="lazy"
              />
              <div class="capability-preview-caption">
                <span class="mono-label" style="display: block; margin-bottom: 4px;">
                  PRATINJAU CETAK BIRU // {{ activePreviewService.code }}
                </span>
                <span>{{ activePreviewService.architectureDiagramCaption }}</span>
              </div>
            </div>

            <div style="margin-top: 8px;">
              <RouterLink to="/services" class="btn-secondary">
                <span>Lihat Seluruh Spesifikasi Layanan</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </RouterLink>
            </div>
          </div>

          <div class="capability-rows-list" role="list">
            <RouterLink
              v-for="(srv, idx) in cms.services"
              :key="srv.slug"
              :to="`/services/${srv.slug}`"
              class="capability-editorial-row"
              :class="{ 'is-focused': focusedServiceSlug === srv.slug }"
              role="listitem"
              @mouseenter="focusedServiceSlug = srv.slug"
              @focus="focusedServiceSlug = srv.slug"
            >
              <span class="capability-num">0{{ idx + 1 }}</span>
              <div>
                <span class="mono-label" style="margin-bottom: 4px;">{{ srv.categoryLabel }}</span>
                <h3 class="subsection-title">{{ srv.title }}</h3>
                <p class="body-copy" style="margin-top: 8px;">{{ srv.summary }}</p>
                <div class="capability-deliverables-tags">
                  <span
                    v-for="deliv in srv.deliverables.slice(0, 3)"
                    :key="deliv"
                    class="deliverable-chip"
                  >
                    {{ deliv }}
                  </span>
                </div>
              </div>
              <span class="text-arrow-link" style="padding-top: 6px; white-space: nowrap;">
                <span>Detail</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </span>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 06 — Featured Case Study / Signature Engagement (Midnight Dark Band) -->
    <section
      v-if="signatureCase"
      class="section-block section-block--dark"
      data-cms-id="section_featured_case"
    >
      <div class="container">
        <div class="featured-case-split">
          <div>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 16px;">
              <span class="status-tag status-tag--dark">STUDI KASUS UNGGULAN // {{ signatureCase.code }}</span>
              <span class="status-tag status-tag--amber">SKENARIO REFERENSI ARSITEKTUR</span>
            </div>

            <h2 class="section-title">{{ signatureCase.title }}</h2>
            <p class="lead-copy" style="margin-top: 16px;">
              {{ signatureCase.summary }}
            </p>
            <p class="body-copy" style="margin-top: 12px;">
              {{ signatureCase.challenge }}
            </p>

            <div class="featured-outcomes-grid">
              <div
                v-for="out in signatureCase.outcomes.slice(0, 2)"
                :key="out.label"
                class="outcome-highlight-box"
              >
                <span class="mono-label" style="color: #8cb0ff;">TARGET ARSITEKTUR (ILUSTRATIF)</span>
                <h3 style="font-size: 1.05rem; margin-top: 6px; color: #ffffff;">{{ out.label }}</h3>
                <p style="font-size: 0.86rem; color: #c2ccd9; margin-top: 6px; line-height: 1.55;">
                  {{ out.qualitativeResult }}
                </p>
              </div>
            </div>

            <div class="hero-actions" style="margin-top: 28px;">
              <RouterLink :to="`/case-studies/${signatureCase.slug}`" class="btn-primary">
                <span>Baca Bedah Arsitektur Lengkap</span>
                <EnterpriseIcon name="arrow-right" :size="16" />
              </RouterLink>
              <RouterLink to="/case-studies" class="btn-outline-light">
                <span>Lihat Seluruh Studi Kasus</span>
              </RouterLink>
            </div>
          </div>

          <div class="featured-case-media">
            <img
              :src="signatureCase.coverImage"
              :alt="signatureCase.coverAlt"
              width="1080"
              height="680"
              loading="lazy"
            />
            <div
              style="
                padding: 16px 20px;
                background: rgba(11, 20, 34, 0.94);
                border-top: 1px solid rgba(216, 222, 230, 0.16);
                display: flex;
                justify-content: space-between;
                gap: 12px;
                font-size: 0.82rem;
                color: #c2ccd9;
              "
            >
              <span>{{ signatureCase.clientDescriptor }}</span>
              <span class="mono-label" style="color: #8cb0ff;">{{ signatureCase.duration }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 07 — Case Study Index / Selected Work -->
    <section class="section-block" data-cms-id="section_portfolio">
      <div class="container">
        <div class="section-header-split">
          <div>
            <span class="mono-label">ARSIP PENUGASAN &amp; CETAK BIRU</span>
            <h2 class="section-title" style="margin-top: 8px;">
              Bedah Implementasi Lintas Sektor Industri
            </h2>
          </div>
          <div>
            <p class="body-copy">
              Setiap studi kasus disajikan secara transparan sebagai skenario referensi arsitektur untuk melindungi kerahasiaan NDA klien tanpa mengurangi kedalaman teknis.
            </p>
          </div>
        </div>

        <article v-if="leadIndexCase" class="case-lead-wide">
          <div class="case-lead-wide-media">
            <img
              :src="leadIndexCase.coverImage"
              :alt="leadIndexCase.coverAlt"
              width="960"
              height="600"
              loading="lazy"
            />
          </div>
          <div class="case-lead-wide-body">
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              <span class="status-tag">{{ leadIndexCase.sectorLabel }}</span>
              <span class="status-tag status-tag--amber">SKENARIO REFERENSI</span>
            </div>
            <h3 class="subsection-title">{{ leadIndexCase.title }}</h3>
            <p class="body-copy">{{ leadIndexCase.summary }}</p>
            <p class="meta-copy">
              <strong>Ruang Lingkup:</strong> {{ leadIndexCase.engagementType }} ({{ leadIndexCase.duration }})
            </p>
            <div style="margin-top: 6px;">
              <RouterLink :to="`/case-studies/${leadIndexCase.slug}`" class="text-arrow-link">
                <span>Pelajari Keputusan Arsitektur</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </RouterLink>
            </div>
          </div>
        </article>

        <div class="two-col-grid">
          <article
            v-for="cs in secondaryIndexCases"
            :key="cs.slug"
            class="case-visual-card"
          >
            <div class="case-media-box">
              <img :src="cs.coverImage" :alt="cs.coverAlt" width="800" height="500" loading="lazy" />
            </div>
            <div class="case-card-body">
              <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                <span class="status-tag">{{ cs.sectorLabel }}</span>
                <span class="status-tag status-tag--amber">SKENARIO REFERENSI</span>
              </div>
              <h3 class="card-title">{{ cs.title }}</h3>
              <p class="body-copy" style="flex: 1;">{{ cs.summary }}</p>
              <div style="padding-top: 12px; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                <span class="meta-copy">{{ cs.duration }}</span>
                <RouterLink :to="`/case-studies/${cs.slug}`" class="text-arrow-link">
                  <span>Buka Studi Kasus</span>
                  <EnterpriseIcon name="arrow-right" :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- SECTION 08 — Industry Sectors / Domain Focus -->
    <section class="section-block section-block--surface" data-cms-id="section_industries">
      <div class="container">
        <div class="section-header-split">
          <div>
            <span class="mono-label">FOKUS SEKTOR INDUSTRI</span>
            <h2 class="section-title" style="margin-top: 8px;">
              Arsitektur yang Menjawab Regulasi &amp; Karakteristik Beban Sektor
            </h2>
          </div>
          <div>
            <p class="body-copy">
              Kebutuhan isolasi data pada lembaga keuangan berbeda dengan ketahanan sinkronisasi manifes di pelabuhan logistik. Pilih sektor Anda untuk melihat prioritas arsitektur kami.
            </p>
          </div>
        </div>

        <div class="sector-asymmetric-grid">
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
              <h3 class="subsection-title">{{ ind.name }}</h3>
              <p style="font-size: 0.94rem; color: #e2e8f0; max-width: 58ch; line-height: 1.58;">
                {{ ind.shortDescription }}
              </p>
              <span class="text-arrow-link text-arrow-link--light" style="margin-top: 6px;">
                <span>Lihat Cetak Biru Sektor</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- SECTION 09 — Engagement Process / How We Work -->
    <section class="section-block" data-cms-id="section_process">
      <div class="container">
        <div class="section-header-split">
          <div>
            <span class="mono-label">METODOLOGI KERJA SAMA</span>
            <h2 class="section-title" style="margin-top: 8px;">
              Empat Tahap Terstruktur dari Audit hingga Kemandirian Tim
            </h2>
          </div>
          <div>
            <p class="body-copy">
              Setiap penugasan memiliki batas waktu, keluaran artefak teknis, dan kriteria serah terima yang disepakati sejak awal agar tidak menimbulkan ketergantungan berkepanjangan.
            </p>
          </div>
        </div>

        <div class="process-timeline-grid">
          <div
            v-for="stage in cms.engagementStages"
            :key="stage.step"
            class="process-stage-col"
          >
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="mono-label">{{ stage.step }} // {{ stage.phaseName }}</span>
              <span class="status-tag">{{ stage.durationHint }}</span>
            </div>
            <h3 class="card-title" style="margin-top: 4px;">{{ stage.title }}</h3>
            <p class="body-copy" style="font-size: 0.94rem; flex: 1;">{{ stage.summary }}</p>
            <div style="padding-top: 12px; border-top: 1px solid var(--border-subtle);">
              <span class="mono-label" style="font-size: 0.66rem; color: var(--text-muted);">ARTEFAK SERAH TERIMA</span>
              <p style="font-size: 0.84rem; font-weight: 600; color: var(--text-primary); margin-top: 2px;">
                {{ stage.keyArtifact }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 10 — Insights / Perspective Preview -->
    <section class="section-block section-block--surface" data-cms-id="section_insights">
      <div class="container">
        <div class="section-header-split">
          <div>
            <span class="mono-label">WAWASAN &amp; PUBLIKASI TEKNIS</span>
            <h2 class="section-title" style="margin-top: 8px;">
              Catatan Rekayasa dari Tim Arsitek Prinsipal
            </h2>
          </div>
          <div style="display: flex; justify-content: flex-end;">
            <RouterLink to="/insights" class="btn-secondary">
              <span>Buka Seluruh Publikasi ({{ cms.insights.length }})</span>
              <EnterpriseIcon name="arrow-right" :size="15" />
            </RouterLink>
          </div>
        </div>

        <div class="insights-editorial-layout">
          <article v-if="featuredInsight" class="case-visual-card">
            <div class="case-media-box">
              <img
                :src="featuredInsight.coverImage"
                :alt="featuredInsight.coverAlt"
                width="960"
                height="540"
                loading="lazy"
              />
            </div>
            <div class="case-card-body">
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
                <span class="status-tag">{{ featuredInsight.categoryLabel }}</span>
                <span class="mono-label">
                  {{ featuredInsight.publishedAt }} &bull; {{ calculateArticleReadingMinutes(featuredInsight) }} menit baca
                </span>
              </div>
              <h3 class="subsection-title">{{ featuredInsight.title }}</h3>
              <p class="body-copy">{{ featuredInsight.subtitle }}</p>
              <div style="padding-top: 14px; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                <span class="meta-copy">Oleh {{ getAuthorName(featuredInsight.authorId) }}</span>
                <RouterLink :to="`/insights/${featuredInsight.slug}`" class="text-arrow-link">
                  <span>Baca Esai Teknis</span>
                  <EnterpriseIcon name="arrow-right" :size="15" />
                </RouterLink>
              </div>
            </div>
          </article>

          <div class="insight-supporting-stack">
            <article
              v-for="art in supportingInsights"
              :key="art.slug"
              class="insight-supporting-item"
            >
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
                <span class="status-tag">{{ art.categoryLabel }}</span>
                <span class="mono-label">
                  {{ art.publishedAt }} &bull; {{ calculateArticleReadingMinutes(art) }} menit baca
                </span>
              </div>
              <h3 class="card-title">
                <RouterLink :to="`/insights/${art.slug}`">{{ art.title }}</RouterLink>
              </h3>
              <p class="meta-copy">{{ art.summary }}</p>
              <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 6px;">
                <span class="meta-copy">{{ getAuthorName(art.authorId) }}</span>
                <RouterLink :to="`/insights/${art.slug}`" class="text-arrow-link">
                  <span>Baca</span>
                  <EnterpriseIcon name="arrow-right" :size="14" />
                </RouterLink>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 11 — Consultation CTA -->
    <section class="section-block section-block--dark" data-cms-id="section_cta">
      <div class="container">
        <div class="two-col-grid" style="align-items: center;">
          <div>
            <span class="mono-label" data-cms-child="cta_eyebrow" data-cms-field="content.eyebrow">
              {{ cms.ctaBand.eyebrow }}
            </span>
            <h2
              class="display-title"
              style="margin-top: 10px;"
              data-cms-child="section_cta_heading"
              data-cms-field="content.title"
            >
              {{ cms.ctaBand.title }}
            </h2>
            <p
              class="lead-copy"
              style="margin-top: 16px;"
              data-cms-child="section_cta_subtitle"
              data-cms-field="content.subtitle"
            >
              {{ cms.ctaBand.subtitle }}
            </p>
          </div>

          <div class="surface-card surface-card--dark">
            <span class="mono-label" style="color: #9ec0ff;">PROSEDUR PENGAJUAN AWAL</span>
            <h3 class="card-title" style="color: #ffffff;">Diskusi Rahasia &amp; Tinjauan Konteks Teknis</h3>
            <p style="font-size: 0.92rem; color: #c2ccd9; line-height: 1.6;">
              Sampaikan ringkasan arsitektur saat ini, target waktu, serta opsi kebutuhan Perjanjian Kerahasiaan (NDA). Tim Principal Architect kami akan merespons dengan agenda diskusi awal.
            </p>
            <div class="hero-actions" style="margin-top: 12px;">
              <RouterLink
                :to="cms.ctaBand.primaryUrl"
                class="btn-primary"
                data-cms-child="section_cta_button"
                data-cms-field="content.primaryButtonLabel"
              >
                <span>{{ cms.ctaBand.primaryLabel }}</span>
                <EnterpriseIcon name="arrow-right" :size="16" />
              </RouterLink>
              <RouterLink :to="cms.ctaBand.secondaryUrl" class="btn-outline-light">
                <span>{{ cms.ctaBand.secondaryLabel }}</span>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

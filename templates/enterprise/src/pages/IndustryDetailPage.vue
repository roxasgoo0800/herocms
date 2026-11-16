<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const route = useRoute();
const cms = useCmsStore();

const industry = computed(() => {
  const slug = String(route.params.slug || '');
  return cms.industries.find(i => i.slug === slug || i.id === slug);
});

const recommendedServices = computed(() => {
  if (!industry.value) return [];
  return cms.services.filter(s => industry.value!.recommendedServiceSlugs.includes(s.slug));
});

const relatedCaseStudies = computed(() => {
  if (!industry.value) return [];
  return cms.caseStudies.filter(
    c => c.sectorId === industry.value!.id || c.slug === industry.value!.featuredCaseStudySlug
  );
});

const openFaqIdx = ref<number | null>(0);
</script>

<template>
  <section class="section-block" data-cms-id="section_industry_detail">
    <div class="container">
      <div v-if="!industry" class="surface-card" style="text-align: center; padding: 48px;">
        <span class="status-tag">SEKTOR TIDAK DITEMUKAN</span>
        <h1 class="section-title" style="margin-top: 10px;">Sektor Industri Tidak Tersedia</h1>
        <p class="body-copy" style="margin: 10px auto 0;">
          Parameter sektor yang Anda tuju tidak ditemukan dalam indeks praktik industri kami.
        </p>
        <div class="hero-actions" style="justify-content: center;">
          <RouterLink to="/industries" class="btn-primary">Lihat Seluruh Sektor Industri</RouterLink>
          <RouterLink to="/" class="btn-secondary">Kembali ke Beranda</RouterLink>
        </div>
      </div>

      <template v-else>
        <EnterpriseBreadcrumbs
          :items="[
            { label: 'Beranda', to: '/' },
            { label: 'Sektor Industri', to: '/industries' },
            { label: industry.name }
          ]"
        />

        <div class="two-col-grid" style="align-items: start; margin-bottom: 48px;">
          <div>
            <span class="mono-label">{{ industry.code }} // FOKUS SEKTOR INDUSTRI</span>
            <h1 class="display-title" style="margin-top: 10px;">{{ industry.name }}</h1>
            <p class="lead-copy" style="margin-top: 16px;">{{ industry.shortDescription }}</p>
            <p class="body-copy" style="margin-top: 14px;">{{ industry.overview }}</p>

            <div class="spec-panel" style="margin-top: 24px;">
              <div class="spec-row">
                <span class="spec-key">FOKUS REGULASI &amp; KEPATUHAN</span>
                <span class="spec-val">{{ industry.regulatoryFocus }}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">PRAKTIK TERKAIT</span>
                <span class="spec-val">{{ recommendedServices.length }} Kapabilitas Inti</span>
              </div>
            </div>

            <div class="hero-actions">
              <RouterLink :to="`/consultation?sector=${industry.id}`" class="btn-primary">
                <span>Diskusikan Kebutuhan Sektor Ini</span>
                <EnterpriseIcon name="arrow-right" :size="16" />
              </RouterLink>
              <RouterLink to="/industries" class="btn-secondary">
                <span>Semua Sektor Industri</span>
              </RouterLink>
            </div>
          </div>

          <figure class="editorial-photo-frame">
            <img
              :src="industry.heroImage"
              :alt="industry.heroImageAlt"
              width="960"
              height="600"
              loading="eager"
            />
            <figcaption class="editorial-inset-caption">
              <span>{{ industry.heroImageAlt }}</span>
              <span class="mono-label">{{ industry.code }}</span>
            </figcaption>
          </figure>
        </div>

        <div class="two-col-grid" style="margin-bottom: 56px;">
          <div class="surface-card">
            <span class="mono-label">TANTANGAN UMUM DI LAPANGAN</span>
            <h2 class="subsection-title">Kendala Sistem yang Sering Dihadapi</h2>
            <ul class="editorial-checklist" style="margin-top: 8px;">
              <li v-for="ch in industry.typicalChallenges" :key="ch">
                <EnterpriseIcon name="alert" :size="17" />
                <span>{{ ch }}</span>
              </li>
            </ul>
          </div>

          <div class="surface-card">
            <span class="mono-label">PRIORITAS ARSITEKTUR</span>
            <h2 class="subsection-title">Pendekatan Rekayasa Kami</h2>
            <ul class="editorial-checklist" style="margin-top: 8px;">
              <li v-for="pr in industry.architecturePriorities" :key="pr">
                <EnterpriseIcon name="check" :size="17" />
                <span>{{ pr }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div style="margin-bottom: 56px;">
          <span class="mono-label">REKOMENDASI LAYANAN</span>
          <h2 class="section-title" style="margin-top: 8px; margin-bottom: 24px;">
            Praktik Arsitektur yang Relevan untuk {{ industry.name }}
          </h2>
          <div class="three-col-grid">
            <article
              v-for="srv in recommendedServices"
              :key="srv.slug"
              class="surface-card"
            >
              <span class="mono-label">{{ srv.code }} // {{ srv.categoryLabel }}</span>
              <h3 class="card-title">{{ srv.title }}</h3>
              <p class="body-copy" style="flex: 1;">{{ srv.summary }}</p>
              <RouterLink :to="`/services/${srv.slug}`" class="text-arrow-link">
                <span>Buka Spesifikasi Layanan</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </RouterLink>
            </article>
          </div>
        </div>

        <div v-if="relatedCaseStudies.length > 0" style="margin-bottom: 56px;">
          <span class="mono-label">STUDI KASUS SEKTOR</span>
          <h2 class="section-title" style="margin-top: 8px; margin-bottom: 24px;">
            Skenario Referensi Arsitektur Terkait
          </h2>
          <div class="two-col-grid">
            <article
              v-for="cs in relatedCaseStudies"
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
                <p class="body-copy">{{ cs.summary }}</p>
                <RouterLink :to="`/case-studies/${cs.slug}`" class="text-arrow-link" style="margin-top: auto;">
                  <span>Baca Bedah Arsitektur</span>
                  <EnterpriseIcon name="arrow-right" :size="15" />
                </RouterLink>
              </div>
            </article>
          </div>
        </div>

        <div v-if="industry.faqs.length > 0" class="surface-card">
          <span class="mono-label">TANYA JAWAB SEKTOR</span>
          <h2 class="subsection-title">Pertanyaan Umum Seputar {{ industry.name }}</h2>
          <div class="faq-stack" style="margin-top: 12px;">
            <div v-for="(faq, idx) in industry.faqs" :key="faq.question" class="faq-item">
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
      </template>
    </div>
  </section>
</template>

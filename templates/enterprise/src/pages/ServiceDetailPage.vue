<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const route = useRoute();
const cms = useCmsStore();

const service = computed(() => {
  const paramSlug = route.params.slug ? String(route.params.slug) : '';
  const querySlug = route.query.slug ? String(route.query.slug) : '';
  const target = paramSlug || querySlug;
  if (!target && route.path.startsWith('/service-detail')) {
    return cms.services[0];
  }
  return cms.services.find(s => s.slug === target);
});

const relatedCases = computed(() => {
  if (!service.value) return [];
  return cms.caseStudies.filter(c => service.value!.relatedCaseStudySlugs.includes(c.slug));
});

const relatedServices = computed(() => {
  if (!service.value) return [];
  return cms.services.filter(s => service.value!.relatedServiceSlugs.includes(s.slug));
});

const openFaqIdx = ref<number | null>(0);
</script>

<template>
  <section class="section-block" data-cms-id="section_service_detail">
    <div class="container">
      <div v-if="!service" class="surface-card" style="text-align: center; padding: 48px;">
        <span class="status-tag">SPESIFIKASI TIDAK DITEMUKAN</span>
        <h1 class="section-title" style="margin-top: 10px;">Layanan Tidak Tersedia</h1>
        <p class="body-copy" style="margin: 10px auto 0;">
          Parameter layanan yang Anda tuju tidak ditemukan dalam daftar kapabilitas aktif.
        </p>
        <div class="hero-actions" style="justify-content: center;">
          <RouterLink to="/services" class="btn-primary">Lihat Semua Layanan</RouterLink>
          <RouterLink to="/" class="btn-secondary">Kembali ke Beranda</RouterLink>
        </div>
      </div>

      <template v-else>
        <EnterpriseBreadcrumbs
          :items="[
            { label: 'Beranda', to: '/' },
            { label: 'Layanan', to: '/services' },
            { label: service.shortTitle }
          ]"
        />

        <div class="two-col-grid" style="align-items: start; margin-bottom: 48px;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <span class="status-tag">{{ service.code }}</span>
              <span class="mono-label">{{ service.categoryLabel }}</span>
            </div>

            <h1 class="display-title">{{ service.title }}</h1>
            <p class="lead-copy" style="margin-top: 16px;">{{ service.summary }}</p>
            <p class="body-copy" style="margin-top: 14px;">{{ service.overview }}</p>

            <div class="spec-panel" style="margin-top: 24px;">
              <div class="spec-row">
                <span class="spec-key">DURASI PENUGASAN</span>
                <span class="spec-val">{{ service.engagementDuration }}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">PEMANGKU KEPENTINGAN</span>
                <span class="spec-val" style="max-width: 38ch;">{{ service.targetAudience }}</span>
              </div>
            </div>

            <div class="hero-actions">
              <RouterLink :to="`/consultation?service=${service.slug}`" class="btn-primary">
                <span>Ajukan Konsultasi untuk Layanan Ini</span>
                <EnterpriseIcon name="arrow-right" :size="16" />
              </RouterLink>
              <RouterLink to="/services" class="btn-secondary">
                <span>Kembali ke Indeks Layanan</span>
              </RouterLink>
            </div>
          </div>

          <figure class="editorial-photo-frame">
            <img
              :src="service.heroImage"
              :alt="service.heroImageAlt"
              width="960"
              height="600"
              loading="eager"
            />
            <figcaption class="editorial-inset-caption">
              <span>{{ service.heroImageAlt }}</span>
              <span class="mono-label">{{ service.code }}</span>
            </figcaption>
          </figure>
        </div>

        <div class="surface-card" style="margin-bottom: 48px;">
          <span class="mono-label">CETAK BIRU ARSITEKTUR REFERENSI</span>
          <h2 class="subsection-title" style="margin-top: 4px;">Topologi &amp; Alur Kerja Sistem</h2>
          <div class="diagram-plate-frame" style="margin-top: 12px;">
            <img
              :src="service.architectureDiagram"
              :alt="service.architectureDiagramCaption"
              width="960"
              height="540"
              loading="lazy"
            />
          </div>
          <p class="meta-copy" style="margin-top: 8px;">{{ service.architectureDiagramCaption }}</p>
        </div>

        <div class="two-col-grid" style="margin-bottom: 48px;">
          <div class="surface-card">
            <span class="mono-label">MASALAH BISNIS &amp; RISIKO TEKNIS</span>
            <h2 class="subsection-title">Indikasi Organisasi Anda Membutuhkan Praktik Ini</h2>
            <ul class="editorial-checklist" style="margin-top: 8px;">
              <li v-for="prob in service.businessProblems" :key="prob">
                <EnterpriseIcon name="alert" :size="17" />
                <span>{{ prob }}</span>
              </li>
            </ul>
          </div>

          <div class="surface-card">
            <span class="mono-label">ARTEFAK SERAH TERIMA (DELIVERABLES)</span>
            <h2 class="subsection-title">Dokumen &amp; Repositori yang Anda Terima</h2>
            <ul class="editorial-checklist" style="margin-top: 8px;">
              <li v-for="deliv in service.deliverables" :key="deliv">
                <EnterpriseIcon name="check" :size="17" />
                <span>{{ deliv }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div style="margin-bottom: 48px;">
          <span class="mono-label">METODOLOGI EKSEKUSI</span>
          <h2 class="section-title" style="margin-top: 8px; margin-bottom: 24px;">
            Tahapan Pendekatan Arsitektur
          </h2>
          <div class="three-col-grid">
            <div v-for="step in service.architectureApproach" :key="step.step" class="surface-card">
              <span class="mono-label">TAHAP {{ step.step }}</span>
              <h3 class="card-title">{{ step.title }}</h3>
              <p class="body-copy">{{ step.detail }}</p>
            </div>
          </div>
        </div>

        <div class="surface-card" style="margin-bottom: 48px;">
          <span class="mono-label">BATAS RUANG LINGKUP (SCOPE BOUNDARIES)</span>
          <h2 class="subsection-title">Kejelasan Pembagian Tanggung Jawab</h2>
          <ul class="editorial-checklist" style="margin-top: 8px;">
            <li v-for="bound in service.scopeBoundaries" :key="bound">
              <EnterpriseIcon name="shield" :size="17" />
              <span>{{ bound }}</span>
            </li>
          </ul>
        </div>

        <div v-if="relatedCases.length > 0" style="margin-bottom: 48px;">
          <span class="mono-label">STUDI KASUS TERKAIT</span>
          <h2 class="section-title" style="margin-top: 8px; margin-bottom: 24px;">
            Skenario Referensi untuk {{ service.shortTitle }}
          </h2>
          <div class="two-col-grid">
            <article v-for="cs in relatedCases" :key="cs.slug" class="case-visual-card">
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
                  <span>Baca Studi Kasus</span>
                  <EnterpriseIcon name="arrow-right" :size="15" />
                </RouterLink>
              </div>
            </article>
          </div>
        </div>

        <div v-if="relatedServices.length > 0" style="margin-bottom: 48px;">
          <span class="mono-label">KAPABILITAS PENDAMPING</span>
          <h2 class="subsection-title" style="margin-top: 6px; margin-bottom: 18px;">
            Layanan Lain yang Sering Dikombinasikan
          </h2>
          <div class="two-col-grid">
            <article v-for="rel in relatedServices" :key="rel.slug" class="surface-card">
              <span class="mono-label">{{ rel.code }} // {{ rel.categoryLabel }}</span>
              <h3 class="card-title">{{ rel.title }}</h3>
              <p class="body-copy">{{ rel.summary }}</p>
              <RouterLink :to="`/services/${rel.slug}`" class="text-arrow-link" style="margin-top: auto;">
                <span>Lihat Spesifikasi</span>
                <EnterpriseIcon name="arrow-right" :size="15" />
              </RouterLink>
            </article>
          </div>
        </div>

        <div v-if="service.faqs.length > 0" class="surface-card">
          <span class="mono-label">PERTANYAAN TEKNIS</span>
          <h2 class="subsection-title">Tanya Jawab Seputar {{ service.shortTitle }}</h2>
          <div class="faq-stack" style="margin-top: 12px;">
            <div v-for="(faq, idx) in service.faqs" :key="faq.question" class="faq-item">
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

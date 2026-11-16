<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ServiceSpec } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

type ServiceFilter = 'all' | ServiceSpec['category'];
const activeFilter = ref<ServiceFilter>('all');
const searchQuery = ref('');

const filteredServices = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return cms.services.filter(s => {
    const matchCat = activeFilter.value === 'all' || s.category === activeFilter.value;
    if (!matchCat) return false;
    if (!q) return true;
    const hay = [s.code, s.title, s.summary, s.categoryLabel, ...s.deliverables].join(' ').toLowerCase();
    return hay.includes(q);
  });
});

function resetFilters() {
  activeFilter.value = 'all';
  searchQuery.value = '';
}
</script>

<template>
  <section class="section-block" data-cms-id="section_services">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Katalog Layanan' }]" />

      <span class="mono-label">{{ cms.servicesHeader.kicker }}</span>
      <h1 class="display-title" style="margin-top: 8px;">{{ cms.servicesHeader.title }}</h1>
      <p class="lead-copy" style="max-width: 64ch; margin-top: 14px;">
        Saring layanan berdasarkan domain teknis atau kata kunci artefak untuk meninjau cakupan deliverables, durasi estimasi, dan model kerja sama.
      </p>

      <div class="search-toolbar" style="margin-top: 28px;">
        <div class="search-field-wrap">
          <EnterpriseIcon name="search" :size="16" />
          <label for="services-search-input" class="skip-link">Cari layanan atau artefak</label>
          <input
            id="services-search-input"
            v-model="searchQuery"
            type="search"
            class="search-input"
            placeholder="Cari domain layanan, RLS, audit keamanan, atau integrasi..."
          />
        </div>
        <button v-if="searchQuery || activeFilter !== 'all'" type="button" class="btn-secondary" @click="resetFilters">
          Reset Filter
        </button>
      </div>

      <div class="filter-tabs" role="group" aria-label="Filter Kategori Layanan">
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeFilter === 'all' ? 'true' : 'false'"
          @click="activeFilter = 'all'"
        >
          Semua Domain ({{ cms.services.length }})
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeFilter === 'cloud' ? 'true' : 'false'"
          @click="activeFilter = 'cloud'"
        >
          Infrastruktur Cloud
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeFilter === 'platform' ? 'true' : 'false'"
          @click="activeFilter = 'platform'"
        >
          Platform Data
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeFilter === 'security' ? 'true' : 'false'"
          @click="activeFilter = 'security'"
        >
          Keamanan Sistem
        </button>
        <button
          type="button"
          class="filter-tab-btn"
          :aria-pressed="activeFilter === 'integration' ? 'true' : 'false'"
          @click="activeFilter = 'integration'"
        >
          Modernisasi Sistem
        </button>
      </div>

      <div v-if="filteredServices.length > 0" class="two-col-grid">
        <article
          v-for="srv in filteredServices"
          :key="srv.slug"
          class="surface-card"
          :data-service-category="srv.category"
        >
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span class="status-tag">{{ srv.code }} • {{ srv.categoryLabel }}</span>
            <span class="mono-label" style="color: var(--text-muted);">{{ srv.timeline }}</span>
          </div>
          <h2 class="card-title" style="font-size: 1.24rem;">{{ srv.title }}</h2>
          <p class="body-copy">{{ srv.summary }}</p>
          <div style="padding-top: 10px; border-top: 1px solid var(--border-subtle); font-size: var(--text-sm); color: var(--text-secondary);">
            <strong>Fokus Hasil:</strong> {{ srv.scopeFocus }}
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: auto; padding-top: 8px;">
            <RouterLink :to="`/services/${srv.slug}/`" class="btn-primary">
              Buka Spesifikasi ({{ srv.deliverables.length }} Artefak)
            </RouterLink>
            <RouterLink :to="`/consultation/?service=${srv.slug}`" class="btn-secondary">Ajukan Topik Ini</RouterLink>
          </div>
        </article>
      </div>

      <div v-else class="surface-card" style="text-align: center; padding: 36px; display: grid; gap: 14px; justify-items: center;">
        <h2 class="card-title">Tidak Ada Layanan yang Sesuai</h2>
        <p class="body-copy">Coba kata kunci yang lebih umum atau hapus penyaringan kategori layanan.</p>
        <button type="button" class="btn-primary" @click="resetFilters">Tampilkan Semua Layanan</button>
      </div>

      <!-- Engagement Comparison Matrix -->
      <div style="margin-top: 56px;">
        <span class="mono-label">PERBANDINGAN MODEL KETERLIBATAN</span>
        <h2 class="section-title" style="margin-top: 8px; margin-bottom: 20px;">Ringkasan Ruang Lingkup &amp; Jadwal Layanan</h2>
        <div class="comparison-table-wrap">
          <table class="comparison-table">
            <thead>
              <tr>
                <th>Kode &amp; Layanan</th>
                <th>Estimasi Durasi</th>
                <th>Model Keterlibatan</th>
                <th>Artefak Utama</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="srv in cms.services" :key="`tbl-${srv.slug}`">
                <td>
                  <span class="mono-label">{{ srv.code }}</span><br />
                  <strong>{{ srv.title }}</strong>
                </td>
                <td>{{ srv.timeline }}</td>
                <td>{{ srv.engagementModel }}</td>
                <td>{{ srv.deliverables.length }} dokumen &amp; skrip konfigurasi</td>
                <td>
                  <RouterLink :to="`/services/${srv.slug}/`" class="footer-link" style="font-weight: 700; color: var(--accent-text);">
                    Detail
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>

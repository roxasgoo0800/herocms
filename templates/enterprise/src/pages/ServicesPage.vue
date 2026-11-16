<script setup lang="ts">
import { computed, ref } from 'vue';
import { ENTERPRISE_SERVICES, type ServiceSpec } from '../data/enterprise-data';

type ServiceFilter = 'all' | ServiceSpec['category'];
const activeFilter = ref<ServiceFilter>('all');

const filteredServices = computed(() =>
  activeFilter.value === 'all'
    ? ENTERPRISE_SERVICES
    : ENTERPRISE_SERVICES.filter(s => s.category === activeFilter.value)
);
</script>

<template>
  <section class="section-block">
    <div class="container">
      <nav class="page-breadcrumb" aria-label="Breadcrumb">
        <RouterLink to="/">Beranda</RouterLink>
        <span>/</span>
        <span>Layanan</span>
      </nav>
      <h1 class="display-title">Katalog Layanan Rekayasa</h1>
      <p class="lead-copy" style="max-width: 60ch; margin-top: 14px;">Saring layanan berdasarkan domain teknis untuk meninjau ruang lingkup kerja dan artefak yang diserahkan.</p>

      <div class="filter-tabs" style="margin-top: 28px;" role="group" aria-label="Filter Kategori Layanan">
        <button type="button" class="filter-tab-btn" :aria-pressed="activeFilter === 'all' ? 'true' : 'false'" @click="activeFilter = 'all'">Semua Domain</button>
        <button type="button" class="filter-tab-btn" :aria-pressed="activeFilter === 'cloud' ? 'true' : 'false'" @click="activeFilter = 'cloud'">Infrastruktur Cloud</button>
        <button type="button" class="filter-tab-btn" :aria-pressed="activeFilter === 'platform' ? 'true' : 'false'" @click="activeFilter = 'platform'">Platform Data</button>
        <button type="button" class="filter-tab-btn" :aria-pressed="activeFilter === 'security' ? 'true' : 'false'" @click="activeFilter = 'security'">Keamanan Sistem</button>
      </div>

      <div class="three-col-grid">
        <article v-for="srv in filteredServices" :key="srv.slug" class="surface-card" :data-service-category="srv.category">
          <span class="status-tag">{{ srv.code }} • {{ srv.category.toUpperCase() }}</span>
          <h2 class="card-title">{{ srv.title }}</h2>
          <p class="body-copy">{{ srv.summary }}</p>
          <RouterLink :to="`/service-detail/?service=${srv.slug}`" class="btn-primary" style="margin-top: auto;">Buka Spesifikasi</RouterLink>
        </article>
      </div>
    </div>
  </section>
</template>

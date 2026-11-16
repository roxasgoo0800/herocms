<script setup lang="ts">
import { computed, ref } from 'vue';
import { UMKM_MENU } from '../data/menu';

const selectedCat = ref<'all' | 'kopi' | 'roti' | 'paket'>('all');

const filters: { key: 'all' | 'kopi' | 'roti' | 'paket'; label: string }[] = [
  { key: 'all', label: 'Semua Menu' },
  { key: 'kopi', label: 'Kopi Seduh' },
  { key: 'roti', label: 'Roti Panggang' },
  { key: 'paket', label: 'Paket Katering' }
];

const filteredMenu = computed(() =>
  selectedCat.value === 'all' ? UMKM_MENU : UMKM_MENU.filter(item => item.category === selectedCat.value)
);
</script>

<template>
  <section class="section-block" data-cms-id="section_menu_catalog">
    <div class="container">
      <h1 class="section-title" style="margin-bottom: 18px;">Daftar Menu &amp; Paket Layanan</h1>
      <div class="filter-bar" role="group" aria-label="Filter Kategori Menu">
        <button
          v-for="filter in filters"
          :key="filter.key"
          type="button"
          class="filter-btn"
          :data-menu-filter="filter.key"
          :aria-pressed="selectedCat === filter.key ? 'true' : 'false'"
          @click="selectedCat = filter.key"
        >
          {{ filter.label }}
        </button>
      </div>

      <div id="umkm-menu-mount" class="three-col-grid">
        <article v-for="item in filteredMenu" :key="item.id" class="menu-visual-card">
          <div class="menu-visual-media">
            <img :src="item.imageUrl" :alt="item.imageAlt" loading="lazy" />
          </div>
          <div class="menu-visual-body">
            <span class="ochre-label">{{ item.categoryLabel }}</span>
            <h2 class="item-title">{{ item.name }}</h2>
            <p class="body-copy">{{ item.desc }}</p>
            <p class="body-copy" style="font-size: 0.82rem;">
              <strong>Ketersediaan:</strong> {{ item.availability }}
            </p>
            <div class="menu-price-row">
              <span class="price-tag">{{ item.priceText }}</span>
              <RouterLink :to="`/order/?item=${encodeURIComponent(item.name)}`" class="btn-secondary" style="min-height:40px;">
                Pesan
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

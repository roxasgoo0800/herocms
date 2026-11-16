<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { productMatchesSearch } from '../data/products';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import ProductCard from '../components/ProductCard.vue';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';
import StoreIcon from '../components/StoreIcon.vue';

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const cms = useStoreCmsStore();

const queryInput = ref(String(route.query.q || ''));
const suggestedKeywords = ['Kanvas Waxed', 'Linen', 'Kulit Nabati', 'Kopi Gayo', 'Kuningan', 'A5'];

watch(
  () => route.query.q,
  val => {
    queryInput.value = typeof val === 'string' ? val : '';
  }
);

function runSearch(term?: string) {
  const next = (term !== undefined ? term : queryInput.value).trim();
  queryInput.value = next;
  if (next) {
    cart.recordSearchTerm(next);
  }
  void router.replace({ query: next ? { q: next } : {} });
}

const searchResults = computed(() => {
  const q = queryInput.value.trim();
  if (!q) return cms.products;
  return cms.products.filter(p => productMatchesSearch(p, q));
});
</script>

<template>
  <section class="section-block" data-cms-id="section_search">
    <div class="container">
      <BreadcrumbsNav :items="[{ label: 'Beranda', to: '/' }, { label: 'Pencarian Produk' }]" />

      <div style="max-width: 760px; margin-bottom: 32px; display: grid; gap: 14px;">
        <span class="store-kicker">Pencarian Katalog</span>
        <h1 class="store-section-title">Temukan Produk, Material, atau SKU</h1>
        <form style="display: flex; gap: 10px; flex-wrap: wrap;" @submit.prevent="runSearch()">
          <label for="page-search-input" class="skip-link">Kata kunci pencarian</label>
          <input
            id="page-search-input"
            v-model="queryInput"
            type="search"
            class="input-field"
            style="flex: 1; min-width: 240px;"
            placeholder="Ketik nama barang, bahan (linen, kuningan, kulit), atau SKU..."
          />
          <button type="submit" class="btn-primary">
            <StoreIcon name="search" :size="16" />
            <span>Cari Produk</span>
          </button>
          <button v-if="queryInput" type="button" class="btn-secondary" @click="runSearch('')">
            Bersihkan
          </button>
        </form>

        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
          <span class="body-copy" style="font-size: 0.85rem;">Saran populer:</span>
          <button
            v-for="kw in suggestedKeywords"
            :key="kw"
            type="button"
            class="chip-btn"
            style="min-height: 44px; font-size: 0.84rem;"
            @click="runSearch(kw)"
          >
            {{ kw }}
          </button>
        </div>

        <div v-if="cart.recentSearches.length > 0" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
          <span class="body-copy" style="font-size: 0.85rem;">Terakhir dicari:</span>
          <button
            v-for="term in cart.recentSearches"
            :key="`hist-${term}`"
            type="button"
            class="chip-btn"
            style="min-height: 44px; font-size: 0.84rem;"
            @click="runSearch(term)"
          >
            {{ term }}
          </button>
          <button
            type="button"
            class="btn-ghost"
            style="min-height: 44px; font-size: 0.84rem; color: var(--text-muted);"
            @click="cart.clearSearchHistory"
          >
            Hapus
          </button>
        </div>
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 20px;">
        <p class="body-copy">
          <template v-if="queryInput.trim()">
            Ditemukan <strong>{{ searchResults.length }}</strong> hasil untuk kata kunci "{{ queryInput.trim() }}".
          </template>
          <template v-else>
            Menampilkan seluruh <strong>{{ searchResults.length }}</strong> produk bengkel.
          </template>
        </p>
        <RouterLink
          :to="queryInput.trim() ? `/catalog/?q=${encodeURIComponent(queryInput.trim())}` : '/catalog/'"
          class="footer-link"
          style="font-size: 0.86rem; font-weight: 700; color: var(--accent-text);"
        >
          Saring Lebih Lanjut di Katalog
        </RouterLink>
      </div>

      <div v-if="searchResults.length > 0" class="product-grid">
        <ProductCard v-for="prod in searchResults" :key="prod.id" :product="prod" />
      </div>

      <div v-else class="summary-box" style="text-align: center; padding: 40px 24px; display: grid; gap: 14px; justify-items: center;">
        <h2 class="store-sub-title">Belum Ada Produk yang Sesuai</h2>
        <p class="body-copy" style="max-width: 50ch;">
          Kami tidak menemukan produk untuk "{{ queryInput.trim() }}". Coba kata kunci yang lebih singkat atau jelajahi semua koleksi di katalog.
        </p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button type="button" class="btn-primary" @click="runSearch('')">Lihat Semua Produk</button>
          <RouterLink to="/category/" class="btn-secondary">Jelajahi Kategori</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { formatRupiah, productMatchesSearch } from '../data/products';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import StoreIcon from './StoreIcon.vue';

const router = useRouter();
const cart = useCartStore();
const cms = useStoreCmsStore();

const query = ref('');
const inputRef = ref<HTMLInputElement | null>(null);
let lastFocusedEl: HTMLElement | null = null;
let navigatingOnClose = false;

watch(
  () => cart.isSearchOpen,
  async open => {
    if (open) {
      navigatingOnClose = false;
      lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      await nextTick();
      inputRef.value?.focus();
    } else if (!navigatingOnClose && lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }
);

const matchingProducts = computed(() => {
  const q = query.value.trim();
  if (!q) return cms.products.slice(0, 4);
  return cms.products.filter(p => productMatchesSearch(p, q));
});

function submitSearch() {
  const clean = query.value.trim();
  if (clean) {
    cart.recordSearchTerm(clean);
  }
  navigatingOnClose = true;
  cart.closeSearch();
  void router.push({ path: '/search/', query: clean ? { q: clean } : undefined });
}

function goProduct(slug: string) {
  if (query.value.trim()) {
    cart.recordSearchTerm(query.value.trim());
  }
  navigatingOnClose = true;
  cart.closeSearch();
  void router.push(`/product/${slug}/`);
}

function onKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cart.isSearchOpen ? cart.closeSearch() : cart.openSearch();
  } else if (e.key === 'Escape' && cart.isSearchOpen) {
    cart.closeSearch();
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div
    v-if="cart.isSearchOpen"
    class="search-modal-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="Pencarian Produk"
    @click.self="cart.closeSearch"
  >
    <div class="search-modal-dialog">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;">
        <h2 class="store-sub-title">Cari di {{ cms.siteConfig.siteName }}</h2>
        <button
          type="button"
          class="btn-icon"
          aria-label="Tutup pencarian"
          @click="cart.closeSearch"
        >
          <StoreIcon name="close" :size="18" />
        </button>
      </div>

      <form style="display: flex; gap: 8px; flex-wrap: wrap;" @submit.prevent="submitSearch">
        <label for="quick-search-input" class="skip-link">Kata kunci produk</label>
        <input
          id="quick-search-input"
          ref="inputRef"
          v-model="query"
          type="search"
          class="input-field"
          style="flex: 1; min-width: 200px;"
          placeholder="Cari tas kanvas, linen, SKU, kopi Gayo, atau kulit nabati..."
        />
        <button type="submit" class="btn-primary">
          <StoreIcon name="search" :size="16" />
          <span>Cari</span>
        </button>
      </form>

      <div v-if="cart.recentSearches.length > 0 && !query.trim()" style="display: grid; gap: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="spec-cell-label" style="margin: 0;">Pencarian Terakhir</span>
          <button
            type="button"
            class="btn-ghost"
            style="min-height: 44px; font-size: 0.84rem; color: var(--text-muted);"
            @click="cart.clearSearchHistory"
          >
            Hapus Riwayat
          </button>
        </div>
        <div class="filter-chips">
          <button
            v-for="term in cart.recentSearches"
            :key="term"
            type="button"
            class="chip-btn"
            style="min-height: 44px; font-size: 0.84rem;"
            @click="query = term"
          >
            {{ term }}
          </button>
        </div>
      </div>

      <div style="display: grid; gap: 8px;">
        <span class="spec-cell-label" style="margin: 0;">
          {{ query.trim() ? `Hasil untuk "${query.trim()}" (${matchingProducts.length})` : 'Produk Populer Bengkel' }}
        </span>

        <div v-if="matchingProducts.length === 0" class="summary-box" style="text-align: center; padding: 20px;">
          <p class="body-copy" style="margin-bottom: 12px;">
            Tidak ada produk yang cocok dengan "{{ query.trim() }}".
          </p>
          <button type="button" class="btn-secondary" @click="query = ''">Reset Kata Kunci</button>
        </div>

        <div v-else style="display: grid; gap: 8px; max-height: 340px; overflow-y: auto;">
          <button
            v-for="item in matchingProducts.slice(0, 6)"
            :key="item.id"
            type="button"
            style="display: grid; grid-template-columns: 56px 1fr auto; gap: 12px; align-items: center; text-align: left; padding: 10px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-canvas); cursor: pointer;"
            @click="goProduct(item.slug)"
          >
            <img
              :src="item.imageUrl"
              :alt="item.imageAlt"
              style="width: 56px; height: 42px; object-fit: cover; border-radius: var(--radius-sm);"
            />
            <div>
              <strong style="display: block; font-size: 0.94rem; color: var(--text-primary);">{{ item.name }}</strong>
              <span class="body-copy" style="font-size: 0.82rem;">{{ item.categoryLabel }} | {{ item.sku }}</span>
            </div>
            <strong class="price-tabular" style="font-size: 0.9rem; color: var(--accent-text);">
              {{ formatRupiah(item.price) }}
            </strong>
          </button>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 8px; border-top: 1px solid var(--border-subtle);">
        <span class="body-copy" style="font-size: 0.8rem;">Tekan Escape untuk menutup</span>
        <button type="button" class="btn-secondary" @click="submitSearch">
          Buka Halaman Pencarian Lengkap
        </button>
      </div>
    </div>
  </div>
</template>

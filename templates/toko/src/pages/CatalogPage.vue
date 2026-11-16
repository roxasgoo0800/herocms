<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter, type LocationQuery, type LocationQueryRaw } from 'vue-router';
import {
  formatRupiah,
  getDiscountPercent,
  getProductTotalStock,
  getVariantFilterOptions,
  isProductReadyToShip,
  productMatchesSearch,
  productMatchesVariantToken
} from '../data/products';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import CatalogFilterPanel, { type AvailabilityFilter } from '../components/CatalogFilterPanel.vue';
import ProductCard from '../components/ProductCard.vue';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';
import StoreIcon from '../components/StoreIcon.vue';

type SortOption = 'recommended' | 'newest' | 'price-asc' | 'price-desc' | 'discount';
type AllowedPageSize = 6 | 9 | 12;

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const cms = useStoreCmsStore();

const validCategories = computed(() => ['all', ...cms.categories.map(c => c.id)]);
const validAvailability: AvailabilityFilter[] = ['all', 'in-stock', 'out-of-stock'];
const validSorts: SortOption[] = ['recommended', 'newest', 'price-asc', 'price-desc', 'discount'];

function sanitizePriceString(raw: unknown): string {
  if (typeof raw !== 'string' && typeof raw !== 'number') return '';
  const digits = String(raw).trim();
  if (!digits || !/^\d+$/.test(digits)) return '';
  const n = Number(digits);
  return Number.isFinite(n) && n >= 0 ? String(n) : '';
}

function sanitizePage(raw: unknown): number {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function sanitizePageSize(raw: unknown, fallback: AllowedPageSize): AllowedPageSize {
  const n = Number(raw);
  return n === 6 || n === 9 || n === 12 ? n : fallback;
}

function parseFromQuery(query: LocationQuery) {
  const qCat = typeof query.category === 'string' ? query.category : 'all';
  const qAvail = typeof query.availability === 'string' ? query.availability : 'all';
  const qSort = typeof query.sort === 'string' ? query.sort : 'recommended';
  const qVariant =
    typeof query.variant === 'string' && /^[a-z0-9-]+$/i.test(query.variant.trim())
      ? query.variant.trim().toLowerCase()
      : '';

  return {
    q: typeof query.q === 'string' ? query.q : '',
    category: validCategories.value.includes(qCat) ? qCat : 'all',
    minPrice: sanitizePriceString(query.minPrice),
    maxPrice: sanitizePriceString(query.maxPrice),
    availability: validAvailability.includes(qAvail as AvailabilityFilter)
      ? (qAvail as AvailabilityFilter)
      : 'all',
    readyOnly: query.ready === '1' || query.ready === 'true',
    discountedOnly: query.discount === '1' || query.discount === 'true',
    wishlistOnly: query.wishlist === '1' || query.wishlist === 'true',
    variant: qVariant,
    sort: validSorts.includes(qSort as SortOption) ? (qSort as SortOption) : 'recommended',
    page: sanitizePage(query.page),
    perPage: sanitizePageSize(query.perPage, cms.catalogConfig.defaultPageSize as AllowedPageSize)
  };
}

const initialState = parseFromQuery(route.query);
const searchInput = ref(initialState.q);
const activeCategory = ref<string>(initialState.category);
const minPriceInput = ref<string>(initialState.minPrice);
const maxPriceInput = ref<string>(initialState.maxPrice);
const availability = ref<AvailabilityFilter>(initialState.availability);
const readyOnly = ref<boolean>(initialState.readyOnly);
const discountedOnly = ref<boolean>(initialState.discountedOnly);
const wishlistOnly = ref<boolean>(initialState.wishlistOnly);
const selectedVariant = ref<string>(initialState.variant);
const sortOrder = ref<SortOption>(initialState.sort);
const currentPage = ref<number>(initialState.page);
const pageSize = ref<AllowedPageSize>(initialState.perPage);

const desktopFiltersVisible = ref(true);
const mobileDrawerOpen = ref(false);
const mobileDrawerCloseRef = ref<HTMLButtonElement | null>(null);
const mobileTriggerRef = ref<HTMLButtonElement | null>(null);
const catalogTopRef = ref<HTMLElement | null>(null);

let isSyncingFromRoute = false;
let searchDebounceTimer: number | undefined;
const ownPendingQueryKeys = new Set<string>();

function canonicalQueryKey(q: Record<string, unknown>): string {
  return Object.keys(q)
    .filter(k => q[k] !== undefined && q[k] !== null && q[k] !== '')
    .sort()
    .map(k => `${k}=${Array.isArray(q[k]) ? q[k][0] : String(q[k])}`)
    .join('&');
}

function buildUrlQuery(): LocationQueryRaw {
  const q: LocationQueryRaw = {};
  if (searchInput.value.trim()) q.q = searchInput.value.trim();
  if (activeCategory.value !== 'all') q.category = activeCategory.value;
  if (sanitizePriceString(minPriceInput.value)) q.minPrice = sanitizePriceString(minPriceInput.value);
  if (sanitizePriceString(maxPriceInput.value)) q.maxPrice = sanitizePriceString(maxPriceInput.value);
  if (availability.value !== 'all') q.availability = availability.value;
  if (readyOnly.value) q.ready = '1';
  if (discountedOnly.value) q.discount = '1';
  if (wishlistOnly.value) q.wishlist = '1';
  if (selectedVariant.value) q.variant = selectedVariant.value;
  if (sortOrder.value !== 'recommended') q.sort = sortOrder.value;
  if (currentPage.value > 1) q.page = String(currentPage.value);
  if (pageSize.value !== cms.catalogConfig.defaultPageSize) q.perPage = String(pageSize.value);
  return q;
}

function commitQueryToUrl() {
  if (isSyncingFromRoute) return;
  const nextQuery = buildUrlQuery();
  const currentKey = canonicalQueryKey(route.query as Record<string, unknown>);
  const nextKey = canonicalQueryKey(nextQuery as Record<string, unknown>);
  if (currentKey !== nextKey) {
    ownPendingQueryKeys.add(nextKey);
    window.setTimeout(() => ownPendingQueryKeys.delete(nextKey), 500);
    void router.replace({ query: nextQuery });
  }
  const params = new URLSearchParams();
  Object.entries(nextQuery).forEach(([k, v]) => {
    if (typeof v === 'string') params.set(k, v);
  });
  const suffix = params.toString();
  cart.setLastCatalogRoute(suffix ? `/catalog/?${suffix}` : '/catalog/');
}

watch(
  () => route.query,
  newQuery => {
    const incomingKey = canonicalQueryKey(newQuery as Record<string, unknown>);
    if (ownPendingQueryKeys.has(incomingKey)) {
      ownPendingQueryKeys.delete(incomingKey);
      return;
    }
    isSyncingFromRoute = true;
    const parsed = parseFromQuery(newQuery);
    searchInput.value = parsed.q;
    activeCategory.value = parsed.category;
    minPriceInput.value = parsed.minPrice;
    maxPriceInput.value = parsed.maxPrice;
    availability.value = parsed.availability;
    readyOnly.value = parsed.readyOnly;
    discountedOnly.value = parsed.discountedOnly;
    wishlistOnly.value = parsed.wishlistOnly;
    selectedVariant.value = parsed.variant;
    sortOrder.value = parsed.sort;
    currentPage.value = parsed.page;
    pageSize.value = parsed.perPage;
    cart.setLastCatalogRoute(route.fullPath);
    isSyncingFromRoute = false;
  }
);

function handleSearchInput(val: string) {
  searchInput.value = val;
  currentPage.value = 1;
  if (searchDebounceTimer) window.clearTimeout(searchDebounceTimer);
  searchDebounceTimer = window.setTimeout(() => {
    commitQueryToUrl();
  }, 100);
}

function clearSearch() {
  if (searchDebounceTimer) window.clearTimeout(searchDebounceTimer);
  searchInput.value = '';
  currentPage.value = 1;
  commitQueryToUrl();
}

function applyFilterUpdate(fn: () => void) {
  fn();
  currentPage.value = 1;
  commitQueryToUrl();
}

function applyPricePreset(min: string, max: string) {
  applyFilterUpdate(() => {
    minPriceInput.value = min;
    maxPriceInput.value = max;
  });
}

function resetAllFilters() {
  if (searchDebounceTimer) window.clearTimeout(searchDebounceTimer);
  searchInput.value = '';
  activeCategory.value = 'all';
  minPriceInput.value = '';
  maxPriceInput.value = '';
  availability.value = 'all';
  readyOnly.value = false;
  discountedOnly.value = false;
  wishlistOnly.value = false;
  selectedVariant.value = '';
  sortOrder.value = 'recommended';
  currentPage.value = 1;
  commitQueryToUrl();
}

const parsedMinPrice = computed<number | null>(() => {
  const clean = sanitizePriceString(minPriceInput.value);
  return clean ? Number(clean) : null;
});

const parsedMaxPrice = computed<number | null>(() => {
  const clean = sanitizePriceString(maxPriceInput.value);
  return clean ? Number(clean) : null;
});

const priceWarning = computed(() => {
  const rawMin = minPriceInput.value.trim();
  const rawMax = maxPriceInput.value.trim();
  if ((rawMin && Number(rawMin) < 0) || (rawMax && Number(rawMax) < 0)) {
    return 'Nominal harga tidak boleh bernilai negatif.';
  }
  if (parsedMinPrice.value !== null && parsedMaxPrice.value !== null && parsedMinPrice.value > parsedMaxPrice.value) {
    return 'Harga minimum melebihi batas harga maksimum.';
  }
  return '';
});

function matchesFacetFilters(
  prod: (typeof cms.products)[number],
  omit?: 'category' | 'availability'
): boolean {
  if (!productMatchesSearch(prod, searchInput.value)) return false;

  if (omit !== 'category' && activeCategory.value !== 'all' && prod.category !== activeCategory.value) {
    return false;
  }

  if (priceWarning.value) return false;
  if (parsedMinPrice.value !== null && prod.price < parsedMinPrice.value) return false;
  if (parsedMaxPrice.value !== null && prod.price > parsedMaxPrice.value) return false;

  if (omit !== 'availability') {
    const stock = getProductTotalStock(prod);
    if (availability.value === 'in-stock' && stock <= 0) return false;
    if (availability.value === 'out-of-stock' && stock > 0) return false;
  }

  if (readyOnly.value && !isProductReadyToShip(prod)) return false;
  if (discountedOnly.value && getDiscountPercent(prod.price, prod.originalPrice) <= 0) return false;
  if (wishlistOnly.value && !cart.isWishlisted(prod.id)) return false;
  if (selectedVariant.value && !productMatchesVariantToken(prod, selectedVariant.value)) return false;

  return true;
}

const filteredProducts = computed(() => {
  const list = cms.products.filter(p => matchesFacetFilters(p));
  if (sortOrder.value === 'newest') {
    return [...list].sort((a, b) => (b.addedOrder || 0) - (a.addedOrder || 0));
  }
  if (sortOrder.value === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
  if (sortOrder.value === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
  if (sortOrder.value === 'discount') {
    return [...list].sort(
      (a, b) => getDiscountPercent(b.price, b.originalPrice) - getDiscountPercent(a.price, a.originalPrice)
    );
  }
  return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
});

const categoryCounts = computed<Record<string, number>>(() => {
  const out: Record<string, number> = {};
  for (const cat of cms.categories) {
    out[cat.id] = 0;
  }
  for (const p of cms.products) {
    if (matchesFacetFilters(p, 'category')) {
      out[p.category] = (out[p.category] || 0) + 1;
    }
  }
  return out;
});

const totalMatchingNonCat = computed(() =>
  cms.products.filter(p => matchesFacetFilters(p, 'category')).length
);

const availabilityCounts = computed(() => {
  const pool = cms.products.filter(p => matchesFacetFilters(p, 'availability'));
  let inStock = 0;
  let outOfStock = 0;
  for (const p of pool) {
    if (getProductTotalStock(p) > 0) inStock++;
    else outOfStock++;
  }
  return { all: pool.length, inStock, outOfStock };
});

const readyCount = computed(() => filteredProducts.value.filter(p => isProductReadyToShip(p)).length);
const discountedCount = computed(
  () => filteredProducts.value.filter(p => getDiscountPercent(p.price, p.originalPrice) > 0).length
);
const wishlistCount = computed(
  () => cms.products.filter(p => cart.isWishlisted(p.id)).length
);

const variantOptions = computed(() => getVariantFilterOptions(cms.products));

const totalPages = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / pageSize.value)));
const isOutOfRangePage = computed(
  () => filteredProducts.value.length > 0 && currentPage.value > totalPages.value
);

const paginatedProducts = computed(() => {
  if (isOutOfRangePage.value) return [];
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredProducts.value.slice(start, start + pageSize.value);
});

const resultRangeText = computed(() => {
  const totalFiltered = filteredProducts.value.length;
  if (totalFiltered === 0 || isOutOfRangePage.value) {
    return `Menampilkan 0 dari ${totalFiltered} produk cocok (total ${cms.products.length} item ${cms.brandName})`;
  }
  const start = (currentPage.value - 1) * pageSize.value + 1;
  const end = Math.min(totalFiltered, start + paginatedProducts.value.length - 1);
  return `Menampilkan ${start}-${end} dari ${totalFiltered} produk cocok (total ${cms.products.length} item ${cms.brandName})`;
});

const sortLabelMap: Record<SortOption, string> = {
  recommended: 'Rekomendasi Bengkel',
  newest: 'Terbaru',
  'price-asc': 'Harga Terendah',
  'price-desc': 'Harga Tertinggi',
  discount: 'Diskon Terbesar'
};

interface ActiveChip {
  key: string;
  label: string;
  clear: () => void;
}

const activeFilterChips = computed<ActiveChip[]>(() => {
  const chips: ActiveChip[] = [];
  if (activeCategory.value !== 'all') {
    const cat = cms.categories.find(c => c.id === activeCategory.value);
    chips.push({
      key: 'cat',
      label: `Kategori: ${cat?.title || activeCategory.value}`,
      clear: () => applyFilterUpdate(() => { activeCategory.value = 'all'; })
    });
  }
  if (searchInput.value.trim()) {
    chips.push({
      key: 'q',
      label: `Cari: "${searchInput.value.trim()}"`,
      clear: clearSearch
    });
  }
  if (parsedMinPrice.value !== null) {
    chips.push({
      key: 'minPrice',
      label: `Min ${formatRupiah(parsedMinPrice.value)}`,
      clear: () => applyFilterUpdate(() => { minPriceInput.value = ''; })
    });
  }
  if (parsedMaxPrice.value !== null) {
    chips.push({
      key: 'maxPrice',
      label: `Maks ${formatRupiah(parsedMaxPrice.value)}`,
      clear: () => applyFilterUpdate(() => { maxPriceInput.value = ''; })
    });
  }
  if (availability.value !== 'all') {
    chips.push({
      key: 'availability',
      label: availability.value === 'in-stock' ? 'Stok Tersedia' : 'Stok Habis / Batch',
      clear: () => applyFilterUpdate(() => { availability.value = 'all'; })
    });
  }
  if (readyOnly.value) {
    chips.push({
      key: 'ready',
      label: 'Siap Kirim Hari Sama',
      clear: () => applyFilterUpdate(() => { readyOnly.value = false; })
    });
  }
  if (discountedOnly.value) {
    chips.push({
      key: 'discount',
      label: 'Produk Diskon',
      clear: () => applyFilterUpdate(() => { discountedOnly.value = false; })
    });
  }
  if (wishlistOnly.value) {
    chips.push({
      key: 'wishlist',
      label: 'Favorit Saya',
      clear: () => applyFilterUpdate(() => { wishlistOnly.value = false; })
    });
  }
  if (selectedVariant.value) {
    const foundVar = variantOptions.value.find(v => v.token === selectedVariant.value);
    chips.push({
      key: 'variant',
      label: `Varian: ${foundVar?.label || selectedVariant.value}`,
      clear: () => applyFilterUpdate(() => { selectedVariant.value = ''; })
    });
  }
  if (sortOrder.value !== 'recommended') {
    chips.push({
      key: 'sort',
      label: `Urut: ${sortLabelMap[sortOrder.value]}`,
      clear: () => applyFilterUpdate(() => { sortOrder.value = 'recommended'; })
    });
  }
  return chips;
});

function goToPage(page: number) {
  const clamped = Math.max(1, Math.min(totalPages.value, page));
  currentPage.value = clamped;
  commitQueryToUrl();
  catalogTopRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handlePageSizeChange(event: Event) {
  const next = sanitizePageSize((event.target as HTMLSelectElement).value, 6);
  pageSize.value = next;
  currentPage.value = 1;
  commitQueryToUrl();
}

async function openMobileDrawer() {
  mobileDrawerOpen.value = true;
  await nextTick();
  mobileDrawerCloseRef.value?.focus();
}

async function closeMobileDrawer() {
  mobileDrawerOpen.value = false;
  await nextTick();
  mobileTriggerRef.value?.focus();
}

function onGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && mobileDrawerOpen.value) {
    void closeMobileDrawer();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown);
  cart.setLastCatalogRoute(route.fullPath);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
  if (searchDebounceTimer) window.clearTimeout(searchDebounceTimer);
});
</script>

<template>
  <section ref="catalogTopRef" class="section-block" data-cms-id="section_catalog_grid">
    <div class="container">
      <BreadcrumbsNav
        :items="
          activeCategory !== 'all'
            ? [
                { label: 'Beranda', to: '/' },
                { label: 'Katalog Produk', to: '/catalog/' },
                { label: cms.categories.find(c => c.id === activeCategory)?.title || activeCategory }
              ]
            : [{ label: 'Beranda', to: '/' }, { label: 'Katalog Produk' }]
        "
      />

      <header class="catalog-page-header">
        <div>
          <span class="store-kicker">{{ cms.catalogHeader.kicker }}</span>
          <h1 class="store-section-title" style="margin-top: 4px;">{{ cms.catalogHeader.title }}</h1>
          <p class="body-copy" style="max-width: 64ch; margin-top: 6px;">
            {{ cms.catalogHeader.subtitle }}
          </p>
          <p id="catalog-result-count" class="catalog-result-meta" aria-live="polite">
            {{ resultRangeText }}
          </p>
        </div>

        <button
          v-if="activeFilterChips.length > 0"
          id="catalog-reset-all"
          type="button"
          class="btn-secondary"
          @click="resetAllFilters"
        >
          <StoreIcon name="refresh" :size="15" />
          <span>Reset Semua Filter ({{ activeFilterChips.length }})</span>
        </button>
      </header>

      <div class="catalog-control-bar">
        <div v-if="cms.catalogConfig.enableSearch" class="catalog-search-wrap">
          <StoreIcon name="search" :size="17" class="catalog-search-icon" />
          <label for="catalog-search" class="skip-link">Cari produk berdasarkan nama, bahan, atau SKU</label>
          <input
            id="catalog-search"
            :value="searchInput"
            type="search"
            class="input-field catalog-search-input"
            placeholder="Cari nama produk, material, atau SKU (mis. KL-TAS-01)..."
            @input="handleSearchInput(($event.target as HTMLInputElement).value)"
            @keydown.enter.prevent="commitQueryToUrl()"
          />
          <button
            v-if="searchInput.trim()"
            id="catalog-search-clear"
            type="button"
            class="catalog-search-clear-btn"
            aria-label="Hapus kata kunci pencarian"
            @click="clearSearch"
          >
            <StoreIcon name="close" :size="15" />
          </button>
        </div>

        <div class="catalog-control-actions">
          <button
            id="catalog-sidebar-toggle"
            type="button"
            class="btn-secondary desktop-only-filter-btn"
            :aria-expanded="desktopFiltersVisible ? 'true' : 'false'"
            aria-controls="desktop-filter-sidebar"
            @click="desktopFiltersVisible = !desktopFiltersVisible"
          >
            <StoreIcon name="sliders" :size="16" />
            <span>{{ desktopFiltersVisible ? 'Sembunyikan Filter' : 'Tampilkan Filter' }}</span>
          </button>

          <button
            ref="mobileTriggerRef"
            id="mobile-filter-trigger"
            type="button"
            class="btn-secondary mobile-only-filter-btn"
            aria-haspopup="dialog"
            :aria-expanded="mobileDrawerOpen ? 'true' : 'false'"
            aria-controls="mobile-filter-drawer"
            @click="openMobileDrawer"
          >
            <StoreIcon name="sliders" :size="16" />
            <span>Filter</span>
            <span v-if="activeFilterChips.length > 0" class="filter-trigger-badge">
              {{ activeFilterChips.length }}
            </span>
          </button>

          <div v-if="cms.catalogConfig.enableSort" class="catalog-select-wrap catalog-sort-wrap">
            <label for="catalog-sort" class="skip-link">Urutkan produk</label>
            <select
              id="catalog-sort"
              :value="sortOrder"
              class="select-field"
              @change="applyFilterUpdate(() => { sortOrder = ($event.target as HTMLSelectElement).value as SortOption })"
            >
              <option value="recommended">Rekomendasi Bengkel</option>
              <option value="newest">Terbaru</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
              <option value="discount">Diskon Terbesar</option>
            </select>
          </div>

          <div class="catalog-select-wrap">
            <label for="catalog-page-size" class="skip-link">Jumlah produk per halaman</label>
            <select
              id="catalog-page-size"
              :value="pageSize"
              class="select-field"
              @change="handlePageSizeChange"
            >
              <option :value="6">6 / halaman</option>
              <option :value="9">9 / halaman</option>
              <option :value="12">12 / halaman</option>
            </select>
          </div>
        </div>
      </div>

      <div v-if="activeFilterChips.length > 0" class="active-filters-strip" aria-label="Ringkasan filter aktif">
        <span style="font-size: 0.84rem; font-weight: 700; color: var(--text-muted);">Filter Aktif:</span>
        <button
          v-for="chip in activeFilterChips"
          :key="chip.key"
          type="button"
          class="active-filter-pill"
          @click="chip.clear"
        >
          <span>{{ chip.label }}</span>
          <StoreIcon name="close" :size="13" />
        </button>
      </div>

      <div
        class="catalog-layout-grid"
        :class="{ 'is-sidebar-collapsed': !desktopFiltersVisible }"
      >
        <aside
          v-show="desktopFiltersVisible"
          id="desktop-filter-sidebar"
          class="catalog-sidebar"
          aria-label="Filter Katalog Produk"
        >
          <CatalogFilterPanel
            id-prefix="desk"
            :categories="cms.categories"
            :active-category="activeCategory"
            :category-counts="categoryCounts"
            :total-matching-non-cat="totalMatchingNonCat"
            :min-price="minPriceInput"
            :max-price="maxPriceInput"
            :price-warning="priceWarning"
            :availability="availability"
            :availability-counts="availabilityCounts"
            :ready-only="readyOnly"
            :ready-count="readyCount"
            :discounted-only="discountedOnly"
            :discounted-count="discountedCount"
            :wishlist-only="wishlistOnly"
            :wishlist-count="wishlistCount"
            :variant-options="variantOptions"
            :selected-variant="selectedVariant"
            :show-price-filter="cms.catalogConfig.enablePriceFilter"
            :show-availability-filter="cms.catalogConfig.enableAvailabilityFilter"
            :show-variant-filter="cms.catalogConfig.enableVariantFilter"
            :show-wishlist-filter="cms.catalogConfig.enableWishlist"
            @update:active-category="val => applyFilterUpdate(() => { activeCategory = val; })"
            @update:min-price="val => applyFilterUpdate(() => { minPriceInput = val; })"
            @update:max-price="val => applyFilterUpdate(() => { maxPriceInput = val; })"
            @update:availability="val => applyFilterUpdate(() => { availability = val; })"
            @update:ready-only="val => applyFilterUpdate(() => { readyOnly = val; })"
            @update:discounted-only="val => applyFilterUpdate(() => { discountedOnly = val; })"
            @update:wishlist-only="val => applyFilterUpdate(() => { wishlistOnly = val; })"
            @update:selected-variant="val => applyFilterUpdate(() => { selectedVariant = val; })"
            @apply-price-preset="applyPricePreset"
          />
        </aside>

        <div class="catalog-results-pane">
          <div v-if="isOutOfRangePage" class="summary-box catalog-state-card">
            <StoreIcon name="info" :size="28" />
            <h2 class="store-sub-title">Halaman {{ currentPage }} di Luar Jangkauan</h2>
            <p class="body-copy" style="max-width: 48ch;">
              Pencarian saat ini menghasilkan {{ filteredProducts.length }} produk dalam {{ totalPages }} halaman.
            </p>
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              <button id="catalog-goto-first-page" type="button" class="btn-primary" @click="goToPage(1)">
                Kembali ke Halaman 1
              </button>
              <button type="button" class="btn-secondary" @click="goToPage(totalPages)">
                Buka Halaman {{ totalPages }}
              </button>
            </div>
          </div>

          <div v-else-if="paginatedProducts.length > 0">
            <div id="catalog-products-mount" class="product-grid catalog-product-grid">
              <ProductCard
                v-for="(prod, idx) in paginatedProducts"
                :key="prod.id"
                :product="prod"
                :eager-image="idx < 3"
              />
            </div>

            <nav class="catalog-pagination-bar" aria-label="Navigasi halaman katalog">
              <p class="body-copy" style="font-size: 0.84rem;">
                Halaman <strong>{{ currentPage }}</strong> dari <strong>{{ totalPages }}</strong>
                &bull; Menyaring {{ cms.products.length }} item katalog toko secara langsung.
              </p>

              <div v-if="totalPages > 1" class="pagination-controls" role="group" aria-label="Pemilih halaman">
                <button
                  id="catalog-page-prev"
                  type="button"
                  class="btn-secondary pagination-btn"
                  :disabled="currentPage <= 1"
                  aria-label="Halaman sebelumnya"
                  @click="goToPage(currentPage - 1)"
                >
                  <StoreIcon name="chevron-left" :size="15" />
                  <span>Sebelumnya</span>
                </button>

                <button
                  v-for="p in totalPages"
                  :key="`pg-${p}`"
                  type="button"
                  class="chip-btn pagination-num-btn"
                  :aria-current="currentPage === p ? 'page' : undefined"
                  :aria-label="`Halaman ${p}`"
                  @click="goToPage(p)"
                >
                  {{ p }}
                </button>

                <button
                  id="catalog-page-next"
                  type="button"
                  class="btn-secondary pagination-btn"
                  :disabled="currentPage >= totalPages"
                  aria-label="Halaman berikutnya"
                  @click="goToPage(currentPage + 1)"
                >
                  <span>Berikutnya</span>
                  <StoreIcon name="chevron-right" :size="15" />
                </button>
              </div>
            </nav>
          </div>

          <div v-else class="summary-box catalog-state-card">
            <StoreIcon name="search" :size="28" />
            <h2 class="store-sub-title">Tidak Ada Produk yang Cocok</h2>
            <p class="body-copy" style="max-width: 50ch;">
              {{
                priceWarning
                  ? priceWarning
                  : 'Coba ubah kata kunci pencarian, perluas rentang harga, atau hapus sebagian filter yang sedang aktif.'
              }}
            </p>
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              <button id="catalog-empty-reset" type="button" class="btn-primary" @click="resetAllFilters">
                Hapus Semua Filter
              </button>
              <button
                v-if="availability === 'out-of-stock' || readyOnly || discountedOnly"
                type="button"
                class="btn-secondary"
                @click="applyFilterUpdate(() => { availability = 'in-stock'; readyOnly = false; discountedOnly = false; })"
              >
                Tampilkan Stok Tersedia
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="mobileDrawerOpen"
      class="filter-drawer-backdrop"
      @click.self="closeMobileDrawer"
    >
      <aside
        id="mobile-filter-drawer"
        class="filter-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-filter-heading"
      >
        <div class="filter-drawer-head">
          <div>
            <span class="store-kicker">Penyaring Katalog</span>
            <h2 id="mobile-filter-heading" class="store-sub-title">Filter Produk</h2>
          </div>
          <button
            ref="mobileDrawerCloseRef"
            type="button"
            class="btn-icon"
            aria-label="Tutup panel filter"
            @click="closeMobileDrawer"
          >
            <StoreIcon name="close" :size="18" />
          </button>
        </div>

        <div class="filter-drawer-body">
          <CatalogFilterPanel
            id-prefix="mob"
            :categories="cms.categories"
            :active-category="activeCategory"
            :category-counts="categoryCounts"
            :total-matching-non-cat="totalMatchingNonCat"
            :min-price="minPriceInput"
            :max-price="maxPriceInput"
            :price-warning="priceWarning"
            :availability="availability"
            :availability-counts="availabilityCounts"
            :ready-only="readyOnly"
            :ready-count="readyCount"
            :discounted-only="discountedOnly"
            :discounted-count="discountedCount"
            :wishlist-only="wishlistOnly"
            :wishlist-count="wishlistCount"
            :variant-options="variantOptions"
            :selected-variant="selectedVariant"
            :show-price-filter="cms.catalogConfig.enablePriceFilter"
            :show-availability-filter="cms.catalogConfig.enableAvailabilityFilter"
            :show-variant-filter="cms.catalogConfig.enableVariantFilter"
            :show-wishlist-filter="cms.catalogConfig.enableWishlist"
            @update:active-category="val => applyFilterUpdate(() => { activeCategory = val; })"
            @update:min-price="val => applyFilterUpdate(() => { minPriceInput = val; })"
            @update:max-price="val => applyFilterUpdate(() => { maxPriceInput = val; })"
            @update:availability="val => applyFilterUpdate(() => { availability = val; })"
            @update:ready-only="val => applyFilterUpdate(() => { readyOnly = val; })"
            @update:discounted-only="val => applyFilterUpdate(() => { discountedOnly = val; })"
            @update:wishlist-only="val => applyFilterUpdate(() => { wishlistOnly = val; })"
            @update:selected-variant="val => applyFilterUpdate(() => { selectedVariant = val; })"
            @apply-price-preset="applyPricePreset"
          />
        </div>

        <div class="filter-drawer-footer">
          <button type="button" class="btn-secondary" @click="resetAllFilters">
            Reset Filter
          </button>
          <button
            id="mobile-filter-apply"
            type="button"
            class="btn-primary"
            style="flex: 1;"
            @click="closeMobileDrawer"
          >
            Tampilkan {{ filteredProducts.length }} Produk
          </button>
        </div>
      </aside>
    </div>
  </section>
</template>

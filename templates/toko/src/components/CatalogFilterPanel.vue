<script setup lang="ts">
import { computed } from 'vue';
import type { StoreCategoryId, StoreCategoryMeta, VariantFilterOption } from '../data/products';
import StoreIcon from './StoreIcon.vue';

export type AvailabilityFilter = 'all' | 'in-stock' | 'out-of-stock';

const props = withDefaults(
  defineProps<{
    idPrefix: string;
    categories: StoreCategoryMeta[];
    activeCategory: string;
    categoryCounts: Record<string, number>;
    totalMatchingNonCat: number;
    minPrice: string;
    maxPrice: string;
    priceWarning: string;
    availability: AvailabilityFilter;
    availabilityCounts: { all: number; inStock: number; outOfStock: number };
    readyOnly: boolean;
    readyCount: number;
    discountedOnly: boolean;
    discountedCount: number;
    wishlistOnly: boolean;
    wishlistCount: number;
    variantOptions: VariantFilterOption[];
    selectedVariant: string;
    showPriceFilter?: boolean;
    showAvailabilityFilter?: boolean;
    showVariantFilter?: boolean;
    showWishlistFilter?: boolean;
  }>(),
  {
    showPriceFilter: true,
    showAvailabilityFilter: true,
    showVariantFilter: true,
    showWishlistFilter: true
  }
);

const emit = defineEmits<{
  'update:activeCategory': [val: string];
  'update:minPrice': [val: string];
  'update:maxPrice': [val: string];
  'update:availability': [val: AvailabilityFilter];
  'update:readyOnly': [val: boolean];
  'update:discountedOnly': [val: boolean];
  'update:wishlistOnly': [val: boolean];
  'update:selectedVariant': [val: string];
  'apply-price-preset': [min: string, max: string];
}>();

const pricePresets = [
  { id: 'all', label: 'Semua Harga', min: '', max: '' },
  { id: 'under-200', label: '< Rp 200rb', min: '', max: '200000' },
  { id: '200-350', label: 'Rp 200rb - 350rb', min: '200000', max: '350000' },
  { id: 'over-350', label: '> Rp 350rb', min: '350000', max: '' }
];

const activePresetId = computed(() => {
  const match = pricePresets.find(
    p => p.min === props.minPrice.trim() && p.max === props.maxPrice.trim()
  );
  return match ? match.id : '';
});

function categoryCountLabel(id: StoreCategoryId): number {
  return props.categoryCounts[id] ?? 0;
}
</script>

<template>
  <div class="catalog-filter-groups">
    <section class="filter-group-block" :aria-labelledby="`${idPrefix}-cat-heading`">
      <h2 :id="`${idPrefix}-cat-heading`" class="filter-group-heading">Kategori Produk</h2>
      <div class="filter-option-list" role="radiogroup" :aria-labelledby="`${idPrefix}-cat-heading`">
        <button
          type="button"
          class="filter-option-row"
          :aria-pressed="activeCategory === 'all' ? 'true' : 'false'"
          @click="emit('update:activeCategory', 'all')"
        >
          <span>Semua Kategori</span>
          <span class="filter-count-pill">{{ totalMatchingNonCat }}</span>
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          class="filter-option-row"
          :aria-pressed="activeCategory === cat.id ? 'true' : 'false'"
          @click="emit('update:activeCategory', cat.id)"
        >
          <span>{{ cat.title }}</span>
          <span class="filter-count-pill">{{ categoryCountLabel(cat.id) }}</span>
        </button>
      </div>
    </section>

    <section v-if="showPriceFilter" class="filter-group-block" :aria-labelledby="`${idPrefix}-price-heading`">
      <h2 :id="`${idPrefix}-price-heading`" class="filter-group-heading">Rentang Harga (Rp)</h2>
      <div class="filter-price-inputs">
        <div>
          <label :for="`${idPrefix}-min-price`" class="skip-link">Harga Minimum</label>
          <input
            :id="`${idPrefix}-min-price`"
            :value="minPrice"
            type="number"
            min="0"
            step="10000"
            inputmode="numeric"
            class="input-field filter-price-input"
            placeholder="Rp Min"
            @input="emit('update:minPrice', ($event.target as HTMLInputElement).value)"
          />
        </div>
        <span class="filter-price-sep" aria-hidden="true">-</span>
        <div>
          <label :for="`${idPrefix}-max-price`" class="skip-link">Harga Maksimum</label>
          <input
            :id="`${idPrefix}-max-price`"
            :value="maxPrice"
            type="number"
            min="0"
            step="10000"
            inputmode="numeric"
            class="input-field filter-price-input"
            placeholder="Rp Maks"
            @input="emit('update:maxPrice', ($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>

      <p v-if="priceWarning" class="field-error-text" role="alert" style="margin-top: 6px;">
        {{ priceWarning }}
      </p>

      <div class="filter-preset-pills">
        <button
          v-for="preset in pricePresets"
          :key="preset.id"
          type="button"
          class="chip-btn filter-chip-sm"
          :aria-pressed="activePresetId === preset.id ? 'true' : 'false'"
          @click="emit('apply-price-preset', preset.min, preset.max)"
        >
          {{ preset.label }}
        </button>
      </div>
    </section>

    <section v-if="showAvailabilityFilter" class="filter-group-block" :aria-labelledby="`${idPrefix}-avail-heading`">
      <h2 :id="`${idPrefix}-avail-heading`" class="filter-group-heading">Ketersediaan &amp; Kirim</h2>
      <div class="filter-option-list">
        <button
          type="button"
          class="filter-option-row"
          :aria-pressed="availability === 'all' ? 'true' : 'false'"
          @click="emit('update:availability', 'all')"
        >
          <span>Semua Ketersediaan</span>
          <span class="filter-count-pill">{{ availabilityCounts.all }}</span>
        </button>
        <button
          type="button"
          class="filter-option-row"
          :aria-pressed="availability === 'in-stock' ? 'true' : 'false'"
          @click="emit('update:availability', 'in-stock')"
        >
          <span>Stok Tersedia</span>
          <span class="filter-count-pill">{{ availabilityCounts.inStock }}</span>
        </button>
        <button
          type="button"
          class="filter-option-row"
          :aria-pressed="availability === 'out-of-stock' ? 'true' : 'false'"
          @click="emit('update:availability', 'out-of-stock')"
        >
          <span>Habis / Tunggu Batch</span>
          <span class="filter-count-pill">{{ availabilityCounts.outOfStock }}</span>
        </button>
      </div>

      <div class="filter-checkbox-stack">
        <label class="filter-check-row">
          <input
            :checked="readyOnly"
            type="checkbox"
            @change="emit('update:readyOnly', ($event.target as HTMLInputElement).checked)"
          />
          <span>Siap Kirim Hari Sama</span>
          <span class="filter-count-pill">{{ readyCount }}</span>
        </label>

        <label class="filter-check-row">
          <input
            :checked="discountedOnly"
            type="checkbox"
            @change="emit('update:discountedOnly', ($event.target as HTMLInputElement).checked)"
          />
          <span>Produk Diskon</span>
          <span class="filter-count-pill">{{ discountedCount }}</span>
        </label>

        <label v-if="showWishlistFilter" class="filter-check-row">
          <input
            :checked="wishlistOnly"
            type="checkbox"
            @change="emit('update:wishlistOnly', ($event.target as HTMLInputElement).checked)"
          />
          <span style="display: inline-flex; align-items: center; gap: 5px;">
            <StoreIcon name="heart" :size="13" />
            <span>Favorit Saya</span>
          </span>
          <span class="filter-count-pill">{{ wishlistCount }}</span>
        </label>
      </div>
    </section>

    <section
      v-if="showVariantFilter && variantOptions.length > 0"
      class="filter-group-block"
      :aria-labelledby="`${idPrefix}-variant-heading`"
    >
      <h2 :id="`${idPrefix}-variant-heading`" class="filter-group-heading">Varian &amp; Ukuran</h2>
      <div class="filter-preset-pills">
        <button
          v-for="vopt in variantOptions"
          :key="vopt.token"
          type="button"
          class="chip-btn filter-chip-sm"
          :aria-pressed="selectedVariant === vopt.token ? 'true' : 'false'"
          @click="emit('update:selectedVariant', selectedVariant === vopt.token ? '' : vopt.token)"
        >
          {{ vopt.label }} ({{ vopt.count }})
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import {
  formatRupiah,
  getDiscountPercent,
  getProductInStockVariants,
  getProductSecondaryImage,
  getProductTotalStock,
  isProductReadyToShip,
  requiresExplicitVariantSelection,
  type ProductItem,
  type ProductVariantOption
} from '../data/products';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import StoreIcon from './StoreIcon.vue';

const props = withDefaults(
  defineProps<{
    product: ProductItem;
    eagerImage?: boolean;
  }>(),
  {
    eagerImage: false
  }
);

const cart = useCartStore();
const cms = useStoreCmsStore();

const addedJustNow = ref(false);
const selectedVariantId = ref<string | null>(null);
const variantPickerOpen = ref(false);
const needsVariantNotice = ref(false);
const firstVariantBtnRef = ref<HTMLButtonElement[] | null>(null);
const quickAddBtnRef = ref<HTMLButtonElement | null>(null);

const inStockVariants = computed(() => getProductInStockVariants(props.product));
const mustChooseVariant = computed(() => requiresExplicitVariantSelection(props.product));
const totalStock = computed(() => getProductTotalStock(props.product));
const readyToShip = computed(() => isProductReadyToShip(props.product));
const secondaryImage = computed(() => getProductSecondaryImage(props.product));

const activeVariant = computed<ProductVariantOption | null>(() => {
  if (!selectedVariantId.value) return null;
  return props.product.variants.find(v => v.id === selectedVariantId.value) || null;
});

const displayPrice = computed(() =>
  Math.max(0, props.product.price + (activeVariant.value?.priceDelta || 0))
);
const discount = computed(() => getDiscountPercent(displayPrice.value, props.product.originalPrice));

const primaryImage = computed(() => activeVariant.value?.imageUrl || props.product.imageUrl);
const showHoverImage = computed(() => !activeVariant.value && Boolean(secondaryImage.value));
const swatchVariants = computed(() => props.product.variants.filter(v => v.colorHex).slice(0, 4));
const nonSwatchSummary = computed(() => {
  if (swatchVariants.value.length > 0 || props.product.variants.length <= 1) return '';
  const labels = props.product.variants.map(v => v.label.replace(/\s*\([^)]*\)/g, '').trim());
  return `${props.product.variants.length} varian: ${labels.slice(0, 3).join(', ')}`;
});
const wishlisted = computed(() => cart.isWishlisted(props.product.id));

const availabilityText = computed(() => {
  if (totalStock.value <= 0) return 'Stok Habis';
  if (!readyToShip.value) return props.product.leadTimeNote || 'Batch Pre-Order';
  if (totalStock.value <= 5) return `Sisa ${totalStock.value} • Siap Kirim`;
  return `Siap Kirim • ${props.product.variants.length} varian`;
});

function selectVariant(v: ProductVariantOption) {
  if (v.stock <= 0) return;
  selectedVariantId.value = v.id;
  needsVariantNotice.value = false;
}

function addSelectedToCart(variantToAdd: ProductVariantOption) {
  const ok = cart.addToCart(props.product.id, variantToAdd.id, 1, false);
  if (ok) {
    addedJustNow.value = true;
    variantPickerOpen.value = false;
    needsVariantNotice.value = false;
    window.setTimeout(() => {
      addedJustNow.value = false;
    }, 1300);
  }
}

async function handleQuickAdd() {
  if (totalStock.value <= 0) return;

  if (!mustChooseVariant.value) {
    const single = inStockVariants.value[0];
    if (single) addSelectedToCart(single);
    return;
  }

  if (activeVariant.value && activeVariant.value.stock > 0) {
    addSelectedToCart(activeVariant.value);
    return;
  }

  variantPickerOpen.value = true;
  needsVariantNotice.value = true;
  await nextTick();
  firstVariantBtnRef.value?.find(btn => !btn.disabled)?.focus();
}

function confirmVariantAndAdd(v: ProductVariantOption) {
  selectVariant(v);
  addSelectedToCart(v);
}

function closeVariantPicker() {
  if (!variantPickerOpen.value) return;
  variantPickerOpen.value = false;
  needsVariantNotice.value = false;
  void nextTick().then(() => quickAddBtnRef.value?.focus());
}

function handleToggleWishlist() {
  cart.toggleWishlist(props.product.id, props.product.name);
}
</script>

<template>
  <article
    class="product-card fade-in-up"
    :class="{ 'is-out-of-stock': totalStock <= 0 }"
    @keydown.escape="closeVariantPicker"
  >
    <div class="product-thumb-wrapper">
      <RouterLink
        :to="`/product/${product.slug}/`"
        class="product-thumb-link"
        :aria-label="`Lihat detail ${product.name}`"
      >
        <div class="product-thumb" :class="{ 'has-hover-swap': showHoverImage }">
          <img
            :src="primaryImage"
            :alt="product.imageAlt"
            width="960"
            height="720"
            class="product-img-primary"
            :loading="eagerImage ? 'eager' : 'lazy'"
          />
          <img
            v-if="showHoverImage && secondaryImage"
            :src="secondaryImage"
            alt=""
            width="960"
            height="720"
            class="product-img-secondary"
            loading="lazy"
            aria-hidden="true"
          />
          <div class="product-thumb-badges">
            <span class="sku-pill" :class="{ 'sku-pill-out': totalStock <= 0 }">
              {{ totalStock <= 0 ? 'Stok Habis' : product.badgeLabel || product.categoryLabel }}
            </span>
            <span v-if="discount > 0" class="discount-badge">Hemat {{ discount }}%</span>
          </div>
        </div>
      </RouterLink>

      <button
        v-if="cms.catalogConfig.enableWishlist"
        type="button"
        class="card-wishlist-btn"
        :aria-pressed="wishlisted ? 'true' : 'false'"
        :aria-label="wishlisted ? `Hapus ${product.name} dari favorit` : `Simpan ${product.name} ke favorit`"
        @click="handleToggleWishlist"
      >
        <StoreIcon :name="wishlisted ? 'heart-filled' : 'heart'" :size="17" />
      </button>
    </div>

    <div class="product-body">
      <div class="product-meta-row">
        <span class="sku-code">{{ product.sku }}</span>
        <span
          class="variant-count"
          :style="
            totalStock <= 0
              ? 'color: var(--danger);'
              : !readyToShip || totalStock <= 5
                ? 'color: var(--warning);'
                : ''
          "
        >
          {{ availabilityText }}
        </span>
      </div>

      <h3 class="product-title">
        <RouterLink :to="`/product/${product.slug}/`" class="product-title-link">
          {{ product.name }}
        </RouterLink>
      </h3>

      <p class="body-copy product-summary-clamp">{{ product.summary }}</p>

      <div
        v-if="swatchVariants.length > 0"
        class="product-swatch-preview"
        role="group"
        aria-label="Pilih pratinjau varian"
      >
        <button
          v-for="sw in swatchVariants"
          :key="sw.id"
          type="button"
          class="swatch-dot-btn"
          :class="{ 'is-selected': activeVariant?.id === sw.id }"
          :style="{ backgroundColor: sw.colorHex }"
          :title="`${sw.label}${sw.stock <= 0 ? ' (Habis)' : ''}`"
          :aria-label="`Pilih varian ${sw.label}`"
          :aria-pressed="activeVariant?.id === sw.id ? 'true' : 'false'"
          :disabled="sw.stock <= 0"
          @click="selectVariant(sw)"
        ></button>
        <span v-if="activeVariant" class="swatch-selected-label">{{ activeVariant.label }}</span>
      </div>
      <div v-else-if="nonSwatchSummary" class="product-swatch-preview">
        <span class="variant-hint-text">{{ nonSwatchSummary }}</span>
      </div>

      <div
        v-if="variantPickerOpen && mustChooseVariant"
        class="card-variant-picker"
        data-variant-picker
        role="region"
        :aria-label="`Pilih varian ${product.name}`"
      >
        <div class="card-variant-picker-head">
          <span :style="needsVariantNotice ? 'color: var(--accent-text); font-weight: 700;' : ''">
            Pilih varian sebelum tambah ke keranjang:
          </span>
          <button
            type="button"
            class="card-variant-close"
            aria-label="Tutup pemilih varian"
            @click="closeVariantPicker"
          >
            <StoreIcon name="close" :size="14" />
          </button>
        </div>
        <div class="card-variant-options">
          <button
            v-for="v in product.variants"
            :key="v.id"
            ref="firstVariantBtnRef"
            type="button"
            class="card-variant-chip"
            :aria-pressed="activeVariant?.id === v.id ? 'true' : 'false'"
            :disabled="v.stock <= 0"
            @click="confirmVariantAndAdd(v)"
          >
            <span v-if="v.colorHex" class="variant-swatch" :style="{ backgroundColor: v.colorHex }"></span>
            <span>{{ v.label }}</span>
          </button>
        </div>
      </div>

      <div class="price-row">
        <span class="price-current">{{ formatRupiah(displayPrice) }}</span>
        <span v-if="product.originalPrice && product.originalPrice > displayPrice" class="price-strike">
          {{ formatRupiah(product.originalPrice) }}
        </span>
      </div>

      <div class="card-actions">
        <RouterLink :to="`/product/${product.slug}/`" class="btn-secondary" style="flex: 1;">
          Detail
        </RouterLink>
        <button
          ref="quickAddBtnRef"
          type="button"
          class="btn-primary"
          data-add-cart
          style="flex: 1.15;"
          :disabled="totalStock <= 0"
          @click="handleQuickAdd"
        >
          <StoreIcon :name="addedJustNow ? 'check' : 'bag'" :size="15" />
          <span v-if="totalStock <= 0">Habis</span>
          <span v-else-if="addedJustNow">Masuk Keranjang</span>
          <span v-else-if="mustChooseVariant && !activeVariant">Pilih Varian</span>
          <span v-else>Tambah</span>
        </button>
      </div>
    </div>
  </article>
</template>

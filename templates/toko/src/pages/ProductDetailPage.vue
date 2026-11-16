<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { formatRupiah, getDiscountPercent, type ProductItem } from '../data/products';
import { calculateShippingFee, DEFAULT_BUSINESS_INFO, SHIPPING_ZONES } from '../data/storefront';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import ProductCard from '../components/ProductCard.vue';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';
import StoreIcon from '../components/StoreIcon.vue';

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const cms = useStoreCmsStore();

const requestedKey = computed(() =>
  String(route.params.slug || route.query.item || '').trim()
);

const product = computed(() => {
  const key = requestedKey.value;
  if (!key) return cms.products[0];
  return cms.products.find(
    p => p.id.toLowerCase() === key.toLowerCase() || p.slug.toLowerCase() === key.toLowerCase()
  );
});

const selectedVariantId = ref(product.value?.variants[0]?.id || '');
const activeImageIdx = ref(0);
const quantity = ref(1);
const addedFeedback = ref(false);
const activeTab = ref<'details' | 'care' | 'shipping'>('details');
const isLightboxOpen = ref(false);
const estimatorZoneId = ref<string>('jawa');
const openFaqIdx = ref<number | null>(0);

const selectedVariant = computed(() => {
  if (!product.value) return undefined;
  return (
    product.value.variants.find(v => v.id === selectedVariantId.value) ||
    product.value.variants[0]
  );
});

watch(
  product,
  nextProd => {
    if (!nextProd) return;
    selectedVariantId.value = nextProd.variants[0]?.id || '';
    activeImageIdx.value = 0;
    quantity.value = 1;
    activeTab.value = 'details';
    openFaqIdx.value = 0;
    cart.recordViewedProduct(nextProd.id);
  },
  { immediate: true }
);

function selectVariant(variantId: string) {
  selectedVariantId.value = variantId;
  const variant = product.value?.variants.find(v => v.id === variantId);
  if (variant?.imageUrl && product.value) {
    const matchIdx = product.value.gallery.findIndex(g => g.url === variant.imageUrl);
    if (matchIdx >= 0) {
      activeImageIdx.value = matchIdx;
    }
  }
  if (variant && quantity.value > Math.max(1, variant.stock)) {
    quantity.value = Math.max(1, variant.stock);
  }
}

const galleryItems = computed(() => {
  if (!product.value) return [];
  if (product.value.gallery.length > 0) return product.value.gallery;
  return [
    {
      url: product.value.imageUrl,
      alt: product.value.imageAlt,
      caption: product.value.name
    }
  ];
});

const activeGalleryItem = computed(() => {
  return galleryItems.value[activeImageIdx.value] || galleryItems.value[0] || null;
});

function stepGallery(delta: number) {
  const total = galleryItems.value.length;
  if (total <= 1) return;
  activeImageIdx.value = (activeImageIdx.value + delta + total) % total;
}

const effectivePrice = computed(() => {
  if (!product.value) return 0;
  return Math.max(0, product.value.price + (selectedVariant.value?.priceDelta || 0));
});

const discount = computed(() =>
  product.value ? getDiscountPercent(effectivePrice.value, product.value.originalPrice) : 0
);

const maxQty = computed(() => Math.max(1, Math.min(99, selectedVariant.value?.stock || 1)));
const isOutOfStock = computed(() => !selectedVariant.value || selectedVariant.value.stock <= 0);

const itemShippingEstimate = computed(() => {
  const weight = (product.value?.weightGrams || 500) * Math.max(1, quantity.value);
  const subtotal = effectivePrice.value * Math.max(1, quantity.value);
  return calculateShippingFee(
    estimatorZoneId.value,
    weight,
    subtotal,
    DEFAULT_BUSINESS_INFO.freeShippingThreshold
  );
});

const craftDetailPhoto = computed(() => {
  if (!product.value) return null;
  const list = galleryItems.value;
  return list[list.length - 1] || list[0] || null;
});

const relatedProducts = computed(() => {
  if (!product.value) return [];
  const hasStock = (p: ProductItem) => p.variants.some(v => v.stock > 0);
  const sameCatInStock = cms.products.filter(
    p => p.id !== product.value?.id && p.category === product.value?.category && hasStock(p)
  );
  const othersInStock = cms.products.filter(
    p => p.id !== product.value?.id && p.category !== product.value?.category && hasStock(p)
  );
  const sameCatFallback = cms.products.filter(
    p => p.id !== product.value?.id && p.category === product.value?.category && !hasStock(p)
  );
  return [...sameCatInStock, ...othersInStock, ...sameCatFallback].slice(0, 3);
});

const recentlyViewedProducts = computed<ProductItem[]>(() => {
  const currentId = product.value?.id;
  return cart.recentlyViewedIds
    .filter(id => id !== currentId)
    .map(id => cms.products.find(p => p.id === id))
    .filter((p): p is ProductItem => Boolean(p))
    .slice(0, 3);
});

function handleAdd() {
  if (!product.value || !selectedVariant.value || isOutOfStock.value) return;
  const ok = cart.addToCart(product.value.id, selectedVariant.value.id, quantity.value, false);
  if (ok) {
    addedFeedback.value = true;
    window.setTimeout(() => {
      addedFeedback.value = false;
    }, 1400);
  }
}

function handleDirectBuy() {
  if (!product.value || !selectedVariant.value || isOutOfStock.value) return;
  const ok = cart.addToCart(product.value.id, selectedVariant.value.id, quantity.value, false);
  if (ok) {
    void router.push('/checkout/');
  }
}

function toggleFaq(idx: number) {
  openFaqIdx.value = openFaqIdx.value === idx ? null : idx;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isLightboxOpen.value) {
    isLightboxOpen.value = false;
  } else if (isLightboxOpen.value && e.key === 'ArrowRight') {
    stepGallery(1);
  } else if (isLightboxOpen.value && e.key === 'ArrowLeft') {
    stepGallery(-1);
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <section class="section-block" style="padding-top: 32px;" data-cms-id="section_product_detail">
    <div class="container">
      <div v-if="!product" class="summary-box" style="max-width: 600px; margin: 0 auto; text-align: center; display: grid; gap: 14px; justify-items: center;">
        <span class="store-kicker">Produk Tidak Ditemukan</span>
        <h1 class="store-section-title">Produk Tidak Tersedia</h1>
        <p class="body-copy">
          Maaf, item dengan kode "{{ requestedKey }}" tidak ada dalam katalog aktif kami.
        </p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <RouterLink to="/catalog/" class="btn-primary">Lihat Katalog Produk</RouterLink>
          <RouterLink to="/" class="btn-secondary">Kembali ke Beranda</RouterLink>
        </div>
      </div>

      <template v-else>
        <BreadcrumbsNav
          :items="[
            { label: 'Beranda', to: '/' },
            { label: 'Katalog', to: cart.lastCatalogRoute || '/catalog/' },
            { label: product.categoryLabel, to: `/category/${product.category}/` },
            { label: product.name }
          ]"
        />

        <div id="product-detail-mount" class="detail-layout-grid">
          <div class="detail-gallery-col">
            <figure class="detail-gallery-frame detail-gallery-stage">
              <img
                v-if="activeGalleryItem"
                :src="activeGalleryItem.url"
                :alt="activeGalleryItem.alt"
                width="960"
                height="720"
                loading="eager"
                class="detail-main-photo"
                @click="isLightboxOpen = true"
              />

              <span v-if="galleryItems.length > 1" class="gallery-index-pill">
                {{ activeImageIdx + 1 }} / {{ galleryItems.length }}
              </span>

              <button
                type="button"
                class="btn-icon gallery-zoom-btn"
                aria-label="Perbesar foto produk"
                @click="isLightboxOpen = true"
              >
                <StoreIcon name="zoom" :size="17" />
              </button>

              <template v-if="galleryItems.length > 1">
                <button
                  type="button"
                  class="btn-icon gallery-nav-btn gallery-nav-prev"
                  aria-label="Foto produk sebelumnya"
                  @click="stepGallery(-1)"
                >
                  <StoreIcon name="chevron-left" :size="18" />
                </button>
                <button
                  type="button"
                  class="btn-icon gallery-nav-btn gallery-nav-next"
                  aria-label="Foto produk berikutnya"
                  @click="stepGallery(1)"
                >
                  <StoreIcon name="chevron-right" :size="18" />
                </button>
              </template>

              <figcaption class="detail-gallery-caption">
                <span>{{ activeGalleryItem?.caption || product.name }}</span>
                <span class="spec-mono">
                  {{ product.sku }}-{{ selectedVariant?.skuSuffix || 'STD' }}
                </span>
              </figcaption>
            </figure>

            <div v-if="galleryItems.length > 1" class="detail-thumbs-row" role="group" aria-label="Galeri sudut foto">
              <button
                v-for="(img, idx) in galleryItems"
                :key="img.url + idx"
                type="button"
                class="detail-thumb-btn"
                :aria-current="activeImageIdx === idx ? 'true' : 'false'"
                :aria-label="`Lihat foto ${idx + 1}: ${img.caption}`"
                @click="activeImageIdx = idx"
              >
                <img :src="img.url" :alt="img.alt" width="240" height="180" loading="lazy" />
              </button>
            </div>
          </div>

          <div class="summary-box detail-buy-box">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="store-kicker">{{ product.categoryLabel }}</span>
              <span
                v-if="selectedVariant"
                class="stock-pill"
                :class="
                  selectedVariant.stock <= 0
                    ? 'stock-pill-out'
                    : selectedVariant.stock <= 4
                      ? 'stock-pill-low'
                      : 'stock-pill-in'
                "
              >
                <StoreIcon :name="selectedVariant.stock > 0 ? 'check' : 'alert'" :size="14" />
                <span v-if="selectedVariant.stock <= 0">Stok Habis</span>
                <span v-else-if="selectedVariant.stock <= 4">Stok Tersisa {{ selectedVariant.stock }} Unit</span>
                <span v-else>Tersedia {{ selectedVariant.stock }} Unit</span>
              </span>
            </div>

            <h1 class="store-section-title" style="margin-top: 8px;">{{ product.name }}</h1>

            <div class="price-row" style="margin: 12px 0;">
              <span class="price-current" style="font-size: 1.65rem;">{{ formatRupiah(effectivePrice) }}</span>
              <span v-if="product.originalPrice && product.originalPrice > effectivePrice" class="price-strike">
                {{ formatRupiah(product.originalPrice) }}
              </span>
              <span v-if="discount > 0" class="discount-badge">Hemat {{ discount }}%</span>
            </div>

            <p class="lead-copy">{{ product.summary }}</p>

            <div class="detail-origin-strip">
              <span><strong>Produksi:</strong> {{ product.originWorkshop }}</span>
              <span class="price-tabular"><strong>Berat:</strong> {{ product.weightGrams }}g</span>
            </div>

            <div style="margin-top: 16px;">
              <p class="field-label" style="margin-bottom: 6px;">
                Varian Terpilih: <strong>{{ selectedVariant?.label }}</strong>
              </p>
              <div id="detail-variants" class="variant-row">
                <button
                  v-for="v in product.variants"
                  :key="v.id"
                  type="button"
                  class="variant-btn"
                  :aria-pressed="selectedVariant?.id === v.id ? 'true' : 'false'"
                  :disabled="v.stock <= 0"
                  @click="selectVariant(v.id)"
                >
                  <span v-if="v.colorHex" class="variant-swatch" :style="{ backgroundColor: v.colorHex }"></span>
                  <span>{{ v.label }}</span>
                </button>
              </div>
            </div>

            <div class="detail-actions-stack">
              <div class="detail-actions-primary-row">
                <div class="qty-control">
                  <button
                    type="button"
                    id="detail-qty-minus"
                    class="qty-btn"
                    :disabled="quantity <= 1 || isOutOfStock"
                    aria-label="Kurangi jumlah"
                    @click="quantity = Math.max(1, quantity - 1)"
                  >
                    <StoreIcon name="minus" :size="15" />
                  </button>
                  <span id="detail-qty-val" class="qty-val">{{ quantity }}</span>
                  <button
                    type="button"
                    id="detail-qty-plus"
                    class="qty-btn"
                    :disabled="quantity >= maxQty || isOutOfStock"
                    aria-label="Tambah jumlah"
                    @click="quantity = Math.min(maxQty, quantity + 1)"
                  >
                    <StoreIcon name="plus" :size="15" />
                  </button>
                </div>

                <button
                  type="button"
                  id="detail-add-cart"
                  class="btn-primary"
                  style="flex: 1; min-width: 165px;"
                  :disabled="isOutOfStock"
                  @click="handleAdd"
                >
                  <StoreIcon :name="addedFeedback ? 'check' : 'bag'" :size="16" />
                  <span>{{ isOutOfStock ? 'Stok Habis' : addedFeedback ? 'Masuk Keranjang' : 'Tambah ke Keranjang' }}</span>
                </button>
              </div>

              <button
                type="button"
                class="btn-secondary"
                style="width: 100%;"
                :disabled="isOutOfStock"
                @click="handleDirectBuy"
              >
                Beli Langsung Sekarang
              </button>
            </div>

            <div class="detail-shipping-estimator">
              <div class="detail-shipping-head">
                <span style="display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 0.84rem;">
                  <StoreIcon name="truck" :size="16" />
                  <span>Estimasi Pengiriman ({{ quantity }} unit | {{ itemShippingEstimate.billableKg }} kg)</span>
                </span>
                <strong class="price-tabular" style="font-size: 0.88rem; color: var(--accent-text);">
                  {{ itemShippingEstimate.isFreeShipping ? 'Gratis Ongkir Jawa' : formatRupiah(itemShippingEstimate.fee) }}
                </strong>
              </div>
              <div class="detail-shipping-row">
                <label for="detail-zone-select" class="skip-link">Pilih zona pengiriman</label>
                <select id="detail-zone-select" v-model="estimatorZoneId" class="select-field detail-zone-select">
                  <option v-for="z in SHIPPING_ZONES" :key="z.id" :value="z.id">
                    {{ z.label }} ({{ z.etaDays }})
                  </option>
                </select>
                <span class="body-copy" style="font-size: 0.78rem;">
                  Kirim dari Bandung hari kerja sebelum 15.00 WIB.
                </span>
              </div>
            </div>

            <div class="detail-tabs-nav" role="tablist" aria-label="Informasi Teknis Produk">
              <button
                type="button"
                role="tab"
                class="detail-tab-btn"
                :aria-selected="activeTab === 'details' ? 'true' : 'false'"
                @click="activeTab = 'details'"
              >
                Deskripsi &amp; Dimensi
              </button>
              <button
                type="button"
                role="tab"
                class="detail-tab-btn"
                :aria-selected="activeTab === 'care' ? 'true' : 'false'"
                @click="activeTab = 'care'"
              >
                Material &amp; Perawatan
              </button>
              <button
                type="button"
                role="tab"
                class="detail-tab-btn"
                :aria-selected="activeTab === 'shipping' ? 'true' : 'false'"
                @click="activeTab = 'shipping'"
              >
                Pengiriman &amp; Garansi
              </button>
            </div>

            <div v-if="activeTab === 'details'" class="detail-tab-panel" role="tabpanel">
              <p>{{ product.details }}</p>
              <div class="spotlight-spec-table">
                <div class="spotlight-spec-row">
                  <span>Dimensi</span>
                  <strong>{{ product.dimensions }}</strong>
                </div>
                <div class="spotlight-spec-row">
                  <span>Berat Kemas</span>
                  <strong class="price-tabular">{{ product.weightGrams }} gram</strong>
                </div>
                <div class="spotlight-spec-row">
                  <span>Asal Produksi</span>
                  <strong>{{ product.originWorkshop }}</strong>
                </div>
              </div>
            </div>

            <div v-else-if="activeTab === 'care'" class="detail-tab-panel" role="tabpanel">
              <p><strong>Komposisi Material:</strong> {{ product.materialSpec }}</p>
              <p><strong>Panduan Perawatan:</strong> {{ product.careNote }}</p>
            </div>

            <div v-else class="detail-tab-panel" role="tabpanel">
              <p>
                Pesanan yang dikonfirmasi sebelum pukul 15.00 WIB pada hari kerja akan dikemas dan diserahkan ke kurir pada hari yang sama dari Bandung.
              </p>
              <p>
                Berlaku garansi penukaran varian dalam 7 hari kalender sejak barang diterima.
                <RouterLink to="/shipping-policy/" style="color: var(--accent-text); font-weight: 600;">Lihat tarif pengiriman</RouterLink>
                atau
                <RouterLink to="/return-policy/" style="color: var(--accent-text); font-weight: 600;">syarat pengembalian</RouterLink>.
              </p>
            </div>
          </div>
        </div>

        <!-- Product Story & Material Craftsmanship Section -->
        <div
          v-if="product.craftStory || (product.craftHighlights && product.craftHighlights.length > 0)"
          class="detail-story-band"
          data-cms-id="section_product_craft"
        >
          <div class="detail-story-copy">
            <span class="store-kicker">Material &amp; Pengerjaan Bengkel</span>
            <h2 class="store-section-title" style="margin-top: 6px;">Dikerjakan untuk Ketahanan Harian</h2>
            <p class="lead-copy" style="margin-top: 10px;">
              {{ product.craftStory || product.details }}
            </p>
            <div v-if="product.craftHighlights && product.craftHighlights.length > 0" class="detail-craft-list">
              <article v-for="(item, idx) in product.craftHighlights" :key="idx" class="detail-craft-item">
                <span class="spec-mono detail-craft-num">0{{ idx + 1 }}</span>
                <div>
                  <strong style="display: block; color: var(--text-primary); font-size: 0.94rem;">{{ item.label }}</strong>
                  <p class="body-copy" style="margin-top: 3px;">{{ item.detail }}</p>
                </div>
              </article>
            </div>
          </div>

          <figure v-if="craftDetailPhoto" class="lookbook-frame" style="margin: 0;">
            <div class="lookbook-media" style="aspect-ratio: 4 / 3;">
              <img :src="craftDetailPhoto.url" :alt="craftDetailPhoto.alt" width="960" height="720" loading="lazy" />
            </div>
            <figcaption class="lookbook-caption">
              <span>{{ product.originWorkshop }}</span>
              <span>{{ craftDetailPhoto.caption }}</span>
            </figcaption>
          </figure>
        </div>

        <!-- FAQ & Sample Usage Notes -->
        <div
          v-if="(product.faqs && product.faqs.length > 0) || (product.sampleReviews && product.sampleReviews.length > 0)"
          class="detail-faq-reviews-grid"
        >
          <div v-if="product.faqs && product.faqs.length > 0" class="summary-box" style="display: grid; gap: 14px; align-content: start;">
            <div>
              <span class="store-kicker">Tanya Jawab Produk</span>
              <h2 class="store-sub-title" style="margin-top: 4px;">Pertanyaan yang Sering Diajukan</h2>
            </div>

            <div class="faq-accordion-list">
              <div v-for="(faq, fIdx) in product.faqs" :key="faq.q" class="faq-accordion-item">
                <button
                  type="button"
                  class="faq-trigger-btn"
                  :aria-expanded="openFaqIdx === fIdx ? 'true' : 'false'"
                  @click="toggleFaq(fIdx)"
                >
                  <span>{{ faq.q }}</span>
                  <StoreIcon :name="openFaqIdx === fIdx ? 'minus' : 'plus'" :size="16" />
                </button>
                <div v-if="openFaqIdx === fIdx" class="faq-answer-panel">
                  <p class="body-copy">{{ faq.a }}</p>
                </div>
              </div>
            </div>
          </div>

          <div v-if="product.sampleReviews && product.sampleReviews.length > 0" class="summary-box" style="display: grid; gap: 14px; align-content: start;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap;">
              <div>
                <span class="store-kicker">Data Sampel Katalog</span>
                <h2 class="store-sub-title" style="margin-top: 4px;">Catatan Uji Pemakaian</h2>
              </div>
              <span class="sample-disclaimer-badge">Konten Sampel</span>
            </div>

            <p class="sample-disclaimer-note">
              Catatan di bawah adalah data sampel ilustratif bawaan template untuk menunjukkan format ulasan penggunaan, bukan klaim testimoni terverifikasi dari transaksi pembeli.
            </p>

            <div style="display: grid; gap: 12px;">
              <article v-for="rev in product.sampleReviews" :key="rev.id" class="sample-review-card">
                <div style="display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                  <strong style="font-size: 0.9rem; color: var(--text-primary);">{{ rev.authorLabel }}</strong>
                  <span class="spec-mono" style="font-size: 0.74rem; color: var(--text-muted);">{{ rev.variantLabel }}</span>
                </div>
                <p style="font-size: 0.8rem; color: var(--accent-text); font-weight: 600;">Skenario: {{ rev.context }}</p>
                <p class="body-copy">{{ rev.note }}</p>
              </article>
            </div>
          </div>
        </div>

        <!-- Related Products -->
        <div
          style="margin-top: 56px; padding-top: 40px; border-top: 1px solid var(--border-subtle);"
          data-cms-id="section_related_products"
        >
          <div class="section-head-row" style="margin-bottom: 24px;">
            <div>
              <span class="store-kicker">Koleksi Pelengkap</span>
              <h2 class="store-section-title" style="margin-top: 4px;">Produk Lainnya dari Bengkel</h2>
            </div>
            <RouterLink to="/catalog/" class="btn-secondary">Semua Produk</RouterLink>
          </div>
          <div class="product-grid">
            <ProductCard v-for="rel in relatedProducts" :key="rel.id" :product="rel" />
          </div>
        </div>

        <!-- Recently Viewed Products -->
        <div
          v-if="recentlyViewedProducts.length > 0"
          style="margin-top: 48px; padding-top: 36px; border-top: 1px solid var(--border-subtle);"
        >
          <div class="section-head-row" style="margin-bottom: 20px;">
            <div>
              <span class="store-kicker">Riwayat Jelajah</span>
              <h2 class="store-sub-title" style="margin-top: 4px;">Baru Saja Anda Lihat</h2>
            </div>
          </div>
          <div class="product-grid">
            <ProductCard v-for="rv in recentlyViewedProducts" :key="`rv-${rv.id}`" :product="rv" />
          </div>
        </div>
      </template>
    </div>

    <div
      v-if="isLightboxOpen && activeGalleryItem"
      class="search-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau foto produk diperbesar"
      @click.self="isLightboxOpen = false"
    >
      <div class="lightbox-dialog">
        <div class="drawer-header">
          <div style="display: grid; gap: 2px;">
            <strong>{{ activeGalleryItem.caption }}</strong>
            <span v-if="galleryItems.length > 1" class="spec-mono" style="font-size: 0.74rem; color: var(--text-muted);">
              Foto {{ activeImageIdx + 1 }} dari {{ galleryItems.length }}
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <template v-if="galleryItems.length > 1">
              <button type="button" class="btn-icon" aria-label="Foto sebelumnya" @click="stepGallery(-1)">
                <StoreIcon name="chevron-left" :size="17" />
              </button>
              <button type="button" class="btn-icon" aria-label="Foto berikutnya" @click="stepGallery(1)">
                <StoreIcon name="chevron-right" :size="17" />
              </button>
            </template>
            <button type="button" class="btn-icon" aria-label="Tutup pratinjau" @click="isLightboxOpen = false">
              <StoreIcon name="close" :size="18" />
            </button>
          </div>
        </div>
        <img :src="activeGalleryItem.url" :alt="activeGalleryItem.alt" />
      </div>
    </div>
  </section>
</template>

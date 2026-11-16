<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { formatRupiah, getDiscountPercent, type StoreCategoryId } from '../data/products';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import ProductCard from '../components/ProductCard.vue';
import StoreIcon from '../components/StoreIcon.vue';

const cms = useStoreCmsStore();
const cart = useCartStore();

const activeHomeCategory = ref<'all' | StoreCategoryId>('all');

const spotlightMeta = computed(() => cms.spotlightContent);
const spotlightProduct = computed(() => spotlightMeta.value?.product || cms.products[0]);
const spotlightVariantId = ref('');
const spotlightCustomImgUrl = ref('');

watch(
  spotlightProduct,
  nextProd => {
    if (!nextProd) return;
    const exists = nextProd.variants.find(v => v.id === spotlightVariantId.value && v.stock > 0);
    if (!exists) {
      const firstAvail = nextProd.variants.find(v => v.stock > 0) || nextProd.variants[0];
      spotlightVariantId.value = firstAvail?.id || '';
    }
    spotlightCustomImgUrl.value = '';
  },
  { immediate: true }
);

const activeSpotlightVariant = computed(
  () =>
    spotlightProduct.value?.variants.find(v => v.id === spotlightVariantId.value) ||
    spotlightProduct.value?.variants[0]
);

watch(spotlightVariantId, () => {
  spotlightCustomImgUrl.value = '';
});

const spotlightPrice = computed(() => {
  if (!spotlightProduct.value) return 0;
  return spotlightProduct.value.price + (activeSpotlightVariant.value?.priceDelta || 0);
});

const spotlightImage = computed(
  () =>
    spotlightCustomImgUrl.value ||
    activeSpotlightVariant.value?.imageUrl ||
    spotlightProduct.value?.imageUrl ||
    './images/prod-tas-kanvas.jpg'
);

const spotlightThumbs = computed(() => spotlightProduct.value?.gallery.slice(0, 4) || []);

const filteredFeatured = computed(() => {
  const list =
    activeHomeCategory.value === 'all'
      ? cms.products
      : cms.products.filter(p => p.category === activeHomeCategory.value);
  return list.slice(0, 6);
});

function categoryProductCount(catId: StoreCategoryId): number {
  return cms.products.filter(p => p.category === catId).length;
}

function addSpotlightToCart() {
  if (!spotlightProduct.value || !activeSpotlightVariant.value) return;
  cart.addToCart(spotlightProduct.value.id, activeSpotlightVariant.value.id, 1, true);
}

function isInternal(url: string): boolean {
  return url.startsWith('/');
}
</script>

<template>
  <!-- Band 1: Asymmetric Editorial Hero -->
  <section
    v-if="cms.isSectionVisible(['section_hero', 'hero_main'], ['hero'])"
    class="store-hero-band"
    data-cms-id="section_hero"
  >
    <div class="container hero-editorial-grid">
      <div class="hero-copy-col">
        <span class="store-kicker" data-cms-child="section_hero_badge" data-cms-field="content.badge">
          {{ cms.heroContent.badge }}
        </span>
        <h1
          class="store-display-title"
          data-config="roleOrHeadline"
          data-cms-child="section_hero_heading"
          data-cms-field="content.title"
        >
          {{ cms.heroContent.title }}
        </h1>
        <p
          class="lead-copy"
          data-config="bioIntro"
          data-cms-child="section_hero_text"
          data-cms-field="content.description"
        >
          {{ cms.heroContent.description }}
        </p>

        <div class="hero-actions">
          <RouterLink
            v-if="isInternal(cms.heroContent.primaryCtaUrl)"
            :to="cms.heroContent.primaryCtaUrl"
            class="btn-primary"
            data-cms-child="section_hero_btn1"
            data-cms-field="content.primaryCtaLabel"
          >
            <span>{{ cms.heroContent.primaryCtaLabel }}</span>
            <StoreIcon name="arrow-right" :size="16" />
          </RouterLink>
          <a
            v-else
            :href="cms.heroContent.primaryCtaUrl"
            class="btn-primary"
            data-cms-child="section_hero_btn1"
            data-cms-field="content.primaryCtaLabel"
          >
            {{ cms.heroContent.primaryCtaLabel }}
          </a>

          <RouterLink
            v-if="cms.heroContent.secondaryCtaLabel && isInternal(cms.heroContent.secondaryCtaUrl)"
            :to="cms.heroContent.secondaryCtaUrl"
            class="btn-secondary"
            data-cms-child="section_hero_btn2"
            data-cms-field="content.secondaryCtaLabel"
          >
            {{ cms.heroContent.secondaryCtaLabel }}
          </RouterLink>
          <a
            v-else-if="cms.heroContent.secondaryCtaLabel"
            :href="cms.heroContent.secondaryCtaUrl"
            class="btn-secondary"
            data-cms-child="section_hero_btn2"
            data-cms-field="content.secondaryCtaLabel"
          >
            {{ cms.heroContent.secondaryCtaLabel }}
          </a>
        </div>

        <div class="hero-spec-strip">
          <div>
            <span class="spec-cell-label">Pengiriman Asal</span>
            <strong data-config="storeCity">{{ cms.contactInfo.city }}</strong>
          </div>
          <div>
            <span class="spec-cell-label">Kemas Hari Sama</span>
            <strong>Konfirmasi sebelum {{ cms.businessSettings.dispatchCutoff }}</strong>
          </div>
          <div>
            <span class="spec-cell-label">Garansi Tukar</span>
            <strong>Tukar varian dalam {{ cms.businessSettings.returnWindowDays }} hari</strong>
          </div>
        </div>
      </div>

      <figure class="lookbook-frame">
        <div class="lookbook-media">
          <img
            :src="cms.heroContent.imageUrl"
            :alt="cms.heroContent.imageAlt"
            width="1360"
            height="759"
            loading="eager"
            fetchpriority="high"
          />
        </div>
        <figcaption class="lookbook-caption">
          <span>{{ cms.heroContent.captionLabel }}</span>
          <RouterLink
            v-if="isInternal(cms.heroContent.captionLinkUrl)"
            :to="cms.heroContent.captionLinkUrl"
          >
            {{ cms.heroContent.captionLinkLabel }}
          </RouterLink>
          <a v-else :href="cms.heroContent.captionLinkUrl">{{ cms.heroContent.captionLinkLabel }}</a>
        </figcaption>
      </figure>
    </div>
  </section>

  <!-- Band 2: Numbered 4-Line Category Index -->
  <section
    v-if="cms.isSectionVisible(['section_categories', 'categories_main'], ['product-categories'])"
    class="section-block section-cream-band"
    data-cms-id="section_categories"
  >
    <div class="container">
      <div class="section-head-row">
        <div>
          <span class="store-kicker" data-cms-child="section_categories_badge" data-cms-field="content.kicker">
            {{ cms.categoriesHeader.kicker }}
          </span>
          <h2
            class="store-section-title"
            style="margin-top: 6px;"
            data-cms-child="section_categories_heading"
            data-cms-field="content.title"
          >
            {{ cms.categoriesHeader.title }}
          </h2>
          <p
            class="body-copy"
            style="margin-top: 6px; max-width: 62ch;"
            data-cms-child="section_categories_text"
            data-cms-field="content.subtitle"
          >
            {{ cms.categoriesHeader.subtitle }}
          </p>
        </div>
        <RouterLink to="/category/" class="btn-secondary">Lihat Semua Kategori</RouterLink>
      </div>

      <div class="category-visual-grid">
        <RouterLink
          v-for="cat in cms.categories"
          :key="cat.id"
          :to="`/category/${cat.id}/`"
          class="category-visual-card"
        >
          <div class="category-img-wrap">
            <img :src="cat.imageUrl" :alt="cat.imageAlt" width="960" height="720" loading="eager" />
          </div>
          <div class="category-card-meta">
            <div class="category-card-top">
              <span class="spec-mono">{{ cat.indexCode }}</span>
              <span>{{ categoryProductCount(cat.id) }} produk</span>
            </div>
            <h3>{{ cat.title }}</h3>
            <p>{{ cat.subtitle }}</p>
            <span class="category-card-material">{{ cat.materialHighlight }}</span>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>

  <!-- Band 3: Asymmetric Flagship Product Spotlight with Angle Switcher -->
  <section
    v-if="spotlightProduct && cms.isSectionVisible(['section_spotlight'], ['product-card'])"
    class="section-block"
    data-cms-id="section_spotlight"
  >
    <div class="container">
      <div class="spotlight-panel">
        <div class="spotlight-media-col">
          <div class="spotlight-media">
            <img
              :src="spotlightImage"
              :alt="spotlightProduct.imageAlt"
              width="960"
              height="720"
              loading="eager"
            />
          </div>
          <div v-if="spotlightThumbs.length > 1" class="spotlight-thumb-strip" role="group" aria-label="Sudut foto produk sorotan">
            <button
              v-for="img in spotlightThumbs"
              :key="img.url"
              type="button"
              class="spotlight-thumb-pill"
              :aria-pressed="spotlightImage === img.url ? 'true' : 'false'"
              :aria-label="`Lihat sudut ${img.caption}`"
              @click="spotlightCustomImgUrl = img.url"
            >
              <img :src="img.url" :alt="img.alt" width="160" height="120" loading="lazy" />
            </button>
          </div>
        </div>

        <div class="spotlight-body">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
            <span class="store-kicker">{{ spotlightMeta?.kicker || `Sorotan Bengkel | ${spotlightProduct.sku}` }}</span>
            <span
              v-if="activeSpotlightVariant"
              class="stock-pill"
              :class="activeSpotlightVariant.stock <= 0 ? 'stock-pill-out' : 'stock-pill-in'"
            >
              {{ activeSpotlightVariant.stock > 0 ? `Stok ${activeSpotlightVariant.stock} unit` : 'Stok Habis' }}
            </span>
          </div>
          <h2
            class="store-section-title"
            data-cms-child="section_spotlight_heading"
            data-cms-field="content.name"
          >
            {{ spotlightProduct.name }}
          </h2>
          <p
            class="body-copy"
            data-cms-child="section_spotlight_text"
            data-cms-field="content.summary"
          >
            {{ spotlightProduct.details }}
          </p>

          <div class="price-row">
            <span class="price-current" style="font-size: 1.5rem;">{{ formatRupiah(spotlightPrice) }}</span>
            <span
              v-if="spotlightProduct.originalPrice && spotlightProduct.originalPrice > spotlightPrice"
              class="price-strike"
            >
              {{ formatRupiah(spotlightProduct.originalPrice) }}
            </span>
            <span
              v-if="getDiscountPercent(spotlightPrice, spotlightProduct.originalPrice) > 0"
              class="discount-badge"
            >
              Hemat {{ getDiscountPercent(spotlightPrice, spotlightProduct.originalPrice) }}%
            </span>
          </div>

          <div class="spotlight-spec-table">
            <div class="spotlight-spec-row">
              <span>Material</span>
              <strong>{{ spotlightProduct.materialSpec }}</strong>
            </div>
            <div class="spotlight-spec-row">
              <span>Dimensi</span>
              <strong>{{ spotlightProduct.dimensions }}</strong>
            </div>
            <div class="spotlight-spec-row">
              <span>Berat Kirim</span>
              <strong class="price-tabular">{{ spotlightProduct.weightGrams }} gram</strong>
            </div>
          </div>

          <div>
            <span class="spec-cell-label">Pilih Varian ({{ activeSpotlightVariant?.label }})</span>
            <div class="variant-row" style="margin-bottom: 12px;">
              <button
                v-for="v in spotlightProduct.variants"
                :key="v.id"
                type="button"
                class="variant-btn"
                :aria-pressed="activeSpotlightVariant?.id === v.id ? 'true' : 'false'"
                :disabled="v.stock <= 0"
                @click="spotlightVariantId = v.id"
              >
                <span v-if="v.colorHex" class="variant-swatch" :style="{ backgroundColor: v.colorHex }"></span>
                <span>{{ v.label }}</span>
              </button>
            </div>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <button
              type="button"
              class="btn-primary"
              :disabled="!activeSpotlightVariant || activeSpotlightVariant.stock <= 0"
              @click="addSpotlightToCart"
            >
              <StoreIcon name="bag" :size="16" />
              <span>Tambah ke Keranjang</span>
            </button>
            <RouterLink
              v-if="isInternal(spotlightMeta?.productUrl || `/product/${spotlightProduct.slug}/`)"
              :to="spotlightMeta?.productUrl || `/product/${spotlightProduct.slug}/`"
              class="btn-secondary"
            >
              {{ spotlightMeta?.ctaLabel || 'Lihat Detail Lengkap' }}
            </RouterLink>
            <a
              v-else
              :href="spotlightMeta?.productUrl"
              class="btn-secondary"
            >
              {{ spotlightMeta?.ctaLabel || 'Lihat Detail Lengkap' }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Band 4: Filterable Curated Product Showcase -->
  <section
    v-if="cms.isSectionVisible(['section_featured_products', 'catalog_grid'], ['product-grid'])"
    class="section-block"
    style="padding-top: 12px;"
    data-cms-id="section_featured_products"
  >
    <div class="container">
      <div class="section-head-row">
        <div>
          <span class="store-kicker" data-cms-child="section_featured_products_badge" data-cms-field="content.kicker">
            {{ cms.featuredSectionHeader.kicker }}
          </span>
          <h2
            class="store-section-title"
            style="margin-top: 6px;"
            data-cms-child="section_featured_products_heading"
            data-cms-field="content.title"
          >
            {{ cms.featuredSectionHeader.title }}
          </h2>
          <p
            class="body-copy"
            style="margin-top: 6px; max-width: 64ch;"
            data-cms-child="section_featured_products_text"
            data-cms-field="content.subtitle"
          >
            {{ cms.featuredSectionHeader.subtitle }}
          </p>
        </div>
        <RouterLink to="/catalog/" class="btn-secondary">
          Buka Katalog ({{ cms.products.length }} Produk)
        </RouterLink>
      </div>

      <div class="filter-chips" style="margin-bottom: 24px;" role="group" aria-label="Filter etalase beranda">
        <button
          type="button"
          class="chip-btn"
          :aria-pressed="activeHomeCategory === 'all' ? 'true' : 'false'"
          @click="activeHomeCategory = 'all'"
        >
          Semua ({{ cms.products.length }})
        </button>
        <button
          v-for="cat in cms.categories"
          :key="`tab-${cat.id}`"
          type="button"
          class="chip-btn"
          :aria-pressed="activeHomeCategory === cat.id ? 'true' : 'false'"
          @click="activeHomeCategory = cat.id"
        >
          {{ cat.title }} ({{ categoryProductCount(cat.id) }})
        </button>
      </div>

      <div id="featured-products-mount" class="product-grid">
        <ProductCard v-for="prod in filteredFeatured" :key="prod.id" :product="prod" eager-image />
      </div>
    </div>
  </section>

  <!-- Band 5: Dark Espresso Craftsmanship Campaign Split -->
  <section
    v-if="cms.isSectionVisible(['section_craft_story', 'section_promo_banner'], ['promo-banner'])"
    class="section-block section-contrast-band"
    data-cms-id="section_craft_story"
  >
    <div class="container craft-story-grid">
      <figure class="lookbook-frame" style="border-color: rgba(250, 247, 242, 0.14); background: #141210;">
        <div class="lookbook-media" style="aspect-ratio: 4 / 3;">
          <img
            :src="cms.promoContent.imageUrl"
            alt="Gulungan kulit samak nabati ketebalan 2,2mm dan pengerjaan tepi manual bengkel Bandung"
            width="960"
            height="720"
            loading="lazy"
          />
        </div>
        <figcaption class="lookbook-caption" style="background: #141210; border-top-color: rgba(250, 247, 242, 0.14); color: var(--text-muted-on-contrast);">
          <span>{{ cms.promoContent.captionLabel }}</span>
          <span>{{ cms.promoContent.captionMeta }}</span>
        </figcaption>
      </figure>

      <div>
        <span
          class="store-kicker"
          style="color: var(--accent-text-dark);"
          data-cms-child="section_craft_story_badge"
          data-cms-field="content.kicker"
        >
          {{ cms.promoContent.kicker }}
        </span>
        <h2
          class="store-section-title"
          style="color: var(--text-on-contrast); margin-top: 8px;"
          data-cms-child="section_craft_story_heading"
          data-cms-field="content.title"
        >
          {{ cms.promoContent.title }}
        </h2>
        <p
          class="lead-copy"
          style="color: var(--text-muted-on-contrast); margin-top: 14px;"
          data-cms-child="section_craft_story_text"
          data-cms-field="content.description"
        >
          {{ cms.promoContent.description }}
        </p>

        <div class="craft-spec-list">
          <div v-for="(item, idx) in cms.promoContent.highlights" :key="idx" class="craft-spec-item">
            <span class="craft-index-num">{{ String(idx + 1).padStart(2, '0') }}</span>
            <div>
              <strong style="display: block; color: var(--text-on-contrast);">{{ item.title }}</strong>
              <span style="font-size: 0.9rem; color: var(--text-muted-on-contrast);">
                {{ item.detail }}
              </span>
            </div>
          </div>
        </div>

        <div style="margin-top: 24px; display: flex; flex-wrap: wrap; gap: 12px;">
          <RouterLink
            v-if="isInternal(cms.promoContent.ctaUrl)"
            :to="cms.promoContent.ctaUrl"
            class="btn-primary"
            data-cms-child="section_craft_story_btn1"
            data-cms-field="content.ctaLabel"
          >
            {{ cms.promoContent.ctaLabel }}
          </RouterLink>
          <a
            v-else
            :href="cms.promoContent.ctaUrl"
            class="btn-primary"
            data-cms-child="section_craft_story_btn1"
            data-cms-field="content.ctaLabel"
          >
            {{ cms.promoContent.ctaLabel }}
          </a>
          <RouterLink to="/catalog/" class="btn-contrast-outline">Lihat Seluruh Koleksi</RouterLink>
        </div>
      </div>
    </div>
  </section>

  <!-- Band 6: Service Guarantees & Direct Consultation Callout -->
  <section
    v-if="cms.servicePillarsVisible || cms.isSectionVisible(['section_contact', 'contact_main'], ['contact'])"
    class="section-block"
  >
    <div class="container" style="display: grid; gap: 36px;">
      <div
        v-if="cms.servicePillarsVisible"
        class="pillars-grid"
        data-cms-id="section_service_pillars"
      >
        <article class="pillar-card">
          <div class="pillar-icon-box">
            <StoreIcon name="truck" :size="20" />
          </div>
          <h3 class="product-title">Pengiriman Berbasis Berat Nyata</h3>
          <p class="body-copy">
            Tarif pengiriman dihitung sesuai berat aktual keranjang dan wilayah tujuan, dengan batas kemas hari sama pukul {{ cms.businessSettings.dispatchCutoff }}<template v-if="cms.businessSettings.freeShippingThreshold > 0"> serta gratis ongkir Jawa minimal {{ formatRupiah(cms.businessSettings.freeShippingThreshold) }}</template>.
          </p>
          <RouterLink to="/shipping-policy/" class="footer-link" style="font-weight: 700; color: var(--accent-text);">
            Baca Kebijakan Pengiriman
          </RouterLink>
        </article>

        <article class="pillar-card">
          <div class="pillar-icon-box">
            <StoreIcon name="shield" :size="20" />
          </div>
          <h3 class="product-title">Garansi Tukar Varian {{ cms.businessSettings.returnWindowDays }} Hari</h3>
          <p class="body-copy">
            Ukuran kemeja kurang pas atau warna tas ingin ditukar? Ajukan penukaran dalam {{ cms.businessSettings.returnWindowDays }} hari selama label dan kemasan masih utuh.
          </p>
          <RouterLink to="/return-policy/" class="footer-link" style="font-weight: 700; color: var(--accent-text);">
            Baca Kebijakan Pengembalian
          </RouterLink>
        </article>

        <article class="pillar-card">
          <div class="pillar-icon-box">
            <StoreIcon name="whatsapp" :size="20" />
          </div>
          <h3 class="product-title">Konfirmasi Langsung ke Bengkel</h3>
          <p class="body-copy">
            Pesanan diverifikasi langsung oleh tim toko di {{ cms.contactInfo.city }} untuk memastikan stok batch dan pilihan metode bayar.
          </p>
          <RouterLink to="/contact/" class="footer-link" style="font-weight: 700; color: var(--accent-text);">
            Hubungi Tim Bengkel
          </RouterLink>
        </article>
      </div>

      <div
        v-if="cms.isSectionVisible(['section_contact', 'contact_main'], ['contact'])"
        class="summary-box"
        style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px; background: var(--bg-cream);"
        data-cms-id="section_contact"
      >
        <div style="max-width: 64ch;">
          <span class="store-kicker">Layanan Pelanggan &amp; Pesanan Khusus</span>
          <h2
            class="store-sub-title"
            style="margin-top: 6px;"
            data-cms-child="section_contact_heading"
            data-cms-field="content.title"
          >
            {{ cms.contactInfo.title }}
          </h2>
          <p
            class="body-copy"
            style="margin-top: 6px;"
            data-cms-child="section_contact_text"
            data-cms-field="content.description"
          >
            {{ cms.contactInfo.description }}
          </p>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
          <RouterLink to="/contact/" class="btn-primary">Kirim Pesan atau Konsultasi</RouterLink>
          <RouterLink to="/catalog/" class="btn-secondary">Lihat Semua Produk</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

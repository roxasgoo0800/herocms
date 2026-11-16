<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import type { StoreCategoryId } from '../data/products';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import ProductCard from '../components/ProductCard.vue';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';

const route = useRoute();
const cms = useStoreCmsStore();

const activeSlug = computed(() => {
  const param = String(route.params.slug || route.query.category || '').trim().toLowerCase();
  const found = cms.categories.find(c => c.id === param);
  return found ? found.id : null;
});

const activeCategory = computed(() =>
  activeSlug.value ? cms.categories.find(c => c.id === activeSlug.value) || null : null
);

const categoryProducts = computed(() => {
  if (!activeCategory.value) return cms.products;
  return cms.products.filter(p => p.category === activeCategory.value?.id);
});

function countByCategory(catId: StoreCategoryId): number {
  return cms.products.filter(p => p.category === catId).length;
}
</script>

<template>
  <section class="section-block" data-cms-id="section_category_hero">
    <div class="container">
      <BreadcrumbsNav
        :items="
          activeCategory
            ? [
                { label: 'Beranda', to: '/' },
                { label: 'Kategori', to: '/category/' },
                { label: activeCategory.title }
              ]
            : [{ label: 'Beranda', to: '/' }, { label: 'Kategori Produk' }]
        "
      />

      <template v-if="activeCategory">
        <div class="spotlight-panel" style="margin-bottom: 40px;">
          <div class="spotlight-media" style="min-height: 290px;">
            <img :src="activeCategory.imageUrl" :alt="activeCategory.imageAlt" width="960" height="720" />
          </div>
          <div class="spotlight-body">
            <span class="store-kicker">Lini {{ activeCategory.indexCode }} | {{ categoryProducts.length }} Produk</span>
            <h1 class="store-section-title">{{ activeCategory.title }}</h1>
            <p class="lead-copy">{{ activeCategory.editorialIntro }}</p>
            <div class="spotlight-spec-table">
              <div class="spotlight-spec-row">
                <span>Standar Bahan</span>
                <strong>{{ activeCategory.materialHighlight }}</strong>
              </div>
            </div>
            <div class="filter-chips" style="margin-top: 6px;">
              <RouterLink to="/category/" class="btn-secondary">Semua Kategori</RouterLink>
              <RouterLink :to="`/catalog/?category=${activeCategory.id}`" class="btn-primary">
                Buka Filter Lengkap
              </RouterLink>
            </div>
          </div>
        </div>

        <div class="filter-chips" style="margin-bottom: 24px;" role="navigation" aria-label="Pindah Kategori">
          <RouterLink
            v-for="cat in cms.categories"
            :key="cat.id"
            :to="`/category/${cat.id}/`"
            class="chip-btn pagination-num-btn"
            style="display: inline-flex; align-items: center; text-decoration: none;"
            :aria-current="cat.id === activeCategory.id ? 'page' : undefined"
          >
            {{ cat.title }} ({{ countByCategory(cat.id) }})
          </RouterLink>
        </div>

        <div class="product-grid" data-cms-id="section_category_products">
          <ProductCard v-for="prod in categoryProducts" :key="prod.id" :product="prod" />
        </div>
      </template>

      <template v-else>
        <div class="section-head-row">
          <div>
            <span class="store-kicker">{{ cms.categoriesHeader.kicker }}</span>
            <h1 class="store-section-title" style="margin-top: 4px;">{{ cms.categoriesHeader.title }}</h1>
            <p class="body-copy" style="margin-top: 6px; max-width: 60ch;">
              {{ cms.categoriesHeader.subtitle }}
            </p>
          </div>
          <RouterLink to="/catalog/" class="btn-secondary">Lihat Semua Produk</RouterLink>
        </div>

        <div class="two-col-equal" style="margin-bottom: 44px;">
          <article
            v-for="cat in cms.categories"
            :key="cat.id"
            class="summary-box"
            style="padding: 0; overflow: hidden; display: grid;"
          >
            <div style="aspect-ratio: 16 / 9; overflow: hidden; background: var(--bg-cream);">
              <img :src="cat.imageUrl" :alt="cat.imageAlt" style="width: 100%; height: 100%; object-fit: cover;" />
            </div>
            <div style="padding: 22px; display: grid; gap: 10px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="store-kicker">Lini {{ cat.indexCode }}</span>
                <span class="spec-mono" style="color: var(--text-muted);">{{ countByCategory(cat.id) }} Produk</span>
              </div>
              <h2 class="store-sub-title">{{ cat.title }}</h2>
              <p class="body-copy">{{ cat.editorialIntro }}</p>
              <p style="font-size: 0.82rem; color: var(--text-secondary); padding-top: 8px; border-top: 1px solid var(--border-subtle);">
                <strong>Bahan:</strong> {{ cat.materialHighlight }}
              </p>
              <div style="margin-top: 4px;">
                <RouterLink :to="`/category/${cat.id}/`" class="btn-primary">
                  Buka Koleksi {{ cat.title }}
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </template>
    </div>
  </section>
</template>

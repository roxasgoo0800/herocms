<script setup lang="ts">
import { computed, ref } from 'vue';
import { getProductInStockVariants, type ProductItem } from '../data/products';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import ProductCard from '../components/ProductCard.vue';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';
import StoreIcon from '../components/StoreIcon.vue';

const cart = useCartStore();
const cms = useStoreCmsStore();
const confirmClear = ref(false);

const wishlistProducts = computed<ProductItem[]>(() =>
  cart.wishlistIds
    .map(id => cms.products.find(p => p.id === id))
    .filter((p): p is ProductItem => Boolean(p))
);

const availableWishlistProducts = computed(() =>
  wishlistProducts.value.filter(p => getProductInStockVariants(p).length > 0)
);

function addAllAvailableToCart() {
  let addedCount = 0;
  for (const prod of availableWishlistProducts.value) {
    const firstVar = getProductInStockVariants(prod)[0];
    if (firstVar && cart.addToCart(prod.id, firstVar.id, 1, false)) {
      addedCount++;
    }
  }
  if (addedCount > 0) {
    cart.openMiniCart();
  }
}

function handleClearWishlist() {
  if (!confirmClear.value) {
    confirmClear.value = true;
    return;
  }
  cart.clearWishlist();
  confirmClear.value = false;
}
</script>

<template>
  <section class="section-block" data-cms-id="section_wishlist">
    <div class="container">
      <BreadcrumbsNav :items="[{ label: 'Beranda', to: '/' }, { label: 'Daftar Favorit' }]" />

      <header class="section-head-row" style="margin-bottom: 28px;">
        <div>
          <span class="store-kicker">Kurasi Pribadi</span>
          <h1 class="store-section-title" style="margin-top: 4px;">
            Daftar Produk Favorit ({{ wishlistProducts.length }})
          </h1>
          <p class="body-copy" style="margin-top: 6px; max-width: 62ch;">
            Simpan perlengkapan pilihan Anda di perangkat ini untuk membandingkan varian warna, ukuran, dan ketersediaan stok sebelum memasukkannya ke keranjang.
          </p>
        </div>

        <div v-if="wishlistProducts.length > 0" style="display: flex; flex-wrap: wrap; gap: 10px;">
          <button
            v-if="availableWishlistProducts.length > 0"
            id="wishlist-add-all-btn"
            type="button"
            class="btn-primary"
            @click="addAllAvailableToCart"
          >
            <StoreIcon name="bag" :size="16" />
            <span>Tambah Semua Tersedia ({{ availableWishlistProducts.length }})</span>
          </button>
          <button
            id="wishlist-clear-btn"
            type="button"
            class="btn-secondary"
            @click="handleClearWishlist"
          >
            {{ confirmClear ? 'Klik Lagi untuk Kosongkan' : 'Kosongkan Favorit' }}
          </button>
          <button
            v-if="confirmClear"
            type="button"
            class="btn-ghost"
            @click="confirmClear = false"
          >
            Batal
          </button>
        </div>
      </header>

      <div
        v-if="wishlistProducts.length === 0"
        class="summary-box"
        style="text-align: center; padding: 52px 24px; display: grid; gap: 14px; justify-items: center;"
      >
        <StoreIcon name="heart" :size="30" />
        <h2 class="store-sub-title">Daftar Favorit Masih Kosong</h2>
        <p class="body-copy" style="max-width: 48ch;">
          Tekan tombol ikon hati pada kartu produk atau halaman detail produk untuk menyimpan item yang sedang Anda pertimbangkan.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
          <RouterLink to="/catalog/" class="btn-primary">Jelajahi Katalog Produk</RouterLink>
          <RouterLink to="/category/" class="btn-secondary">Lihat Lini Kategori</RouterLink>
        </div>
      </div>

      <div v-else id="wishlist-products-mount" class="product-grid">
        <ProductCard
          v-for="(prod, idx) in wishlistProducts"
          :key="prod.id"
          :product="prod"
          :eager-image="idx < 3"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { formatRupiah } from '../data/products';
import { calculateShippingFee, DEFAULT_BUSINESS_INFO } from '../data/storefront';
import { useCartStore } from '../stores/cartStore';
import StoreIcon from './StoreIcon.vue';

const cart = useCartStore();

const jawaEstimate = computed(() =>
  calculateShippingFee('jawa', cart.totalWeightGrams, cart.subtotal, DEFAULT_BUSINESS_INFO.freeShippingThreshold)
);

const freeShippingProgressPct = computed(() =>
  Math.min(100, Math.round((cart.subtotal / DEFAULT_BUSINESS_INFO.freeShippingThreshold) * 100))
);

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && cart.isMiniCartOpen) {
    cart.closeMiniCart();
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div
    v-if="cart.isMiniCartOpen"
    class="overlay-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="Laci Keranjang Belanja"
    @click.self="cart.closeMiniCart"
  >
    <aside class="mini-cart-drawer">
      <div class="drawer-header">
        <div>
          <h2 class="store-sub-title">Keranjang Belanja</h2>
          <p class="body-copy" style="font-size: 0.82rem;">{{ cart.totalQty }} item tersimpan</p>
        </div>
        <button
          type="button"
          class="btn-icon"
          aria-label="Tutup keranjang mini"
          @click="cart.closeMiniCart"
        >
          <StoreIcon name="close" :size="18" />
        </button>
      </div>

      <div class="drawer-body">
        <div
          v-if="cart.detailedItems.length > 0"
          style="padding: 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-cream);"
        >
          <p style="font-size: 0.8rem; font-weight: 600; color: var(--text-primary); margin-bottom: 6px;">
            <template v-if="jawaEstimate.isFreeShipping">
              Gratis ongkir reguler Pulau Jawa aktif untuk pesanan ini.
            </template>
            <template v-else>
              Tambah {{ formatRupiah(jawaEstimate.remainingForFree) }} lagi untuk gratis ongkir Pulau Jawa.
            </template>
          </p>
          <div style="height: 6px; border-radius: 999px; background: var(--border-subtle); overflow: hidden;">
            <div
              :style="{
                width: `${freeShippingProgressPct}%`,
                height: '100%',
                background: 'var(--accent)',
                transition: 'width 0.25s ease'
              }"
            ></div>
          </div>
        </div>

        <div v-if="cart.detailedItems.length === 0" class="summary-box" style="text-align: center; margin-top: 24px;">
          <p class="lead-copy" style="margin-bottom: 14px;">Keranjang Anda masih kosong.</p>
          <RouterLink to="/catalog/" class="btn-primary" @click="cart.closeMiniCart">
            Lihat Semua Produk
          </RouterLink>
        </div>

        <article
          v-for="item in cart.detailedItems"
          :key="`${item.productId}::${item.variantId}`"
          style="display: grid; grid-template-columns: 64px 1fr; gap: 12px; padding: 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md);"
        >
          <RouterLink :to="`/product/${item.product.slug}/`" @click="cart.closeMiniCart">
            <img
              :src="item.variantOption.imageUrl || item.product.imageUrl"
              :alt="item.product.imageAlt"
              style="width: 64px; height: 52px; object-fit: cover; border-radius: var(--radius-sm);"
            />
          </RouterLink>
          <div style="display: grid; gap: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
              <RouterLink
                :to="`/product/${item.product.slug}/`"
                class="product-title-link"
                style="font-weight: 700; font-size: 0.88rem; line-height: 1.3;"
                @click="cart.closeMiniCart"
              >
                {{ item.product.name }}
              </RouterLink>
              <button
                type="button"
                class="btn-ghost"
                style="min-height: 32px; padding: 4px; color: var(--text-muted);"
                aria-label="Hapus item"
                @click="cart.removeItem(item.productId, item.variantId)"
              >
                <StoreIcon name="trash" :size="15" />
              </button>
            </div>
            <span class="body-copy" style="font-size: 0.78rem;">{{ item.variantLabel }}</span>
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 2px;">
              <div class="qty-control">
                <button
                  type="button"
                  class="qty-btn"
                  style="min-width: 34px; min-height: 34px;"
                  aria-label="Kurangi jumlah"
                  @click="cart.updateQty(item.productId, item.variantId, -1)"
                >
                  <StoreIcon name="minus" :size="13" />
                </button>
                <span class="qty-val" style="font-size: 0.84rem; min-width: 26px;">{{ item.quantity }}</span>
                <button
                  type="button"
                  class="qty-btn"
                  style="min-width: 34px; min-height: 34px;"
                  :disabled="item.quantity >= item.variantOption.stock"
                  aria-label="Tambah jumlah"
                  @click="cart.updateQty(item.productId, item.variantId, 1)"
                >
                  <StoreIcon name="plus" :size="13" />
                </button>
              </div>
              <strong class="price-tabular" style="font-size: 0.9rem;">{{ formatRupiah(item.lineTotal) }}</strong>
            </div>
          </div>
        </article>
      </div>

      <div v-if="cart.detailedItems.length > 0" class="drawer-footer">
        <div class="summary-line" style="padding: 4px 0;">
          <span>Total Berat</span>
          <span class="price-tabular">{{ (cart.totalWeightGrams / 1000).toFixed(2) }} kg</span>
        </div>
        <div class="summary-line summary-total" style="padding: 4px 0;">
          <span>Subtotal</span>
          <span>{{ formatRupiah(cart.subtotal) }}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <RouterLink to="/cart/" class="btn-secondary" @click="cart.closeMiniCart">
            Kelola Keranjang
          </RouterLink>
          <RouterLink to="/checkout/" class="btn-primary" @click="cart.closeMiniCart">
            Checkout
          </RouterLink>
        </div>
      </div>
    </aside>
  </div>
</template>

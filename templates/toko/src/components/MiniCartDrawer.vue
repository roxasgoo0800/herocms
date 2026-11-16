<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { formatRupiah } from '../data/products';
import { calculateShippingFee } from '../data/storefront';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import StoreIcon from './StoreIcon.vue';

const cart = useCartStore();
const cms = useStoreCmsStore();
const closeBtnRef = ref<HTMLButtonElement | null>(null);
let lastFocusedEl: HTMLElement | null = null;

const jawaEstimate = computed(() =>
  calculateShippingFee(
    'jawa',
    cart.totalWeightGrams,
    cart.subtotal,
    cms.businessSettings.freeShippingThreshold
  )
);

const freeShippingProgressPct = computed(() => {
  const threshold = cms.businessSettings.freeShippingThreshold;
  if (threshold <= 0) return 100;
  return Math.min(100, Math.round((cart.subtotal / threshold) * 100));
});

watch(
  () => cart.isMiniCartOpen,
  async open => {
    if (open) {
      lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      await nextTick();
      closeBtnRef.value?.focus();
    } else if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }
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
          <p class="meta-copy">{{ cart.totalQty }} item tersimpan</p>
        </div>
        <button
          ref="closeBtnRef"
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
          v-if="cart.detailedItems.length > 0 && cms.businessSettings.freeShippingThreshold > 0"
          style="padding: 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-cream);"
        >
          <p style="font-size: 0.84rem; font-weight: 600; color: var(--text-primary); margin-bottom: 6px;">
            <template v-if="jawaEstimate.isFreeShipping">
              Gratis ongkir reguler Pulau Jawa aktif untuk pesanan ini.
            </template>
            <template v-else>
              Tambah {{ formatRupiah(jawaEstimate.remainingForFree) }} lagi untuk gratis ongkir Pulau Jawa.
            </template>
          </p>
          <div
            role="progressbar"
            :aria-valuenow="freeShippingProgressPct"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Progres gratis ongkir Pulau Jawa"
            style="height: 6px; border-radius: 999px; background: var(--border-subtle); overflow: hidden;"
          >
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

        <div v-if="cart.detailedItems.length === 0" class="summary-box" style="text-align: center; margin-top: 24px; display: grid; gap: 12px; justify-items: center;">
          <StoreIcon name="bag" :size="28" />
          <p class="lead-copy">Keranjang Anda masih kosong.</p>
          <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
            <RouterLink to="/catalog/" class="btn-primary" @click="cart.closeMiniCart">
              Lihat Semua Produk
            </RouterLink>
            <RouterLink
              v-if="cart.wishlistIds.length > 0"
              to="/wishlist/"
              class="btn-secondary"
              @click="cart.closeMiniCart"
            >
              Favorit ({{ cart.wishlistIds.length }})
            </RouterLink>
          </div>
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
              width="64"
              height="52"
              style="width: 64px; height: 52px; object-fit: cover; border-radius: var(--radius-sm);"
            />
          </RouterLink>
          <div style="display: grid; gap: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
              <RouterLink
                :to="`/product/${item.product.slug}/`"
                class="product-title-link"
                style="font-weight: 700; font-size: 0.9rem; line-height: 1.32;"
                @click="cart.closeMiniCart"
              >
                {{ item.product.name }}
              </RouterLink>
              <button
                type="button"
                class="btn-ghost"
                style="min-width: 36px; min-height: 36px; padding: 4px; color: var(--text-muted);"
                :aria-label="`Hapus ${item.product.name}`"
                @click="cart.removeItem(item.productId, item.variantId)"
              >
                <StoreIcon name="trash" :size="15" />
              </button>
            </div>
            <span class="meta-copy">{{ item.variantLabel }}</span>
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 2px;">
              <div class="qty-control">
                <button
                  type="button"
                  class="qty-btn"
                  style="min-width: 38px; min-height: 38px;"
                  aria-label="Kurangi jumlah"
                  @click="cart.updateQty(item.productId, item.variantId, -1)"
                >
                  <StoreIcon name="minus" :size="13" />
                </button>
                <span class="qty-val" style="font-size: 0.86rem; min-width: 28px;">{{ item.quantity }}</span>
                <button
                  type="button"
                  class="qty-btn"
                  style="min-width: 38px; min-height: 38px;"
                  :disabled="item.quantity >= item.variantOption.stock"
                  aria-label="Tambah jumlah"
                  @click="cart.updateQty(item.productId, item.variantId, 1)"
                >
                  <StoreIcon name="plus" :size="13" />
                </button>
              </div>
              <strong class="price-tabular" style="font-size: 0.94rem;">{{ formatRupiah(item.lineTotal) }}</strong>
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

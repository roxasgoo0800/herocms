<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatRupiah } from '../data/products';
import { calculateShippingFee, SHIPPING_ZONES } from '../data/storefront';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';
import StoreIcon from '../components/StoreIcon.vue';

const cart = useCartStore();
const cms = useStoreCmsStore();
const previewZoneId = ref<string>('jawa');
const confirmClear = ref(false);

const shippingPreview = computed(() =>
  calculateShippingFee(
    previewZoneId.value,
    cart.totalWeightGrams,
    cart.subtotal,
    cms.businessSettings.freeShippingThreshold
  )
);

const grandTotalPreview = computed(() => cart.subtotal + (cart.detailedItems.length > 0 ? shippingPreview.value.fee : 0));
const freeShippingProgressPct = computed(() => {
  const threshold = cms.businessSettings.freeShippingThreshold;
  if (threshold <= 0) return 100;
  return Math.min(100, Math.round((cart.subtotal / threshold) * 100));
});

function handleClearCart() {
  if (!confirmClear.value) {
    confirmClear.value = true;
    return;
  }
  cart.clearCart();
  confirmClear.value = false;
}
</script>

<template>
  <section class="section-block" data-cms-id="section_cart">
    <div class="container">
      <BreadcrumbsNav :items="[{ label: 'Beranda', to: '/' }, { label: 'Keranjang Belanja' }]" />

      <div class="section-head-row" style="margin-bottom: 24px;">
        <div>
          <span class="store-kicker">Ringkasan Item</span>
          <h1 class="store-section-title" style="margin-top: 4px;">Keranjang Belanja</h1>
        </div>
        <RouterLink to="/catalog/" class="btn-secondary">Lanjut Belanja</RouterLink>
      </div>

      <div class="two-col-layout">
        <div id="cart-items-mount" style="display: grid; gap: 14px;">
          <div
            v-if="cart.detailedItems.length === 0"
            class="summary-box"
            style="text-align: center; padding: 44px 24px; display: grid; gap: 14px; justify-items: center;"
          >
            <StoreIcon name="bag" :size="30" />
            <h2 class="store-sub-title">Keranjang Belanja Anda Kosong</h2>
            <p class="body-copy" style="max-width: 48ch;">
              Jelajahi koleksi tas kanvas, busana linen, perangkat meja kerja, dan kopi Gayo kami untuk memulai pesanan.
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
              <RouterLink to="/catalog/" class="btn-primary">Telusuri Katalog Produk</RouterLink>
              <RouterLink v-if="cart.wishlistIds.length > 0" to="/wishlist/" class="btn-secondary">
                Lihat Favorit ({{ cart.wishlistIds.length }})
              </RouterLink>
            </div>
          </div>

          <article
            v-for="entry in cart.detailedItems"
            :key="`${entry.productId}::${entry.variantId}`"
            class="cart-row"
          >
            <RouterLink :to="`/product/${entry.product.slug}/`">
              <img
                :src="entry.variantOption.imageUrl || entry.product.imageUrl"
                :alt="entry.product.imageAlt"
                class="cart-thumb-mini"
              />
            </RouterLink>

            <div style="display: grid; gap: 6px; min-width: 0;">
              <RouterLink :to="`/product/${entry.product.slug}/`" class="product-title product-title-link">
                {{ entry.product.name }}
              </RouterLink>

              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
                <span class="spec-mono" style="color: var(--text-muted);">
                  {{ entry.product.sku }}-{{ entry.variantOption.skuSuffix }}
                </span>
                <span class="meta-copy">
                  Satuan: <strong class="price-tabular">{{ formatRupiah(entry.unitPrice) }}</strong>
                </span>
                <span class="meta-copy price-tabular">
                  {{ (entry.product.weightGrams * entry.quantity / 1000).toFixed(2) }} kg total
                </span>
              </div>

              <div v-if="entry.product.variants.length > 1" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 2px;">
                <label :for="`cart-var-${entry.productId}-${entry.variantId}`" class="meta-copy">
                  Varian:
                </label>
                <span
                  v-if="entry.variantOption.colorHex"
                  class="variant-swatch"
                  :style="{ backgroundColor: entry.variantOption.colorHex }"
                  aria-hidden="true"
                ></span>
                <select
                  :id="`cart-var-${entry.productId}-${entry.variantId}`"
                  :value="entry.variantId"
                  class="select-field"
                  style="min-height: 40px; padding: 6px 10px; font-size: 0.85rem;"
                  @change="cart.updateItemVariant(entry.productId, entry.variantId, ($event.target as HTMLSelectElement).value)"
                >
                  <option
                    v-for="v in entry.product.variants"
                    :key="v.id"
                    :value="v.id"
                    :disabled="v.stock <= 0"
                  >
                    {{ v.label }}{{ v.stock <= 0 ? ' (Habis)' : '' }}
                  </option>
                </select>
              </div>
              <p v-else class="meta-copy">Varian: {{ entry.variantLabel }}</p>
            </div>

            <div class="cart-row-controls">
              <strong class="price-current price-tabular" style="font-size: 1.08rem;">
                {{ formatRupiah(entry.lineTotal) }}
              </strong>

              <div class="cart-row-action-pair">
                <div class="qty-control">
                  <button
                    type="button"
                    class="qty-btn"
                    aria-label="Kurangi kuantitas"
                    @click="cart.updateQty(entry.productId, entry.variantId, -1)"
                  >
                    <StoreIcon name="minus" :size="14" />
                  </button>
                  <span class="qty-val">{{ entry.quantity }}</span>
                  <button
                    type="button"
                    class="qty-btn"
                    :disabled="entry.quantity >= entry.variantOption.stock"
                    aria-label="Tambah kuantitas"
                    @click="cart.updateQty(entry.productId, entry.variantId, 1)"
                  >
                    <StoreIcon name="plus" :size="14" />
                  </button>
                </div>

                <button
                  type="button"
                  class="btn-secondary"
                  aria-label="Hapus item dari keranjang"
                  @click="cart.removeItem(entry.productId, entry.variantId)"
                >
                  <StoreIcon name="trash" :size="15" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </article>
        </div>

        <aside id="cart-summary-mount" class="summary-box summary-box--sticky" style="display: grid; gap: 14px;">
          <h2 class="store-sub-title">Ringkasan Belanja</h2>

          <template v-if="cart.detailedItems.length === 0">
            <p class="body-copy">Tambahkan minimal satu produk untuk menghitung berat kirim dan melanjutkan ke checkout.</p>
          </template>

          <template v-else>
            <div
              v-if="cms.businessSettings.freeShippingThreshold > 0"
              style="padding: 12px; border-radius: var(--radius-md); background: var(--bg-cream); border: 1px solid var(--border-subtle); font-size: 0.85rem; display: grid; gap: 8px;"
            >
              <div>
                <template v-if="shippingPreview.isFreeShipping">
                  <strong style="color: var(--sage);">Gratis ongkir reguler Pulau Jawa aktif.</strong>
                </template>
                <template v-else-if="previewZoneId === 'jawa'">
                  Tambah <strong>{{ formatRupiah(shippingPreview.remainingForFree) }}</strong> lagi untuk gratis ongkir Pulau Jawa (min. {{ formatRupiah(cms.businessSettings.freeShippingThreshold) }}).
                </template>
                <template v-else>
                  Tarif pengiriman {{ shippingPreview.zone.label }} dihitung per 1 kg ({{ shippingPreview.billableKg }} kg).
                </template>
              </div>
              <div
                v-if="previewZoneId === 'jawa'"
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

            <div>
              <label for="cart-zone-select" class="field-label">Estimasi Zona Pengiriman</label>
              <select id="cart-zone-select" v-model="previewZoneId" class="select-field" style="width: 100%;">
                <option v-for="z in SHIPPING_ZONES" :key="z.id" :value="z.id">
                  {{ z.label }} ({{ z.etaDays }})
                </option>
              </select>
            </div>

            <div>
              <div class="summary-line">
                <span>Total Item</span>
                <strong class="price-tabular">{{ cart.totalQty }} barang</strong>
              </div>
              <div class="summary-line">
                <span>Berat Aktual / Terhitung</span>
                <span class="price-tabular">{{ (cart.totalWeightGrams / 1000).toFixed(2) }} kg ({{ shippingPreview.billableKg }} kg)</span>
              </div>
              <div class="summary-line">
                <span>Subtotal Produk</span>
                <span class="price-tabular">{{ formatRupiah(cart.subtotal) }}</span>
              </div>
              <div class="summary-line">
                <span>Estimasi Ongkir ({{ shippingPreview.zone.label }})</span>
                <span class="price-tabular">
                  {{ shippingPreview.isFreeShipping ? 'Gratis (Rp 0)' : formatRupiah(shippingPreview.fee) }}
                </span>
              </div>
              <div class="summary-line summary-total">
                <span>Estimasi Total</span>
                <span class="price-tabular">{{ formatRupiah(grandTotalPreview) }}</span>
              </div>
            </div>

            <p class="meta-copy" style="font-size: 0.81rem;">
              Ongkos kirim adalah estimasi awal berbasis berat dan zona. Tarif aktual kurir dikonfirmasi admin sebelum pembayaran.
            </p>

            <div style="display: grid; gap: 10px; margin-top: 4px;">
              <RouterLink to="/checkout/" class="btn-primary">Lanjut ke Checkout</RouterLink>
              <button
                type="button"
                id="clear-cart-btn"
                class="btn-secondary"
                @click="handleClearCart"
              >
                {{ confirmClear ? 'Klik Sekali Lagi untuk Kosongkan' : 'Kosongkan Keranjang' }}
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
          </template>
        </aside>
      </div>
    </div>
  </section>
</template>

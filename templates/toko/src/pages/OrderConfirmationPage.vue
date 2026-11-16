<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatRupiah } from '../data/products';
import { useCartStore } from '../stores/cartStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';
import StoreIcon from '../components/StoreIcon.vue';

const cart = useCartStore();
const copied = ref(false);
const order = computed(() => cart.lastOrder);
const isOnline = computed(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

async function copyOrderText() {
  if (!order.value) return;
  try {
    await navigator.clipboard.writeText(order.value.messageText);
    copied.value = true;
    cart.pushToast('Rincian pesanan berhasil disalin ke clipboard.', 'success');
    window.setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    cart.pushToast('Salin manual dari kotak teks di bawah.', 'warning');
  }
}

function clearCartAfterDispatch() {
  cart.clearCart(true);
  cart.pushToast('Keranjang dibersihkan setelah pengiriman rincian order.', 'info');
}
</script>

<template>
  <section class="section-block" data-cms-id="section_order_confirmation">
    <div class="container">
      <BreadcrumbsNav
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Checkout', to: '/checkout/' },
          { label: 'Konfirmasi Pesanan' }
        ]"
      />

      <div
        v-if="!order"
        class="summary-box"
        style="max-width: 620px; margin: 0 auto; text-align: center; display: grid; gap: 14px; justify-items: center;"
      >
        <span class="store-kicker">Belum Ada Ringkasan Order</span>
        <h1 class="store-section-title">Tidak Ada Pesanan Aktif</h1>
        <p class="body-copy">
          Silakan lengkapi keranjang belanja dan formulir checkout terlebih dahulu untuk membuat nomor referensi pesanan.
        </p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <RouterLink to="/catalog/" class="btn-primary">Buka Katalog Produk</RouterLink>
          <RouterLink to="/cart/" class="btn-secondary">Lihat Keranjang</RouterLink>
        </div>
      </div>

      <div v-else style="display: grid; gap: 28px;">
        <div class="summary-box" style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; background: var(--bg-cream);">
          <div style="display: grid; gap: 6px;">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="stock-pill stock-pill-low">
                <StoreIcon name="clock" :size="14" />
                <span>Menunggu Konfirmasi WhatsApp &amp; Pembayaran Manual</span>
              </span>
              <span class="spec-mono" style="color: var(--text-muted);">{{ order.orderRef }}</span>
            </div>
            <h1 class="store-section-title">Ringkasan Pesanan Siap Dikirim</h1>
            <p class="body-copy">
              Pesanan belum dibayar otomatis. Kirim ringkasan berikut ke WhatsApp bengkel kami agar admin dapat memverifikasi stok batch dan mengirimkan instruksi transfer/QRIS.
            </p>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <a
              :href="order.waUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-primary"
            >
              <StoreIcon name="whatsapp" :size="17" />
              <span>Kirim Pesanan via WhatsApp</span>
            </a>
            <button type="button" class="btn-secondary" @click="copyOrderText">
              <StoreIcon :name="copied ? 'check' : 'copy'" :size="16" />
              <span>{{ copied ? 'Tersalin' : 'Salin Rincian' }}</span>
            </button>
          </div>
        </div>

        <div v-if="!isOnline" class="form-feedback-box form-feedback-warning" role="status">
          <StoreIcon name="wifi-off" :size="18" />
          <span>Perangkat sedang offline. Anda dapat menyalin teks rincian order terlebih dahulu, lalu kirim via WhatsApp begitu terhubung kembali.</span>
        </div>

        <div class="two-col-layout">
          <div class="summary-box" style="display: grid; gap: 16px;">
            <h2 class="store-sub-title">Item dalam Pesanan</h2>
            <div style="display: grid; gap: 12px;">
              <div
                v-for="item in order.items"
                :key="item.sku + item.variantLabel"
                style="display: grid; grid-template-columns: 60px 1fr auto; gap: 12px; align-items: center; padding-bottom: 12px; border-bottom: 1px solid var(--border-subtle);"
              >
                <img :src="item.imageUrl" :alt="item.name" style="width: 60px; height: 46px; object-fit: cover; border-radius: var(--radius-sm);" />
                <div>
                  <strong style="display: block; font-size: 0.96rem;">{{ item.name }}</strong>
                  <span class="body-copy" style="font-size: 0.84rem;">
                    {{ item.variantLabel }} | <span class="spec-mono">{{ item.sku }}</span> | {{ item.quantity }} x {{ formatRupiah(item.unitPrice) }}
                  </span>
                </div>
                <strong class="price-tabular">{{ formatRupiah(item.lineTotal) }}</strong>
              </div>
            </div>

            <div>
              <div class="summary-line">
                <span>Subtotal Produk</span>
                <span class="price-tabular">{{ formatRupiah(order.subtotal) }}</span>
              </div>
              <div class="summary-line">
                <span>Ongkir ({{ order.shippingZoneLabel }}, {{ order.billableKg }} kg)</span>
                <span class="price-tabular">{{ order.shippingFee === 0 ? 'Gratis (Rp 0)' : formatRupiah(order.shippingFee) }}</span>
              </div>
              <div class="summary-line summary-total">
                <span>Total Estimasi Bayar</span>
                <span class="price-tabular">{{ formatRupiah(order.grandTotal) }}</span>
              </div>
            </div>
          </div>

          <aside class="summary-box summary-box--sticky" style="display: grid; gap: 14px; align-content: start;">
            <h2 class="store-sub-title">Data Pengiriman &amp; Teks WhatsApp</h2>
            <div class="spotlight-spec-table" style="margin: 0;">
              <div class="spotlight-spec-row">
                <span>Penerima</span>
                <strong>{{ order.buyerName }}</strong>
              </div>
              <div class="spotlight-spec-row">
                <span>WhatsApp</span>
                <strong class="spec-mono">{{ order.buyerPhone }}</strong>
              </div>
              <div class="spotlight-spec-row">
                <span>Alamat</span>
                <strong>{{ order.buyerAddress }}{{ order.postalCode ? ` ${order.postalCode}` : '' }}</strong>
              </div>
              <div class="spotlight-spec-row">
                <span>Estimasi Tiba</span>
                <strong>{{ order.shippingEta }}</strong>
              </div>
              <div class="spotlight-spec-row">
                <span>Metode Bayar</span>
                <strong>{{ order.paymentMethod }}</strong>
              </div>
            </div>

            <pre
              style="white-space: pre-wrap; padding: 12px; border-radius: var(--radius-md); background: var(--bg-cream); border: 1px solid var(--border-subtle); font-family: var(--font-mono); font-size: 0.84rem; margin: 0; line-height: 1.5;"
            >{{ order.messageText }}</pre>

            <div style="display: flex; flex-wrap: wrap; gap: 10px;">
              <button
                v-if="cart.totalQty > 0"
                type="button"
                class="btn-secondary"
                @click="clearCartAfterDispatch"
              >
                Kosongkan Keranjang Sekarang
              </button>
              <RouterLink to="/catalog/" class="btn-ghost">Kembali ke Katalog</RouterLink>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </section>
</template>

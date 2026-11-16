<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { formatRupiah } from '../data/products';
import {
  calculateShippingFee,
  DEFAULT_BUSINESS_INFO,
  PAYMENT_METHODS,
  SHIPPING_ZONES
} from '../data/storefront';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';
import StoreIcon from '../components/StoreIcon.vue';

const router = useRouter();
const cart = useCartStore();
const cms = useStoreCmsStore();

const buyerName = ref('');
const buyerPhone = ref('');
const buyerEmail = ref('');
const shippingRegion = ref<string>('jawa');
const paymentMethodId = ref<string>(PAYMENT_METHODS[0].id);
const buyerAddress = ref('');
const postalCode = ref('');
const orderNotes = ref('');

const fieldErrors = ref<Record<string, string>>({});
const formBannerError = ref('');

const shippingCalc = computed(() =>
  calculateShippingFee(
    shippingRegion.value,
    cart.totalWeightGrams,
    cart.subtotal,
    DEFAULT_BUSINESS_INFO.freeShippingThreshold
  )
);

const selectedPayment = computed(
  () => PAYMENT_METHODS.find(m => m.id === paymentMethodId.value) || PAYMENT_METHODS[0]
);

const grandTotal = computed(() => cart.subtotal + shippingCalc.value.fee);
const isOnline = computed(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

const activeStep = computed(() => {
  if (!buyerName.value.trim() || !buyerPhone.value.trim()) return 1;
  if (buyerAddress.value.trim().length < 12) return 2;
  return 3;
});

function validateForm(): boolean {
  const errs: Record<string, string> = {};
  const name = buyerName.value.trim();
  const phoneDigits = buyerPhone.value.replace(/[^0-9]/g, '');
  const email = buyerEmail.value.trim();
  const address = buyerAddress.value.trim();
  const zip = postalCode.value.trim();

  if (name.length < 3) {
    errs.buyerName = 'Nama lengkap penerima minimal 3 karakter.';
  }
  if (!/^(08|628)[0-9]{7,12}$/.test(phoneDigits)) {
    errs.buyerPhone = 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 081234567890 atau 6281234567890).';
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errs.buyerEmail = 'Format alamat email tidak valid.';
  }
  if (address.length < 12) {
    errs.buyerAddress = 'Mohon isi alamat lengkap (jalan, nomor rumah, kecamatan, kota) minimal 12 karakter.';
  }
  if (zip && !/^[0-9]{5}$/.test(zip)) {
    errs.postalCode = 'Kode pos harus terdiri dari 5 digit angka.';
  }

  fieldErrors.value = errs;
  return Object.keys(errs).length === 0;
}

function clearFieldError(key: string) {
  if (fieldErrors.value[key]) {
    const next = { ...fieldErrors.value };
    delete next[key];
    fieldErrors.value = next;
  }
}

function generateOrderRef(): string {
  const d = new Date();
  const datePart = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const randPart = String(Math.floor(1000 + Math.random() * 9000));
  return `KRL-${datePart}-${randPart}`;
}

function handleSubmit() {
  formBannerError.value = '';

  if (cart.detailedItems.length === 0) {
    formBannerError.value = 'Keranjang Anda kosong. Tambahkan minimal satu produk sebelum melanjutkan checkout.';
    return;
  }

  if (!validateForm()) {
    formBannerError.value = 'Periksa kembali kolom bertanda merah sebelum membuat ringkasan pesanan.';
    const firstKey = Object.keys(fieldErrors.value)[0];
    if (firstKey) {
      document.getElementById(firstKey)?.focus();
    }
    return;
  }

  const orderRef = generateOrderRef();
  const waNumber = (cms.contactInfo.whatsappNumber || '6281234567890').replace(/[^0-9]/g, '');
  const name = buyerName.value.trim();
  const phone = buyerPhone.value.trim();
  const address = buyerAddress.value.trim();
  const zip = postalCode.value.trim();
  const notes = orderNotes.value.trim();

  const lines = [
    `Halo ${cms.brandName}, saya ingin mengonfirmasi pesanan:`,
    `No. Referensi: ${orderRef}`,
    ...cart.detailedItems.map(
      i => `- ${i.product.name} [${i.product.sku}] (${i.variantLabel}) x${i.quantity} = ${formatRupiah(i.lineTotal)}`
    ),
    `Subtotal: ${formatRupiah(cart.subtotal)}`,
    `Pengiriman (${shippingCalc.value.zone.label}, ${shippingCalc.value.billableKg} kg): ${shippingCalc.value.isFreeShipping ? 'Gratis (Rp 0)' : formatRupiah(shippingCalc.value.fee)}`,
    `Total Estimasi Bayar: ${formatRupiah(grandTotal.value)}`,
    `Metode Konfirmasi Bayar: ${selectedPayment.value.label}`,
    `Penerima: ${name} (${phone})`,
    `Alamat: ${address}${zip ? ' ' + zip : ''}`,
    ...(notes ? [`Catatan: ${notes}`] : [])
  ];

  const messageText = lines.join('\n');
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(messageText)}`;

  cart.saveOrderConfirmation({
    orderRef,
    createdAtIso: new Date().toISOString(),
    buyerName: name,
    buyerPhone: phone,
    buyerEmail: buyerEmail.value.trim() || undefined,
    buyerAddress: address,
    postalCode: zip || undefined,
    notes: notes || undefined,
    shippingZoneLabel: shippingCalc.value.zone.label,
    shippingEta: shippingCalc.value.zone.etaDays,
    billableKg: shippingCalc.value.billableKg,
    paymentMethod: selectedPayment.value.label,
    items: cart.detailedItems.map(i => ({
      sku: `${i.product.sku}-${i.variantOption.skuSuffix}`,
      name: i.product.name,
      variantLabel: i.variantLabel,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      lineTotal: i.lineTotal,
      imageUrl: i.variantOption.imageUrl || i.product.imageUrl
    })),
    subtotal: cart.subtotal,
    shippingFee: shippingCalc.value.fee,
    grandTotal: grandTotal.value,
    waUrl,
    messageText
  });

  cart.pushToast(`Ringkasan pesanan ${orderRef} siap dikonfirmasi.`, 'success');
  void router.push('/order-confirmation/');
}
</script>

<template>
  <section class="section-block" data-cms-id="section_checkout">
    <div class="container">
      <BreadcrumbsNav
        :items="[
          { label: 'Beranda', to: '/' },
          { label: 'Keranjang', to: '/cart/' },
          { label: 'Checkout & Pengiriman' }
        ]"
      />

      <h1 class="store-section-title" style="margin-bottom: 18px;">Checkout &amp; Konfirmasi Pesanan</h1>

      <div class="checkout-steps" aria-label="Tahapan Checkout">
        <div class="checkout-step-item" :class="{ 'is-active': activeStep >= 1 }">
          <span class="step-badge-num">1</span>
          <span>Data Penerima</span>
        </div>
        <div class="checkout-step-item" :class="{ 'is-active': activeStep >= 2 }">
          <span class="step-badge-num">2</span>
          <span>Pengiriman &amp; Pembayaran</span>
        </div>
        <div class="checkout-step-item" :class="{ 'is-active': activeStep >= 3 }">
          <span class="step-badge-num">3</span>
          <span>Buat Ringkasan Order</span>
        </div>
      </div>

      <div v-if="!isOnline" class="form-feedback-box form-feedback-warning" style="margin-bottom: 20px;" role="status">
        <StoreIcon name="wifi-off" :size="18" />
        <div>
          <strong>Anda sedang offline.</strong>
          Ringkasan pesanan tetap dapat disusun, namun membuka tautan WhatsApp membutuhkan koneksi internet aktif.
        </div>
      </div>

      <div class="two-col-layout">
        <form id="checkout-form" class="summary-box" novalidate @submit.prevent="handleSubmit">
          <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px;">
            <div>
              <h2 class="store-sub-title" style="margin-bottom: 4px;">1. Identitas Penerima</h2>
              <p class="body-copy" style="font-size: 0.85rem;">Pastikan nomor WhatsApp aktif untuk menerima nomor resi dan konfirmasi stok.</p>
            </div>

            <div class="two-col-equal" style="gap: 14px;">
              <div>
                <label for="buyerName" class="field-label">Nama Lengkap Penerima *</label>
                <input
                  id="buyerName"
                  v-model="buyerName"
                  name="buyerName"
                  type="text"
                  class="input-field"
                  style="width: 100%;"
                  placeholder="Nama penerima paket"
                  autocomplete="name"
                  required
                  @input="clearFieldError('buyerName')"
                />
                <p v-if="fieldErrors.buyerName" class="field-error-text">{{ fieldErrors.buyerName }}</p>
              </div>

              <div>
                <label for="buyerPhone" class="field-label">Nomor WhatsApp Aktif *</label>
                <input
                  id="buyerPhone"
                  v-model="buyerPhone"
                  name="buyerPhone"
                  type="tel"
                  class="input-field"
                  style="width: 100%;"
                  placeholder="0812xxxxxxxx"
                  autocomplete="tel"
                  required
                  @input="clearFieldError('buyerPhone')"
                />
                <p v-if="fieldErrors.buyerPhone" class="field-error-text">{{ fieldErrors.buyerPhone }}</p>
              </div>
            </div>

            <div>
              <label for="buyerEmail" class="field-label">Email (Opsional, untuk salinan rincian)</label>
              <input
                id="buyerEmail"
                v-model="buyerEmail"
                name="buyerEmail"
                type="email"
                class="input-field"
                style="width: 100%;"
                placeholder="nama@domain.com"
                autocomplete="email"
                @input="clearFieldError('buyerEmail')"
              />
              <p v-if="fieldErrors.buyerEmail" class="field-error-text">{{ fieldErrors.buyerEmail }}</p>
            </div>

            <div style="padding-top: 10px; border-top: 1px solid var(--border-subtle);">
              <h2 class="store-sub-title" style="margin-bottom: 12px;">2. Alamat &amp; Zona Pengiriman</h2>

              <div class="checkout-zone-row" style="margin-bottom: 14px;">
                <div>
                  <label for="shippingRegion" class="field-label">Zona Pengiriman (Tarif per kg)</label>
                  <select id="shippingRegion" v-model="shippingRegion" name="shippingRegion" class="select-field" style="width: 100%;">
                    <option v-for="z in SHIPPING_ZONES" :key="z.id" :value="z.id">
                      {{ z.label }} - {{ formatRupiah(z.baseRateFirstKg) }}/kg
                    </option>
                  </select>
                  <p class="body-copy" style="font-size: 0.78rem; margin-top: 5px;">
                    Estimasi tiba {{ shippingCalc.zone.etaDays }} | {{ shippingCalc.zone.courierNote }}
                  </p>
                </div>

                <div>
                  <label for="postalCode" class="field-label">Kode Pos (Opsional)</label>
                  <input
                    id="postalCode"
                    v-model="postalCode"
                    name="postalCode"
                    type="text"
                    inputmode="numeric"
                    maxlength="5"
                    class="input-field"
                    style="width: 100%;"
                    placeholder="Contoh: 40114"
                    autocomplete="postal-code"
                    @input="clearFieldError('postalCode')"
                  />
                  <p v-if="fieldErrors.postalCode" class="field-error-text">{{ fieldErrors.postalCode }}</p>
                </div>
              </div>

              <div style="margin-bottom: 14px;">
                <label for="buyerAddress" class="field-label">Alamat Lengkap Pengiriman *</label>
                <textarea
                  id="buyerAddress"
                  v-model="buyerAddress"
                  name="buyerAddress"
                  class="textarea-field"
                  placeholder="Nama jalan, nomor rumah/kantor, RT/RW, kelurahan, kecamatan, dan kota..."
                  autocomplete="street-address"
                  required
                  @input="clearFieldError('buyerAddress')"
                ></textarea>
                <p v-if="fieldErrors.buyerAddress" class="field-error-text">{{ fieldErrors.buyerAddress }}</p>
              </div>

              <div>
                <label for="orderNotes" class="field-label">Catatan Pesanan / Permintaan Bungkus Kado (Opsional)</label>
                <input
                  id="orderNotes"
                  v-model="orderNotes"
                  type="text"
                  class="input-field"
                  style="width: 100%;"
                  placeholder="Contoh: Bungkus kertas kraft tanpa nota harga"
                />
              </div>
            </div>

            <div style="padding-top: 10px; border-top: 1px solid var(--border-subtle);">
              <h2 class="store-sub-title" style="margin-bottom: 10px;">3. Metode Konfirmasi Pembayaran</h2>
              <div style="display: grid; gap: 10px;">
                <label
                  v-for="method in PAYMENT_METHODS"
                  :key="method.id"
                  style="display: grid; grid-template-columns: 20px 1fr; gap: 10px; padding: 12px 14px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); cursor: pointer;"
                  :style="{
                    borderColor: paymentMethodId === method.id ? 'var(--accent-text)' : undefined,
                    background: paymentMethodId === method.id ? 'var(--accent-soft)' : 'var(--bg-canvas)'
                  }"
                >
                  <input
                    v-model="paymentMethodId"
                    type="radio"
                    name="paymentMethod"
                    :value="method.id"
                    style="margin-top: 3px; accent-color: var(--accent);"
                  />
                  <div>
                    <strong style="display: block; font-size: 0.9rem; color: var(--text-primary);">{{ method.label }}</strong>
                    <span class="body-copy" style="font-size: 0.81rem;">{{ method.instruction }}</span>
                  </div>
                </label>
              </div>
            </div>

            <div class="form-feedback-box" style="background: var(--bg-cream);" role="note">
              <StoreIcon name="info" :size="18" />
              <div style="font-size: 0.83rem; color: var(--text-secondary);">
                <strong>Transparansi Transaksi:</strong> Sistem ini membuat ringkasan order resmi untuk dikirim ke WhatsApp admin bengkel. Tidak ada penagihan kartu otomatis atau klaim pembayaran lunas sebelum Anda mentransfer dan dikonfirmasi admin.
              </div>
            </div>

            <div
              v-if="formBannerError"
              id="checkout-feedback"
              class="form-feedback-box form-feedback-error"
              role="alert"
            >
              <StoreIcon name="alert" :size="18" />
              <span>{{ formBannerError }}</span>
            </div>

            <button
              type="submit"
              class="btn-primary"
              style="width: 100%;"
              :disabled="cart.detailedItems.length === 0"
            >
              <span>Buat Ringkasan Order &amp; Lanjut Konfirmasi</span>
              <StoreIcon name="arrow-right" :size="16" />
            </button>
          </div>
        </form>

        <aside id="checkout-summary-mount" class="summary-box" style="display: grid; gap: 12px;">
          <template v-if="cart.detailedItems.length === 0">
            <h2 class="store-sub-title">Keranjang Masih Kosong</h2>
            <p class="body-copy">Tambahkan produk terlebih dahulu sebelum mengisi formulir checkout.</p>
            <RouterLink to="/catalog/" class="btn-primary">Buka Katalog Produk</RouterLink>
          </template>

          <template v-else>
            <h2 class="store-sub-title">Rincian Pesanan ({{ cart.totalQty }} item)</h2>
            <div style="display: grid; gap: 10px;">
              <div
                v-for="i in cart.detailedItems"
                :key="`${i.productId}::${i.variantId}`"
                style="display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; align-items: center; padding-bottom: 10px; border-bottom: 1px solid var(--border-subtle);"
              >
                <img
                  :src="i.variantOption.imageUrl || i.product.imageUrl"
                  :alt="i.product.imageAlt"
                  style="width: 52px; height: 40px; object-fit: cover; border-radius: var(--radius-sm);"
                />
                <div style="min-width: 0;">
                  <strong style="display: block; font-size: 0.86rem; color: var(--text-primary);">{{ i.product.name }}</strong>
                  <span class="body-copy" style="font-size: 0.78rem;">{{ i.variantLabel }} x{{ i.quantity }}</span>
                </div>
                <strong class="price-tabular" style="font-size: 0.88rem;">{{ formatRupiah(i.lineTotal) }}</strong>
              </div>
            </div>

            <div>
              <div class="summary-line">
                <span>Subtotal Produk</span>
                <span class="price-tabular">{{ formatRupiah(cart.subtotal) }}</span>
              </div>
              <div class="summary-line">
                <span>Berat Total ({{ (cart.totalWeightGrams / 1000).toFixed(2) }} kg)</span>
                <span class="price-tabular">Dibulatkan {{ shippingCalc.billableKg }} kg</span>
              </div>
              <div class="summary-line">
                <span>Ongkos Kirim ({{ shippingCalc.zone.label }})</span>
                <span class="price-tabular">
                  {{ shippingCalc.isFreeShipping ? 'Gratis (Rp 0)' : formatRupiah(shippingCalc.fee) }}
                </span>
              </div>
              <div class="summary-line summary-total">
                <span>Total Estimasi</span>
                <span class="price-tabular">{{ formatRupiah(grandTotal) }}</span>
              </div>
            </div>

            <RouterLink to="/cart/" class="footer-link" style="font-size: 0.84rem; font-weight: 600;">
              Ubah Item atau Kuantitas di Keranjang
            </RouterLink>
          </template>
        </aside>
      </div>
    </div>
  </section>
</template>

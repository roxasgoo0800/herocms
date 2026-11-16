<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { UMKM_MENU } from '../data/menu';
import { useUmkmStore } from '../stores/umkmStore';

const route = useRoute();
const store = useUmkmStore();

const customerName = ref('');
const orderType = ref('Pre-Order Ambil di Toko');
const orderItem = ref(UMKM_MENU[0].name);
const pickupDate = ref('');
const orderNotes = ref('');
const validationError = ref('');
const composedWaUrl = ref('');

const orderOptions = computed(() =>
  UMKM_MENU.map(m => ({ value: m.name, label: `${m.name} (${m.priceText})` }))
);

watch(
  () => route.query.item,
  val => {
    if (typeof val === 'string' && val.trim()) {
      const match = UMKM_MENU.find(m => m.name === val);
      if (match) orderItem.value = match.name;
    }
  },
  { immediate: true }
);

function handleSubmitOrder() {
  validationError.value = '';
  composedWaUrl.value = '';

  if (!customerName.value.trim() || !pickupDate.value.trim()) {
    validationError.value = 'Mohon lengkapi nama pemesan dan tanggal atau jam pengambilan/kunjungan.';
    return;
  }

  const lines = [
    `Halo ${store.siteConfig.siteName || 'Kedai Sinar Pagi'}, saya ingin melakukan ${orderType.value}:`,
    `Nama: ${customerName.value.trim()}`,
    `Pilihan: ${orderItem.value}`,
    `Tanggal/Waktu: ${pickupDate.value.trim()}`,
    orderNotes.value.trim() ? `Catatan: ${orderNotes.value.trim()}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  composedWaUrl.value = `https://wa.me/${store.cleanWhatsapp}?text=${encodeURIComponent(lines)}`;
}
</script>

<template>
  <section class="section-block" data-cms-id="section_order_form">
    <div class="container two-col-grid">
      <div>
        <h1 class="section-title">Pemesanan &amp; Reservasi Meja</h1>
        <p class="lead-copy" style="margin-top: 12px;">
          Isi formulir di samping untuk menyusun format pesanan rapi yang langsung dikirim ke WhatsApp kasir kami.
        </p>
      </div>

      <form id="umkm-order-form" class="craft-card" novalidate @submit.prevent="handleSubmitOrder">
        <div>
          <label for="customerName" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Nama Pemesan</label>
          <input id="customerName" v-model="customerName" type="text" class="input-field" placeholder="Nama Anda" required />
        </div>

        <div>
          <label for="orderType" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Jenis Permintaan</label>
          <select id="orderType" v-model="orderType" class="select-field">
            <option value="Pre-Order Ambil di Toko">Pre-Order Ambil di Toko</option>
            <option value="Pesan Antar Area Kota">Pesan Antar Area Kota</option>
            <option value="Reservasi Meja / Pertemuan">Reservasi Meja / Pertemuan</option>
          </select>
        </div>

        <div>
          <label for="orderItem" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Pilihan Menu / Paket</label>
          <select id="orderItem" v-model="orderItem" class="select-field">
            <option v-for="opt in orderOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>

        <div>
          <label for="pickupDate" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Tanggal &amp; Jam</label>
          <input id="pickupDate" v-model="pickupDate" type="text" class="input-field" placeholder="Misal: Besok pukul 08.30 WIB" required />
        </div>

        <div>
          <label for="orderNotes" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Catatan Tambahan</label>
          <textarea
            id="orderNotes"
            v-model="orderNotes"
            class="textarea-field"
            placeholder="Tingkat gula, jumlah orang, atau alamat pengantaran..."
          />
        </div>

        <button type="submit" class="btn-primary">Susun Pesanan WhatsApp</button>

        <div
          v-if="validationError || composedWaUrl"
          id="umkm-order-feedback"
          class="info-board"
          style="margin-top: 12px;"
          role="status"
          aria-live="polite"
        >
          <p v-if="validationError">{{ validationError }}</p>
          <template v-else-if="composedWaUrl">
            <p style="margin-bottom: 10px;">
              Format pesanan Anda sudah siap. Klik tombol di bawah untuk mengirimkannya langsung ke WhatsApp pengelola.
            </p>
            <a :href="composedWaUrl" target="_blank" rel="noopener noreferrer" class="btn-primary">
              Kirim Pesanan via WhatsApp
            </a>
          </template>
        </div>
      </form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useCartStore } from '../stores/cartStore';
import { useStoreCmsStore } from '../stores/storeCmsStore';
import BreadcrumbsNav from '../components/BreadcrumbsNav.vue';
import StoreIcon from '../components/StoreIcon.vue';

const cart = useCartStore();
const cms = useStoreCmsStore();

const senderName = ref('');
const senderContact = ref('');
const topic = ref('Pertanyaan Produk & Stok');
const message = ref('');
const fieldErrors = ref<Record<string, string>>({});
const formError = ref('');
const preparedMessage = ref<{ waUrl: string; mailtoUrl: string; previewText: string } | null>(null);

const cleanWaNumber = computed(() => cms.contactInfo.whatsappNumber.replace(/[^0-9]/g, '') || '6281234567890');

function clearFieldError(key: string) {
  if (fieldErrors.value[key]) {
    const next = { ...fieldErrors.value };
    delete next[key];
    fieldErrors.value = next;
  }
}

function validateContactForm(): boolean {
  const errs: Record<string, string> = {};
  const name = senderName.value.trim();
  const contact = senderContact.value.trim();
  const body = message.value.trim();

  if (name.length < 2) {
    errs['contact-name'] = 'Nama lengkap minimal 2 karakter.';
  }
  const phoneDigits = contact.replace(/[^0-9]/g, '');
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const isValidPhone = /^(08|628)[0-9]{7,12}$/.test(phoneDigits);
  if (!isValidEmail && !isValidPhone) {
    errs['contact-reply'] = 'Masukkan nomor WhatsApp aktif (08.../628...) atau alamat email yang valid.';
  }
  if (body.length < 10) {
    errs['contact-message'] = 'Tuliskan isi pesan minimal 10 karakter agar tim kami dapat membantu dengan tepat.';
  }

  fieldErrors.value = errs;
  return Object.keys(errs).length === 0;
}

function handleContactSubmit() {
  formError.value = '';
  preparedMessage.value = null;

  if (!validateContactForm()) {
    formError.value = 'Mohon periksa kolom yang ditandai sebelum menyiapkan pesan Anda.';
    const firstKey = Object.keys(fieldErrors.value)[0];
    if (firstKey) {
      document.getElementById(firstKey)?.focus();
    }
    return;
  }

  const name = senderName.value.trim();
  const contact = senderContact.value.trim();
  const body = message.value.trim();

  const previewText = [
    `Halo ${cms.brandName},`,
    `Nama: ${name}`,
    `Kontak: ${contact}`,
    `Topik: ${topic.value}`,
    `Pesan: ${body}`
  ].join('\n');

  const waUrl = `https://wa.me/${cleanWaNumber.value}?text=${encodeURIComponent(previewText)}`;
  const mailtoUrl = `mailto:${encodeURIComponent(cms.contactInfo.email)}?subject=${encodeURIComponent(`[${topic.value}] ${name}`)}&body=${encodeURIComponent(previewText)}`;

  preparedMessage.value = { waUrl, mailtoUrl, previewText };
  cart.pushToast('Pesan siap diteruskan lewat WhatsApp atau email.', 'success');
}
</script>

<template>
  <section class="section-block" data-cms-id="section_contact">
    <div class="container">
      <BreadcrumbsNav :items="[{ label: 'Beranda', to: '/' }, { label: 'Hubungi Kami' }]" />

      <div style="margin-bottom: 32px;">
        <span class="store-kicker">Kontak Bengkel &amp; Layanan Pelanggan</span>
        <h1 class="store-section-title" style="margin-top: 4px;">{{ cms.contactInfo.title }}</h1>
        <p class="lead-copy" style="margin-top: 8px; max-width: 64ch;">{{ cms.contactInfo.description }}</p>
      </div>

      <div class="two-col-layout">
        <div class="summary-box" style="display: grid; gap: 18px;">
          <h2 class="store-sub-title">Informasi Bengkel &amp; Kanal Resmi</h2>

          <div style="display: grid; gap: 14px;">
            <div style="display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: start;">
              <StoreIcon name="map-pin" :size="20" />
              <div>
                <strong style="display: block;">Alamat Bengkel &amp; Pengiriman</strong>
                <span class="body-copy">{{ cms.contactInfo.address }}, {{ cms.contactInfo.city }}</span>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: start;">
              <StoreIcon name="whatsapp" :size="20" />
              <div>
                <strong style="display: block;">WhatsApp Konfirmasi Pesanan</strong>
                <a
                  :href="`https://wa.me/${cleanWaNumber}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="footer-link"
                  style="font-weight: 600; color: var(--accent-text);"
                >
                  +{{ cleanWaNumber }}
                </a>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: start;">
              <StoreIcon name="mail" :size="20" />
              <div>
                <strong style="display: block;">Email Resmi</strong>
                <a
                  :href="`mailto:${cms.contactInfo.email}`"
                  class="footer-link"
                  style="font-weight: 600; color: var(--accent-text);"
                >
                  {{ cms.contactInfo.email }}
                </a>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: start;">
              <StoreIcon name="clock" :size="20" />
              <div>
                <strong style="display: block;">Jam Operasional</strong>
                <span class="body-copy">{{ cms.contactInfo.operatingHours }}</span>
              </div>
            </div>
          </div>

          <div style="padding-top: 14px; border-top: 1px solid var(--border-subtle); display: flex; flex-wrap: wrap; gap: 10px;">
            <RouterLink to="/shipping-policy/" class="btn-secondary">Kebijakan Pengiriman</RouterLink>
            <RouterLink to="/return-policy/" class="btn-secondary">Kebijakan Pengembalian</RouterLink>
          </div>
        </div>

        <form id="contact-form" class="summary-box" novalidate style="display: grid; gap: 14px;" @submit.prevent="handleContactSubmit">
          <h2 class="store-sub-title">Kirim Pesan atau Konsultasi</h2>

          <div>
            <label for="contact-name" class="field-label">Nama Lengkap *</label>
            <input
              id="contact-name"
              v-model="senderName"
              type="text"
              class="input-field"
              style="width: 100%;"
              placeholder="Nama Anda"
              required
              :aria-invalid="Boolean(fieldErrors['contact-name'])"
              :aria-describedby="fieldErrors['contact-name'] ? 'err-contact-name' : undefined"
              @input="clearFieldError('contact-name')"
            />
            <p v-if="fieldErrors['contact-name']" id="err-contact-name" class="field-error-text" role="alert">
              {{ fieldErrors['contact-name'] }}
            </p>
          </div>

          <div>
            <label for="contact-reply" class="field-label">Nomor WhatsApp atau Email Balasan *</label>
            <input
              id="contact-reply"
              v-model="senderContact"
              type="text"
              class="input-field"
              style="width: 100%;"
              placeholder="0812... atau nama@domain.com"
              required
              :aria-invalid="Boolean(fieldErrors['contact-reply'])"
              :aria-describedby="fieldErrors['contact-reply'] ? 'err-contact-reply' : undefined"
              @input="clearFieldError('contact-reply')"
            />
            <p v-if="fieldErrors['contact-reply']" id="err-contact-reply" class="field-error-text" role="alert">
              {{ fieldErrors['contact-reply'] }}
            </p>
          </div>

          <div>
            <label for="contact-topic" class="field-label">Topik Pertanyaan</label>
            <select id="contact-topic" v-model="topic" class="select-field" style="width: 100%;">
              <option value="Pertanyaan Produk & Stok">Pertanyaan Produk &amp; Stok</option>
              <option value="Konsultasi Ukuran Kemeja / Tas">Konsultasi Ukuran Kemeja / Tas</option>
              <option value="Pesanan Batch Korporasi / Kado">Pesanan Batch Korporasi / Kado</option>
              <option value="Klaim Penukaran Varian">Klaim Penukaran Varian</option>
            </select>
          </div>

          <div>
            <label for="contact-message" class="field-label">Isi Pesan *</label>
            <textarea
              id="contact-message"
              v-model="message"
              class="textarea-field"
              placeholder="Tuliskan nama produk, ukuran atau jumlah yang ingin ditanyakan..."
              required
              :aria-invalid="Boolean(fieldErrors['contact-message'])"
              :aria-describedby="fieldErrors['contact-message'] ? 'err-contact-message' : undefined"
              @input="clearFieldError('contact-message')"
            ></textarea>
            <p v-if="fieldErrors['contact-message']" id="err-contact-message" class="field-error-text" role="alert">
              {{ fieldErrors['contact-message'] }}
            </p>
          </div>

          <button type="submit" class="btn-primary">Siapkan Pesan</button>

          <div v-if="formError" class="form-feedback-box form-feedback-error" role="alert">
            <StoreIcon name="alert" :size="18" />
            <span>{{ formError }}</span>
          </div>

          <div v-else-if="preparedMessage" class="summary-box" style="background: var(--bg-cream); display: grid; gap: 10px;" role="status">
            <strong>Format Pesan Siap Dikirim</strong>
            <pre style="white-space: pre-wrap; font-family: var(--font-mono); font-size: 0.81rem; margin: 0;">{{ preparedMessage.previewText }}</pre>
            <div style="display: flex; flex-wrap: wrap; gap: 10px;">
              <a :href="preparedMessage.waUrl" target="_blank" rel="noopener noreferrer" class="btn-primary">
                <StoreIcon name="whatsapp" :size="16" />
                <span>Kirim via WhatsApp</span>
              </a>
              <a :href="preparedMessage.mailtoUrl" class="btn-secondary">
                <StoreIcon name="mail" :size="16" />
                <span>Buka Aplikasi Email</span>
              </a>
            </div>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

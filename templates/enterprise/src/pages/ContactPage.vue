<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue';
import { ENTERPRISE_GLOBAL_FAQS } from '../data/enterprise-data';
import { useCmsStore } from '../stores/cmsStore';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const cms = useCmsStore();

const fullName = ref('');
const workEmail = ref('');
const topic = ref(cms.services[0]?.title || 'Arsitektur Cloud Landing Zone & Orkestrasi Kontainer');
const details = ref('');
const feedbackMessage = ref('');
const isError = ref(false);
const errors = reactive<Record<string, string>>({});
const openFaqIdx = ref<number | null>(0);

function clearErr(field: string) {
  if (errors[field]) delete errors[field];
}

async function handleSubmit() {
  Object.keys(errors).forEach(k => delete errors[k]);
  const name = fullName.value.trim();
  const email = workEmail.value.trim();
  const summary = details.value.trim();

  if (name.length < 3) errors.fullName = 'Masukkan nama lengkap Anda (min. 3 karakter).';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.workEmail = 'Masukkan alamat email kerja yang valid.';
  }
  if (summary.length < 15) {
    errors.details = 'Tuliskan kebutuhan atau pertanyaan teknis minimal 15 karakter.';
  }

  const keys = Object.keys(errors);
  if (keys.length > 0) {
    isError.value = true;
    feedbackMessage.value = 'Mohon periksa kembali kolom yang ditandai sebelum menyiapkan pesan.';
    await nextTick();
    document.getElementById(keys[0])?.focus();
    return;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    isError.value = true;
    feedbackMessage.value =
      'Perangkat sedang offline. Silakan salin alamat email resmi atau tunggu koneksi aktif sebelum mengirimkan pesan eksternal.';
    return;
  }

  isError.value = false;
  feedbackMessage.value = `Validasi pesan berhasil untuk topik "${topic.value}". Karena situs ini berjalan sebagai frontend statis independen, silakan kirimkan pesan Anda langsung melalui email ${cms.contactInfo.email} atau ajukan formulir lengkap di halaman Pengajuan Konsultasi.`;
}
</script>

<template>
  <section class="section-block" data-cms-id="section_contact">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Kontak & Kantor Praktik' }]" />

      <div class="two-col-grid" style="align-items: start;">
        <div>
          <span class="mono-label">KORESPONDENSI RESMI &amp; LOKASI KANTOR</span>
          <h1
            class="display-title"
            style="margin-top: 8px;"
            data-cms-child="section_contact_heading"
            data-cms-field="content.title"
          >
            {{ cms.contactInfo.title }}
          </h1>
          <p
            class="lead-copy"
            style="margin-top: 14px;"
            data-cms-child="section_contact_text"
            data-cms-field="content.description"
          >
            {{ cms.contactInfo.description }}
          </p>

          <div class="spec-panel" style="margin-top: 26px;">
            <div class="spec-row">
              <span class="spec-key">EMAIL RESMI</span>
              <a :href="`mailto:${cms.contactInfo.email}`" class="spec-val" data-config="contactEmail">
                {{ cms.contactInfo.email }}
              </a>
            </div>
            <div class="spec-row">
              <span class="spec-key">TELEPON</span>
              <span class="spec-val" data-config="contactPhone">{{ cms.contactInfo.phone }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">JAM OPERASIONAL</span>
              <span class="spec-val">{{ cms.contactInfo.operatingHours }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">KANTOR JAKARTA</span>
              <span class="spec-val" style="max-width: 34ch;" data-config="officeAddress">{{ cms.contactInfo.address }}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">KANTOR SURABAYA</span>
              <span class="spec-val" style="max-width: 34ch;">{{ cms.contactInfo.secondaryOffice }}</span>
            </div>
          </div>

          <div class="hero-actions">
            <RouterLink to="/consultation" class="btn-primary">
              <span>Buka Formulir Konsultasi Lengkap</span>
              <EnterpriseIcon name="arrow-right" :size="16" />
            </RouterLink>
            <a
              :href="`https://wa.me/${cms.contactInfo.whatsappNumber}`"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-secondary"
            >
              <span>Koordinasi WhatsApp</span>
            </a>
          </div>
        </div>

        <form id="enterprise-contact-form" class="form-panel" novalidate @submit.prevent="handleSubmit">
          <h2 class="subsection-title" style="margin-bottom: 18px;">Kirim Pesan Cepat</h2>

          <div class="form-field">
            <label for="fullName" class="form-label">Nama Lengkap &amp; Jabatan *</label>
            <input
              id="fullName"
              v-model="fullName"
              name="fullName"
              type="text"
              class="form-input"
              placeholder="Nama lengkap Anda"
              autocomplete="name"
              required
              :aria-invalid="Boolean(errors.fullName)"
              :aria-describedby="errors.fullName ? 'err-fullName' : undefined"
              @input="clearErr('fullName')"
            />
            <span v-if="errors.fullName" id="err-fullName" class="field-error-text" role="alert">
              {{ errors.fullName }}
            </span>
          </div>

          <div class="form-field">
            <label for="workEmail" class="form-label">Email Kerja *</label>
            <input
              id="workEmail"
              v-model="workEmail"
              name="workEmail"
              type="email"
              class="form-input"
              placeholder="nama@perusahaan.co.id"
              autocomplete="email"
              required
              :aria-invalid="Boolean(errors.workEmail)"
              :aria-describedby="errors.workEmail ? 'err-workEmail' : undefined"
              @input="clearErr('workEmail')"
            />
            <span v-if="errors.workEmail" id="err-workEmail" class="field-error-text" role="alert">
              {{ errors.workEmail }}
            </span>
          </div>

          <div class="form-field">
            <label for="topic" class="form-label">Topik Konsultasi</label>
            <select id="topic" v-model="topic" name="topic" class="form-select">
              <option v-for="srv in cms.services" :key="srv.slug" :value="srv.title">
                {{ srv.title }}
              </option>
              <option value="Tinjauan Kepatuhan & NDA Awal">Tinjauan Kepatuhan &amp; NDA Awal</option>
            </select>
          </div>

          <div class="form-field">
            <label for="details" class="form-label">Ringkasan Sistem &amp; Kebutuhan *</label>
            <textarea
              id="details"
              v-model="details"
              name="details"
              class="form-textarea"
              placeholder="Ceritakan arsitektur saat ini, jumlah pengguna aktif, atau kendala yang ingin dievaluasi..."
              required
              :aria-invalid="Boolean(errors.details)"
              :aria-describedby="errors.details ? 'err-details' : undefined"
              @input="clearErr('details')"
            ></textarea>
            <span v-if="errors.details" id="err-details" class="field-error-text" role="alert">
              {{ errors.details }}
            </span>
          </div>

          <button type="submit" class="btn-primary" style="width: 100%; margin-top: 8px;">
            Validasi &amp; Siapkan Pengajuan
          </button>

          <div
            v-if="feedbackMessage"
            id="contact-form-feedback"
            class="form-feedback"
            :class="{ 'is-error': isError }"
            role="status"
            aria-live="polite"
            style="margin-top: 16px;"
          >
            {{ feedbackMessage }}
          </div>
        </form>
      </div>

      <div class="surface-card" style="margin-top: 56px;">
        <span class="mono-label">PERTANYAAN UMUM KLIEN B2B</span>
        <h2 class="subsection-title" style="margin-top: 6px;">Proses Kerja &amp; Kerahasiaan</h2>
        <div class="faq-stack" style="margin-top: 12px;">
          <div v-for="(faq, idx) in ENTERPRISE_GLOBAL_FAQS" :key="faq.question" class="faq-item">
            <button
              type="button"
              class="faq-trigger"
              :aria-expanded="openFaqIdx === idx ? 'true' : 'false'"
              @click="openFaqIdx = openFaqIdx === idx ? null : idx"
            >
              <span>{{ faq.question }}</span>
              <EnterpriseIcon :name="openFaqIdx === idx ? 'chevron-up' : 'chevron-down'" :size="18" />
            </button>
            <div v-if="openFaqIdx === idx" class="faq-body">
              <p>{{ faq.answer }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

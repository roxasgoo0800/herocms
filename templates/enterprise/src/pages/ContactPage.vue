<script setup lang="ts">
import { ref } from 'vue';
import { useCmsStore } from '../stores/cmsStore';

const cms = useCmsStore();

const fullName = ref('');
const workEmail = ref('');
const topic = ref('Arsitektur Cloud & Kontainer');
const details = ref('');
const feedbackMessage = ref('');
const isError = ref(false);

function handleSubmit() {
  const name = fullName.value.trim();
  const email = workEmail.value.trim();
  const summary = details.value.trim();

  if (!name || !email || !email.includes('@') || summary.length < 15) {
    isError.value = true;
    feedbackMessage.value =
      'Mohon lengkapi nama, email kerja yang valid, serta ringkasan kebutuhan minimal 15 karakter.';
    return;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    isError.value = true;
    feedbackMessage.value =
      'Koneksi internet terputus. Pengiriman formulir memerlukan koneksi aktif; silakan hubungi kami kembali saat online atau kirim email langsung.';
    return;
  }

  isError.value = false;
  const emailTarget = cms.siteConfig.contactEmail || 'arsitektur@nusantaracloud.id';
  feedbackMessage.value = `Validasi formulir berhasil untuk topik "${topic.value}". Karena situs ini berjalan sebagai frontend statis independen, silakan teruskan ringkasan Anda ke ${emailTarget} atau hubungkan form ke webhook Anda.`;
}
</script>

<template>
  <section class="section-block">
    <div class="container two-col-grid">
      <div>
        <nav class="page-breadcrumb" aria-label="Breadcrumb">
          <RouterLink to="/">Beranda</RouterLink>
          <span>/</span>
          <span>Kontak</span>
        </nav>
        <h1 class="display-title">Jadwalkan Tinjauan Arsitektur</h1>
        <p class="lead-copy" style="margin-top: 14px;">Sampaikan konteks sistem, target jadwal, dan kendala infrastruktur yang sedang dihadapi tim Anda.</p>

        <div class="spec-panel" style="margin-top: 28px;">
          <div class="spec-row">
            <span class="spec-key">EMAIL RESMI</span>
            <a :href="`mailto:${cms.siteConfig.contactEmail}`" class="spec-val" data-config="contactEmail">{{ cms.siteConfig.contactEmail }}</a>
          </div>
          <div class="spec-row">
            <span class="spec-key">TELEPON</span>
            <span class="spec-val" data-config="contactPhone">{{ cms.siteConfig.contactPhone }}</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">KANTOR</span>
            <span class="spec-val" data-config="officeAddress">{{ cms.siteConfig.officeAddress }}</span>
          </div>
        </div>
      </div>

      <form id="enterprise-contact-form" class="form-panel" novalidate @submit.prevent="handleSubmit">
        <h2 class="card-title" style="margin-bottom: 18px;">Formulir Kebutuhan Teknis</h2>
        <div class="form-field">
          <label for="fullName" class="form-label">Nama Lengkap &amp; Jabatan</label>
          <input id="fullName" v-model="fullName" name="fullName" type="text" class="form-input" placeholder="Nama lengkap Anda" required />
        </div>
        <div class="form-field">
          <label for="workEmail" class="form-label">Email Kerja</label>
          <input id="workEmail" v-model="workEmail" name="workEmail" type="email" class="form-input" placeholder="nama@perusahaan.co.id" required />
        </div>
        <div class="form-field">
          <label for="topic" class="form-label">Topik Konsultasi</label>
          <select id="topic" v-model="topic" name="topic" class="form-select">
            <option value="Arsitektur Cloud & Kontainer">Arsitektur Cloud &amp; Kontainer</option>
            <option value="Basis Data Multi-Tenant RLS">Basis Data Multi-Tenant RLS</option>
            <option value="Audit Keamanan & Pentest">Audit Keamanan &amp; Pentest</option>
          </select>
        </div>
        <div class="form-field">
          <label for="details" class="form-label">Ringkasan Sistem &amp; Kebutuhan</label>
          <textarea id="details" v-model="details" name="details" class="form-textarea" placeholder="Ceritakan arsitektur saat ini, jumlah pengguna, atau target rilis..." required />
        </div>
        <button type="submit" class="btn-primary" style="width: 100%;">Validasi &amp; Siapkan Pengajuan</button>
        <div
          v-if="feedbackMessage"
          id="contact-form-feedback"
          class="form-feedback"
          :class="{ 'is-error': isError }"
          role="status"
          aria-live="polite"
        >
          {{ feedbackMessage }}
        </div>
      </form>
    </div>
  </section>
</template>

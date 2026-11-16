<script setup lang="ts">
import { ref } from 'vue';
import { usePortfolioStore } from '../stores/portfolioStore';

const cms = usePortfolioStore();
const senderName = ref('');
const senderEmail = ref('');
const message = ref('');
const feedback = ref('');

function handleSubmit() {
  const n = senderName.value.trim();
  const e = senderEmail.value.trim();
  const m = message.value.trim();
  if (!n || !e.includes('@') || m.length < 12) {
    feedback.value = 'Mohon lengkapi nama, email valid, dan pesan minimal 12 karakter.';
    return;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    feedback.value = 'Koneksi internet terputus. Pengiriman email atau pesan membutuhkan koneksi internet aktif.';
    return;
  }
  const emailTo = cms.siteConfig.contactEmail || 'contact@rizalpratama.cloud';
  feedback.value = `Validasi pesan berhasil. Karena situs statis tidak mengirim email secara langsung, silakan kirimkan pesan Anda melalui mailto ke ${emailTo}.`;
}
</script>

<template>
  <section class="section-block">
    <div class="container two-col-grid">
      <div>
        <span class="mono-tag">HUBUNGI LANGSUNG</span>
        <h1 class="section-heading" style="margin-top:8px;">Kontak &amp; Kolaborasi Teknis</h1>
        <p class="lead-text" style="margin-top:12px;">Tersedia untuk diskusi arsitektur sistem terdistribusi, audit keamanan layanan Go/TypeScript, dan posisi engineering senior.</p>
        <div class="panel-card" style="margin-top:24px;">
          <p class="body-text">
            <strong>Email:</strong>
            <a :href="`mailto:${cms.siteConfig.contactEmail}`" data-config="contactEmail">{{ cms.siteConfig.contactEmail }}</a>
          </p>
          <p class="body-text">
            <strong>GitHub:</strong>
            <a :href="cms.siteConfig.githubUrl" target="_blank" rel="noopener noreferrer" data-config="githubUrl">{{ cms.siteConfig.githubUrl }}</a>
          </p>
        </div>
      </div>

      <form id="portfolio-contact-form" class="panel-card" novalidate @submit.prevent="handleSubmit">
        <h2 class="card-heading">Kirim Pesan</h2>
        <div>
          <label for="senderName" class="body-text" style="display:block; margin-bottom:6px;">Nama</label>
          <input id="senderName" v-model="senderName" name="senderName" type="text" class="form-input" placeholder="Nama Anda" required />
        </div>
        <div>
          <label for="senderEmail" class="body-text" style="display:block; margin-bottom:6px;">Email</label>
          <input id="senderEmail" v-model="senderEmail" name="senderEmail" type="email" class="form-input" placeholder="email@contoh.com" required />
        </div>
        <div>
          <label for="message" class="body-text" style="display:block; margin-bottom:6px;">Pesan</label>
          <textarea id="message" v-model="message" name="message" class="form-textarea" placeholder="Ceritakan konteks atau pertanyaan Anda..." required />
        </div>
        <button type="submit" class="btn-primary">Validasi Pesan</button>
        <p v-if="feedback" id="portfolio-contact-feedback" class="body-text" role="status" aria-live="polite">{{ feedback }}</p>
      </form>
    </div>
  </section>
</template>

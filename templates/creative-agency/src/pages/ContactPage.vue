<script setup lang="ts">
import { ref } from 'vue';
import { useAgencyStore } from '../stores/agencyStore';

const store = useAgencyStore();
const clientName = ref('');
const clientEmail = ref('');
const projectBrief = ref('');
const feedbackMessage = ref('');

function handleSubmitBrief() {
  const name = clientName.value.trim();
  const email = clientEmail.value.trim();
  const scope = projectBrief.value.trim();

  if (!name || !email.includes('@') || scope.length < 15) {
    feedbackMessage.value = 'Mohon isi nama, email valid, serta ringkasan brief minimal 15 karakter.';
    return;
  }

  const targetEmail = store.siteConfig.contactEmail || 'halo@ruangbentuk.studio';
  feedbackMessage.value = `Brief untuk ${name} telah tervalidasi. Karena template statis ini belum terhubung ke server email, silakan kirimkan salinan brief Anda ke ${targetEmail}.`;
}
</script>

<template>
  <section class="section-block" data-cms-id="section_contact_brief">
    <div class="container two-col-grid">
      <div>
        <h1 class="atelier-heading">Kirimkan Brief Proyek</h1>
        <p class="lead-copy" style="margin-top: 12px;">
          Ceritakan kebutuhan identitas, publikasi, atau situs web yang ingin Anda bangun bersama studio kami.
        </p>
        <p class="body-copy" style="margin-top: 12px;">
          Email Studio:
          <a :href="`mailto:${store.siteConfig.contactEmail}`" data-config="contactEmail">
            {{ store.siteConfig.contactEmail }}
          </a>
        </p>
      </div>

      <form id="atelier-brief-form" class="poster-card" novalidate @submit.prevent="handleSubmitBrief">
        <div>
          <label for="clientName" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Nama / Lembaga</label>
          <input id="clientName" v-model="clientName" type="text" class="input-field" placeholder="Nama Anda" required />
        </div>
        <div>
          <label for="clientEmail" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Email</label>
          <input id="clientEmail" v-model="clientEmail" type="email" class="input-field" placeholder="nama@instansi.id" required />
        </div>
        <div>
          <label for="projectBrief" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Ringkasan Brief</label>
          <textarea
            id="projectBrief"
            v-model="projectBrief"
            class="textarea-field"
            placeholder="Tujuan proyek, target audiens, dan estimasi jadwal..."
            required
          />
        </div>
        <button type="submit" class="btn-primary">Validasi Brief</button>
        <p v-if="feedbackMessage" id="atelier-brief-feedback" class="body-copy" role="status" aria-live="polite">
          {{ feedbackMessage }}
        </p>
      </form>
    </div>
  </section>
</template>

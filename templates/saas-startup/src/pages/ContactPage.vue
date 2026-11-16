<script setup lang="ts">
import { ref } from 'vue';
import { useSaasStore } from '../stores/saasStore';

const store = useSaasStore();
const orgName = ref('');
const workEmail = ref('');
const feedbackMessage = ref('');

function handleSubmit() {
  const org = orgName.value.trim();
  const email = workEmail.value.trim();
  if (!org || !email.includes('@')) {
    feedbackMessage.value = 'Mohon isi nama organisasi dan email kerja yang valid.';
    return;
  }
  const targetEmail = store.siteConfig.contactEmail || 'tim@kataliscloud.id';
  feedbackMessage.value = `Data uji coba tervalidasi untuk ${org}. Hubungkan form ini ke webhook pendaftaran Anda atau hubungi ${targetEmail}.`;
}
</script>

<template>
  <section class="section-block" data-cms-id="section_contact">
    <div class="container two-col-grid">
      <div>
        <h1 class="saas-heading">Mulai Uji Coba Infrastruktur</h1>
        <p class="lead-copy" style="margin-top: 12px;">
          Kirim permintaan akses lingkungan sandbox atau diskusikan kebutuhan kapasitas tim Anda.
        </p>
        <p class="body-copy" style="margin-top: 14px;">
          Email Tim:
          <a :href="`mailto:${store.siteConfig.contactEmail}`" data-config="contactEmail">
            {{ store.siteConfig.contactEmail }}
          </a>
        </p>
      </div>

      <form id="saas-contact-form" class="surface-box" novalidate @submit.prevent="handleSubmit">
        <div>
          <label for="orgName" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Nama Organisasi / Tim</label>
          <input id="orgName" v-model="orgName" type="text" class="input-field" placeholder="Nama perusahaan atau tim" required />
        </div>
        <div>
          <label for="workEmail" style="display:block; font-weight:600; font-size:0.88rem; margin-bottom:6px;">Email Kerja</label>
          <input id="workEmail" v-model="workEmail" type="email" class="input-field" placeholder="nama@organisasi.id" required />
        </div>
        <button type="submit" class="btn-primary">Validasi Permintaan</button>
        <p v-if="feedbackMessage" id="saas-contact-feedback" class="body-copy" role="status" aria-live="polite">
          {{ feedbackMessage }}
        </p>
      </form>
    </div>
  </section>
</template>

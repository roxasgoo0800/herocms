<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useCmsStore } from '../stores/cmsStore';
import {
  submitConsultationDraft,
  type SubmissionBoundaryResult
} from '../services/inquirySubmission';
import EnterpriseBreadcrumbs from '../components/EnterpriseBreadcrumbs.vue';
import EnterpriseIcon from '../components/EnterpriseIcon.vue';

const route = useRoute();
const cms = useCmsStore();

const fullName = ref('');
const organization = ref('');
const roleTitle = ref('');
const workEmail = ref('');
const phone = ref('');
const selectedServiceSlug = ref(
  String(route.query.service || cms.services[0]?.slug || 'cloud-foundation')
);
const selectedSectorId = ref(
  String(route.query.sector || cms.industries[0]?.id || 'fintech')
);
const timelineWindow = ref('4 - 8 Minggu');
const teamScale = ref('5 - 20 Insinyur');
const investmentScope = ref('Pendampingan Arsitektur & Implementasi (6-12 Minggu)');
const requireNda = ref(true);
const contextSummary = ref('');
const honeypotWebsite = ref('');

const errors = reactive<Record<string, string>>({});
const submissionResult = ref<SubmissionBoundaryResult | null>(null);
const copiedBrief = ref(false);

watch(
  () => route.query,
  q => {
    if (typeof q.service === 'string' && cms.services.some(s => s.slug === q.service)) {
      selectedServiceSlug.value = q.service;
    }
    if (typeof q.sector === 'string' && cms.industries.some(i => i.id === q.sector)) {
      selectedSectorId.value = q.sector;
    }
  }
);

const activeService = computed(
  () => cms.services.find(s => s.slug === selectedServiceSlug.value) || cms.services[0]
);
const activeSector = computed(
  () => cms.industries.find(i => i.id === selectedSectorId.value) || cms.industries[0]
);

function clearErr(key: string) {
  if (errors[key]) delete errors[key];
}

function generateInquiryRef(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `NCS-${ymd}-${rnd}`;
}

async function handleSubmit() {
  if (honeypotWebsite.value.trim() !== '') {
    return;
  }
  Object.keys(errors).forEach(k => delete errors[k]);
  const nameClean = fullName.value.trim();
  const orgClean = organization.value.trim();
  const emailClean = workEmail.value.trim();
  const summaryClean = contextSummary.value.trim();

  if (nameClean.length < 3) errors.fullName = 'Masukkan nama penanggung jawab minimal 3 karakter.';
  if (orgClean.length < 2) errors.organization = 'Masukkan nama perusahaan atau instansi.';
  if (!emailClean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
    errors.workEmail = 'Masukkan alamat email korporat yang valid.';
  }
  if (summaryClean.length < 20) {
    errors.contextSummary = 'Jelaskan konteks teknis, kendala, atau target sistem minimal 20 karakter.';
  }

  const keys = Object.keys(errors);
  if (keys.length > 0) {
    await nextTick();
    document.getElementById(`cons-${keys[0]}`)?.focus();
    return;
  }

  const refCode = generateInquiryRef();
  const srvTitle = activeService.value?.title || selectedServiceSlug.value;
  const secLabel = activeSector.value?.name || selectedSectorId.value;
  const briefLines = [
    `[${refCode}] Pengajuan Tinjauan Arsitektur - ${cms.brandName}`,
    `Nama: ${nameClean}${roleTitle.value.trim() ? ` (${roleTitle.value.trim()})` : ''}`,
    `Organisasi: ${orgClean}`,
    `Email / Telepon: ${emailClean}${phone.value.trim() ? ` | ${phone.value.trim()}` : ''}`,
    `Topik Layanan: ${srvTitle}`,
    `Sektor Industri: ${secLabel}`,
    `Skema Penugasan: ${investmentScope.value}`,
    `Skala Tim Teknis: ${teamScale.value} | Target Jadwal: ${timelineWindow.value}`,
    `Kebutuhan NDA Awal: ${requireNda.value ? 'Ya, siapkan dokumen NDA sebelum berbagi detail' : 'Diskusi umum awal'}`,
    '',
    'Ringkasan Kebutuhan:',
    summaryClean
  ];
  const briefText = briefLines.join('\n');
  const mailSubject = encodeURIComponent(`[${refCode}] Tinjauan Arsitektur - ${orgClean}`);
  const mailBody = encodeURIComponent(briefText);
  const mailtoHref = `mailto:${cms.contactInfo.email}?subject=${mailSubject}&body=${mailBody}`;

  submissionResult.value = await submitConsultationDraft({
    inquiryRef: refCode,
    fullName: nameClean,
    organization: orgClean,
    roleTitle: roleTitle.value.trim(),
    workEmail: emailClean,
    phone: phone.value.trim(),
    serviceSlug: selectedServiceSlug.value,
    serviceTitle: srvTitle,
    sectorId: selectedSectorId.value,
    sectorLabel: secLabel,
    timelineWindow: timelineWindow.value,
    teamScale: teamScale.value,
    requireNda: requireNda.value,
    contextSummary: summaryClean,
    createdAtIso: new Date().toISOString(),
    briefText,
    mailtoHref
  });
}

async function copyBrief() {
  if (!submissionResult.value) return;
  try {
    await navigator.clipboard.writeText(submissionResult.value.draft.briefText);
    copiedBrief.value = true;
    window.setTimeout(() => {
      copiedBrief.value = false;
    }, 2200);
  } catch {
    copiedBrief.value = false;
  }
}
</script>

<template>
  <section class="section-block" data-cms-id="section_consultation">
    <div class="container">
      <EnterpriseBreadcrumbs :items="[{ label: 'Beranda', to: '/' }, { label: 'Pengajuan Konsultasi' }]" />

      <span class="mono-label">PENGAJUAN TINJAUAN ARSITEKTUR B2B</span>
      <h1 class="display-title" style="margin-top: 8px; max-width: 24ch;">
        Susun Ringkasan Kebutuhan Sistem &amp; Jadwal Konsultasi
      </h1>
      <p class="lead-copy" style="max-width: 66ch; margin-top: 14px;">
        Lengkapi spesifikasi konteks proyek di bawah untuk menghasilkan dokumen brief terstruktur yang dapat langsung dikirimkan ke tim arsitek kami melalui email resmi atau koordinasi NDA.
      </p>

      <div class="two-col-asymmetric" style="margin-top: 32px;">
        <div v-if="submissionResult" id="consultation-result-panel" class="surface-card" style="padding: 32px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span class="status-tag status-tag--amber">Ringkasan Siap Dikirim (Mode Frontend Statis)</span>
            <span class="mono-label">{{ submissionResult.draft.inquiryRef }}</span>
          </div>

          <h2 class="subsection-title" style="margin-top: 6px;">Brief Tinjauan Arsitektur Terbentuk</h2>
          <p class="body-copy">{{ submissionResult.statusNote }}</p>

          <pre class="brief-preview-box">{{ submissionResult.draft.briefText }}</pre>

          <div class="hero-actions" style="margin-top: 12px;">
            <a :href="submissionResult.draft.mailtoHref" class="btn-primary">
              <EnterpriseIcon name="mail" :size="16" />
              <span>Buka Draft Email ke {{ cms.contactInfo.email }}</span>
            </a>
            <button type="button" class="btn-secondary" @click="copyBrief">
              <EnterpriseIcon :name="copiedBrief ? 'check' : 'copy'" :size="16" />
              <span>{{ copiedBrief ? 'Brief Tersalin' : 'Salin Teks Brief' }}</span>
            </button>
            <button type="button" class="btn-secondary" @click="submissionResult = null">
              Ubah Isian Formulir
            </button>
          </div>
        </div>

        <form v-else id="enterprise-consultation-form" class="form-panel" novalidate @submit.prevent="handleSubmit">
          <h2 class="subsection-title" style="margin-bottom: 18px;">Data Pengajuan &amp; Ruang Lingkup</h2>

          <!-- Honeypot anti-spam field -->
          <div style="position: absolute; left: -9999px; opacity: 0; pointer-events: none;" aria-hidden="true">
            <label for="cons-company-website">Website Perusahaan (Jangan diisi)</label>
            <input id="cons-company-website" v-model="honeypotWebsite" type="text" tabindex="-1" autocomplete="off" />
          </div>

          <div class="two-col-grid" style="gap: 16px;">
            <div class="form-field">
              <label for="cons-fullName" class="form-label">Nama Lengkap Penanggung Jawab *</label>
              <input
                id="cons-fullName"
                v-model="fullName"
                type="text"
                class="form-input"
                placeholder="Nama lengkap"
                autocomplete="name"
                required
                :aria-invalid="Boolean(errors.fullName)"
                :aria-describedby="errors.fullName ? 'err-cons-fullName' : undefined"
                @input="clearErr('fullName')"
              />
              <span v-if="errors.fullName" id="err-cons-fullName" class="field-error-text" role="alert">
                {{ errors.fullName }}
              </span>
            </div>

            <div class="form-field">
              <label for="cons-organization" class="form-label">Nama Perusahaan / Instansi *</label>
              <input
                id="cons-organization"
                v-model="organization"
                type="text"
                class="form-input"
                placeholder="PT / Instansi Anda"
                autocomplete="organization"
                required
                :aria-invalid="Boolean(errors.organization)"
                :aria-describedby="errors.organization ? 'err-cons-organization' : undefined"
                @input="clearErr('organization')"
              />
              <span v-if="errors.organization" id="err-cons-organization" class="field-error-text" role="alert">
                {{ errors.organization }}
              </span>
            </div>
          </div>

          <div class="two-col-grid" style="gap: 16px;">
            <div class="form-field">
              <label for="cons-roleTitle" class="form-label">Jabatan / Divisi (Opsional)</label>
              <input
                id="cons-roleTitle"
                v-model="roleTitle"
                type="text"
                class="form-input"
                placeholder="Mis. CTO / VP Engineering / Kepala TI"
              />
            </div>

            <div class="form-field">
              <label for="cons-workEmail" class="form-label">Email Kerja *</label>
              <input
                id="cons-workEmail"
                v-model="workEmail"
                type="email"
                class="form-input"
                placeholder="nama@perusahaan.co.id"
                autocomplete="email"
                required
                :aria-invalid="Boolean(errors.workEmail)"
                :aria-describedby="errors.workEmail ? 'err-cons-workEmail' : undefined"
                @input="clearErr('workEmail')"
              />
              <span v-if="errors.workEmail" id="err-cons-workEmail" class="field-error-text" role="alert">
                {{ errors.workEmail }}
              </span>
            </div>
          </div>

          <div class="two-col-grid" style="gap: 16px;">
            <div class="form-field">
              <label for="cons-service" class="form-label">Layanan Prioritas</label>
              <select id="cons-service" v-model="selectedServiceSlug" class="form-select">
                <option v-for="srv in cms.services" :key="srv.slug" :value="srv.slug">
                  {{ srv.code }} - {{ srv.title }}
                </option>
              </select>
            </div>

            <div class="form-field">
              <label for="cons-sector" class="form-label">Sektor Bisnis / Industri</label>
              <select id="cons-sector" v-model="selectedSectorId" class="form-select">
                <option v-for="ind in cms.industries" :key="ind.id" :value="ind.id">
                  {{ ind.name }}
                </option>
              </select>
            </div>
          </div>

          <div class="two-col-grid" style="gap: 16px;">
            <div class="form-field">
              <label for="cons-teamScale" class="form-label">Skala Tim Teknis Internal</label>
              <select id="cons-teamScale" v-model="teamScale" class="form-select">
                <option value="1 - 4 Insinyur">1 - 4 Insinyur</option>
                <option value="5 - 20 Insinyur">5 - 20 Insinyur</option>
                <option value="21 - 50 Insinyur">21 - 50 Insinyur</option>
                <option value="> 50 Insinyur Lintas Unit">&gt; 50 Insinyur Lintas Unit</option>
              </select>
            </div>

            <div class="form-field">
              <label for="cons-timeline" class="form-label">Target Mulai / Jadwal</label>
              <select id="cons-timeline" v-model="timelineWindow" class="form-select">
                <option value="Segera (1 - 2 Minggu)">Segera (1 - 2 Minggu)</option>
                <option value="4 - 8 Minggu">4 - 8 Minggu</option>
                <option value="Kuartal Berikutnya">Kuartal Berikutnya</option>
                <option value="Eksplorasi Anggaran Tahunan">Eksplorasi Anggaran Tahunan</option>
              </select>
            </div>
          </div>

          <div class="two-col-grid" style="gap: 16px;">
            <div class="form-field">
              <label for="cons-investmentScope" class="form-label">Skema Penugasan yang Diinginkan</label>
              <select id="cons-investmentScope" v-model="investmentScope" class="form-select">
                <option value="Audit & Cetak Biru Arsitektur (3-4 Minggu)">Audit &amp; Cetak Biru Arsitektur (3-4 Minggu)</option>
                <option value="Pendampingan Arsitektur & Implementasi (6-12 Minggu)">Pendampingan Arsitektur &amp; Implementasi (6-12 Minggu)</option>
                <option value="Tinjauan Keamanan & Kesiapan Rilis Produksi">Tinjauan Keamanan &amp; Kesiapan Rilis Produksi</option>
              </select>
            </div>

            <div class="form-field">
              <label for="cons-phone" class="form-label">Nomor Telepon / WhatsApp (Opsional)</label>
              <input id="cons-phone" v-model="phone" type="tel" class="form-input" placeholder="+62 8..." autocomplete="tel" />
            </div>
          </div>

          <div class="form-field">
            <label for="cons-contextSummary" class="form-label">Ringkasan Arsitektur &amp; Sasaran Proyek *</label>
            <textarea
              id="cons-contextSummary"
              v-model="contextSummary"
              class="form-textarea"
              placeholder="Jelaskan tumpukan sistem saat ini, kendala operasional, atau target pencapaian yang diharapkan..."
              required
              :aria-invalid="Boolean(errors.contextSummary)"
              :aria-describedby="errors.contextSummary ? 'err-cons-contextSummary' : undefined"
              @input="clearErr('contextSummary')"
            ></textarea>
            <span v-if="errors.contextSummary" id="err-cons-contextSummary" class="field-error-text" role="alert">
              {{ errors.contextSummary }}
            </span>
          </div>

          <label class="checkbox-row">
            <input v-model="requireNda" type="checkbox" />
            <span class="meta-copy">
              Sertakan permintaan persiapan Perjanjian Kerahasiaan (NDA) sebelum sesi peninjauan kode atau topologi sistem.
            </span>
          </label>

          <p class="meta-copy" style="margin-bottom: 14px;">
            Dengan menyiapkan pengajuan ini, Anda menyetujui tata cara penanganan data pada
            <RouterLink to="/privacy" style="font-weight: 600; color: var(--accent-primary);">
              Kebijakan Privasi
            </RouterLink>.
          </p>

          <button type="submit" class="btn-primary" style="width: 100%;">
            Validasi &amp; Susun Brief Konsultasi
          </button>
        </form>

        <aside style="display: grid; gap: 20px;">
          <div class="surface-card">
            <span class="mono-label">RINGKASAN KONTEKS DIPILIH</span>
            <div class="spec-panel" style="margin-top: 8px;">
              <div class="spec-row">
                <span class="spec-key">LAYANAN</span>
                <span class="spec-val">{{ activeService?.code }} // {{ activeService?.shortTitle }}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">DURASI</span>
                <span class="spec-val">{{ activeService?.engagementDuration }}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">SEKTOR</span>
                <span class="spec-val">{{ activeSector?.name }}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">EMAIL RESMI</span>
                <span class="spec-val">{{ cms.contactInfo.email }}</span>
              </div>
            </div>
            <p class="meta-copy" style="margin-top: 12px;">
              Setiap pengajuan awal melalui antarmuka statis menghasilkan ringkasan siap salin sehingga tim keamanan Anda dapat memverifikasi isi sebelum dikirim via email perusahaan.
            </p>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

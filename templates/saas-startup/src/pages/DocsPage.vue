<script setup lang="ts">
import { computed, ref } from 'vue';

type DocTabKey = 'provision' | 'status' | 'rollback';

const activeTab = ref<DocTabKey>('provision');
const copied = ref(false);

const snippets: Record<DocTabKey, string> = {
  provision: `curl -X POST https://api.kataliscloud.id/v1/containers \\\n  -H "Authorization: Bearer <API_TOKEN>" \\\n  -d '{"name":"Portal Berita","subdomain":"portal-kita","templateId":"tpl_blog_editorial"}'`,
  status: `curl -X GET https://api.kataliscloud.id/v1/containers/cnt_91a4/stats \\\n  -H "Authorization: Bearer <API_TOKEN>"`,
  rollback: `curl -X POST https://api.kataliscloud.id/v1/containers/cnt_91a4/rollback \\\n  -H "Authorization: Bearer <API_TOKEN>"`
};

const tabs: { key: DocTabKey; label: string }[] = [
  { key: 'provision', label: 'Provision Kontainer' },
  { key: 'status', label: 'Ambil Telemetri' },
  { key: 'rollback', label: 'Rollback Snapshot' }
];

const currentSnippet = computed(() => snippets[activeTab.value]);

async function handleCopy() {
  try {
    await navigator.clipboard?.writeText(currentSnippet.value);
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    // clipboard optional
  }
}
</script>

<template>
  <section class="section-block" data-cms-id="section_api_docs">
    <div class="container">
      <h1 class="saas-heading" style="margin-bottom: 16px;">Referensi Cepat REST API</h1>
      <div class="tab-row" role="group" aria-label="Pilih Endpoint">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="tab-btn"
          :data-doc-tab="tab.key"
          :aria-pressed="activeTab === tab.key ? 'true' : 'false'"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="code-panel">
        <div style="display:flex; justify-content:flex-end; margin-bottom:10px;">
          <button
            id="copy-snippet-btn"
            type="button"
            class="btn-secondary"
            style="min-height:36px; color:#0f172a; background:#ffffff;"
            @click="handleCopy"
          >
            {{ copied ? 'Disalin' : 'Salin Perintah' }}
          </button>
        </div>
        <pre id="api-snippet-box" class="code-snippet" style="margin: 0;"><code>{{ currentSnippet }}</code></pre>
      </div>
    </div>
  </section>
</template>

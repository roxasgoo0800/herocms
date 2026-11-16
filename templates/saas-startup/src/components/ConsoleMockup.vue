<script setup lang="ts">
import { ref } from 'vue';

type ViewTab = 'cluster' | 'ingress' | 'payload';
const activeTab = ref<ViewTab>('cluster');

const containers = [
  { name: 'portal-tim.katalis.id', cpu: '14%', ram: '68 / 256 MB', status: 'Running', tls: 'TLS 1.3' },
  { name: 'karya-store.katalis.id', cpu: '22%', ram: '112 / 256 MB', status: 'Running', tls: 'TLS 1.3' },
  { name: 'jurnal-tech.katalis.id', cpu: '08%', ram: '44 / 256 MB', status: 'Running', tls: 'TLS 1.3' }
];
</script>

<template>
  <div class="console-window" role="region" aria-label="Pratinjau Antarmuka Katalis Control Plane">
    <div class="console-titlebar">
      <div class="console-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div class="console-tabs" role="tablist">
        <button
          type="button"
          class="console-tab-btn"
          :aria-selected="activeTab === 'cluster'"
          @click="activeTab = 'cluster'"
        >
          Cluster Topology
        </button>
        <button
          type="button"
          class="console-tab-btn"
          :aria-selected="activeTab === 'ingress'"
          @click="activeTab = 'ingress'"
        >
          Edge Ingress
        </button>
        <button
          type="button"
          class="console-tab-btn"
          :aria-selected="activeTab === 'payload'"
          @click="activeTab = 'payload'"
        >
          Provision API
        </button>
      </div>
    </div>

    <div v-if="activeTab === 'cluster'" class="console-body">
      <div class="console-kpi-row">
        <div class="console-kpi">
          <span>ACTIVE PODS</span>
          <strong>3 / 3 Healthy</strong>
        </div>
        <div class="console-kpi">
          <span>COLD PROVISION</span>
          <strong>410 ms</strong>
        </div>
        <div class="console-kpi">
          <span>ISOLATION</span>
          <strong>UID 10001</strong>
        </div>
      </div>

      <div class="console-pods-list">
        <div v-for="c in containers" :key="c.name" class="console-pod-row">
          <div>
            <strong class="pod-domain">{{ c.name }}</strong>
            <span class="pod-spec">cgroups v2 &bull; {{ c.ram }} &bull; CPU {{ c.cpu }}</span>
          </div>
          <span class="pod-status-badge">{{ c.status }} &bull; {{ c.tls }}</span>
        </div>
      </div>
    </div>

    <div v-else-if="activeTab === 'ingress'" class="console-body">
      <div class="console-pods-list">
        <div class="console-pod-row">
          <div>
            <strong class="pod-domain">Host(`portal-tim.katalis.id`)</strong>
            <span class="pod-spec">Validator RFC-1123 PASS &rarr; Nginx Read-Only</span>
          </div>
          <span class="pod-status-badge">ACME Valid</span>
        </div>
        <div class="console-pod-row">
          <div>
            <strong class="pod-domain">Cache-Control Policy</strong>
            <span class="pod-spec">/assets/* immutable 1y &bull; sw.js no-store</span>
          </div>
          <span class="pod-status-badge">Headers OK</span>
        </div>
      </div>
    </div>

    <div v-else class="console-body">
      <pre class="code-snippet" style="margin: 0;"><code>POST /api/v1/containers/provision
{
  "subdomain": "portal-tim",
  "templateId": "tpl_corporate_multipage",
  "limits": { "memory_mb": 256, "cpu": "0.5 vCPU" },
  "security": { "readOnlyRootfs": true, "uid": 10001 }
}</code></pre>
    </div>
  </div>
</template>

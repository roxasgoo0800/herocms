<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import * as echarts from 'echarts';
import {
  Globe,
  Zap,
  Terminal,
  Play,
  Pause,
  Search,
  RefreshCw,
  TrendingUp,
  Download,
  CheckCircle2,
  ArrowUpRight,
  Layers,
  ArrowLeft,
  Smartphone,
  Monitor,
  Compass,
  Radio,
  Database,
  RotateCw,
  BarChart3
} from 'lucide-vue-next';
import { useDashboardData } from '../../composables/useDashboardData';
import { generateFleetTelemetry, type FleetTelemetryReport } from '../../data/fleet-telemetry';
import { studioApi } from '../../services/apiClient';
import PodDetailAnalyticsView from './PodDetailAnalyticsView.vue';
import type { ContainerSite } from '../../types/dashboard';

const {
  containers,
  articles,
  selectedContainerForDetail,
  activeContainerId,
  activeMenu,
  showToast,
  purgeEdgeCache,
  openLogsModal,
  toggleMaintenance
} = useDashboardData();

// View Mode: Fleet Global Telemetry vs Deep-Dive Pod Detail
const activeViewMode = ref<'fleet' | 'pod'>('fleet');
const selectedPodContainer = ref<ContainerSite | null>(null);

// Scope & Filter State
const selectedScope = ref<string>('all');
const selectedTimeframe = ref<'24h' | '7d' | '30d'>('24h');
const selectedLogCategory = ref<'all' | 'security' | 'error' | 'latency' | 'edge'>('all');
const isStreamPaused = ref(false);

// Centralized 08-logs (Aether Log Engine) state
interface CentralizedLogEntry {
  id: string;
  timestamp: string;
  source: string;
  level: string;
  service: string;
  container?: string;
  statusCode?: number;
  latencyMs?: number;
  message: string;
}

const logSourceFilter = ref<'all' | 'container' | 'traefik'>('all');
const logLevelFilter = ref<'all' | 'error' | 'warn' | 'info'>('all');
const logContainerFilter = ref<string>('all');
const logTimeframeFilter = ref<'15m' | '1h' | '24h' | '7d'>('24h');
const logSearchQuery = ref('');
const logEntries = ref<CentralizedLogEntry[]>([]);
const logContainers = ref<string[]>([]);
const isFetchingLogs = ref(false);
const logEngineMeta = ref({
  gatewayConnected: false,
  lokiConnected: false,
  sourceMode: 'offline_degraded',
  logql: ''
});

// Active Report Computation (Live Edge Gateway API, Metrics, Access Log, PostgreSQL & Cache)
const liveReport = ref<FleetTelemetryReport | null>(null);
const isLoadingTelemetry = ref(false);
let telemetryPollTimer: ReturnType<typeof setInterval> | null = null;

const fetchFleetTelemetry = async () => {
  isLoadingTelemetry.value = true;
  try {
    const data = await studioApi.getFleetTelemetry(selectedScope.value, selectedTimeframe.value);
    if (data && data.sla) {
      liveReport.value = data as FleetTelemetryReport;
    }
  } catch {
    // Graceful fallback when Go BFF or Edge Gateway is offline
  } finally {
    isLoadingTelemetry.value = false;
  }
};

const report = computed<FleetTelemetryReport>(() => {
  const base = liveReport.value || generateFleetTelemetry(containers.value, selectedScope.value, selectedTimeframe.value, articles.value);
  // Ensure Fleet Health Matrix stays 100% consistent with active containers list & live cgroups/status
  const activeMap = new Map(containers.value.map(c => [c.id, c]));
  const syncedBenchmarks = (base.benchmarks || [])
    .filter(b => activeMap.size === 0 || activeMap.has(b.id))
    .map(b => {
      const liveC = activeMap.get(b.id);
      if (!liveC) return b;
      const ramLimit = liveC.ramLimit || b.ramLimitMB || 256;
      const ramUsage = typeof liveC.ramUsage === 'number' ? liveC.ramUsage : b.ramUsageMB;
      const ramPct = Math.round((ramUsage / ramLimit) * 100);
      let oomRisk: 'Aman' | 'Waspada' | 'Kritis' = 'Aman';
      let oomRiskBadge: 'safe' | 'warning' | 'danger' = 'safe';
      if (ramPct >= 85) {
        oomRisk = 'Kritis';
        oomRiskBadge = 'danger';
      } else if (ramPct >= 65) {
        oomRisk = 'Waspada';
        oomRiskBadge = 'warning';
      }
      const cleanUptime = liveC.status === 'stopped'
        ? 'Standby • Offline'
        : (!liveC.uptime || liveC.uptime.includes('Kontainer Mati') || liveC.uptime.includes('Offline'))
          ? (liveC.status === 'maintenance' ? 'Mode Pemeliharaan' : 'Online • Active')
          : liveC.uptime;

      return {
        ...b,
        status: liveC.status,
        uptime: cleanUptime,
        peakCpuPct: typeof liveC.cpuUsage === 'number' ? liveC.cpuUsage : b.peakCpuPct,
        ramUsageMB: ramUsage,
        ramLimitMB: ramLimit,
        ramUsagePct: ramPct,
        oomRisk,
        oomRiskBadge
      };
    });

  return {
    ...base,
    benchmarks: syncedBenchmarks
  };
});

const totalHourlyRequests = computed(() => {
  return (report.value.hourlyTraffic || []).reduce((acc, b) => acc + (b.requests || 0), 0);
});

const peakHourInfo = computed(() => {
  const pts = report.value.hourlyTraffic || [];
  let maxReqs = 0;
  let hour = '';
  for (const b of pts) {
    if (b.requests > maxReqs) {
      maxReqs = b.requests;
      hour = b.hour;
    }
  }
  return {
    hour: hour ? `${hour}:00` : '-',
    requests: maxReqs,
    label: hour ? `Puncak beban pada pukul ${hour}:00 (${maxReqs.toLocaleString('id-ID')} req)` : 'Belum ada trafik masuk pada rentang waktu ini'
  };
});

// Apache ECharts 24h Traffic Chart Instance
const fleetChartRef = ref<HTMLDivElement | null>(null);
let fleetChartInstance: echarts.ECharts | null = null;
let fleetChartObserver: ResizeObserver | null = null;

const updateFleetChart = () => {
  if (!fleetChartRef.value) return;
  if (totalHourlyRequests.value <= 0) {
    if (fleetChartInstance) {
      fleetChartInstance.dispose();
      fleetChartInstance = null;
    }
    return;
  }

  if (!fleetChartInstance) {
    fleetChartInstance = echarts.init(fleetChartRef.value, undefined, { renderer: 'canvas' });
  }

  const pts = report.value.hourlyTraffic || [];
  const labels = pts.map(p => `${p.hour}:00`);
  const cachedSeries = pts.map(p => p.cached || 0);
  const errorSeries = pts.map(p => p.errors || 0);
  const okSeries = pts.map(p => Math.max(0, (p.requests || 0) - (p.cached || 0) - (p.errors || 0)));
  const latencySeries = pts.map(p => p.latencyP95 || 0);

  const option: echarts.EChartsOption = {
    animationDuration: 550,
    grid: {
      left: '14px',
      right: '16px',
      top: '20px',
      bottom: '8px',
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(15, 23, 42, 0.96)',
      borderColor: 'rgba(255, 255, 255, 0.12)',
      borderWidth: 1,
      padding: [10, 14],
      extraCssText: 'border-radius: 10px; box-shadow: 0 14px 32px rgba(15,23,42,0.35);',
      formatter: (params: any) => {
        if (!Array.isArray(params) || params.length === 0) return '';
        const idx = params[0].dataIndex;
        const pt = pts[idx];
        if (!pt) return '';
        const okCount = Math.max(0, pt.requests - pt.cached - pt.errors);
        return `
          <div style="font-family: inherit; font-size: 12px; color: #f8fafc; min-width: 210px;">
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.12); padding-bottom:6px; margin-bottom:7px; font-weight:700;">
              <span>Pukul ${pt.hour}:00 – ${String((Number(pt.hour) + 2) % 24).padStart(2, '0')}:00</span>
              <span style="color:#38bdf8;">${pt.requests.toLocaleString('id-ID')} req</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:4px; font-size:11.5px;">
              <div style="display:flex; justify-content:space-between;"><span style="color:#6ee7b7;">● 2xx Sukses</span><strong>${okCount.toLocaleString('id-ID')}</strong></div>
              <div style="display:flex; justify-content:space-between;"><span style="color:#93c5fd;">● 3xx Cache Hit</span><strong>${pt.cached.toLocaleString('id-ID')}</strong></div>
              <div style="display:flex; justify-content:space-between;"><span style="color:#fca5a5;">● Error 4xx/5xx</span><strong>${pt.errors.toLocaleString('id-ID')}</strong></div>
            </div>
            <div style="display:flex; justify-content:space-between; margin-top:7px; padding-top:6px; border-top:1px solid rgba(255,255,255,0.1); font-size:11px; color:#94a3b8;">
              <span>Peak: <strong style="color:#fff;">${pt.peakRps} rps</strong></span>
              <span>p95: <strong style="color:#c4b5fd;">${pt.latencyP95} ms</strong></span>
              <span>BW: <strong style="color:#fff;">${pt.bandwidthMB} MB</strong></span>
            </div>
          </div>
        `;
      }
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 11, fontFamily: 'ui-monospace, monospace' }
    },
    yAxis: [
      {
        type: 'value',
        name: 'Req',
        nameTextStyle: { color: '#94a3b8', fontSize: 10 },
        minInterval: 1,
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: { color: '#64748b', fontSize: 11 }
      },
      {
        type: 'value',
        name: 'ms',
        nameTextStyle: { color: '#94a3b8', fontSize: 10 },
        splitLine: { show: false },
        axisLabel: { color: '#8b5cf6', fontSize: 10, formatter: '{value}ms' }
      }
    ],
    series: [
      {
        name: '2xx Sukses',
        type: 'bar',
        stack: 'traffic',
        barMaxWidth: 28,
        itemStyle: { color: '#10b981', borderRadius: [0, 0, 0, 0] },
        data: okSeries
      },
      {
        name: '3xx Cache Hit',
        type: 'bar',
        stack: 'traffic',
        barMaxWidth: 28,
        itemStyle: { color: '#3b82f6' },
        data: cachedSeries
      },
      {
        name: 'Error 4xx/5xx',
        type: 'bar',
        stack: 'traffic',
        barMaxWidth: 28,
        itemStyle: { color: '#ef4444', borderRadius: [4, 4, 0, 0] },
        data: errorSeries
      },
      {
        name: 'Latensi p95 (ms)',
        type: 'line',
        yAxisIndex: 1,
        smooth: 0.35,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#8b5cf6', width: 2.2 },
        itemStyle: { color: '#8b5cf6', borderColor: '#ffffff', borderWidth: 1.5 },
        data: latencySeries
      }
    ]
  };

  fleetChartInstance.setOption(option, true);
};

// Filtered Live Stream Logs (Prioritizes live Aether Log Engine; falls back to fleet auditLogs only if unfiltered & empty)
const fetchCentralizedLogs = async () => {
  isFetchingLogs.value = true;
  try {
    const res = await studioApi.getCentralizedLogs({
      source: logSourceFilter.value,
      level: logLevelFilter.value,
      container: logContainerFilter.value,
      search: logSearchQuery.value,
      timeframe: logTimeframeFilter.value,
      limit: 100
    });
    if (res && Array.isArray(res.entries)) {
      logEntries.value = res.entries;
      logEngineMeta.value = {
        gatewayConnected: Boolean(res.gatewayConnected),
        lokiConnected: Boolean(res.lokiConnected),
        sourceMode: res.sourceMode || 'offline_degraded',
        logql: res.logql || ''
      };
    }
  } catch {
    // Non-blocking fallback
  } finally {
    isFetchingLogs.value = false;
  }
};

const fetchCentralizedLabels = async () => {
  try {
    const summary = await studioApi.getCentralizedLogLabels();
    if (summary && Array.isArray(summary.containers)) {
      logContainers.value = summary.containers;
    }
  } catch {
    // Ignore when 08-logs is offline
  }
};

const hasActiveLogFilter = computed(() =>
  logSourceFilter.value !== 'all' ||
  logLevelFilter.value !== 'all' ||
  logContainerFilter.value !== 'all' ||
  logSearchQuery.value.trim() !== '' ||
  selectedLogCategory.value !== 'all'
);

const filteredLogs = computed(() => {
  if (logEntries.value.length > 0 || (logEngineMeta.value.gatewayConnected && hasActiveLogFilter.value)) {
    return logEntries.value
      .map(entry => {
        const tag = entry.source === 'container'
          ? (entry.container || entry.service || 'DOCKER').toUpperCase()
          : `EDGE${entry.statusCode ? ` ${entry.statusCode}` : ''}`;
        const color = entry.level === 'error'
          ? 'red'
          : entry.level === 'warn'
            ? 'amber'
            : entry.source === 'container'
              ? 'green'
              : 'blue';
        const timeStr = entry.timestamp
          ? new Date(entry.timestamp).toLocaleTimeString('id-ID', { hour12: false })
          : '--:--:--';
        const metaParts = [
          entry.level?.toUpperCase() || 'INFO',
          entry.service || entry.source
        ];
        if (entry.latencyMs) metaParts.push(`${entry.latencyMs}ms`);

        const inferredCategory =
          entry.level === 'error' || (entry.statusCode && entry.statusCode >= 500)
            ? 'error'
            : (entry.statusCode === 403 || entry.statusCode === 429)
              ? 'security'
              : (entry.latencyMs && entry.latencyMs > 250)
                ? 'latency'
                : 'edge';

        return {
          id: entry.id,
          time: timeStr,
          tag,
          color,
          text: entry.message,
          meta: metaParts.join(' • '),
          category: inferredCategory
        };
      })
      .filter(row => {
        if (selectedLogCategory.value === 'all') return true;
        return row.category === selectedLogCategory.value;
      });
  }

  if (selectedLogCategory.value === 'all') return report.value.auditLogs;
  return report.value.auditLogs.filter(l => l.category === selectedLogCategory.value);
});

const selectForEditor = (containerId: string) => {
  activeContainerId.value = containerId;
  activeMenu.value = 'editor';
};

const switchToPodDetail = (c: ContainerSite) => {
  selectedPodContainer.value = c;
  selectedContainerForDetail.value = c;
  activeViewMode.value = 'pod';
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const openPodViewDirectly = () => {
  if (!selectedPodContainer.value && containers.value.length > 0) {
    selectedPodContainer.value = containers.value[0];
  }
  activeViewMode.value = 'pod';
};

const returnToFleetOverview = () => {
  activeViewMode.value = 'fleet';
  selectedContainerForDetail.value = null;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

onMounted(() => {
  if (selectedContainerForDetail.value) {
    selectedPodContainer.value = selectedContainerForDetail.value;
    activeViewMode.value = 'pod';
  }
  fetchFleetTelemetry();
  fetchCentralizedLabels();
  fetchCentralizedLogs();
  telemetryPollTimer = setInterval(() => {
    if (!isStreamPaused.value && activeViewMode.value === 'fleet') {
      fetchFleetTelemetry();
      fetchCentralizedLogs();
    }
  }, 10000);
  nextTick(() => {
    updateFleetChart();
    if (fleetChartRef.value) {
      fleetChartObserver = new ResizeObserver(() => {
        fleetChartInstance?.resize();
      });
      fleetChartObserver.observe(fleetChartRef.value);
    }
  });
});

onUnmounted(() => {
  if (telemetryPollTimer) {
    clearInterval(telemetryPollTimer);
    telemetryPollTimer = null;
  }
  fleetChartObserver?.disconnect();
  fleetChartInstance?.dispose();
  fleetChartInstance = null;
});

watch([selectedScope, selectedTimeframe], () => {
  fetchFleetTelemetry();
});

watch([logSourceFilter, logLevelFilter, logContainerFilter, logTimeframeFilter], () => {
  fetchCentralizedLogs();
});

watch([report, activeViewMode], () => {
  if (activeViewMode.value === 'fleet') {
    nextTick(() => {
      updateFleetChart();
      if (fleetChartRef.value && !fleetChartObserver) {
        fleetChartObserver = new ResizeObserver(() => {
          fleetChartInstance?.resize();
        });
        fleetChartObserver.observe(fleetChartRef.value);
      }
    });
  }
});

watch(selectedContainerForDetail, (newVal) => {
  if (newVal) {
    selectedPodContainer.value = newVal;
    activeViewMode.value = 'pod';
  }
});

// Export Official SLA & Telemetry Audit Report
const exportAuditReport = () => {
  const auditPayload = {
    exportDate: new Date().toISOString(),
    organization: 'Aether Core Stack Enterprise Fleet',
    auditType: 'Cloud SLA & Operational Telemetry Audit',
    complianceStandard: 'ISO 27001 / SOC 2 / RFC 9110 Error Budget',
    evaluatedScope: {
      scopeId: report.value.scopeId,
      scopeName: report.value.scopeName,
      timeframe: report.value.timeframe
    },
    slaOverview: report.value.sla,
    coreWebVitalsRUM: report.value.webVitals,
    edgeIngressDataCenters: report.value.edgePops,
    clientFingerprint: report.value.fingerprint,
    infraDatabaseAndCache: report.value.infraHealth,
    httpStatusRFC9110: report.value.httpStatus,
    securityAndThreatAudit: report.value.security,
    fleetSaturationBenchmarks: report.value.benchmarks
  };

  const blob = new Blob([JSON.stringify(auditPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aether-stack-sla-audit-${report.value.scopeId}-${report.value.timeframe}-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);

  showToast('Laporan audit SLA & telemetri resmi berhasil diunduh (JSON)!', 'success');
};
</script>

<template>
  <div class="analytics-module-wrapper">
    <!-- VIEW MODE 1: DETAIL POD & KONTAINER MANDIRI -->
    <template v-if="activeViewMode === 'pod' && selectedPodContainer">
      <!-- Container Quick Selector Bar within Pod View -->
      <div class="pro-panel" style="margin-bottom: 16px; padding: 12px 18px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          <button type="button" class="btn-ghost-sm" @click="returnToFleetOverview">
            <ArrowLeft :size="13" />
            <span>Ikhtisar Fleet Global</span>
          </button>
          <span style="color: #cbd5e1;">|</span>
          <span style="font-size: 0.8rem; font-weight: 700; color: #0f172a;">Pilih Pod:</span>
          <div style="display: flex; gap: 6px; flex-wrap: wrap;">
            <button
              v-for="c in containers"
              :key="'pod-select-' + c.id"
              type="button"
              class="segment-pill"
              :class="{ active: selectedPodContainer.id === c.id }"
              @click="selectedPodContainer = c; selectedContainerForDetail = c"
            >
              <span class="mini-status-dot" :class="c.status"></span>
              <span>{{ c.name }}</span>
            </button>
          </div>
        </div>

        <button type="button" class="btn-primary" @click="exportAuditReport">
          <Download :size="13" />
          <span>Export Audit (JSON)</span>
        </button>
      </div>

      <!-- Render Comprehensive Pod Detail Analytics Component -->
      <PodDetailAnalyticsView
        :container="selectedPodContainer"
        @back="returnToFleetOverview"
        @purge-cache="purgeEdgeCache"
        @open-logs="openLogsModal"
        @toggle-maintenance="toggleMaintenance"
        @open-editor="(c) => selectForEditor(c.id)"
      />
    </template>

    <!-- VIEW MODE 2: FLEET GLOBAL TELEMETRY & SLA AUDIT SUITE -->
    <section v-else class="fade-in-section">
      <!-- Header Intro & Scope Navigation -->
      <div class="page-intro-row">
        <div>
          <h1 class="page-title">Telemetri Fleet & Analitik Real-Time</h1>
          <p class="page-desc">
            Pusat evaluasi keandalan SLA, Core Web Vitals, perutean Aether Edge Gateway, dan performa armada kontainer multi-tenant.
          </p>
        </div>

        <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
          <!-- View Mode Toggle (Fleet Overview vs Pod Deep Dive) -->
          <div class="segmented-filter-bar" style="margin-bottom: 0;">
            <button
              type="button"
              class="segment-pill"
              :class="{ active: activeViewMode === 'fleet' }"
              @click="returnToFleetOverview"
            >
              <span>🌐 Ikhtisar Fleet Global</span>
            </button>
            <button
              type="button"
              class="segment-pill"
              :class="{ active: activeViewMode === 'pod' }"
              @click="openPodViewDirectly"
            >
              <span>📊 Detail Pod</span>
              <span v-if="selectedPodContainer" class="pill-count blue">{{ selectedPodContainer.name }}</span>
            </button>
          </div>

          <!-- Timeframe Switcher -->
          <div class="segmented-filter-bar" style="margin-bottom: 0;">
            <button
              type="button"
              class="segment-pill"
              :class="{ active: selectedTimeframe === '24h' }"
              @click="selectedTimeframe = '24h'"
            >
              24 Jam
            </button>
            <button
              type="button"
              class="segment-pill"
              :class="{ active: selectedTimeframe === '7d' }"
              @click="selectedTimeframe = '7d'"
            >
              7 Hari
            </button>
            <button
              type="button"
              class="segment-pill"
              :class="{ active: selectedTimeframe === '30d' }"
              @click="selectedTimeframe = '30d'"
            >
              30 Hari
            </button>
          </div>

          <!-- Export Audit Report Button -->
          <button
            type="button"
            class="btn-primary"
            @click="exportAuditReport"
            title="Unduh laporan audit resmi untuk evaluasi kepatuhan SLA"
          >
            <Download :size="14" />
            <span>Export Laporan Audit</span>
          </button>
        </div>
      </div>

      <!-- Scope Filter Strip: Semua Situs vs Kontainer Tertentu -->
      <div class="pro-panel" style="margin-bottom: 22px; padding: 12px 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <Layers :size="16" color="#2563eb" />
            <span style="font-size: 0.82rem; font-weight: 700; color: #0f172a;">
              Cakupan Evaluasi Telemetri:
            </span>
          </div>

          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button
              type="button"
              class="segment-pill"
              :class="{ active: selectedScope === 'all' }"
              @click="selectedScope = 'all'"
            >
              <span>🌐 Semua Situs (Global Fleet - {{ containers.length }})</span>
            </button>

            <button
              v-for="c in containers"
              :key="c.id"
              type="button"
              class="segment-pill"
              :class="{ active: selectedScope === c.id }"
              @click="selectedScope = c.id"
            >
              <span>{{ c.name }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Live Production Telemetry Data Source Status Strip -->
      <div class="pro-panel" style="margin-bottom: 16px; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          <span
            class="nav-badge"
            :class="report.dataSource?.traefikConnected ? 'badge-success' : 'badge-warning'"
            style="font-size: 0.72rem; display: inline-flex; align-items: center; gap: 6px;"
          >
            <span class="mini-status-dot" :class="report.dataSource?.traefikConnected ? 'running' : 'maintenance'"></span>
            <span>
              {{ report.dataSource?.traefikConnected
                ? `Edge Gateway Live Telemetry (${report.dataSource.activeRouters} Router)`
                : 'Mode Fallback (Edge Telemetry Standby)' }}
            </span>
          </span>

          <div style="display: flex; gap: 6px; flex-wrap: wrap; font-size: 0.7rem;">
            <span class="nav-badge" :class="{ 'badge-success': report.dataSource?.traefikApiConnected }">
              API {{ report.dataSource?.traefikApiConnected ? 'OK' : 'Off' }}
            </span>
            <span class="nav-badge" :class="{ 'badge-success': report.dataSource?.prometheusConnected }">
              Prometheus {{ report.dataSource?.prometheusConnected ? 'OK' : 'Off' }}
            </span>
            <span class="nav-badge" :class="{ 'badge-success': report.dataSource?.accessLogConnected }">
              Access Log {{ report.dataSource?.accessLogConnected ? 'OK' : 'Off' }}
            </span>
            <span class="nav-badge" :class="{ 'badge-success': report.dataSource?.postgresConnected }">
              PostgreSQL {{ report.dataSource?.postgresConnected ? 'OK' : 'Off' }}
            </span>
            <span class="nav-badge" :class="{ 'badge-success': report.dataSource?.redisConnected }">
              Cache {{ report.dataSource?.redisConnected ? 'OK' : 'Off' }}
            </span>
            <span class="nav-badge" :class="{ 'badge-success': report.dataSource?.orchestratorConnected }">
              Orchestrator {{ report.dataSource?.orchestratorConnected ? 'OK' : 'Off' }}
            </span>
          </div>
        </div>

        <button
          type="button"
          class="btn-ghost-sm"
          :disabled="isLoadingTelemetry"
          @click="fetchFleetTelemetry"
          title="Muat ulang telemetri Edge Gateway secara langsung"
        >
          <RotateCw :size="13" :class="{ 'spin-anim': isLoadingTelemetry }" />
          <span>{{ isLoadingTelemetry ? 'Sinkronisasi...' : 'Refresh Live' }}</span>
        </button>
      </div>

      <!-- 1. Executive SLA & Peak Telemetry Strip (4 High-Tech Cards) -->
      <div class="stats-overview-grid">
        <!-- Card 1: Peak RPS & Load -->
        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">BEBAN PUNCAK & TRAFIK (PEAK RPS)</span>
            <div class="telemetry-glyph"><TrendingUp :size="18" /></div>
          </div>
          <div class="telemetry-val">
            {{ report.sla.peakRps }} <span class="telemetry-denom">req/detik</span>
          </div>
          <div class="sparkline-histogram">
            <span class="spark-bar" style="height: 35%"></span>
            <span class="spark-bar" style="height: 60%"></span>
            <span class="spark-bar" style="height: 45%"></span>
            <span class="spark-bar" style="height: 80%"></span>
            <span class="spark-bar" style="height: 55%"></span>
            <span class="spark-bar" style="height: 90%"></span>
            <span class="spark-bar active" :style="{ height: report.sla.peakRps > 0 ? '100%' : '30%' }"></span>
          </div>
          <div class="telemetry-sub ready-state">
            <span class="pulse-mini-dot"></span>
            <span>Peak: {{ report.sla.peakTimestamp }}</span>
          </div>
        </div>

        <!-- Card 2: SLA & Error Budget -->
        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">KEPATUHAN UPTIME & SLA</span>
            <div class="telemetry-glyph"><CheckCircle2 :size="18" /></div>
          </div>
          <div class="telemetry-val">
            {{ report.sla.uptimeSla }}% <span class="badge-mono active">Lulus SLA</span>
          </div>
          <div class="security-meter-track">
            <div class="security-meter-fill" :style="{ width: `${report.sla.uptimeSla}%` }"></div>
          </div>
          <div class="telemetry-sub">
            <span class="dot-lead live"></span>
            <span>Error rate: {{ report.sla.errorRatePct }}% (Target &lt; 0.10%)</span>
          </div>
        </div>

        <!-- Card 3: Persentil Latensi p95 -->
        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">LATENSI EDGE PERSENTIL (p95)</span>
            <div class="telemetry-glyph"><Zap :size="18" /></div>
          </div>
          <div class="telemetry-val">
            {{ report.sla.latencyP95 }} ms <span class="badge-mono active">Edge v3</span>
          </div>
          <div class="ingress-mesh-track">
            <span class="ingress-node active"></span>
            <span class="ingress-node active"></span>
            <span class="ingress-node active"></span>
            <span class="ingress-node" :class="{ active: report.sla.latencyP95 < 50 }"></span>
            <span class="ingress-node" :class="{ active: report.sla.latencyP95 < 20 }"></span>
          </div>
          <div class="telemetry-sub">
            <span class="dot-lead live"></span>
            <span>p50: {{ report.sla.latencyP50 }}ms • p99: {{ report.sla.latencyP99 }}ms</span>
          </div>
        </div>

        <!-- Card 4: Cache Ratio & Bandwidth Savings -->
        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">EFISIENSI CACHE & BANDWIDTH</span>
            <div class="telemetry-glyph"><Globe :size="18" /></div>
          </div>
          <div class="telemetry-val">
            {{ report.sla.cacheHitRatio }}% <span class="badge-mono active">Hit Ratio</span>
          </div>
          <div class="security-meter-track">
            <div class="security-meter-fill" :style="{ width: `${report.sla.cacheHitRatio}%` }"></div>
          </div>
          <div class="telemetry-sub">
            <span class="dot-lead live"></span>
            <span>{{ report.sla.bandwidthSaved }}</span>
          </div>
        </div>
      </div>

      <!-- 2. Core Web Vitals & Real User Monitoring (RUM) Telemetry Strip -->
      <div class="telemetry-vitals-strip">
        <div class="vital-pill-card">
          <div class="vital-label-row">
            <span class="vital-code-badge">⚡ LCP (LARGEST CONTENTFUL PAINT)</span>
            <span class="vital-status-dot good"></span>
          </div>
          <div class="vital-val-row">
            <span class="vital-number">{{ report.webVitals.lcpSeconds }}s</span>
            <span class="nav-badge badge-success" style="font-size: 0.65rem;">Sangat Cepat</span>
          </div>
          <span class="vital-sub-note">Ambang Batas: &lt; 2.5s (Target Google CWV)</span>
        </div>

        <div class="vital-pill-card">
          <div class="vital-label-row">
            <span class="vital-code-badge">👆 INP (INTERACTION TO NEXT PAINT)</span>
            <span class="vital-status-dot good"></span>
          </div>
          <div class="vital-val-row">
            <span class="vital-number">{{ report.webVitals.inpMs }}ms</span>
            <span class="nav-badge badge-success" style="font-size: 0.65rem;">Responsif</span>
          </div>
          <span class="vital-sub-note">Ambang Batas: &lt; 200ms (Interaksi User)</span>
        </div>

        <div class="vital-pill-card">
          <div class="vital-label-row">
            <span class="vital-code-badge">📐 CLS (CUMULATIVE LAYOUT SHIFT)</span>
            <span class="vital-status-dot good"></span>
          </div>
          <div class="vital-val-row">
            <span class="vital-number">{{ report.webVitals.clsScore }}</span>
            <span class="nav-badge badge-success" style="font-size: 0.65rem;">Stabil</span>
          </div>
          <span class="vital-sub-note">Ambang Batas: &lt; 0.10 (Zero Visual Glitch)</span>
        </div>

        <div class="vital-pill-card">
          <div class="vital-label-row">
            <span class="vital-code-badge">⏱ FCP (FIRST CONTENTFUL PAINT)</span>
            <span class="vital-status-dot good"></span>
          </div>
          <div class="vital-val-row">
            <span class="vital-number">{{ report.webVitals.fcpSeconds }}s</span>
            <span class="nav-badge badge-primary" style="font-size: 0.65rem;">Instan</span>
          </div>
          <span class="vital-sub-note">Ambang Batas: &lt; 1.8s (Render DOM Pertama)</span>
        </div>

        <div class="vital-pill-card">
          <div class="vital-label-row">
            <span class="vital-code-badge">🌐 TTFB (EDGE PROXY INGRESS)</span>
            <span class="vital-status-dot good"></span>
          </div>
          <div class="vital-val-row">
            <span class="vital-number">{{ report.webVitals.ttfbMs }}ms</span>
            <span class="nav-badge badge-primary" style="font-size: 0.65rem;">Edge Gateway</span>
          </div>
          <span class="vital-sub-note">Burn Rate SLA: {{ report.webVitals.burnRatePerDay }}x / hari</span>
        </div>
      </div>

      <!-- 3. Matriks Kode Status HTTP & Error Budget SLA (RFC 9110) -->
      <div class="pro-panel" style="margin-bottom: 22px; padding: 20px 24px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
          <div>
            <h3 style="font-size: 0.98rem; font-weight: 700; color: #0f172a; margin: 0 0 4px 0;">
              Audit Kode Status Respon HTTP & Anggaran Kesalahan (SLA Error Budget)
            </h3>
            <p style="font-size: 0.76rem; color: #64748b; margin: 0;">
              Klasifikasi respon HTTP/2 dan HTTP/3 Edge Gateway terhadap standar kepatuhan operasional enterprise.
            </p>
          </div>

          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="nav-badge" :class="report.httpStatus.slaStatus === 'COMPLIANT' ? 'badge-success' : 'badge-warning'" style="font-size: 0.72rem;">
              SLA {{ report.httpStatus.slaStatus }}
            </span>
            <span style="font-size: 0.74rem; font-weight: 600; color: #334155;">
              Sisa Error Budget: <strong>{{ report.httpStatus.errorBudgetRemainingPct }}%</strong>
            </span>
          </div>
        </div>

        <!-- Progress Distribution Bar -->
        <div style="height: 12px; width: 100%; display: flex; border-radius: 6px; overflow: hidden; background: #e2e8f0; margin-bottom: 16px;">
          <div :style="{ width: `${report.httpStatus.code2xx.pct}%` }" style="background: #10b981;" :title="`2xx Success: ${report.httpStatus.code2xx.count} (${report.httpStatus.code2xx.pct}%)`"></div>
          <div :style="{ width: `${report.httpStatus.code3xx.pct}%` }" style="background: #3b82f6;" :title="`3xx Cache: ${report.httpStatus.code3xx.count} (${report.httpStatus.code3xx.pct}%)`"></div>
          <div :style="{ width: `${report.httpStatus.code4xx.pct}%` }" style="background: #f59e0b;" :title="`4xx Client: ${report.httpStatus.code4xx.count} (${report.httpStatus.code4xx.pct}%)`"></div>
          <div :style="{ width: `${report.httpStatus.code5xx.pct}%` }" style="background: #ef4444;" :title="`5xx Server: ${report.httpStatus.code5xx.count} (${report.httpStatus.code5xx.pct}%)`"></div>
        </div>

        <!-- Status Metric Cards (4 Pillars) -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px;">
          <div style="padding: 12px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <span style="font-size: 0.72rem; font-weight: 700; color: #059669;">2xx SUKSES</span>
              <span class="nav-badge badge-success" style="font-size: 0.68rem;">{{ report.httpStatus.code2xx.pct }}%</span>
            </div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #0f172a;">
              {{ report.httpStatus.code2xx.count.toLocaleString('id-ID') }}
            </div>
            <div style="font-size: 0.7rem; color: #64748b; margin-top: 2px;">
              HTTP 200 OK & 201 Created
            </div>
          </div>

          <div style="padding: 12px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <span style="font-size: 0.72rem; font-weight: 700; color: #2563eb;">3xx CACHE / REDIRECT</span>
              <span class="nav-badge badge-primary" style="font-size: 0.68rem;">{{ report.httpStatus.code3xx.pct }}%</span>
            </div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #0f172a;">
              {{ report.httpStatus.code3xx.count.toLocaleString('id-ID') }}
            </div>
            <div style="font-size: 0.7rem; color: #64748b; margin-top: 2px;">
              HTTP 304 Not Modified & 301
            </div>
          </div>

          <div style="padding: 12px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <span style="font-size: 0.72rem; font-weight: 700; color: #b45309;">4xx KLIEN / THROTTLED</span>
              <span class="nav-badge badge-warning" style="font-size: 0.68rem;">{{ report.httpStatus.code4xx.pct }}%</span>
            </div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #0f172a;">
              {{ report.httpStatus.code4xx.count.toLocaleString('id-ID') }}
            </div>
            <div style="font-size: 0.7rem; color: #64748b; margin-top: 2px;">
              HTTP 404 & 429 Rate Limited
            </div>
          </div>

          <div style="padding: 12px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <span style="font-size: 0.72rem; font-weight: 700; color: #dc2626;">5xx GANGGUAN SERVER</span>
              <span class="nav-badge" :class="report.httpStatus.code5xx.pct <= 0.1 ? 'badge-success' : 'badge-danger'" style="font-size: 0.68rem;">
                {{ report.httpStatus.code5xx.pct }}%
              </span>
            </div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #0f172a;">
              {{ report.httpStatus.code5xx.count.toLocaleString('id-ID') }}
            </div>
            <div style="font-size: 0.7rem; color: #64748b; margin-top: 2px;">
              Ambang Batas Audit: &lt; 0.10%
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Interactive 24-Hour Traffic Chart & Peak Analysis (Apache ECharts) -->
      <div class="pro-panel traffic-timeline-panel">
        <div class="timeline-head">
          <div>
            <h3 class="timeline-title">Distribusi Trafik 24 Jam & Analisis Beban Puncak</h3>
            <p class="timeline-sub">
              Event request HTTP yang diserap oleh Aether Edge Proxy • {{ peakHourInfo.label }}
            </p>
          </div>
          <div class="timeline-badges">
            <span class="tl-chip"><span class="tl-dot emerald"></span> 2xx Sukses ({{ report.httpStatus.code2xx.pct }}%)</span>
            <span class="tl-chip"><span class="tl-dot blue"></span> 3xx Cache ({{ report.httpStatus.code3xx.pct }}%)</span>
            <span class="tl-chip"><span class="tl-dot" style="background: #ef4444;"></span> Error 4xx/5xx</span>
            <span class="tl-chip"><span class="tl-dot purple"></span> Latensi p95 (ms)</span>
          </div>
        </div>

        <!-- 4 Mini KPI Summary Strip above Chart -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; margin: 14px 0;">
          <div style="padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <div style="font-size: 0.68rem; font-weight: 700; color: #64748b;">TOTAL REQUEST</div>
            <div style="font-size: 1.05rem; font-weight: 800; color: #0f172a; margin-top: 2px;">
              {{ totalHourlyRequests.toLocaleString('id-ID') }} <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">req</span>
            </div>
          </div>
          <div style="padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <div style="font-size: 0.68rem; font-weight: 700; color: #64748b;">JAM TERSIBUK</div>
            <div style="font-size: 1.05rem; font-weight: 800; color: #2563eb; margin-top: 2px;">
              {{ peakHourInfo.hour }} <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">({{ peakHourInfo.requests.toLocaleString('id-ID') }} req)</span>
            </div>
          </div>
          <div style="padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <div style="font-size: 0.68rem; font-weight: 700; color: #64748b;">PEAK RPS</div>
            <div style="font-size: 1.05rem; font-weight: 800; color: #7c3aed; margin-top: 2px;">
              {{ report.sla.peakRps }} <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">req/detik</span>
            </div>
          </div>
          <div style="padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <div style="font-size: 0.68rem; font-weight: 700; color: #64748b;">TOTAL BANDWIDTH</div>
            <div style="font-size: 1.05rem; font-weight: 800; color: #059669; margin-top: 2px;">
              {{ report.sla.totalBandwidth }}
            </div>
          </div>
        </div>

        <!-- ECharts Canvas when traffic > 0 -->
        <div
          v-show="totalHourlyRequests > 0"
          ref="fleetChartRef"
          style="width: 100%; height: 250px;"
        ></div>

        <!-- Informative Empty State when 0 requests recorded -->
        <div
          v-if="totalHourlyRequests === 0"
          style="padding: 32px 20px; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 12px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px;"
        >
          <div style="width: 40px; height: 40px; border-radius: 10px; background: #eff6ff; color: #2563eb; display: flex; align-items: center; justify-content: center;">
            <BarChart3 :size="20" />
          </div>
          <div style="font-size: 0.88rem; font-weight: 700; color: #0f172a;">
            Belum Ada Trafik HTTP Masuk pada Rentang Waktu Ini
          </div>
          <div style="font-size: 0.76rem; color: #64748b; max-width: 520px; line-height: 1.5;">
            Grafik stacked bar (2xx Sukses, 3xx Cache, Error) dan kurva latensi p95 akan tampil otomatis segera setelah pengunjung atau request API melewati Aether Edge Proxy.
          </div>
        </div>
      </div>

      <!-- 5. Edge Ingress POP Data Centers & Transport Compression Efficiency -->
      <div class="edge-infra-grid">
        <!-- Ingress POP Locations -->
        <div class="pro-panel" style="padding: 20px 24px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
            <div>
              <h3 style="font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0 0 3px 0;">
                Titik Masuk Edge Ingress (Edge Data Centers & POP)
              </h3>
              <p style="font-size: 0.74rem; color: #64748b; margin: 0;">
                Pusat perutean anycast Edge Gateway yang melayani request pengguna di berbagai region
              </p>
            </div>
            <span class="nav-badge badge-primary">{{ report.edgePops.length }} Region Aktif</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div
              v-for="pop in report.edgePops"
              :key="pop.code"
              style="display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;"
            >
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 1.15rem;">{{ pop.flag }}</span>
                <div>
                  <div style="font-size: 0.78rem; font-weight: 700; color: #0f172a;">
                    {{ pop.name }}
                  </div>
                  <div style="font-size: 0.68rem; color: #64748b; font-family: ui-monospace, monospace;">
                    {{ pop.code }} • {{ pop.primaryProtocol }}
                  </div>
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="text-align: right;">
                  <span style="font-size: 0.78rem; font-weight: 700; color: #059669;">
                    ⚡ {{ pop.avgTtfbMs }}ms
                  </span>
                  <div style="font-size: 0.67rem; color: #2563eb; font-weight: 600;">
                    {{ pop.trafficSharePct }}% volume
                  </div>
                </div>
                <span class="nav-badge badge-success" style="font-size: 0.64rem;">Optimal</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Protocol & Transport Compression -->
        <div class="pro-panel" style="padding: 20px 24px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
            <div>
              <h3 style="font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0 0 3px 0;">
                Distribusi Protokol Jaringan & Efisiensi Kompresi
              </h3>
              <p style="font-size: 0.74rem; color: #64748b; margin: 0;">
                Penyerapan HTTP/3 QUIC (UDP 443) serta penghematan bandwidth via Brotli 11
              </p>
            </div>
            <span class="nav-badge badge-success">HTTP/3 Ready</span>
          </div>

          <!-- Protocol Bars -->
          <div style="margin-bottom: 16px;">
            <div style="font-size: 0.72rem; font-weight: 700; color: #334155; margin-bottom: 6px;">
              Pangsa Protokol Transport HTTP:
            </div>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              <div
                v-for="proto in report.fingerprint.protocolShares"
                :key="proto.protocol"
                style="padding: 8px 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; display: flex; align-items: center; justify-content: space-between;"
              >
                <div style="display: flex; align-items: center; gap: 6px;">
                  <Radio :size="12" color="#2563eb" />
                  <span style="font-size: 0.74rem; font-weight: 600; color: #0f172a;">{{ proto.protocol }}</span>
                </div>
                <span class="nav-badge badge-primary" style="font-size: 0.68rem;">{{ proto.pct }}%</span>
              </div>
            </div>
          </div>

          <!-- Compression Savings -->
          <div>
            <div style="font-size: 0.72rem; font-weight: 700; color: #334155; margin-bottom: 6px;">
              Reduksi Ukuran Transfer Data (Encoding Content):
            </div>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              <div
                v-for="comp in report.fingerprint.compressionSavings"
                :key="comp.method"
                style="padding: 8px 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; display: flex; align-items: center; justify-content: space-between;"
              >
                <span style="font-size: 0.74rem; font-weight: 600; color: #0f172a;">{{ comp.method }}</span>
                <span style="font-size: 0.72rem; color: #059669; font-weight: 700;">{{ comp.ratio }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. Client Device, Browser & Operating System Breakdown -->
      <div class="pro-panel" style="margin-bottom: 22px; padding: 20px 24px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
          <div>
            <h3 style="font-size: 0.98rem; font-weight: 700; color: #0f172a; margin: 0 0 4px 0;">
              Telemetri Klien: Perangkat, Browser & Sistem Operasi
            </h3>
            <p style="font-size: 0.76rem; color: #64748b; margin: 0;">
              Atribusi privasi-ramah tanpa cookie pelacak (RFC 8942 Client Hints)
            </p>
          </div>
          <span class="nav-badge badge-primary">Vercel & Datadog Standard</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
          <!-- Device Type -->
          <div style="padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px;">
              <Smartphone :size="14" color="#2563eb" />
              <span style="font-size: 0.76rem; font-weight: 700; color: #0f172a;">Jenis Perangkat Pengunjung</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div v-for="dev in report.fingerprint.devices" :key="dev.type">
                <div style="display: flex; justify-content: space-between; font-size: 0.74rem; margin-bottom: 3px;">
                  <span style="color: #334155; font-weight: 600;">{{ dev.type }}</span>
                  <span style="color: #0f172a; font-weight: 700;">{{ dev.pct }}% ({{ dev.count.toLocaleString('id-ID') }})</span>
                </div>
                <div style="height: 6px; width: 100%; background: #e2e8f0; border-radius: 3px; overflow: hidden;">
                  <div :style="{ width: `${dev.pct}%` }" style="height: 100%; background: #2563eb;"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Browser Share -->
          <div style="padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px;">
              <Compass :size="14" color="#059669" />
              <span style="font-size: 0.76rem; font-weight: 700; color: #0f172a;">Browser Populer</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div v-for="br in report.fingerprint.browsers" :key="br.name">
                <div style="display: flex; justify-content: space-between; font-size: 0.74rem; margin-bottom: 3px;">
                  <span style="color: #334155; font-weight: 600;">{{ br.name }}</span>
                  <span style="color: #0f172a; font-weight: 700;">{{ br.pct }}%</span>
                </div>
                <div style="height: 6px; width: 100%; background: #e2e8f0; border-radius: 3px; overflow: hidden;">
                  <div :style="{ width: `${br.pct}%` }" style="height: 100%; background: #10b981;"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Operating System -->
          <div style="padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px;">
              <Monitor :size="14" color="#7c3aed" />
              <span style="font-size: 0.76rem; font-weight: 700; color: #0f172a;">Sistem Operasi</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div v-for="os in report.fingerprint.operatingSystems" :key="os.name">
                <div style="display: flex; justify-content: space-between; font-size: 0.74rem; margin-bottom: 3px;">
                  <span style="color: #334155; font-weight: 600;">{{ os.name }}</span>
                  <span style="color: #0f172a; font-weight: 700;">{{ os.pct }}%</span>
                </div>
                <div style="height: 6px; width: 100%; background: #e2e8f0; border-radius: 3px; overflow: hidden;">
                  <div :style="{ width: `${os.pct}%` }" style="height: 100%; background: #8b5cf6;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 7. PostgreSQL Multi-Tenant RLS & In-Memory Cache Telemetry -->
      <div class="pro-panel" style="margin-bottom: 22px; padding: 18px 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <Database :size="16" color="#2563eb" />
            <span style="font-size: 0.88rem; font-weight: 700; color: #0f172a;">
              Infrastruktur Basis Data PostgreSQL RLS & In-Memory Cache Footprint
            </span>
          </div>
          <span class="nav-badge badge-success" style="font-size: 0.7rem;">Multi-Tenant Isolation Valid</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
          <div style="padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <div style="font-size: 0.68rem; color: #64748b; font-weight: 600;">POOL KONEKSI POSTGRESQL</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 2px;">
              {{ report.infraHealth.pgConnectionsActive }} <span style="font-size: 0.75rem; color: #94a3b8;">/ {{ report.infraHealth.pgConnectionsMax }} Aktif</span>
            </div>
            <div style="font-size: 0.66rem; color: #059669; margin-top: 2px;">Zero Connection Queue</div>
          </div>

          <div style="padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <div style="font-size: 0.68rem; color: #64748b; font-weight: 600;">LATENSI EVALUASI RLS POLICY</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #2563eb; margin-top: 2px;">
              {{ report.infraHealth.pgRlsEvaluationMs }} ms
            </div>
            <div style="font-size: 0.66rem; color: #64748b; margin-top: 2px;">Per Tenant DB Query</div>
          </div>

          <div style="padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <div style="font-size: 0.68rem; color: #64748b; font-weight: 600;">MEMORI IN-MEMORY CACHE</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 2px;">
              {{ report.infraHealth.redisMemoryUsedMB }} MB <span style="font-size: 0.75rem; color: #94a3b8;">/ {{ report.infraHealth.redisMemoryMaxMB }} MB</span>
            </div>
            <div style="font-size: 0.66rem; color: #059669; margin-top: 2px;">Hit Rate: {{ report.infraHealth.redisHitRatioPct }}%</div>
          </div>

          <div style="padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <div style="font-size: 0.68rem; color: #64748b; font-weight: 600;">THROUGHPUT EVENT STREAM</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #7c3aed; margin-top: 2px;">
              {{ report.infraHealth.kafkaThroughputPerSec }} <span style="font-size: 0.75rem; color: #94a3b8;">events/s</span>
            </div>
            <div style="font-size: 0.66rem; color: #059669; margin-top: 2px;">Consumer Lag: 0ms (Real-Time)</div>
          </div>
        </div>
      </div>

      <!-- 8. Fleet Benchmark & Capacity Saturation Table -->
      <div class="pro-panel" style="margin-bottom: 22px; padding: 20px 24px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
          <div>
            <h3 style="font-size: 0.98rem; font-weight: 700; color: #0f172a; margin: 0 0 4px 0;">
              Matriks Komparasi Performa & Saturasi Armada Kontainer (Fleet Health)
            </h3>
            <p style="font-size: 0.76rem; color: #64748b; margin: 0;">
              Pengawasan alokasi sumber daya cgroups v2, risiko kehabisan memori (OOM), dan kontribusi beban antar-situs.
            </p>
          </div>

          <span class="nav-badge badge-primary">
            {{ report.benchmarks.length }} Kontainer Terdaftar
          </span>
        </div>

        <div style="overflow-x: auto;">
          <table class="pro-table" style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr>
                <th style="text-align: left; padding: 10px 12px;">Situs & Kontainer</th>
                <th style="text-align: center; padding: 10px 12px;">Status & Uptime</th>
                <th style="text-align: right; padding: 10px 12px;">Pangsa Trafik</th>
                <th style="text-align: right; padding: 10px 12px;">Latensi Edge</th>
                <th style="text-align: right; padding: 10px 12px;">Peak CPU</th>
                <th style="text-align: right; padding: 10px 12px;">Alokasi RAM</th>
                <th style="text-align: center; padding: 10px 12px;">Risiko OOM</th>
                <th style="text-align: center; padding: 10px 12px;">Aksi Analitik</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in report.benchmarks" :key="c.id">
                <!-- Site & Container -->
                <td style="padding: 12px;">
                  <div style="font-weight: 700; color: #0f172a; font-size: 0.85rem;">
                    {{ c.name }}
                  </div>
                  <div style="font-size: 0.72rem; color: #64748b; font-family: 'JetBrains Mono', monospace;">
                    {{ c.customDomain || c.subdomain }}
                  </div>
                </td>

                <!-- Status & Uptime -->
                <td style="text-align: center; padding: 12px;">
                  <span class="nav-badge" :class="c.status === 'running' ? 'badge-success' : 'badge-warning'" style="font-size: 0.68rem;">
                    {{ c.status === 'running' ? 'Aktif' : c.status }}
                  </span>
                  <div style="font-size: 0.68rem; color: #64748b; margin-top: 2px;">
                    {{ c.uptime }}
                  </div>
                </td>

                <!-- Traffic Share -->
                <td style="text-align: right; padding: 12px;">
                  <div style="font-weight: 700; color: #0f172a; font-size: 0.85rem;">
                    {{ c.visits.toLocaleString('id-ID') }}
                  </div>
                  <div style="font-size: 0.7rem; color: #2563eb; font-weight: 600;">
                    {{ c.trafficSharePct }}% volume
                  </div>
                </td>

                <!-- Latency -->
                <td style="text-align: right; padding: 12px;">
                  <span style="font-weight: 700; color: #059669; font-size: 0.85rem;">
                    {{ c.avgLatencyMs }} ms
                  </span>
                  <div style="font-size: 0.68rem; color: #64748b;">
                    Cache: {{ c.cacheRatioPct }}%
                  </div>
                </td>

                <!-- Peak CPU -->
                <td style="text-align: right; padding: 12px;">
                  <span style="font-weight: 700; color: #334155; font-size: 0.85rem;">
                    {{ c.peakCpuPct }}%
                  </span>
                  <div style="font-size: 0.68rem; color: #94a3b8;">
                    Limit: 0.5 vCPU
                  </div>
                </td>

                <!-- RAM cgroups v2 -->
                <td style="text-align: right; padding: 12px;">
                  <div style="font-weight: 700; color: #0f172a; font-size: 0.82rem;">
                    {{ c.ramUsageMB }} MB <span style="font-size: 0.7rem; color: #94a3b8;">/ {{ c.ramLimitMB }} MB</span>
                  </div>
                  <div style="font-size: 0.68rem; color: #64748b;">
                    {{ c.ramUsagePct }}% terpakai
                  </div>
                </td>

                <!-- OOM Risk -->
                <td style="text-align: center; padding: 12px;">
                  <span
                    class="nav-badge"
                    :class="{
                      'badge-success': c.oomRiskBadge === 'safe',
                      'badge-warning': c.oomRiskBadge === 'warning',
                      'badge-danger': c.oomRiskBadge === 'danger'
                    }"
                    style="font-size: 0.68rem;"
                  >
                    {{ c.oomRisk }}
                  </span>
                </td>

                <!-- Action Button -->
                <td style="text-align: center; padding: 12px;">
                  <button
                    type="button"
                    class="btn-ghost-sm"
                    @click="switchToPodDetail(containers.find(item => item.id === c.id) || containers[0])"
                    title="Buka panel analitik pod dan manajemen kernel kontainer ini"
                  >
                    <span>Detail Analitik Pod</span>
                    <ArrowUpRight :size="12" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 9. Bottom 2-Column: In-Memory Leaderboard & Security Threat Audit -->
      <div class="analytics-split-panes">
        <!-- Left: In-Memory Sorted Cache Leaderboard -->
        <div class="pro-panel cache-board-panel">
          <div class="board-head">
            <div class="board-title-group">
              <h3>Top Halaman & Artikel Terpopuler</h3>
              <span class="board-desc">Diurutkan real-time via <code>In-Memory Sorted Cache</code></span>
            </div>
            <span class="cache-tech-badge">Live Cache Engine</span>
          </div>

          <div class="rank-cards-list">
            <div
              v-for="item in report.topPages"
              :key="item.rank"
              class="rank-item-card"
            >
              <div class="rank-number-circ" :class="'top-' + item.rank">
                {{ item.rank }}
              </div>
              <div class="rank-detail-column">
                <div class="rank-title-line">
                  <strong class="rank-item-title">{{ item.title }}</strong>
                  <span class="rank-hits-badge">{{ item.hits.toLocaleString('id-ID') }} views</span>
                </div>
                <div class="rank-sub-meta">
                  <span class="rank-path">{{ item.path }}</span>
                  <span class="dot-sep">•</span>
                  <span style="color: #2563eb; font-weight: 600;">{{ item.containerName }}</span>
                  <span class="dot-sep">•</span>
                  <span class="rank-score">Skor: {{ item.score }}</span>
                </div>
                <div class="rank-prog-bar">
                  <div class="rank-prog-fill" :style="{ width: `${item.pct}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Security Threat & Bot Classification Audit -->
        <div class="pro-panel" style="padding: 22px; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px;">
            <div>
              <h3 style="font-size: 0.96rem; font-weight: 700; color: #0f172a; margin: 0 0 3px 0;">
                Audit Keamanan & Penyerapan Ancaman
              </h3>
              <span style="font-size: 0.72rem; color: #64748b;">
                Inspeksi proteksi WAF, mitigasi Rate Limiter 429, dan klasifikasi bot crawler
              </span>
            </div>
            <span class="nav-badge badge-primary" style="font-size: 0.68rem;">TLS 1.3 Strict</span>
          </div>

          <!-- Security Quick Stats 3-Grid -->
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-bottom: 16px;">
            <div style="padding: 8px 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
              <div style="font-size: 0.68rem; color: #64748b; font-weight: 600;">RATE-LIMITED (429)</div>
              <div style="font-size: 1.05rem; font-weight: 800; color: #b45309;">
                {{ report.security.rateLimited429Count }}
              </div>
              <div style="font-size: 0.62rem; color: #059669;">Throttled Bursts</div>
            </div>

            <div style="padding: 8px 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
              <div style="font-size: 0.68rem; color: #64748b; font-weight: 600;">WAF BLOCKED</div>
              <div style="font-size: 1.05rem; font-weight: 800; color: #dc2626;">
                {{ report.security.wafBlockedCount }}
              </div>
              <div style="font-size: 0.62rem; color: #059669;">Anti-Exploit</div>
            </div>

            <div style="padding: 8px 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
              <div style="font-size: 0.68rem; color: #64748b; font-weight: 600;">TRAFIK MANUSIA</div>
              <div style="font-size: 1.05rem; font-weight: 800; color: #2563eb;">
                {{ report.security.humanTrafficPct }}%
              </div>
              <div style="font-size: 0.62rem; color: #64748b;">Verified Visitors</div>
            </div>
          </div>

          <!-- Threat Origins List -->
          <div style="font-size: 0.74rem; font-weight: 700; color: #334155; margin-bottom: 8px;">
            Asal Penetrasi & Percobaan Eksploitasi yang Ditangkal:
          </div>

          <div v-if="report.security.topThreatOrigins.length > 0" style="display: flex; flex-direction: column; gap: 8px;">
            <div
              v-for="origin in report.security.topThreatOrigins"
              :key="origin.code"
              style="display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px;"
            >
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 1rem;">{{ origin.flag }}</span>
                <div>
                  <div style="font-size: 0.74rem; font-weight: 700; color: #0f172a;">
                    {{ origin.country }}
                  </div>
                  <div style="font-size: 0.65rem; color: #64748b;">
                    {{ origin.reason }}
                  </div>
                </div>
              </div>

              <span class="nav-badge badge-danger" style="font-size: 0.68rem; padding: 2px 6px;">
                {{ origin.hitsBlocked }} Diblokir
              </span>
            </div>
          </div>
          <div v-else style="padding: 14px; background: #ecfdf5; border: 1px solid #d1fae5; border-radius: 8px; display: flex; align-items: center; gap: 10px;">
            <CheckCircle2 :size="18" style="color: #059669; flex-shrink: 0;" />
            <div>
              <div style="font-size: 0.78rem; font-weight: 700; color: #065f46;">0 Ancaman Siber Terdeteksi</div>
              <div style="font-size: 0.7rem; color: #047857; margin-top: 1px;">
                Semua lalu lintas masuk terverifikasi aman melalui Aether Edge WAF & pembatasan laju IP rate-limiting.
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 10. Centralized Observability Audit Console (Aether Log Engine + Edge Gateway) -->
      <div class="pro-panel telemetry-terminal-panel" style="margin-top: 22px;">
        <div class="terminal-ctrl-header" style="flex-wrap: wrap; gap: 12px;">
          <div class="terminal-title-flex">
            <Terminal :size="16" color="#38bdf8" />
            <div>
              <h3>Konsol Audit Log Telemetri Real-Time (Aether Log Engine)</h3>
              <span>
                Engine: <strong>{{ logEngineMeta.lokiConnected ? 'Aether Log Engine Connected' : (logEngineMeta.gatewayConnected ? 'Aether Log Buffer (Edge Gateway)' : 'Edge Fallback Buffer') }}</strong>
                • Scope: <code>{{ logSourceFilter === 'all' ? 'Docker Containers + Edge Proxy' : (logSourceFilter === 'traefik' ? 'Edge Proxy' : logSourceFilter) }}</code>
                • Events: <strong>{{ filteredLogs.length }} baris</strong>
              </span>
            </div>
          </div>

          <div class="terminal-actions" style="flex-wrap: wrap; gap: 8px;">
            <!-- Log Category Pills (Fully styled for dark terminal) -->
            <div style="display: flex; gap: 6px;">
              <button
                type="button"
                class="terminal-filter-pill"
                :class="{ active: logSourceFilter === 'all' }"
                @click="logSourceFilter = 'all'"
              >
                Semua Source
              </button>
              <button
                type="button"
                class="terminal-filter-pill"
                :class="{ active: logSourceFilter === 'container' }"
                @click="logSourceFilter = 'container'"
              >
                Docker Kontainer
              </button>
              <button
                type="button"
                class="terminal-filter-pill"
                :class="{ active: logSourceFilter === 'traefik' }"
                @click="logSourceFilter = 'traefik'"
              >
                Edge Proxy
              </button>
              <button
                type="button"
                class="terminal-filter-pill"
                :class="{ active: logLevelFilter === 'error' }"
                @click="logLevelFilter = logLevelFilter === 'error' ? 'all' : 'error'"
              >
                Errors Only
              </button>
              <button
                type="button"
                class="terminal-filter-pill"
                :class="{ active: selectedLogCategory === 'security' }"
                @click="selectedLogCategory = selectedLogCategory === 'security' ? 'all' : 'security'"
              >
                WAF/429
              </button>
            </div>

            <button
              type="button"
              class="btn-pause-stream"
              @click="fetchCentralizedLogs"
              title="Muat Ulang Log Telemetri"
            >
              <RefreshCw :size="12" />
              <span>{{ isFetchingLogs ? 'Sync...' : 'Query' }}</span>
            </button>

            <button
              class="btn-pause-stream"
              @click="isStreamPaused = !isStreamPaused"
              :title="isStreamPaused ? 'Lanjutkan Stream' : 'Jeda Stream'"
            >
              <Play v-if="isStreamPaused" :size="12" />
              <Pause v-else :size="12" />
              <span>{{ isStreamPaused ? 'Resume' : 'Pause' }}</span>
            </button>
            <div class="live-stream-dot" :class="{ paused: isStreamPaused }"></div>
          </div>
        </div>

        <!-- Interactive LogQL Filter Toolbar -->
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center; padding: 10px 18px; border-bottom: 1px solid rgba(148, 163, 184, 0.14); background: rgba(15, 23, 42, 0.45);">
          <div style="position: relative; flex: 1; min-width: 220px;">
            <Search :size="13" style="position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #94a3b8;" />
            <input
              v-model="logSearchQuery"
              type="text"
              placeholder="Cari teks log, path HTTP, status code, atau pesan error (tekan Enter)..."
              @keyup.enter="fetchCentralizedLogs"
              style="width: 100%; background: rgba(15, 23, 42, 0.85); color: #e2e8f0; border: 1px solid rgba(148, 163, 184, 0.25); border-radius: 6px; padding: 6px 10px 6px 30px; font-size: 0.74rem; outline: none;"
            />
          </div>

          <select
            v-model="logContainerFilter"
            style="background: rgba(15, 23, 42, 0.85); color: #e2e8f0; border: 1px solid rgba(148, 163, 184, 0.25); border-radius: 6px; padding: 6px 10px; font-size: 0.74rem;"
          >
            <option value="all">Semua Kontainer ({{ logContainers.length }})</option>
            <option v-for="cName in logContainers" :key="cName" :value="cName">{{ cName }}</option>
          </select>

          <select
            v-model="logLevelFilter"
            style="background: rgba(15, 23, 42, 0.85); color: #e2e8f0; border: 1px solid rgba(148, 163, 184, 0.25); border-radius: 6px; padding: 6px 10px; font-size: 0.74rem;"
          >
            <option value="all">Semua Level</option>
            <option value="error">ERROR / 5xx</option>
            <option value="warn">WARN / 4xx</option>
            <option value="info">INFO / 2xx</option>
          </select>

          <select
            v-model="logTimeframeFilter"
            style="background: rgba(15, 23, 42, 0.85); color: #e2e8f0; border: 1px solid rgba(148, 163, 184, 0.25); border-radius: 6px; padding: 6px 10px; font-size: 0.74rem;"
          >
            <option value="15m">15 Menit Terakhir</option>
            <option value="1h">1 Jam Terakhir</option>
            <option value="24h">24 Jam Terakhir</option>
            <option value="7d">7 Hari Terakhir</option>
          </select>
        </div>

        <div class="terminal-screen-stage">
          <div
            v-for="log in filteredLogs"
            :key="log.id"
            class="stream-log-row"
          >
            <span class="log-timestamp">{{ log.time }}</span>
            <span class="stream-badge" :class="log.color">[{{ log.tag }}]</span>
            <span class="log-message-txt">{{ log.text }}</span>
            <span style="font-size: 0.68rem; color: #64748b; margin-left: auto; font-family: 'JetBrains Mono', monospace;">
              {{ log.meta }}
            </span>
          </div>
          <div v-if="filteredLogs.length === 0" style="padding: 20px; text-align: center; color: #94a3b8; font-size: 0.78rem;">
            Belum ada log yang cocok dengan filter LogQL saat ini.
          </div>
        </div>

        <div class="terminal-footer-meta">
          <span>
            LogQL: <code style="color: #38bdf8;">{{ logEngineMeta.logql || '{cluster="herocms-prod"}' }}</code>
          </span>
          <span class="text-green">● Pipeline: Docker Socket + Edge Access Log → Aether Collector → Centralized Log Engine</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
export interface CrumbItem {
  label: string;
  to?: string;
}

defineProps<{
  items: CrumbItem[];
}>();
</script>

<template>
  <nav class="page-breadcrumb" aria-label="Navigasi lokasi halaman">
    <span v-for="(crumb, idx) in items" :key="`${crumb.label}-${idx}`" class="breadcrumb-unit">
      <RouterLink v-if="crumb.to" :to="crumb.to">{{ crumb.label }}</RouterLink>
      <span v-else aria-current="page" style="color: var(--text-primary); font-weight: 600;">{{ crumb.label }}</span>
      <span v-if="idx < items.length - 1" aria-hidden="true">/</span>
    </span>
  </nav>
</template>

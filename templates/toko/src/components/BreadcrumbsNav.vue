<script setup lang="ts">
import StoreIcon from './StoreIcon.vue';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

defineProps<{
  items: BreadcrumbItem[];
}>();
</script>

<template>
  <nav class="breadcrumbs-bar" aria-label="Breadcrumb">
    <template v-for="(item, idx) in items" :key="`${item.label}-${idx}`">
      <RouterLink v-if="item.to && idx < items.length - 1" :to="item.to">{{ item.label }}</RouterLink>
      <span v-else class="breadcrumbs-current" aria-current="page">{{ item.label }}</span>
      <span v-if="idx < items.length - 1" class="breadcrumbs-sep" aria-hidden="true">
        <StoreIcon name="chevron-right" :size="14" />
      </span>
    </template>
  </nav>
</template>

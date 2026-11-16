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
      <span v-if="item.to && idx < items.length - 1" class="breadcrumb-unit">
        <RouterLink :to="item.to">{{ item.label }}</RouterLink>
        <span class="breadcrumbs-sep" aria-hidden="true">
          <StoreIcon name="chevron-right" :size="14" />
        </span>
      </span>
      <span v-else class="breadcrumbs-current" aria-current="page">{{ item.label }}</span>
    </template>
  </nav>
</template>

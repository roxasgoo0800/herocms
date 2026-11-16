<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import PortfolioLayout from './layouts/PortfolioLayout.vue';
import { usePortfolioStore } from './stores/portfolioStore';

const cms = usePortfolioStore();
onMounted(() => {
  void cms.initRuntimeBridge();
});
</script>

<template>
  <PortfolioLayout>
    <RouterView />
  </PortfolioLayout>
</template>

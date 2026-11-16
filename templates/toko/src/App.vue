<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import StoreLayout from './layouts/StoreLayout.vue';
import { useStoreCmsStore } from './stores/storeCmsStore';

const cms = useStoreCmsStore();

onMounted(() => {
  void cms.initRuntimeBridge();
});
</script>

<template>
  <StoreLayout>
    <RouterView />
  </StoreLayout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import SaasLayout from './layouts/SaasLayout.vue';
import { useSaasStore } from './stores/saasStore';

const store = useSaasStore();

onMounted(() => {
  void store.initRuntimeBridge();
});
</script>

<template>
  <SaasLayout>
    <RouterView />
  </SaasLayout>
</template>

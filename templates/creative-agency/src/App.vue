<script setup lang="ts">
import { onMounted } from 'vue';
import AtelierLayout from './layouts/AtelierLayout.vue';
import { useAgencyStore } from './stores/agencyStore';

const store = useAgencyStore();

onMounted(() => {
  void store.initRuntimeBridge();
});
</script>

<template>
  <AtelierLayout>
    <RouterView />
  </AtelierLayout>
</template>

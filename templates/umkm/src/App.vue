<script setup lang="ts">
import { onMounted } from 'vue';
import UmkmLayout from './layouts/UmkmLayout.vue';
import { useUmkmStore } from './stores/umkmStore';

const store = useUmkmStore();

onMounted(() => {
  void store.initRuntimeBridge();
});
</script>

<template>
  <UmkmLayout>
    <RouterView />
  </UmkmLayout>
</template>

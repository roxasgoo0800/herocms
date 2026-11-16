<script setup lang="ts">
import { onMounted } from 'vue';
import LmsLayout from './layouts/LmsLayout.vue';
import { useEducationStore } from './stores/educationStore';

const store = useEducationStore();

onMounted(() => {
  void store.initRuntimeBridge();
});
</script>

<template>
  <LmsLayout>
    <RouterView />
  </LmsLayout>
</template>

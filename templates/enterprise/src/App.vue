<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import EnterpriseLayout from './layouts/EnterpriseLayout.vue';
import { useCmsStore } from './stores/cmsStore';

const cms = useCmsStore();

onMounted(() => {
  void cms.initRuntimeBridge();
});
</script>

<template>
  <EnterpriseLayout>
    <RouterView />
  </EnterpriseLayout>
</template>

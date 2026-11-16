<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import EditorialLayout from './layouts/EditorialLayout.vue';
import { useEditorialStore } from './stores/editorialStore';

const cms = useEditorialStore();
onMounted(() => { void cms.initRuntimeBridge(); });
</script>

<template>
  <EditorialLayout>
    <RouterView />
  </EditorialLayout>
</template>

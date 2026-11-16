<script setup lang="ts">
import { SKILL_GROUPS } from '../data/portfolio-data';
</script>

<template>
  <section class="section-block">
    <div class="container">
      <span class="mono-tag">MATRIKS KOMPETENSI</span>
      <h1 class="section-heading" style="margin-top:8px;">Keahlian Teknis</h1>

      <div class="three-col-grid" style="margin-top:28px;">
        <article v-for="group in SKILL_GROUPS" :key="group.domain" class="panel-card">
          <span class="mono-tag">{{ group.domain.toUpperCase() }}</span>
          <h2 class="card-heading">{{ group.label }}</h2>
          <div class="tag-row">
            <span v-for="item in group.items" :key="item" class="tech-pill">{{ item }}</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

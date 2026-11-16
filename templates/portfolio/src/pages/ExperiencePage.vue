<script setup lang="ts">
import { EXPERIENCE_ITEMS } from '../data/portfolio-data';
</script>

<template>
  <section class="section-block">
    <div class="container">
      <span class="mono-tag">RIWAYAT PROFESIONAL</span>
      <h1 class="section-heading" style="margin-top:8px;">Pengalaman Rekayasa &amp; Infrastruktur</h1>

      <div class="timeline-list" style="margin-top:28px;">
        <article v-for="exp in EXPERIENCE_ITEMS" :key="exp.period" class="timeline-entry panel-card">
          <span class="timeline-marker"></span>
          <span class="mono-tag">{{ exp.period.toUpperCase() }}</span>
          <h2 class="card-heading">{{ exp.role }} • {{ exp.org }}</h2>
          <p class="body-text">{{ exp.notes }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { usePortfolioStore } from '../stores/portfolioStore';

const cms = usePortfolioStore();
</script>

<template>
  <section class="section-block" data-cms-id="section_about">
    <div class="container two-col-grid" style="align-items:center;">
      <div>
        <span class="mono-tag">TENTANG INSINYUR</span>
        <h1 class="section-heading" style="margin-top:10px;">
          Membangun Sistem yang Tenang, Tahan Beban, dan Mudah Diaudit
        </h1>
        <p class="lead-text" style="margin-top:16px;">
          {{ cms.siteConfig.bioIntro }}
        </p>
        <p class="body-text" style="margin-top:14px;">
          Saya percaya arsitektur terbaik adalah arsitektur yang paling sederhana untuk dipahami tim baru, bebas dari abstraksi berlebihan, dan memiliki batasan kegagalan yang jelas.
        </p>
        <div style="margin-top:24px; display:flex; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn-primary" @click="cms.downloadCv">Unduh CV Ringkas</button>
          <RouterLink to="/experience/" class="btn-secondary">Lihat Riwayat Kerja</RouterLink>
        </div>
      </div>

      <div style="display:grid; gap:18px;">
        <figure class="port-studio-frame">
          <div class="port-studio-img">
            <img :src="'./images/portrait-engineer.jpg'" alt="Meja kerja rekayasa sistem" loading="lazy" />
          </div>
        </figure>
        <div class="panel-card">
          <span class="mono-tag">PRINSIP KERJA</span>
          <h2 class="card-heading">Tiga Prioritas dalam Setiap Rilis</h2>
          <p class="body-text">1. Batasan keamanan di level kernel dan basis data sebelum lapisan UI.</p>
          <p class="body-text">2. Antarmuka web cepat dengan CSS murni tanpa beban framework yang tidak perlu.</p>
          <p class="body-text">3. Pengujian regresi otomatis sebelum setiap commit atau rilis kontainer.</p>
        </div>
      </div>
    </div>
  </section>
</template>

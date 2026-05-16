<template>
  <div class="chart-card perf-bar-card">
    <div class="chart-header">
      <div>
        <div class="chart-title">24h Performance</div>
        <div class="chart-subtitle">All {{ gainers + losers }} assets · sorted by change</div>
      </div>
      <div style="display:flex;gap:10px;align-items:center">
        <span class="perf-stat perf-gain">▲ {{ gainers }} gainers</span>
        <span class="perf-stat perf-lose">▼ {{ losers }} losers</span>
      </div>
    </div>
    <div class="perf-bar-scroll">
      <canvas id="barChart" aria-label="24h performance horizontal bar chart" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  gainers: Number,
  losers:  Number,
})
</script>

<template>
  <div class="chart-card">
    <div class="chart-header">
      <div>
        <div class="chart-title">Asset Scorecard</div>
        <div class="chart-subtitle">Momentum · Volatility · Volume · RSI · Trend</div>
      </div>
    </div>
    <div class="radar-wrap">
      <canvas id="radarChart" width="220" height="220" aria-label="Radar chart of asset scores" />
    </div>
  </div>
</template>

<script setup>
// No props needed — chart is managed by useCharts composable via canvas id
</script>

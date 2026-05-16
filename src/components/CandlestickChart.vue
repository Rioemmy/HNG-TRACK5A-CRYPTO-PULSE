<template>
  <div class="chart-card">
    <div class="chart-header">
      <div>
        <div class="chart-title">Candlestick — {{ selectedTicker.split('/')[0] }}</div>
        <div class="chart-subtitle">OHLC · 1 min candles · hover to inspect</div>
      </div>
      <div style="display:flex;gap:12px;font-size:11px;font-family:var(--font-mono)">
        <span style="color:var(--green)">▲ Bull</span>
        <span style="color:var(--red)">▼ Bear</span>
      </div>
    </div>

    <div class="candle-container" id="candleContainer">
      <svg
        id="candleSvg"
        style="width:100%;height:220px;display:block"
        @mousemove="$emit('candleHover', $event)"
        @mouseleave="$emit('candleLeave')"
      />
      <div class="candle-tooltip" id="candleTooltip">
        <div class="candle-tooltip-row">
          <span class="candle-tooltip-label">Open</span>
          <span class="candle-tooltip-val" id="cttO">—</span>
        </div>
        <div class="candle-tooltip-row">
          <span class="candle-tooltip-label">High</span>
          <span class="candle-tooltip-val" style="color:var(--green)" id="cttH">—</span>
        </div>
        <div class="candle-tooltip-row">
          <span class="candle-tooltip-label">Low</span>
          <span class="candle-tooltip-val" style="color:var(--red)" id="cttL">—</span>
        </div>
        <div class="candle-tooltip-row">
          <span class="candle-tooltip-label">Close</span>
          <span class="candle-tooltip-val" id="cttC">—</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ selectedTicker: String })
defineEmits(['candleHover', 'candleLeave'])
</script>

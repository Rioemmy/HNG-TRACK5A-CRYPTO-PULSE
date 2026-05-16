<template>
  <div class="chart-card wide">
    <div class="chart-header">
      <div>
        <div class="chart-title">{{ selectedTicker }} Price</div>
        <div class="chart-subtitle">{{ rangeLabel }} · Updated {{ lastUpdateStr }}</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span style="font-family:var(--font-mono);font-size:20px;font-weight:600">
          ${{ fmtPrice(currentPrice) }}
        </span>
        <span
          :class="priceChange24h >= 0 ? 'up' : 'down'"
          style="font-size:13px;font-family:var(--font-mono)"
        >
          {{ priceChange24h >= 0 ? '+' : '' }}{{ priceChange24h.toFixed(2) }}%
        </span>
      </div>
    </div>

    <div class="chart-canvas-wrap" style="height:240px">
      <canvas id="mainChart" aria-label="Real-time price chart" />
    </div>

    <!-- Volume bars -->
    <div v-if="showVolume" class="vol-bars" style="margin-top:8px">
      <div
        v-for="(v, i) in volumeData"
        :key="i"
        class="vol-bar"
        :style="{
          height: (v / maxVolume * 100) + '%',
          background: priceData[i] >= (priceData[i - 1] || priceData[i])
            ? 'rgba(34,209,124,0.4)'
            : 'rgba(255,79,106,0.4)',
        }"
      />
    </div>
  </div>
</template>

<script setup>
import { useFormatters } from '@/composables/useFormatters'
const { fmtPrice } = useFormatters()

defineProps({
  selectedTicker: String,
  rangeLabel:     String,
  lastUpdateStr:  String,
  currentPrice:   Number,
  priceChange24h: Number,
  showVolume:     Boolean,
  volumeData:     Array,
  maxVolume:      Number,
  priceData:      Array,
})
</script>

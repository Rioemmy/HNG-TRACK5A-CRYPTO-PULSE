<template>
  <div class="app-shell" :data-theme="darkMode ? 'dark' : 'light'">
    <!-- Top bar -->
    <AppTopbar
      :streaming="streaming"
      :dark-mode="darkMode"
      @open-drawer="drawerOpen = true"
      @toggle-stream="toggleStream"
      @toggle-theme="darkMode = !darkMode"
    />

    <!-- Main layout -->
    <div class="main-content">
      <!-- Sidebar -->
      <AppSidebar
        :tickers="stableTickers"
        :selected-ticker="selectedTicker"
        :heatmap-cells="heatmapCells"
        :drawer-open="drawerOpen"
        :get-live-price="getLivePrice"
        :get-live-change="getLiveChange"
        @select="selectTicker"
        @close-drawer="drawerOpen = false"
      />

      <!-- Content area -->
      <main class="content-area">
        <!-- Connection error banner -->
        <div v-if="connError" class="conn-banner">
          <span>⚠ Connection interrupted — attempting reconnect (attempt {{ reconnectAttempt }}/5)</span>
          <button class="btn" style="font-size:12px;padding:4px 10px" @click="manualReconnect">Reconnect</button>
        </div>

        <!-- Controls -->
        <ControlsBar
          :time-ranges="TIME_RANGES"
          :chart-types="CHART_TYPES"
          :selected-range="selectedRange"
          :active-chart-type="activeChartType"
          :show-volume="showVolume"
          :show-ma="showMA"
          @set-range="setRange"
          @set-chart-type="setChartType"
          @update:show-volume="showVolume = $event"
          @update:show-ma="showMA = $event"
        />

        <!-- Metric cards -->
        <MetricCards :metrics="metrics" />

        <!-- Price chart -->
        <PriceChart
          :selected-ticker="selectedTicker"
          :range-label="rangeLabel"
          :last-update-str="lastUpdateStr"
          :current-price="currentPrice"
          :price-change24h="priceChange24h"
          :show-volume="showVolume"
          :volume-data="volumeData"
          :max-volume="maxVolume"
          :price-data="priceData"
        />

        <!-- Charts row: candlestick + radar -->
        <div class="charts-grid">
          <CandlestickChart
            :selected-ticker="selectedTicker"
            @candle-hover="onCandleHover"
            @candle-leave="hideCandleTooltip"
          />
          <RadarChart />
        </div>

        <!-- 24h Performance — full width at the bottom -->
        <PerformanceBar :gainers="gainers" :losers="losers" />

        <!-- Activity feed -->
        <ActivityFeed :feed-items="feedItems" />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'

// ── Components ────────────────────────────────────────────────────────────────
import AppTopbar       from '@/components/AppTopbar.vue'
import AppSidebar      from '@/components/AppSidebar.vue'
import ControlsBar     from '@/components/ControlsBar.vue'
import MetricCards     from '@/components/MetricCards.vue'
import PriceChart      from '@/components/PriceChart.vue'
import PerformanceBar  from '@/components/PerformanceBar.vue'
import CandlestickChart from '@/components/CandlestickChart.vue'
import RadarChart      from '@/components/RadarChart.vue'
import ActivityFeed    from '@/components/ActivityFeed.vue'

// ── Composables ───────────────────────────────────────────────────────────────
import { useStream }      from '@/composables/useStream'
import { useCharts }      from '@/composables/useCharts'
import { useCandlestick } from '@/composables/useCandlestick'
import { useFormatters }  from '@/composables/useFormatters'

const { fmtTime, fmtBig, fmtPrice } = useFormatters()

// ── Local UI state ────────────────────────────────────────────────────────────
const darkMode        = ref(true)
const drawerOpen      = ref(false)
const selectedTicker  = ref('BTC/USD')
const selectedRange   = ref('5m')
const activeChartType = ref('line')
const showVolume      = ref(true)
const showMA          = ref(true)

// ── Stream ────────────────────────────────────────────────────────────────────
const {
  streaming, connError, reconnectAttempt,
  cryptoTickers, stableTickers, histories,
  feedItems, heatmapCells,
  flashFlags, metricsData,
  lastUpdate,
  getLivePrice, getLiveChange,
  startStream, toggleStream, manualReconnect,
  onTick,
} = useStream()

// ── Charts ────────────────────────────────────────────────────────────────────
const {
  TIME_RANGES, CHART_TYPES,
  rangeLabel, priceData, volumeData, maxVolume,
  currentPrice, priceChange24h, gainers, losers,
  initMainChart, updateMainChart,
  initBarChart, updateBarChart,
  initRadarChart, updateRadarChart,
  destroyAll,
} = useCharts({ selectedTicker, activeChartType, selectedRange, showVolume, showMA, histories, cryptoTickers, darkMode })

// ── Candlestick ───────────────────────────────────────────────────────────────
const { drawCandles, onCandleHover, hideCandleTooltip } = useCandlestick(histories, darkMode)

// ── Derived ───────────────────────────────────────────────────────────────────
const lastUpdateStr = computed(() => fmtTime(lastUpdate.value))

const metrics = computed(() => [
  { key: 'price', label: 'Last Price',  value: '$' + fmtPrice(currentPrice.value),      change: priceChange24h.value,                             sub: '24h',          iconChar: '◈', iconColor: 'var(--accent)',  flash: flashFlags.price },
  { key: 'vol',   label: 'Volume 24h',  value: '$' + fmtBig(metricsData.vol24h),         change: 3.2,                                              sub: 'vs avg',       iconChar: '▦', iconColor: 'var(--purple)', flash: flashFlags.vol },
  { key: 'mkt',   label: 'Market Cap',  value: '$' + fmtBig(metricsData.mktCap),         change: -0.4,                                             sub: 'vs yesterday', iconChar: '◉', iconColor: 'var(--teal)',   flash: flashFlags.mkt },
  {
    key: 'rsi', label: 'RSI (14)', value: metricsData.rsi.toFixed(1),
    change: (metricsData.rsi > 50 ? 1 : -1) * 0.8, sub: 'oscillator', iconChar: '≋',
    iconColor: metricsData.rsi > 70 ? 'var(--red)' : metricsData.rsi < 30 ? 'var(--green)' : 'var(--amber)',
    flash: flashFlags.rsi,
    valueColor: metricsData.rsi > 70 ? 'var(--red)' : metricsData.rsi < 30 ? 'var(--green)' : 'var(--text)',
  },
])

// ── Ticker & settings watchers ────────────────────────────────────────────────
function selectTicker(sym) {
  selectedTicker.value = sym
  nextTick(() => {
    initMainChart()
    drawCandles(sym)
    updateRadarChart()
  })
}

function setRange(key) {
  selectedRange.value = key
  initMainChart()
}

function setChartType(key) {
  activeChartType.value = key
  initMainChart()
}

watch(showMA, () => initMainChart())

// ── Theme watcher — reinit all charts so colors update ────────────────────────
watch(darkMode, () => {
  nextTick(() => {
    initMainChart()
    initBarChart()
    initRadarChart()
    drawCandles(selectedTicker.value)
  })
})

// ── Streaming chart updates ───────────────────────────────────────────────────
onTick(counter => {
  if (counter % 2 === 0) {
    updateMainChart()
    updateBarChart()
  }
  if (counter % 5 === 0) {
    updateRadarChart()
    drawCandles(selectedTicker.value)
  }
})

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(() => {
  nextTick(() => {
    initMainChart()
    initBarChart()
    initRadarChart()
    drawCandles(selectedTicker.value)
    startStream()
  })
})

onUnmounted(() => {
  destroyAll()
})
</script>

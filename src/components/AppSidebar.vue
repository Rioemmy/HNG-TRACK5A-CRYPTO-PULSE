<template>
  <!-- Mobile overlay -->
  <div :class="['drawer-overlay', drawerOpen ? 'open' : '']" @click="$emit('closeDrawer')" />

  <aside :class="['sidebar', drawerOpen ? 'drawer-open' : '']">
    <button class="sidebar-close" @click="$emit('closeDrawer')">✕</button>

    <!-- Markets list -->
    <div class="sidebar-section">
      <div class="sidebar-label-row">
        <span class="sidebar-label" style="margin-bottom:0">Markets</span>
        <span class="crypto-count">{{ filteredTickers.length }} / {{ tickers.length }}</span>
      </div>

      <div class="sidebar-search-wrap">
        <svg class="sidebar-search-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="6.5" cy="6.5" r="4.5" /><path d="M10 10l3 3" />
        </svg>
        <input
          v-model="search"
          class="sidebar-search"
          placeholder="Search coins…"
        />
      </div>

      <div class="ticker-list">
        <div v-if="filteredTickers.length === 0" style="padding:16px;text-align:center;font-size:12px;color:var(--text3)">
          No results
        </div>
        <div
          v-for="t in filteredTickers"
          :key="t.symbol"
          :class="['ticker-item', selectedTicker === t.symbol ? 'active' : '']"
          @click="select(t.symbol)"
        >
          <div class="ticker-left">
            <div class="ticker-icon" :style="{ background: t.bg, color: t.color }">
              {{ t.symbol.slice(0, 3) }}
            </div>
            <div>
              <div class="ticker-name">{{ t.symbol.split('/')[0] }}</div>
              <div class="ticker-full">{{ t.name }}</div>
            </div>
          </div>
          <div class="ticker-right">
            <div
              class="ticker-price"
              :style="selectedTicker === t.symbol ? { color: 'var(--accent)' } : {}"
            >
              ${{ fmtPrice(getLivePrice(t.symbol)) }}
            </div>
            <div :class="['ticker-change', getLiveChange(t.symbol) >= 0 ? 'up' : 'down']">
              {{ getLiveChange(t.symbol) >= 0 ? '+' : '' }}{{ getLiveChange(t.symbol).toFixed(2) }}%
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Heatmap -->
    <div class="sidebar-section">
      <div class="sidebar-label">Market Heatmap</div>
      <div class="heatmap-grid">
        <div
          v-for="cell in heatmapCells"
          :key="cell.sym"
          class="heatmap-cell"
          :style="{ background: heatColor(cell.chg) }"
          :title="`${cell.sym} ${cell.chg.toFixed(2)}%`"
        />
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:10px;color:var(--text3)">
        <span>-5%</span><span>0%</span><span>+5%</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useFormatters } from '@/composables/useFormatters'

const { fmtPrice, heatColor } = useFormatters()

const props = defineProps({
  tickers:        Array,
  selectedTicker: String,
  heatmapCells:   Array,
  drawerOpen:     Boolean,
  getLivePrice:   Function,
  getLiveChange:  Function,
})
const emit = defineEmits(['select', 'closeDrawer'])

const search = ref('')

const filteredTickers = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return props.tickers
  return props.tickers.filter(t =>
    t.symbol.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)
  )
})

function select(sym) {
  emit('select', sym)
  emit('closeDrawer')
}
</script>

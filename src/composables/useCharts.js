import { ref, computed, watch, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useFormatters } from './useFormatters'

Chart.register(...registerables)

const { fmtPrice, fmtTime } = useFormatters()

// ── MA helper ──────────────────────────────────────────────────────────────────
function calcMA(data, n = 20) {
  return data.map((_, i) => {
    if (i < n - 1) return null
    return data.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n
  })
}

export function useCharts({
  selectedTicker,
  activeChartType,
  selectedRange,
  showVolume,
  showMA,
  histories,
  cryptoTickers,
  darkMode,
}) {
  // ── Theme-aware color palette ────────────────────────────────────────────────
  function chartColors() {
    const dark = darkMode ? darkMode.value !== false : true
    return {
      tick:          dark ? '#555a72' : '#6b7280',
      yTick:         dark ? '#8b8fa8' : '#6b7280',
      grid:          dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)',
      border:        dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)',
      tooltipBg:     dark ? '#161921' : '#ffffff',
      tooltipBorder: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.14)',
      tooltipText:   dark ? '#e2e8f0' : '#1a202c',
      zeroLine:      dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)',
      radarGrid:     dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)',
      radarLabel:    dark ? '#8b8fa8' : '#6b7280',
    }
  }

  // ── Range / label ────────────────────────────────────────────────────────────
  const TIME_RANGES = [
    { key: 'live', label: 'Live' },
    { key: '1m',   label: '1m'  },
    { key: '5m',   label: '5m'  },
    { key: '30m',  label: '30m' },
    { key: '1h',   label: '1h'  },
  ]
  const CHART_TYPES = [
    { key: 'line', label: 'Line' },
    { key: 'area', label: 'Area' },
    { key: 'bar',  label: 'Bar'  },
  ]

  const rangePoints = computed(() => {
    const map = { '1m': 12, '5m': 60, '30m': 360, '1h': 720, live: 30 }
    return map[selectedRange.value] || 60
  })

  const rangeLabel = computed(() => {
    const map = { '1m': 'Last 1 minute', '5m': 'Last 5 minutes', '30m': 'Last 30 minutes', '1h': 'Last 1 hour', live: 'Real-time (30s)' }
    return map[selectedRange.value]
  })

  const visibleHistory = computed(() => {
    const h = histories[selectedTicker.value] || []
    return h.slice(-rangePoints.value)
  })

  const priceData  = computed(() => visibleHistory.value.map(x => x.p))
  const volumeData = computed(() => visibleHistory.value.map(x => x.v))
  const maxVolume  = computed(() => Math.max(...volumeData.value, 1))
  const maData     = computed(() => calcMA(priceData.value, Math.min(20, priceData.value.length)))

  const currentPrice = computed(() => {
    const h = histories[selectedTicker.value]
    return h && h.length ? h[h.length - 1].p : 0
  })

  const priceChange24h = computed(() => {
    const t = cryptoTickers.find(x => x.symbol === selectedTicker.value)
    return t ? t.change24h : 0
  })

  const gainers = computed(() => cryptoTickers.filter(t => t.change24h >= 0).length)
  const losers  = computed(() => cryptoTickers.filter(t => t.change24h < 0).length)

  // ── Chart instances ──────────────────────────────────────────────────────────
  let mainChart = null, barChart = null, radarChart = null

  function initMainChart(canvasId = 'mainChart') {
    const ctx = document.getElementById(canvasId)
    if (!ctx) return
    if (mainChart) { mainChart.destroy(); mainChart = null }

    const C      = chartColors()
    const labels = visibleHistory.value.map(x => fmtTime(x.t))
    const data   = priceData.value
    const isUp   = data[data.length - 1] >= (data[0] || data[data.length - 1])
    const color  = isUp ? '#22d17c' : '#ff4f6a'

    const datasets = [{
      label: selectedTicker.value,
      data,
      borderColor: color,
      borderWidth: 2,
      pointRadius: 0,
      tension: 0.3,
      fill: activeChartType.value === 'area',
      backgroundColor: activeChartType.value === 'area' ? `${color}22` : undefined,
    }]

    if (showMA.value) {
      datasets.push({
        label: 'MA(20)',
        data: maData.value,
        borderColor: 'rgba(79,124,255,0.6)',
        borderWidth: 1.5,
        borderDash: [4, 3],
        pointRadius: 0,
        tension: 0.3,
        fill: false,
      })
    }

    mainChart = new Chart(ctx, {
      type: activeChartType.value === 'bar' ? 'bar' : 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 150 },
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: C.tooltipBg,
            borderColor: C.tooltipBorder,
            borderWidth: 1,
            titleColor: C.tooltipText,
            bodyColor: C.tooltipText,
            callbacks: { label: c => `$${c.parsed.y.toFixed(2)}` },
          },
        },
        scales: {
          x: {
            display: true,
            ticks: { color: C.tick, font: { size: 10 }, maxTicksLimit: 8 },
            grid: { color: C.grid },
            border: { color: C.border },
          },
          y: {
            display: true,
            ticks: { color: C.tick, font: { size: 10 }, callback: v => '$' + fmtPrice(v) },
            grid: { color: C.grid },
            border: { color: C.border },
          },
        },
        interaction: { mode: 'nearest', axis: 'x', intersect: false },
      },
    })
  }

  function updateMainChart() {
    if (!mainChart) return
    const labels = visibleHistory.value.map(x => fmtTime(x.t))
    const data   = priceData.value
    const isUp   = data[data.length - 1] >= (data[0] || data[data.length - 1])
    const color  = isUp ? '#22d17c' : '#ff4f6a'
    mainChart.data.labels = labels
    mainChart.data.datasets[0].data = [...data]
    mainChart.data.datasets[0].borderColor = color
    if (mainChart.data.datasets[0].fill) mainChart.data.datasets[0].backgroundColor = `${color}22`
    if (showMA.value && mainChart.data.datasets[1]) mainChart.data.datasets[1].data = [...maData.value]
    mainChart.update('none')
  }

  // Intensity-scaled color: bigger move = more saturated bar
  function barColor(change, border = false) {
    const magnitude = Math.min(1, Math.abs(change) / 6)   // 6 % = full saturation
    const alpha = border
      ? 0.85 + magnitude * 0.15                            // 0.85 → 1.00
      : 0.35 + magnitude * 0.45                            // 0.35 → 0.80
    return change >= 0
      ? `rgba(34,209,124,${alpha.toFixed(2)})`
      : `rgba(255,79,106,${alpha.toFixed(2)})`
  }

  function getSortedBarData() {
    const sorted = [...cryptoTickers].sort((a, b) => b.change24h - a.change24h)
    return {
      labels:  sorted.map(t => t.symbol.split('/')[0]),
      data:    sorted.map(t => parseFloat(t.change24h.toFixed(3))),
      colors:  sorted.map(t => barColor(t.change24h, false)),
      borders: sorted.map(t => barColor(t.change24h, true)),
    }
  }

  // Plugin: draw value labels directly on each bar
  const valueLabelPlugin = {
    id: 'barValueLabels',
    afterDatasetsDraw(chart) {
      const { ctx, data } = chart
      const meta = chart.getDatasetMeta(0)
      ctx.save()
      ctx.font = '600 9.5px "Cascadia Code", "Fira Code", monospace'
      ctx.textBaseline = 'middle'
      meta.data.forEach((bar, i) => {
        const val = data.datasets[0].data[i]
        if (val == null) return
        const positive = val >= 0
        const text = `${positive ? '+' : ''}${val.toFixed(2)}%`
        // Place label just outside the bar end, or inside if bar is wide enough
        const barWidth = Math.abs(bar.x - bar.base)
        const textX = positive
          ? bar.x + (barWidth > 46 ? -4 : 4)
          : bar.x - (barWidth > 46 ? -4 : 4)
        ctx.fillStyle = positive ? 'rgba(34,209,124,0.9)' : 'rgba(255,79,106,0.9)'
        ctx.textAlign  = positive
          ? (barWidth > 46 ? 'right' : 'left')
          : (barWidth > 46 ? 'left'  : 'right')
        ctx.fillText(text, textX, bar.y)
      })
      ctx.restore()
    },
  }

  // Plugin: bold zero-line on the x-axis
  const zeroLinePlugin = {
    id: 'barZeroLine',
    afterDatasetsDraw(chart) {
      const { ctx, scales, chartArea } = chart
      if (!scales.x) return
      const zeroX = scales.x.getPixelForValue(0)
      if (zeroX == null) return
      ctx.save()
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 1.5
      ctx.moveTo(zeroX, chartArea.top)
      ctx.lineTo(zeroX, chartArea.bottom)
      ctx.stroke()
      ctx.restore()
    },
  }

  function initBarChart(canvasId = 'barChart') {
    const canvas = document.getElementById(canvasId)
    if (!canvas) return
    if (barChart) { barChart.destroy(); barChart = null }

    const C = chartColors()
    const { labels, data, colors, borders } = getSortedBarData()
    canvas.parentElement.style.height = (labels.length * 26 + 48) + 'px'

    barChart = new Chart(canvas, {
      type: 'bar',
      plugins: [valueLabelPlugin, zeroLinePlugin],
      data: {
        labels,
        datasets: [{
          label: '24h %',
          data,
          backgroundColor: colors,
          borderColor:      borders,
          borderWidth:      1,
          borderRadius:     5,
          borderSkipped:    false,
          barThickness:     16,
        }],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400, easing: 'easeOutCubic' },
        layout: { padding: { right: 52 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor:  C.tooltipBg,
            borderColor:      C.tooltipBorder,
            borderWidth:      1,
            titleColor:       C.tooltipText,
            bodyColor:        C.tooltipText,
            padding:          10,
            callbacks: {
              label: c => `${c.parsed.x > 0 ? '+' : ''}${c.parsed.x.toFixed(2)}%`,
              title: t => t[0].label,
            },
          },
        },
        scales: {
          x: {
            position: 'top',
            ticks: {
              color: C.tick,
              font: { size: 10, family: "'Cascadia Code', monospace" },
              callback: v => `${v > 0 ? '+' : ''}${v}%`,
              maxTicksLimit: 9,
            },
            grid: {
              color: ctx => ctx.tick.value === 0 ? 'rgba(0,0,0,0)' : C.grid,
            },
            border: { color: C.border },
          },
          y: {
            ticks: { color: C.yTick, font: { size: 10 }, padding: 6 },
            grid:   { display: false },
            border: { display: false },
          },
        },
      },
    })
  }

  function updateBarChart() {
    if (!barChart) return
    const { labels, data, colors, borders } = getSortedBarData()
    barChart.data.labels = labels
    barChart.data.datasets[0].data            = data
    barChart.data.datasets[0].backgroundColor = colors
    barChart.data.datasets[0].borderColor     = borders
    barChart.update('none')
  }

  function initRadarChart(canvasId = 'radarChart') {
    const ctx = document.getElementById(canvasId)
    if (!ctx) return
    if (radarChart) { radarChart.destroy(); radarChart = null }
    const C = chartColors()
    radarChart = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Momentum', 'Volatility', 'Volume', 'RSI', 'Trend'],
        datasets: [{
          label: selectedTicker.value,
          data: [65, 72, 58, 62, 70],
          borderColor: '#4f7cff',
          backgroundColor: 'rgba(79,124,255,0.15)',
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#4f7cff',
        }],
      },
      options: {
        responsive: false,
        animation: { duration: 300 },
        plugins: { legend: { display: false } },
        scales: {
          r: {
            ticks: { display: false },
            grid:        { color: C.radarGrid },
            angleLines:  { color: C.radarGrid },
            pointLabels: { color: C.radarLabel, font: { size: 11 } },
            min: 0,
            max: 100,
          },
        },
      },
    })
  }

  function updateRadarChart() {
    if (!radarChart) return
    radarChart.data.datasets[0].data = Array.from({ length: 5 }, () => 40 + Math.round(Math.random() * 50))
    radarChart.data.datasets[0].label = selectedTicker.value
    radarChart.update('none')
  }

  function destroyAll() {
    [mainChart, barChart, radarChart].forEach(c => { if (c) c.destroy() })
  }

  return {
    TIME_RANGES, CHART_TYPES,
    rangeLabel, priceData, volumeData, maxVolume, maData,
    currentPrice, priceChange24h, gainers, losers,
    initMainChart, updateMainChart,
    initBarChart, updateBarChart,
    initRadarChart, updateRadarChart,
    destroyAll,
  }
}

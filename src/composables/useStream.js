import { ref, reactive, computed } from 'vue'
import { CRYPTOS, FEED_MSGS } from '@/data/cryptos'
import { useFormatters } from './useFormatters'

const { fmtTime, fmtBig, fmtPrice } = useFormatters()

// ── Gaussian random ────────────────────────────────────────────────────────────
function gaussRandom() {
  let u = 0, v = 0
  while (u === 0) u = Math.random()
  while (v === 0) v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function nextPrice(p, vol = 0.001) {
  return Math.max(p * 0.5, p * (1 + gaussRandom() * vol))
}

export function useStream() {
  // ── State ───────────────────────────────────────────────────────────────────
  const streaming       = ref(true)
  const connError       = ref(false)
  const reconnectAttempt = ref(0)
  const lastUpdate      = ref(new Date())

  const cryptoTickers = reactive(CRYPTOS.map(t => ({ ...t })))

  // Stable list for sidebar — prevents re-render on every tick
  const stableTickers = CRYPTOS.map(t => ({ symbol: t.symbol, name: t.name, bg: t.bg, color: t.color }))

  // Price history: symbol → [{t, p, v}]
  const histories = reactive({})
  CRYPTOS.forEach(t => {
    const arr = []
    let p = t.price
    for (let i = 200; i >= 0; i--) {
      p = nextPrice(p, 0.003)
      arr.push({ t: new Date(Date.now() - i * 5000), p: Math.round(p * 100) / 100, v: Math.round(Math.random() * 1e6 + 5e5) })
    }
    histories[t.symbol] = arr
  })

  // Feed
  const feedItems = reactive([])

  function addFeedItem(sym, price) {
    const tmpl = FEED_MSGS[Math.floor(Math.random() * FEED_MSGS.length)]
    feedItems.unshift({
      id: Date.now() + Math.random(),
      msg: tmpl.fn(sym, price),
      type: tmpl.t,
      severity: tmpl.s,
      ticker: sym,
      time: fmtTime(new Date()),
    })
    if (feedItems.length > 200) feedItems.splice(150)
  }

  // Seed feed
  for (let i = 0; i < 15; i++) {
    const sym = CRYPTOS[Math.floor(Math.random() * CRYPTOS.length)].symbol
    addFeedItem(sym, histories[sym][histories[sym].length - 1].p)
  }

  // Heatmap
  const heatmapCells = reactive(CRYPTOS.map(t => ({ sym: t.symbol.split('/')[0], chg: t.change24h })))

  // Metrics
  const flashFlags  = reactive({ price: false, vol: false, mkt: false, rsi: false })
  const metricsData = reactive({ price: 0, vol24h: 2.81e9, mktCap: 1.3e12, rsi: 58.4 })

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function getLivePrice(sym)  { const t = cryptoTickers.find(x => x.symbol === sym); return t ? t.price : 0 }
  function getLiveChange(sym) { const t = cryptoTickers.find(x => x.symbol === sym); return t ? t.change24h : 0 }

  // ── Streaming tick ──────────────────────────────────────────────────────────
  let streamInterval = null
  let chartUpdateCounter = 0
  const onTickCallbacks = []

  function onTick(cb) { onTickCallbacks.push(cb) }

  function tick() {
    if (!streaming.value) return
    lastUpdate.value = new Date()
    chartUpdateCounter++

    const batch = Math.random() < 0.3 ? CRYPTOS : [CRYPTOS[Math.floor(Math.random() * CRYPTOS.length)]]
    batch.forEach(t => {
      const arr  = histories[t.symbol]
      const last = arr[arr.length - 1]
      const vol  = t.symbol.includes('BTC') ? 0.0015 : t.symbol.includes('SOL') ? 0.003 : 0.002
      const np   = nextPrice(last.p, vol)
      const nv   = Math.round(Math.random() * 1e6 + 5e5)
      if (arr.length > 500) arr.shift()
      arr.push({ t: new Date(), p: Math.round(np * 100) / 100, v: nv })

      const sidebarT = cryptoTickers.find(x => x.symbol === t.symbol)
      if (sidebarT) {
        const old = sidebarT.price
        sidebarT.price = Math.round(np * 100) / 100
        sidebarT.change24h = +(sidebarT.change24h + (np - old) / old * 10).toFixed(2)
      }
    })

    metricsData.vol24h = Math.round(metricsData.vol24h * (1 + gaussRandom() * 0.002))
    metricsData.mktCap = Math.round(metricsData.mktCap * (1 + gaussRandom() * 0.001))
    metricsData.rsi    = Math.min(90, Math.max(10, metricsData.rsi + gaussRandom() * 1.5))

    // Flash a metric card randomly
    const keys = ['price', 'vol', 'mkt', 'rsi']
    const k = keys[Math.floor(Math.random() * keys.length)]
    flashFlags[k] = true
    setTimeout(() => { flashFlags[k] = false }, 500)

    // Heatmap
    heatmapCells.forEach(cell => {
      cell.chg = +(cell.chg + gaussRandom() * 0.3).toFixed(2)
      cell.chg = Math.max(-8, Math.min(8, cell.chg))
    })

    // Feed every ~4 ticks
    if (chartUpdateCounter % 4 === 0) {
      const sym = CRYPTOS[Math.floor(Math.random() * CRYPTOS.length)].symbol
      const p   = histories[sym][histories[sym].length - 1].p
      addFeedItem(sym, p)
    }

    // Notify chart components
    onTickCallbacks.forEach(cb => cb(chartUpdateCounter))
  }

  function startStream() {
    if (streamInterval) clearInterval(streamInterval)
    streamInterval = setInterval(tick, 800)
  }

  function stopStream() {
    if (streamInterval) { clearInterval(streamInterval); streamInterval = null }
  }

  function toggleStream() {
    streaming.value = !streaming.value
    streaming.value ? startStream() : stopStream()
  }

  function manualReconnect() {
    connError.value = false
    reconnectAttempt.value = 0
    streaming.value = true
    startStream()
  }

  return {
    streaming, connError, reconnectAttempt,
    cryptoTickers, stableTickers, histories,
    feedItems, heatmapCells,
    flashFlags, metricsData,
    lastUpdate,
    getLivePrice, getLiveChange,
    addFeedItem,
    startStream, stopStream, toggleStream, manualReconnect,
    onTick,
  }
}

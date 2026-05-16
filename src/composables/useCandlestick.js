import { reactive } from 'vue'
import { useFormatters } from './useFormatters'

const { fmtPrice } = useFormatters()

export function useCandlestick(histories, darkMode) {
  const candleData       = reactive([])
  let   candleRenderData = []

  function buildCandles(sym) {
    const h = histories[sym]
    candleData.length = 0
    for (let i = 0; i < h.length - 5; i += 5) {
      const slice = h.slice(i, i + 5)
      candleData.push({
        o: slice[0].p,
        c: slice[4].p,
        h: Math.max(...slice.map(x => x.p)),
        l: Math.min(...slice.map(x => x.p)),
      })
    }
  }

  function drawCandles(sym) {
    const svgEl = document.getElementById('candleSvg')
    if (!svgEl) return
    buildCandles(sym)
    const n       = Math.min(candleData.length, 30)
    const visible = candleData.slice(-n)
    if (!visible.length) return

    const dark       = darkMode ? darkMode.value !== false : true
    const gridColor  = dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'
    const axisColor  = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)'
    const labelColor = dark ? '#555a72' : '#9ca3af'

    const W = svgEl.clientWidth || 480, H = 220
    const padL = 58, padR = 12, padT = 14, padB = 28
    const plotW = W - padL - padR, plotH = H - padT - padB

    const allPrices = visible.flatMap(c => [c.h, c.l])
    const rawMin = Math.min(...allPrices), rawMax = Math.max(...allPrices)
    const range  = rawMax - rawMin || rawMax * 0.01
    const minP = rawMin - range * 0.05, maxP = rawMax + range * 0.05

    const scaleY = p => padT + plotH - (p - minP) / (maxP - minP) * plotH
    const cw = plotW / n

    let html = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`

    // Grid + Y labels
    for (let i = 0; i <= 5; i++) {
      const val = minP + (maxP - minP) * i / 5
      const y   = scaleY(val)
      html += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${gridColor}" stroke-width="1"/>`
      html += `<text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="9" fill="${labelColor}" font-family="monospace">${fmtPrice(val)}</text>`
    }
    html += `<line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="${axisColor}" stroke-width="1"/>`

    candleRenderData = []
    visible.forEach((c, i) => {
      const x = padL + i * cw
      const up = c.c >= c.o
      const col      = up ? '#22d17c' : '#ff4f6a'
      const colFaint = up ? 'rgba(34,209,124,0.15)' : 'rgba(255,79,106,0.15)'
      const yO = scaleY(c.o), yC = scaleY(c.c)
      const yH = scaleY(c.h), yL = scaleY(c.l)
      const barY = Math.min(yO, yC), barH = Math.max(Math.abs(yC - yO), 2)
      const gutter = Math.max(cw * 0.12, 1.5)
      const bx = x + gutter, bw = cw - gutter * 2

      html += `<rect x="${x.toFixed(1)}" y="${padT}" width="${cw.toFixed(1)}" height="${plotH}" fill="${colFaint}" opacity="0.4"/>`
      html += `<line x1="${(x + cw / 2).toFixed(1)}" y1="${yH.toFixed(1)}" x2="${(x + cw / 2).toFixed(1)}" y2="${yL.toFixed(1)}" stroke="${col}" stroke-width="1.2"/>`
      html += `<rect x="${bx.toFixed(1)}" y="${barY.toFixed(1)}" width="${bw.toFixed(1)}" height="${barH.toFixed(1)}" fill="${col}" rx="2" opacity="0.9"/>`
      if (i % 5 === 0) {
        html += `<text x="${(x + cw / 2).toFixed(1)}" y="${H - padB + 12}" text-anchor="middle" font-size="8" fill="${labelColor}" font-family="monospace">${i === 0 ? 'oldest' : (n - i) + 'm ago'}</text>`
      }
      candleRenderData.push({ x, w: cw, o: c.o, h: c.h, l: c.l, c: c.c, up })
    })
    html += '</svg>'
    svgEl.innerHTML = html
  }

  function onCandleHover(e) {
    const svgEl = document.getElementById('candleSvg')
    const tt    = document.getElementById('candleTooltip')
    if (!svgEl || !tt || !candleRenderData.length) return
    const rect = svgEl.getBoundingClientRect()
    const mx   = e.clientX - rect.left
    const idx  = candleRenderData.findIndex(c => mx >= c.x && mx <= c.x + c.w)
    if (idx < 0) { tt.classList.remove('visible'); return }
    const c = candleRenderData[idx]
    document.getElementById('cttO').textContent = '$' + fmtPrice(c.o)
    document.getElementById('cttH').textContent = '$' + fmtPrice(c.h)
    document.getElementById('cttL').textContent = '$' + fmtPrice(c.l)
    document.getElementById('cttC').textContent = '$' + fmtPrice(c.c)
    let tx = c.x + c.w + 8
    if (tx + 160 > rect.width) tx = c.x - 168
    const ty = Math.max(8, e.clientY - rect.top - 40)
    tt.style.left = tx + 'px'
    tt.style.top  = ty + 'px'
    tt.classList.add('visible')
  }

  function hideCandleTooltip() {
    const tt = document.getElementById('candleTooltip')
    if (tt) tt.classList.remove('visible')
  }

  return { candleData, drawCandles, onCandleHover, hideCandleTooltip }
}

/**
 * Shared number/time formatting utilities.
 */
export function useFormatters() {
  function fmtPrice(p) {
    if (!p) return '0'
    if (p > 1000) return p.toLocaleString('en', { maximumFractionDigits: 2 })
    if (p > 100) return p.toFixed(2)
    return p.toFixed(3)
  }

  function fmtBig(n) {
    if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T'
    if (n >= 1e9)  return (n / 1e9).toFixed(2) + 'B'
    if (n >= 1e6)  return (n / 1e6).toFixed(2) + 'M'
    return n.toFixed(0)
  }

  function fmtTime(d) {
    return d.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  function heatColor(chg) {
    const c = Math.max(-8, Math.min(8, chg))
    if (c >= 0) {
      const t = c / 8
      return `rgba(34,209,124,${0.15 + t * 0.7})`
    } else {
      const t = (-c) / 8
      return `rgba(255,79,106,${0.15 + t * 0.7})`
    }
  }

  function severityColor(s) {
    const m = { success: '#22d17c', warn: '#ffb547', error: '#ff4f6a', info: '#4f7cff', neutral: '#555a72' }
    return m[s] || m.neutral
  }

  return { fmtPrice, fmtBig, fmtTime, heatColor, severityColor }
}

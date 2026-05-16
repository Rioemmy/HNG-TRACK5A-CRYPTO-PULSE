# Crypto Pulse

Real-time crypto analytics dashboard built with **Vue 3** + **Vite** + **Chart.js**.

## Features

- Live streaming prices for 50 crypto assets (simulated)
- Interactive candlestick chart with hover tooltips (SVG)
- 24h performance horizontal bar chart
- Asset scorecard radar chart
- Market heatmap in sidebar
- Live activity feed with filtering
- Responsive — mobile drawer sidebar
- Pause / Resume stream controls

## Project Structure

```
crypto-pulse/
├── index.html
├── vite.config.js
├── package.json
├── .eslintrc.cjs
└── src/
    ├── main.js               # App entry point
    ├── App.vue               # Root component — orchestrates everything
    ├── assets/
    │   └── main.css          # Global styles & CSS variables
    ├── data/
    │   └── cryptos.js        # Static ticker seed data + feed message templates
    ├── composables/
    │   ├── useStream.js      # Price history, streaming tick, feed, heatmap, metrics state
    │   ├── useCharts.js      # Chart.js chart init/update logic (main, bar, radar)
    │   ├── useCandlestick.js # SVG candlestick rendering + hover tooltip
    │   └── useFormatters.js  # Shared formatting helpers (price, big numbers, time, colors)
    └── components/
        ├── AppTopbar.vue         # Top navigation bar
        ├── AppSidebar.vue        # Sidebar: ticker list + heatmap
        ├── ControlsBar.vue       # Range, chart type, volume/MA toggles
        ├── MetricCards.vue       # KPI metric cards grid
        ├── PriceChart.vue        # Main price line/area/bar chart + volume bars
        ├── PerformanceBar.vue    # 24h horizontal bar chart card
        ├── CandlestickChart.vue  # SVG OHLC candlestick card
        ├── RadarChart.vue        # Asset scorecard radar chart card
        └── ActivityFeed.vue      # Live activity feed with search/filter
```

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Tech Stack

| Tool        | Purpose                        |
|-------------|-------------------------------|
| Vue 3       | Composition API, reactivity    |
| Vite 5      | Dev server & bundler           |
| Chart.js 4  | Main/bar/radar charts          |
| SVG (native)| Candlestick chart rendering    |
| CSS vars    | Theming & design tokens        |

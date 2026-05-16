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

## Setup Instructions

1. Clone the repository.
2. Open the project folder in your editor.
3. Install dependencies:

```bash
npm install
```

4. Run the development server:

```bash
npm run dev
```

5. Build for production:

```bash
npm run build
```

6. Preview the production build locally:

```bash
npm run preview
```

## Architecture Overview

The application follows a component-driven Vue 3 architecture with a shared reactive data layer exposed through composables.

- `src/App.vue` is the root orchestrator: it holds local UI state, wires together composables, and manages lifecycle hooks.
- `src/composables/useStream.js` contains the simulated streaming engine, history generation, feed logic, heatmap updates, and metrics state.
- `src/composables/useCharts.js` initializes and updates Chart.js instances for the main price chart, the 24-hour performance bar chart, and the radar chart.
- `src/composables/useCandlestick.js` generates and renders candlestick SVG markup for the selected asset.
- `src/composables/useFormatters.js` centralizes number and time formatting across the UI.
- Components like `AppSidebar.vue`, `PriceChart.vue`, `MetricCards.vue`, `ActivityFeed.vue`, and others render reusable UI blocks.

## State Management Strategy

This app uses Vue 3 reactivity and the Composition API instead of a dedicated state library.

- Global streaming and market state is managed in `useStream.js` using `ref` and `reactive`.
- Time series histories are stored in a reactive object keyed by symbol: `histories[symbol]`.
- Sidebar display data uses a separate `stableTickers` array to keep the ticker list stable and avoid unnecessary re-renders.
- Local UI state such as selected ticker, theme, active chart type, and controls lives in `App.vue` as component refs.
- Computed properties in `useCharts.js` derive chart inputs from `histories` and selected options.
- Chart update callbacks are exposed via `onTick()` so the root component can trigger refresh logic without coupling charts to the stream loop.

## Rendering Optimization Decisions

The implementation balances responsiveness with render cost.

- `stableTickers` is a lightweight static list used by the sidebar to prevent rerendering every streaming tick.
- Chart updates are throttled inside `App.vue`:
  - main chart and bar chart refresh every 2 ticks
  - radar chart and candlestick redraw every 5 ticks
- Chart.js instances are reused and updated in-place with `update('none')`, which avoids full animation redraws on every tick.
- The candlestick chart uses direct SVG markup injection rather than a full chart library, keeping the rendering pipeline simple and fast for a moderate number of bars.
- The app destroys chart instances on unmount to prevent memory leaks.

## Data Streaming Approach

The stream is simulated in `src/composables/useStream.js`.

- A repeating `setInterval` commits updates roughly every 800ms.
- Each tick randomly updates either one crypto or a batch of assets to mimic real market volatility.
- Price histories append new candle points and maintain a maximum length.
- Sidebar prices and 24h changes are updated in the same reactive ticker objects used by the UI.
- Metrics and heatmap cells are updated with small randomized fluctuations for realism.
- A live activity feed is seeded at startup and receives a new event every few ticks.

## Trade-offs Made

- **Simulated data vs real API:** This keeps the demo deterministic, offline-friendly, and easy to control, but it is not a production-grade market data feed.
- **No Vuex/Pinia:** Using composables keeps the code smaller and simpler, but it sacrifices the formal modularity and devtools integration of a state management library.
- **Manual SVG candlestick rendering:** This avoids an additional chart dependency for a custom OHLC display, but it is less declarative and harder to maintain than a dedicated SVG chart library.
- **Chart.js with direct update calls:** Efficient for the current dataset size, but scaling to hundreds of symbols or sub-second tick rates would require more aggressive virtualization or canvas-level optimization.
- **Single root orchestrator:** `App.vue` coordinates most application behavior; this is easy to understand for this size app, but a larger app would benefit from splitting more logic into dedicated controllers or stores.

## Tech Stack

| Tool        | Purpose                        |
|-------------|-------------------------------|
| Vue 3       | Composition API, reactivity    |
| Vite 5      | Dev server & bundler           |
| Chart.js 4  | Main/bar/radar charts          |
| SVG (native)| Candlestick chart rendering    |
| CSS vars    | Theming & design tokens        |

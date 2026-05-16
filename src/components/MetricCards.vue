<template>
  <div class="metric-grid">
    <div v-for="m in metrics" :key="m.key" :class="['metric-card', m.flash ? 'flash' : '']">
      <div class="metric-label">
        <span :style="{ color: m.iconColor, fontSize: '14px' }">{{ m.iconChar }}</span>
        {{ m.label }}
      </div>
      <div class="metric-value" :style="{ color: m.valueColor || 'var(--text)' }">
        {{ m.value }}
      </div>
      <div class="metric-sub" :class="m.change >= 0 ? 'up' : 'down'">
        <svg viewBox="0 0 10 10" fill="currentColor" width="10">
          <path v-if="m.change >= 0" d="M5 2l4 6H1z" />
          <path v-else d="M5 8L1 2h8z" />
        </svg>
        {{ Math.abs(m.change).toFixed(2) }}% {{ m.sub }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  metrics: Array,
})
</script>

<template>
  <header class="topbar">

    <!-- Left: hamburger (mobile only) + logo -->
    <div class="topbar-left">
      <button class="mobile-menu-btn" aria-label="Open markets" @click="$emit('openDrawer')">
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8">
          <line x1="2" y1="4.5"  x2="16" y2="4.5"  stroke-linecap="round"/>
          <line x1="2" y1="9"    x2="16" y2="9"     stroke-linecap="round"/>
          <line x1="2" y1="13.5" x2="16" y2="13.5"  stroke-linecap="round"/>
        </svg>
      </button>
      <div class="logo">
        <span class="logo-dot" />
       CRYPTO PULSE
      </div>
    </div>

    <!-- Right: status + controls -->
    <div class="topbar-right">
      <div :class="['status-badge', !streaming ? 'paused' : '']">
        <span class="status-dot" />
        <span class="status-label">{{ streaming ? 'LIVE' : 'PAUSED' }}</span>
      </div>

      <button class="btn topbar-stream-btn" @click="$emit('toggleStream')">
        <svg viewBox="0 0 16 16" fill="currentColor" width="13">
          <path v-if="streaming" d="M4 3h2v10H4zm6 0h2v10h-2z" />
          <path v-else d="M4 3l10 5-10 5z" />
        </svg>
        <span class="btn-label">{{ streaming ? 'Pause' : 'Resume' }}</span>
      </button>

      <button class="btn" :class="{ active: darkMode }" @click="$emit('toggleTheme')" :aria-label="darkMode ? 'Switch to light mode' : 'Switch to dark mode'">
        <!-- Sun icon when in dark mode (click → go light) -->
        <svg v-if="darkMode" viewBox="0 0 16 16" fill="currentColor" width="14">
          <circle cx="8" cy="8" r="3"/>
          <line x1="8" y1="1" x2="8" y2="3"   stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="8" y1="13" x2="8" y2="15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="1" y1="8" x2="3" y2="8"   stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="13" y1="8" x2="15" y2="8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="2.9" y1="2.9" x2="4.3" y2="4.3"   stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="11.7" y1="11.7" x2="13.1" y2="13.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="2.9" y1="13.1" x2="4.3" y2="11.7"  stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="11.7" y1="4.3" x2="13.1" y2="2.9"  stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <!-- Moon icon when in light mode (click → go dark) -->
        <svg v-else viewBox="0 0 16 16" fill="currentColor" width="14">
          <path d="M13.5 9.5A6 6 0 016.5 2.5a6 6 0 000 11 6 6 0 007-4z"/>
        </svg>
      </button>
    </div>

  </header>
</template>

<script setup>
defineProps({
  streaming: Boolean,
  darkMode:  Boolean,
})
defineEmits(['openDrawer', 'toggleStream', 'toggleTheme'])
</script>

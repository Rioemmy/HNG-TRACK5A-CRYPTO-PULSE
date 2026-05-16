<template>
  <div class="feed-card">
    <div class="feed-header">
      <div>
        <div class="chart-title">Live Activity Feed</div>
        <div class="chart-subtitle" style="margin-top:2px">{{ filteredFeed.length }} events · auto-scroll</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <select
          v-model="localFilter"
          style="background:var(--bg3);border:1px solid var(--border);color:var(--text2);padding:5px 10px;border-radius:8px;font-size:12px;font-family:var(--font-body);outline:none"
        >
          <option value="all">All types</option>
          <option value="trade">Trades</option>
          <option value="alert">Alerts</option>
          <option value="system">System</option>
        </select>
        <input
          v-model="localSearch"
          class="feed-search"
          placeholder="Search events…"
        />
      </div>
    </div>

    <div class="feed-list" ref="feedListEl">
      <div v-if="filteredFeed.length === 0" class="empty">
        No events match your filter.
      </div>
      <div v-for="item in filteredFeed" :key="item.id" class="feed-item">
        <div class="feed-severity" :style="{ background: severityColor(item.severity) }" />
        <div class="feed-body">
          <div class="feed-msg">{{ item.msg }}</div>
          <div class="feed-meta">{{ item.time }} · {{ item.ticker }}</div>
        </div>
        <span :class="['feed-badge', 'badge-' + item.severity]">{{ item.type }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useFormatters } from '@/composables/useFormatters'

const { severityColor } = useFormatters()

const props = defineProps({
  feedItems: Array,
})

const localSearch = ref('')
const localFilter = ref('all')
const feedListEl  = ref(null)

const filteredFeed = computed(() => {
  let items = [...props.feedItems]
  if (localFilter.value !== 'all') items = items.filter(x => x.type === localFilter.value)
  if (localSearch.value.trim()) {
    const q = localSearch.value.toLowerCase()
    items = items.filter(x => x.msg.toLowerCase().includes(q) || x.ticker.toLowerCase().includes(q))
  }
  return items.slice(0, 80)
})
</script>

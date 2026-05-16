<template>
  <div class="controls-bar">
    <!-- Time range -->
    <div class="range-group">
      <div
        v-for="r in timeRanges"
        :key="r.key"
        :class="['range-btn', selectedRange === r.key ? 'active' : '']"
        @click="$emit('setRange', r.key)"
      >
        {{ r.label }}
      </div>
    </div>

    <div class="separator" />

    <!-- Chart type -->
    <button
      v-for="ct in chartTypes"
      :key="ct.key"
      :class="['btn', activeChartType === ct.key ? 'active' : '']"
      @click="$emit('setChartType', ct.key)"
    >
      {{ ct.label }}
    </button>

    <div class="separator" />

    <!-- Volume toggle -->
    <label class="toggle-wrap">
      <label class="toggle">
        <input type="checkbox" :checked="showVolume" @change="$emit('update:showVolume', $event.target.checked)" />
        <span class="toggle-slider" />
      </label>
      Volume
    </label>

    <!-- MA toggle -->
    <label class="toggle-wrap">
      <label class="toggle">
        <input type="checkbox" :checked="showMA" @change="$emit('update:showMA', $event.target.checked)" />
        <span class="toggle-slider" />
      </label>
      MA(20)
    </label>
  </div>
</template>

<script setup>
defineProps({
  timeRanges:      Array,
  chartTypes:      Array,
  selectedRange:   String,
  activeChartType: String,
  showVolume:      Boolean,
  showMA:          Boolean,
})
defineEmits(['setRange', 'setChartType', 'update:showVolume', 'update:showMA'])
</script>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  readings: {
    type: Array,
    default: () => []
  }
});

const WIDTH = 640;
const HEIGHT = 210;
const PAD = { top: 22, right: 28, bottom: 32, left: 44 };

const chart = computed(() => {
  // Readings arrive newest-first; reverse into chronological order (oldest -> newest)
  const ordered = [...props.readings].reverse();
  if (ordered.length === 0) return null;

  const allValues = ordered.flatMap((r) => [r.systolic, r.diastolic]);
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);

  // Add a small vertical buffer so min/max labels don't clip the edges
  const minVal = Math.max(0, Math.floor((rawMin - 8) / 5) * 5);
  const maxVal = Math.ceil((rawMax + 8) / 5) * 5;
  const span = Math.max(10, maxVal - minVal);

  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;

  const getX = (index) => {
    if (ordered.length === 1) return PAD.left + plotW / 2;
    return PAD.left + (index / (ordered.length - 1)) * plotW;
  };

  const getY = (value) => {
    return PAD.top + plotH - ((value - minVal) / span) * plotH;
  };

  const systolicCoords = ordered.map((r, i) => ({
    x: Number(getX(i).toFixed(1)),
    y: Number(getY(r.systolic).toFixed(1)),
    value: r.systolic
  }));

  const diastolicCoords = ordered.map((r, i) => ({
    x: Number(getX(i).toFixed(1)),
    y: Number(getY(r.diastolic).toFixed(1)),
    value: r.diastolic
  }));

  const systolicPoints = systolicCoords.map((p) => `${p.x},${p.y}`).join(' ');
  const diastolicPoints = diastolicCoords.map((p) => `${p.x},${p.y}`).join(' ');

  const latestSystolic = systolicCoords[systolicCoords.length - 1];
  const latestDiastolic = diastolicCoords[diastolicCoords.length - 1];

  const formatShortDate = (iso) =>
    new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' });

  return {
    orderedCount: ordered.length,
    minVal,
    maxVal,
    minY: getY(minVal),
    maxY: getY(maxVal),
    midY: getY((minVal + maxVal) / 2),
    systolicPoints,
    diastolicPoints,
    latestSystolic,
    latestDiastolic,
    startLabel: formatShortDate(ordered[0].taken_at),
    endLabel: formatShortDate(ordered[ordered.length - 1].taken_at)
  };
});
</script>

<template>
  <div v-if="chart" class="trend-card">
    <div class="trend-header">
      <span class="trend-title">Blood Pressure Trend</span>
      <div class="trend-legend">
        <span class="legend-item">
          <span class="legend-swatch systolic-swatch"></span>
          Systolic (latest {{ chart.latestSystolic.value }})
        </span>
        <span class="legend-item">
          <span class="legend-swatch diastolic-swatch"></span>
          Diastolic (latest {{ chart.latestDiastolic.value }})
        </span>
      </div>
    </div>

    <svg
      class="trend-svg"
      :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
      role="img"
      aria-label="Systolic and diastolic blood pressure trend over time"
    >
      <!-- Horizontal reference gridlines -->
      <line
        :x1="PAD.left"
        :y1="chart.maxY"
        :x2="WIDTH - PAD.right"
        :y2="chart.maxY"
        class="grid-line"
      />
      <line
        :x1="PAD.left"
        :y1="chart.midY"
        :x2="WIDTH - PAD.right"
        :y2="chart.midY"
        class="grid-line dashed"
      />
      <line
        :x1="PAD.left"
        :y1="chart.minY"
        :x2="WIDTH - PAD.right"
        :y2="chart.minY"
        class="grid-line"
      />

      <!-- Max & Min Y-axis labels -->
      <text :x="PAD.left - 8" :y="chart.maxY + 4" text-anchor="end" class="axis-label">
        {{ chart.maxVal }}
      </text>
      <text :x="PAD.left - 8" :y="chart.minY + 4" text-anchor="end" class="axis-label">
        {{ chart.minVal }}
      </text>

      <!-- X-axis start & latest date labels -->
      <text :x="PAD.left" :y="HEIGHT - 8" text-anchor="start" class="axis-label">
        {{ chart.startLabel }}
      </text>
      <text
        v-if="chart.orderedCount > 1"
        :x="WIDTH - PAD.right"
        :y="HEIGHT - 8"
        text-anchor="end"
        class="axis-label"
      >
        {{ chart.endLabel }} (Latest)
      </text>

      <!-- Systolic & Diastolic polylines -->
      <polyline
        v-if="chart.orderedCount > 1"
        :points="chart.systolicPoints"
        class="line-systolic"
      />
      <polyline
        v-if="chart.orderedCount > 1"
        :points="chart.diastolicPoints"
        class="line-diastolic"
      />

      <!-- Dots marking the latest reading -->
      <circle
        :cx="chart.latestSystolic.x"
        :cy="chart.latestSystolic.y"
        r="5"
        class="dot-systolic"
      />
      <circle
        :cx="chart.latestDiastolic.x"
        :cy="chart.latestDiastolic.y"
        r="5"
        class="dot-diastolic"
      />
    </svg>
  </div>
</template>
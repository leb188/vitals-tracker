<script setup>
defineProps({
  patients: {
    type: Array,
    required: true
  },
  selectedId: {
    type: Number,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['select', 'refresh']);

function formatDate(isoString) {
  if (!isoString) return 'No readings';
  return new Date(isoString).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function getInitials(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
</script>

<template>
  <section class="panel" aria-labelledby="patient-roster-heading">
    <div class="section-header">
      <div>
        <div class="section-heading-group">
          <h2 id="patient-roster-heading" class="section-title">Patient Roster</h2>
          <span class="section-count">{{ patients.length }}</span>
        </div>
        <p class="section-subtitle">
          Select a patient card to open their vitals history and trend chart.
        </p>
      </div>

      <button
        type="button"
        class="btn-secondary"
        :disabled="loading"
        @click="emit('refresh')"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="23 4 23 10 17 10" />
          <polyline points="1 20 1 14 7 14" />
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
        {{ loading ? 'Refreshing...' : 'Refresh Patients' }}
      </button>
    </div>

    <div v-if="loading && patients.length === 0" class="status-box" role="status">
      Loading patients...
    </div>

    <div v-else-if="error" class="error-box" role="alert">
      <strong>Error:</strong> {{ error }}
    </div>

    <div v-else-if="patients.length === 0" class="status-box">
      No patients found.
    </div>

    <ul v-else class="patient-list">
      <li v-for="patient in patients" :key="patient.id">
        <button
          type="button"
          class="patient-item"
          :class="{ selected: patient.id === selectedId }"
          @click="emit('select', patient)"
        >
          <div>
            <div class="patient-card-top">
              <div class="patient-identity">
                <span class="patient-avatar" aria-hidden="true">
                  {{ getInitials(patient.name) }}
                </span>
                <div>
                  <div class="patient-name">{{ patient.name }}</div>
                  <div class="patient-birth">Born {{ patient.birth_year }}</div>
                </div>
              </div>
              <span class="patient-chevron" aria-hidden="true">→</span>
            </div>

            <div class="patient-condition">{{ patient.condition }}</div>
          </div>

          <div class="patient-footer">
            <span class="badge">{{ patient.reading_count }} readings</span>
            <span class="patient-latest">{{ formatDate(patient.latest_reading_at) }}</span>
          </div>
        </button>
      </li>
    </ul>
  </section>
</template>
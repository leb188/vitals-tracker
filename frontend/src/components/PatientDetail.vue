<script setup>
import { ref, computed, watch } from 'vue';
import dayjs from 'dayjs';
import { getReadingFlags } from '../flags.js';
import { apiFetch } from '../auth.js';
import TrendChart from './TrendChart.vue';

const props = defineProps({
  patient: {
    type: Object,
    default: null
  },
  readings: {
    type: Array,
    default: () => []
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

const emit = defineEmits(['reading-added']);

// Date-range filter state (YYYY-MM-DD)
const startDate = ref('');
const endDate = ref('');

// Reset date filters when switching patients
watch(
  () => props.patient?.id,
  () => {
    startDate.value = '';
    endDate.value = '';
  }
);

const filteredReadings = computed(() => {
  return props.readings.filter((reading) => {
    const taken = dayjs(reading.taken_at);
    if (!taken.isValid()) return true;

    if (startDate.value) {
      const start = dayjs(startDate.value).startOf('day');
      if (taken.isBefore(start)) return false;
    }

    if (endDate.value) {
      const end = dayjs(endDate.value).endOf('day');
      if (taken.isAfter(end)) return false;
    }

    return true;
  });
});

const flaggedReadings = computed(() =>
  filteredReadings.value.map((reading) => ({
    ...reading,
    flags: getReadingFlags(reading)
  }))
);

const flagSummary = computed(() => {
  const total = flaggedReadings.value.length;
  const flaggedCount = flaggedReadings.value.filter((r) => r.flags.length > 0).length;
  return {
    flaggedCount,
    total,
    text: `${flaggedCount} of ${total} readings flagged`
  };
});

function clearDateFilter() {
  startDate.value = '';
  endDate.value = '';
}

function exportCsv() {
  if (!props.patient || flaggedReadings.value.length === 0) return;

  const headers = [
    'Reading ID',
    'Patient Name',
    'Taken At (ISO)',
    'Systolic (mmHg)',
    'Diastolic (mmHg)',
    'Heart Rate (bpm)',
    'Glucose (mg/dL)',
    'Flags',
    'Note'
  ];

  const escapeCsv = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = flaggedReadings.value.map((r) => [
    r.id,
    props.patient.name,
    r.taken_at,
    r.systolic,
    r.diastolic,
    r.heart_rate,
    r.glucose_mg_dl ?? '',
    r.flags.join('; '),
    r.note || ''
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = props.patient.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const stamp = dayjs().format('YYYY-MM-DD');

  link.href = url;
  link.setAttribute('download', `${safeName}-vitals-${stamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const form = ref({
  systolic: 120,
  diastolic: 80,
  heart_rate: 72,
  glucose_mg_dl: '',
  note: ''
});

const saving = ref(false);
const saveError = ref('');

async function handleSubmit() {
  if (!props.patient || saving.value) return;

  saving.value = true;
  saveError.value = '';

  try {
    const res = await apiFetch(`/api/patients/${props.patient.id}/readings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systolic: form.value.systolic,
        diastolic: form.value.diastolic,
        heart_rate: form.value.heart_rate,
        glucose_mg_dl: form.value.glucose_mg_dl === '' ? null : form.value.glucose_mg_dl,
        note: form.value.note
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || `Failed to save reading (${res.status})`);
    }

    emit('reading-added', data);
    form.value.glucose_mg_dl = '';
    form.value.note = '';
  } catch (err) {
    saveError.value = err.message || 'Unable to save reading.';
  } finally {
    saving.value = false;
  }
}

function formatDateTime(isoString) {
  return dayjs(isoString).format('MMM D, YYYY h:mm A');
}
</script>

<template>
  <section class="panel">
    <div v-if="loading" class="status-box">
      Loading patient chart...
    </div>

    <div v-else-if="error" class="error-box">
      <strong>Error:</strong> {{ error }}
    </div>

    <template v-else-if="patient">
      <div class="detail-header">
        <div>
          <h2>{{ patient.name }}</h2>
          <p class="detail-subtitle">
            Born {{ patient.birth_year }} · {{ patient.condition }}
          </p>
        </div>

        <div class="detail-header-actions">
          <div
            v-if="readings.length > 0"
            class="flag-summary"
            :class="{ 'has-flags': flagSummary.flaggedCount > 0 }"
          >
            {{ flagSummary.text }}
          </div>

          <button
            type="button"
            class="btn-secondary"
            :disabled="flaggedReadings.length === 0"
            @click="exportCsv"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div v-if="readings.length > 0" class="filter-bar">
        <div class="filter-fields">
          <div class="filter-group">
            <label for="filter-start">From</label>
            <input id="filter-start" v-model="startDate" type="date" />
          </div>

          <div class="filter-group">
            <label for="filter-end">To</label>
            <input id="filter-end" v-model="endDate" type="date" />
          </div>

          <button
            v-if="startDate || endDate"
            type="button"
            class="btn-secondary btn-sm"
            @click="clearDateFilter"
          >
            Reset Dates
          </button>
        </div>

        <span class="detail-subtitle">
          Showing {{ flaggedReadings.length }} of {{ readings.length }} total readings
        </span>
      </div>

      <div v-if="readings.length === 0" class="status-box">
        No readings recorded for this patient.
      </div>

      <div v-else-if="flaggedReadings.length === 0" class="status-box">
        No readings match the selected date range.
      </div>

      <template v-else>
        <TrendChart :readings="filteredReadings" />

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time Taken</th>
                <th>BP (mmHg)</th>
                <th>Heart Rate</th>
                <th>Glucose (mg/dL)</th>
                <th>Flags</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="reading in flaggedReadings" :key="reading.id">
                <td>{{ formatDateTime(reading.taken_at) }}</td>
                <td>{{ reading.systolic }}/{{ reading.diastolic }}</td>
                <td>{{ reading.heart_rate }} bpm</td>
                <td>{{ reading.glucose_mg_dl ?? '—' }}</td>
                <td>
                  <div v-if="reading.flags.length > 0" class="flag-list">
                    <span
                      v-for="flag in reading.flags"
                      :key="flag"
                      class="flag-badge"
                    >
                      {{ flag }}
                    </span>
                  </div>
                  <span v-else class="muted-dash">—</span>
                </td>
                <td class="note-cell">{{ reading.note || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <form class="reading-form" @submit.prevent="handleSubmit">
        <h3>Add New Synthetic Reading</h3>

        <div v-if="saveError" class="error-box">
          <strong>Error:</strong> {{ saveError }}
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label for="systolic">Systolic (mmHg)</label>
            <input
              id="systolic"
              v-model.number="form.systolic"
              type="number"
              min="50"
              max="260"
              required
              :disabled="saving"
            />
          </div>

          <div class="form-group">
            <label for="diastolic">Diastolic (mmHg)</label>
            <input
              id="diastolic"
              v-model.number="form.diastolic"
              type="number"
              min="30"
              max="160"
              required
              :disabled="saving"
            />
          </div>

          <div class="form-group">
            <label for="heart-rate">Heart Rate (bpm)</label>
            <input
              id="heart-rate"
              v-model.number="form.heart_rate"
              type="number"
              min="25"
              max="240"
              required
              :disabled="saving"
            />
          </div>

          <div class="form-group">
            <label for="glucose">Glucose (optional)</label>
            <input
              id="glucose"
              v-model.number="form.glucose_mg_dl"
              type="number"
              min="20"
              max="600"
              placeholder="mg/dL"
              :disabled="saving"
            />
          </div>
        </div>

        <div class="form-note-row">
          <div class="form-group">
            <label for="note">Note</label>
            <input
              id="note"
              v-model="form.note"
              type="text"
              maxlength="200"
              placeholder="e.g., Synthetic morning check"
              :disabled="saving"
            />
          </div>

          <button type="submit" :disabled="saving">
            {{ saving ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </form>
    </template>
  </section>
</template>
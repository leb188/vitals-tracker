<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { apiFetch } from '../auth.js';
import PatientDetail from '../components/PatientDetail.vue';
import DrugLookup from '../components/DrugLookup.vue';

const route = useRoute();
const router = useRouter();

const patient = ref(null);
const readings = ref([]);
const loading = ref(false);
const error = ref('');

async function loadPatientData(id) {
  loading.value = true;
  error.value = '';
  patient.value = null;
  readings.value = [];

  try {
    const [patientRes, readingsRes] = await Promise.all([
      apiFetch(`/api/patients/${id}`),
      apiFetch(`/api/patients/${id}/readings`)
    ]);

    if (!patientRes.ok) {
      const errData = await patientRes.json().catch(() => ({}));
      throw new Error(errData.error || `Patient not found (${patientRes.status})`);
    }
    if (!readingsRes.ok) {
      throw new Error(`Failed to load readings (${readingsRes.status})`);
    }

    patient.value = await patientRes.json();
    readings.value = await readingsRes.json();
  } catch (err) {
    error.value = err.message || 'Unable to load patient details.';
    if (err.message.includes('Session expired')) {
      router.push({ name: 'login' });
    }
  } finally {
    loading.value = false;
  }
}

function handleReadingAdded(newReading) {
  readings.value.unshift(newReading);
}

watch(
  () => route.params.id,
  (newId) => {
    if (newId) loadPatientData(newId);
  },
  { immediate: true }
);
</script>

<template>
  <div class="dashboard-stack">
    <div class="breadcrumb-bar">
      <router-link to="/" class="back-link">← Back to All Patients</router-link>
    </div>

    <DrugLookup />

    <PatientDetail
      :patient="patient"
      :readings="readings"
      :loading="loading"
      :error="error"
      @reading-added="handleReadingAdded"
    />
  </div>
</template>
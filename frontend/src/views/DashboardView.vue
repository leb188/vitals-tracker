<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../auth.js';
import PatientList from '../components/PatientList.vue';
import DrugLookup from '../components/DrugLookup.vue';

const router = useRouter();

const patients = ref([]);
const loading = ref(false);
const error = ref('');

async function loadPatients() {
  loading.value = true;
  error.value = '';

  try {
    const res = await apiFetch('/api/patients');
    if (!res.ok) {
      throw new Error(`Failed to load patients (${res.status})`);
    }
    patients.value = await res.json();
  } catch (err) {
    error.value = err.message || 'Unable to load patients.';
    if (err.message.includes('Session expired')) {
      router.push({ name: 'login' });
    }
  } finally {
    loading.value = false;
  }
}

function openPatientPage(patient) {
  router.push({ name: 'patient-detail', params: { id: patient.id } });
}

onMounted(loadPatients);
</script>

<template>
  <div class="dashboard-stack">
    <DrugLookup />

    <PatientList
      :patients="patients"
      :loading="loading"
      :error="error"
      @select="openPatientPage"
      @refresh="loadPatients"
    />
  </div>
</template>
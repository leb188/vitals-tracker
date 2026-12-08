<script setup>
import { ref } from 'vue';

const query = ref('');
const loading = ref(false);
const searchedTerm = ref('');
const results = ref([]);
const message = ref('');

async function searchDrug() {
  const term = query.value.trim();
  if (!term || loading.value) return;

  loading.value = true;
  searchedTerm.value = term;
  results.value = [];
  message.value = '';

  try {
    const url = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:${encodeURIComponent(term)}&limit=10`;
    const res = await fetch(url);

    if (res.status === 404) {
      message.value = `No openFDA brand names found for generic drug "${term}".`;
      return;
    }

    if (!res.ok) {
      throw new Error(`openFDA lookup failed (${res.status} ${res.statusText})`);
    }

    const data = await res.json();
    const rawItems = data.results ?? [];

    const brandSet = new Set();
    for (const item of rawItems) {
      const brands = item.openfda?.brand_name ?? [];
      for (const b of brands) {
        brandSet.add(b.trim());
      }
    }

    results.value = Array.from(brandSet);

    if (results.value.length === 0) {
      message.value = `No brand names were listed in openFDA for "${term}".`;
    }
  } catch (err) {
    message.value = err.message || 'Unable to reach openFDA right now.';
  } finally {
    loading.value = false;
  }
}

function clearLookup() {
  query.value = '';
  searchedTerm.value = '';
  results.value = [];
  message.value = '';
}
</script>

<template>
  <section class="panel lookup-panel" aria-labelledby="drug-lookup-heading">
    <div class="lookup-header">
      <div>
        <div class="lookup-title-row">
          <h2 id="drug-lookup-heading" class="section-title">Drug Reference Lookup</h2>
          <span class="lookup-kicker">openFDA</span>
        </div>
        <p class="section-subtitle">
          Search by generic drug name to view matching brand names (reference only — not saved).
        </p>
      </div>
    </div>

    <form class="lookup-form" @submit.prevent="searchDrug">
      <div class="lookup-input-wrap">
        <input
          v-model="query"
          type="text"
          placeholder="Search generic name (e.g., lisinopril, metformin, ibuprofen)"
          aria-label="Generic drug name"
          :disabled="loading"
        />
      </div>
      <button type="submit" :disabled="loading || !query.trim()">
        {{ loading ? 'Searching...' : 'Search openFDA' }}
      </button>
      <button
        v-if="searchedTerm || query"
        type="button"
        class="btn-secondary"
        :disabled="loading"
        @click="clearLookup"
      >
        Clear
      </button>
    </form>

    <div v-if="message" class="lookup-empty" role="status">
      {{ message }}
    </div>

    <div v-else-if="results.length > 0" class="lookup-results">
      <span class="lookup-label">Brand names matching "{{ searchedTerm }}":</span>
      <div class="brand-chips">
        <span v-for="brand in results" :key="brand" class="brand-chip">
          {{ brand }}
        </span>
      </div>
    </div>
  </section>
</template>
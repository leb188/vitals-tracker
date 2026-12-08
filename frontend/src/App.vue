<script setup>
import { useRouter } from 'vue-router';
import { isAuthenticated, currentUser, clearAuth } from './auth.js';

const router = useRouter();

function handleLogout() {
  clearAuth();
  router.push({ name: 'login' });
}
</script>

<template>
  <div class="app-shell">
    <div class="container">
      <div class="synthetic-notice" role="note">
        <span class="notice-badge">Synthetic Data</span>
        <span>
          Fictional patient roster and simulated vital readings for local testing only — not for clinical use.
        </span>
      </div>

      <header class="app-header">
        <router-link to="/" class="brand-link">
          <span class="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </span>
          <span class="brand-text">
            <h1>Vitals Tracker</h1>
            <span class="brand-tagline">Patient Telemetry &amp; Vitals Monitor</span>
          </span>
        </router-link>

        <div v-if="isAuthenticated" class="header-actions">
          <span class="user-pill">
            <span class="user-dot" aria-hidden="true"></span>
            Signed in as {{ currentUser?.name }}
          </span>
          <button type="button" class="btn-secondary" @click="handleLogout">
            Log Out
          </button>
        </div>
      </header>

      <main>
        <router-view />
      </main>
    </div>
  </div>
</template>
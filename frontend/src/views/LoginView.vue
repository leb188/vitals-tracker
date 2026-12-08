<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { setAuth } from '../auth.js';

const router = useRouter();
const route = useRoute();

const username = ref('clinician');
const password = ref('vitals2026');
const loading = ref(false);
const error = ref('');

async function handleLogin() {
  loading.value = true;
  error.value = '';

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value,
        password: password.value
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed.');
    }

    setAuth(data.token, data.user);
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/';
    router.push(redirect);
  } catch (err) {
    error.value = err.message || 'Unable to sign in.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="login-wrapper">
    <section class="panel login-card">
      <h2>Clinician Sign In</h2>
      <p class="section-subtitle">
        Sign in to access the protected Vitals Tracker API and synthetic patient records.
      </p>

      <div class="demo-credentials">
        <span><strong>Demo Credentials</strong></span>
        <span><code>clinician</code> / <code>vitals2026</code></span>
      </div>

      <div v-if="error" class="error-box" role="alert">
        <strong>Error:</strong> {{ error }}
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="username"
            type="text"
            autocomplete="username"
            required
            :disabled="loading"
          />
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            required
            :disabled="loading"
          />
        </div>

        <button type="submit" class="btn-full" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>
    </section>
  </div>
</template>
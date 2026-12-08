import { ref, computed } from 'vue';

const TOKEN_KEY = 'vitals_demo_token';
const USER_KEY = 'vitals_demo_user';

const token = ref(localStorage.getItem(TOKEN_KEY) || '');
const user = ref(JSON.parse(localStorage.getItem(USER_KEY) || 'null'));

export const isAuthenticated = computed(() => Boolean(token.value));
export const currentUser = computed(() => user.value);

export function setAuth(newToken, newUser) {
  token.value = newToken;
  user.value = newUser;
  localStorage.setItem(TOKEN_KEY, newToken);
  localStorage.setItem(USER_KEY, JSON.stringify(newUser));
}

export function clearAuth() {
  token.value = '';
  user.value = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiFetch(url, options = {}) {
  const headers = new Headers(options.headers || {});
  if (token.value) {
    headers.set('Authorization', `Bearer ${token.value}`);
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    clearAuth();
    throw new Error('Session expired or unauthorized. Please log in again.');
  }

  return res;
}
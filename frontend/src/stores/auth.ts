import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { loginRequest, meRequest } from '@/services/auth';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'));
  const user = ref<{ id: number; name: string; email: string } | null>(null);
  const isAuthenticated = computed(() => !!token.value);

  function setToken(t: string) {
    token.value = t;
    localStorage.setItem('token', t);
  }

  function clear() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  }

  async function login(email: string, password: string) {
    const { token: t } = await loginRequest(email, password);
    setToken(t);
    await fetchMe();
  }

  async function fetchMe() {
    if (!token.value) return;
    user.value = await meRequest(token.value);
  }

  return {
    token,
    user,
    isAuthenticated,
    setToken,
    clear,
    login,
    fetchMe,
  };
});

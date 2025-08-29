<template>
  <div class="container">
    <div class="panel" style="max-width:420px;margin:80px auto;">
      <h2 style="margin-top:0;">Sign in</h2>
      <form class="col" @submit.prevent="onSubmit">
        <input class="input" type="email" v-model="email" placeholder="Email" required />
        <input class="input" type="password" v-model="password" placeholder="Password" required />
        <button class="button" type="submit" :disabled="loading">
          {{ loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
      <p v-if="error" style="color:#fca5a5;margin-top:12px;">{{ error }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref<string | null>(null);

const auth = useAuthStore();
const router = useRouter();

async function onSubmit() {
  loading.value = true;
  error.value = null;
  try {
    await auth.login(email.value, password.value);
    router.push({ name: 'dashboard' });
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Failed to sign in';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.col { display: grid; gap: 12px; }
</style>

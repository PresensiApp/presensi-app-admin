<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-950 px-4">
    <div class="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-8 shadow-2xl">
      <div class="mb-6 text-center">
        <h1 class="text-2xl font-bold text-cyan-400">Admin Presensi</h1>
        <p class="text-sm text-slate-400 mt-1">Geofencing & Face Recognition Panel</p>
      </div>

      <div v-if="errorMsg" class="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
        {{ errorMsg }}
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-300 mb-1">Username / Email</label>
          <input
            v-model="form.username"
            type="text"
            required
            placeholder="admin"
            class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 focus:border-cyan-500 focus:outline-none text-slate-100"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-300 mb-1">Password</label>
          <input
            v-model="form.password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 focus:border-cyan-500 focus:outline-none text-slate-100"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-semibold rounded-lg transition"
        >
          {{ loading ? 'Memverifikasi...' : 'Masuk Dashboard' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';

const router = useRouter();
const form = ref({ username: '', password: '' });
const loading = ref(false);
const errorMsg = ref('');

const handleLogin = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    // FastAPI OAuth2PasswordRequestForm umumnya menggunakan form-urlencoded
    const params = new URLSearchParams();
    params.append('username', form.value.username);
    params.append('password', form.value.password);

    const res = await api.post('/auth/login', params);
    localStorage.setItem('admin_token', res.data.access_token);
    router.push('/logs');
  } catch (err) {
    errorMsg.value = err.response?.data?.detail || 'Login gagal. Periksa koneksi atau kredensial.';
  } finally {
    loading.value = false;
  }
};
</script>
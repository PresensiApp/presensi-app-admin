<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-950 px-4">
    <div class="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
      <div class="mb-6 text-center">
        <h1 class="text-2xl font-bold text-cyan-400">Admin Presensi</h1>
        <p class="text-sm text-slate-400 mt-1">Geofencing GPS & Face Recognition</p>
      </div>

      <div v-if="errorMsg" class="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
        {{ errorMsg }}
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-300 mb-1">Employee ID</label>
          <input
            v-model="form.username"
            type="text"
            required
            placeholder="ADM001"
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
    const params = new URLSearchParams();
    params.append('username', form.value.username.trim());
    params.append('password', form.value.password);

    const res = await api.post('/login', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    const token = res.data.access_token;
    localStorage.setItem('admin_token', token);

    // Validasi role via GET /saya
    const profileRes = await api.get('/saya');
    if (profileRes.data.role !== 'admin') {
      localStorage.removeItem('admin_token');
      errorMsg.value = 'Khusus Admin: Akun karyawan tidak memiliki akses ke dashboard web.';
      return;
    }

    router.push('/laporan');
  } catch (err) {
    localStorage.removeItem('admin_token');
    errorMsg.value = err.response?.data?.detail || 'Login gagal. Pastikan server FastAPI aktif.';
  } finally {
    loading.value = false;
  }
};
</script>

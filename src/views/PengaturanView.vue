<template>
  <div class="max-w-lg">
    <div class="mb-6">
      <h2 class="text-2xl font-bold">Pengaturan Jam Kerja</h2>
      <p class="text-sm text-slate-400">Atur jam masuk, toleransi keterlambatan, dan jam pulang (WIB)</p>
    </div>

    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div v-if="successMsg" class="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
        {{ successMsg }}
      </div>

      <form @submit.prevent="savePengaturan" class="space-y-4">
        <div>
          <label class="block text-sm text-slate-300 mb-1">Jam Masuk (HH:MM)</label>
          <input
            v-model="form.jam_masuk"
            type="time"
            required
            class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
          />
        </div>

        <div>
          <label class="block text-sm text-slate-300 mb-1">Toleransi Keterlambatan (0–120 Menit)</label>
          <input
            v-model.number="form.toleransi_menit"
            type="number"
            min="0"
            max="120"
            required
            class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
          />
        </div>

        <div>
          <label class="block text-sm text-slate-300 mb-1">Jam Pulang (HH:MM)</label>
          <input
            v-model="form.jam_pulang"
            type="time"
            required
            class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
          />
        </div>

        <div class="pt-2 flex justify-end">
          <button
            type="submit"
            :disabled="saving"
            class="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-sm font-semibold transition"
          >
            {{ saving ? 'Menyimpan...' : 'Simpan Pengaturan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';

const form = ref({
  jam_masuk: '08:00',
  toleransi_menit: 15,
  jam_pulang: '17:00',
});
const saving = ref(false);
const successMsg = ref('');

onMounted(async () => {
  try {
    const res = await api.get('/pengaturan');
    if (res.data) {
      form.value = {
        jam_masuk: res.data.jam_masuk?.slice(0, 5) || '08:00',
        toleransi_menit: res.data.toleransi_menit ?? 15,
        jam_pulang: res.data.jam_pulang?.slice(0, 5) || '17:00',
      };
    }
  } catch (err) {
    console.error('Gagal memuat pengaturan:', err);
  }
});

const savePengaturan = async () => {
  saving.value = true;
  successMsg.value = '';
  try {
    await api.put('/pengaturan', {
      jam_masuk: form.value.jam_masuk,
      toleransi_menit: Number(form.value.toleransi_menit),
      jam_pulang: form.value.jam_pulang,
    });
    successMsg.value = 'Pengaturan jam kerja berhasil diperbarui.';
  } catch (err) {
    alert(err.response?.data?.detail || 'Gagal menyimpan pengaturan.');
  } finally {
    saving.value = false;
  }
};
</script>

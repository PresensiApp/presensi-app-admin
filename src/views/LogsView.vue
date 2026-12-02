<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h2 class="text-2xl font-bold">Riwayat Log Kehadiran</h2>
        <p class="text-sm text-slate-400">Monitoring presensi masuk harian secara real-time</p>
      </div>

      <div class="flex items-center gap-3">
        <label class="flex items-center gap-2 text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg cursor-pointer">
          <input v-model="autoRefresh" type="checkbox" class="accent-cyan-500" />
          Live Sync (5 dtk)
        </label>

        <button
          @click="fetchLogs"
          class="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-medium transition"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          Refresh
        </button>
      </div>
    </div>

    <!-- Filter Status -->
    <div class="flex gap-2 mb-4">
      <button
        v-for="tab in ['ALL', 'HADIR', 'DITOLAK']"
        :key="tab"
        @click="statusFilter = tab"
        :class="[
          'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition',
          statusFilter === tab
            ? 'bg-cyan-600 text-white'
            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
        ]"
      >
        {{ tab === 'ALL' ? 'Semua Log' : tab }}
      </button>
    </div>

    <!-- Tabel Log -->
    <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-800/60 text-slate-300 uppercase text-xs">
          <tr>
            <th class="px-6 py-3.5">Waktu</th>
            <th class="px-6 py-3.5">Pengguna</th>
            <th class="px-6 py-3.5">Jarak GPS</th>
            <th class="px-6 py-3.5">Status</th>
            <th class="px-6 py-3.5">Keterangan Validasi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="filteredLogs.length === 0">
            <td colspan="5" class="px-6 py-8 text-center text-slate-400">Belum ada riwayat presensi.</td>
          </tr>
          <tr v-for="log in filteredLogs" :key="log.id" class="hover:bg-slate-800/40">
            <td class="px-6 py-3.5 font-mono text-xs text-slate-300">{{ formatDate(log.timestamp) }}</td>
            <td class="px-6 py-3.5">
              <div class="font-medium">{{ log.user_name }}</div>
              <div class="text-xs text-slate-400 font-mono">{{ log.user_identifier }}</div>
            </td>
            <td class="px-6 py-3.5 font-mono text-xs">
              {{ log.distance_meters != null ? `${Math.round(log.distance_meters)} m` : '-' }}
            </td>
            <td class="px-6 py-3.5">
              <span
                :class="[
                  'px-2.5 py-1 rounded-full text-xs font-semibold',
                  log.status === 'HADIR'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                ]"
              >
                {{ log.status }}
              </span>
            </td>
            <td class="px-6 py-3.5 text-xs text-slate-400">
              {{ log.note || (log.status === 'HADIR' ? 'Lokasi & wajah terverifikasi' : 'Validasi gagal') }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { RefreshCw } from 'lucide-vue-next';
import api from '../services/api';

const logs = ref([]);
const loading = ref(false);
const statusFilter = ref('ALL');
const autoRefresh = ref(true);
let intervalId = null;

const filteredLogs = computed(() => {
  if (statusFilter.value === 'ALL') return logs.value;
  return logs.value.filter((item) => item.status === statusFilter.value);
});

const fetchLogs = async () => {
  loading.value = true;
  try {
    const res = await api.get('/attendance/logs');
    logs.value = res.data;
  } catch (err) {
    console.error('Gagal mengambil log kehadiran:', err);
  } finally {
    loading.value = false;
  }
};

const formatDate = (isoString) => {
  if (!isoString) return '-';
  return new Date(isoString).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
};

onMounted(() => {
  fetchLogs();
  intervalId = setInterval(() => {
    if (autoRefresh.value) fetchLogs();
  }, 5000);
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});
</script>
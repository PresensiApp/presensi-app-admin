<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold">Laporan & Log Presensi</h2>
        <p class="text-sm text-slate-400">Rekap kehadiran harian dan riwayat validasi absen (Waktu Server WIB)</p>
      </div>

      <div class="flex items-center gap-3">
        <label class="flex items-center gap-2 text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg cursor-pointer">
          <input v-model="autoRefresh" type="checkbox" class="accent-cyan-500" />
          Live Sync (5 dtk)
        </label>

        <button
          @click="refreshAll"
          class="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-medium transition"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          Refresh
        </button>
      </div>
    </div>

    <!-- Switch Tab Utama -->
    <div class="flex gap-2 border-b border-slate-800 pb-3">
      <button
        @click="activeTab = 'harian'"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-semibold transition',
          activeTab === 'harian' ? 'bg-cyan-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
        ]"
      >
        Laporan Harian
      </button>
      <button
        @click="activeTab = 'log'"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-semibold transition',
          activeTab === 'log' ? 'bg-cyan-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
        ]"
      >
        Log Percobaan Absen
      </button>
    </div>

    <!-- TAB 1: LAPORAN HARIAN -->
    <div v-if="activeTab === 'harian'" class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <label class="text-xs text-slate-400">Filter Tanggal:</label>
          <input
            v-model="selectedDate"
            type="date"
            @change="fetchHarian"
            class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-200"
          />
          <button
            v-if="selectedDate"
            @click="selectedDate = ''; fetchHarian()"
            class="text-xs text-cyan-400 hover:underline"
          >
            Hari Ini
          </button>
        </div>

        <div class="flex gap-4 text-xs bg-slate-900 border border-slate-800 px-4 py-2 rounded-lg">
          <span>Tanggal: <strong class="text-slate-200 font-mono">{{ harian.tanggal || '-' }}</strong></span>
          <span>Hadir: <strong class="text-emerald-400">{{ harian.hadir ?? 0 }}</strong> / {{ harian.total_karyawan ?? 0 }}</span>
        </div>
      </div>

      <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-800/60 text-slate-300 uppercase text-xs">
            <tr>
              <th class="px-6 py-3.5">Employee ID</th>
              <th class="px-6 py-3.5">Nama</th>
              <th class="px-6 py-3.5">Jam Masuk</th>
              <th class="px-6 py-3.5">Jam Pulang</th>
              <th class="px-6 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            <tr v-if="!harian.data || harian.data.length === 0">
              <td colspan="5" class="px-6 py-8 text-center text-slate-400">Tidak ada data laporan harian.</td>
            </tr>
            <tr v-for="row in harian.data" :key="row.employee_id" class="hover:bg-slate-800/40">
              <td class="px-6 py-3.5 font-mono text-cyan-400">{{ row.employee_id }}</td>
              <td class="px-6 py-3.5 font-medium">{{ row.nama }}</td>
              <td class="px-6 py-3.5 font-mono text-xs text-slate-300">{{ formatIsoRaw(row.jam_masuk) }}</td>
              <td class="px-6 py-3.5 font-mono text-xs text-slate-300">{{ formatIsoRaw(row.jam_pulang) }}</td>
              <td class="px-6 py-3.5">
                <span :class="['px-2.5 py-1 rounded-full text-xs font-semibold', statusBadgeClass(row.status)]">
                  {{ row.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 2: LOG PERCOBAAN ABSEN -->
    <div v-else class="space-y-4">
      <!-- Kartu Ringkasan Log -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p class="text-xs text-slate-400">Berhasil</p>
          <p class="text-2xl font-bold text-emerald-400 mt-1">{{ ringkasan.berhasil ?? 0 }}</p>
        </div>
        <div class="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p class="text-xs text-slate-400">Ditolak Radius</p>
          <p class="text-2xl font-bold text-amber-400 mt-1">{{ ringkasan.ditolak_radius ?? 0 }}</p>
        </div>
        <div class="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p class="text-xs text-slate-400">Ditolak Wajah</p>
          <p class="text-2xl font-bold text-rose-400 mt-1">{{ ringkasan.ditolak_wajah ?? 0 }}</p>
        </div>
        <div class="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p class="text-xs text-slate-400">Ditolak Lainnya</p>
          <p class="text-2xl font-bold text-slate-300 mt-1">{{ ringkasan.ditolak_lain ?? 0 }}</p>
        </div>
      </div>

      <!-- Filter Hasil Log -->
      <div class="flex flex-wrap gap-2">
        <button
          v-for="opt in logFilterOptions"
          :key="opt.value"
          @click="hasilFilter = opt.value; fetchLogs()"
          :class="[
            'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition',
            hasilFilter === opt.value
              ? 'bg-cyan-600 text-white'
              : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
          ]"
        >
          {{ opt.label }}
        </button>
      </div>

      <!-- Tabel Log Percobaan -->
      <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-800/60 text-slate-300 uppercase text-xs">
            <tr>
              <th class="px-6 py-3.5">Waktu (WIB)</th>
              <th class="px-6 py-3.5">Karyawan</th>
              <th class="px-6 py-3.5">Hasil</th>
              <th class="px-6 py-3.5">Keterangan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            <tr v-if="logs.length === 0">
              <td colspan="4" class="px-6 py-8 text-center text-slate-400">Belum ada log percobaan absen.</td>
            </tr>
            <tr v-for="(item, idx) in logs" :key="item.id || idx" class="hover:bg-slate-800/40">
              <td class="px-6 py-3.5 font-mono text-xs text-slate-300">
                {{ formatIsoRaw(item.waktu || item.timestamp || item.created_at) }}
              </td>
              <td class="px-6 py-3.5">
                <div class="font-medium">{{ item.nama || item.user_name || '-' }}</div>
                <div class="text-xs text-slate-400 font-mono">{{ item.employee_id || '' }}</div>
              </td>
              <td class="px-6 py-3.5">
                <span
                  :class="[
                    'px-2.5 py-1 rounded-full text-xs font-semibold',
                    item.hasil === 'berhasil'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  ]"
                >
                  {{ item.hasil }}
                </span>
              </td>
              <td class="px-6 py-3.5 text-xs text-slate-400">
                {{ item.keterangan || item.detail || item.alasan || '-' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { RefreshCw } from 'lucide-vue-next';
import api from '../services/api';

const activeTab = ref('harian');
const loading = ref(false);
const autoRefresh = ref(true);
let intervalId = null;

// Laporan Harian
const selectedDate = ref('');
const harian = ref({ tanggal: '', total_karyawan: 0, hadir: 0, data: [] });

// Log Percobaan
const hasilFilter = ref('');
const logs = ref([]);
const ringkasan = ref({ berhasil: 0, ditolak_radius: 0, ditolak_wajah: 0, ditolak_lain: 0 });

const logFilterOptions = [
  { label: 'Semua', value: '' },
  { label: 'Berhasil', value: 'berhasil' },
  { label: 'Ditolak Radius', value: 'ditolak_radius' },
  { label: 'Ditolak Wajah', value: 'ditolak_wajah' },
  { label: 'Ditolak Lain', value: 'ditolak_lain' },
];

// Menampilkan waktu ISO 8601 server WIB apa adanya tanpa konversi timezone
const formatIsoRaw = (isoStr) => {
  if (!isoStr) return '-';
  return String(isoStr).replace('T', ' ').split('.')[0];
};

const statusBadgeClass = (status) => {
  if (status === 'tepat_waktu') return 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
  if (status === 'terlambat') return 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
  return 'bg-slate-800 text-slate-400';
};

const fetchHarian = async () => {
  try {
    const params = selectedDate.value ? { tanggal: selectedDate.value } : {};
    const res = await api.get('/laporan/harian', { params });
    harian.value = res.data;
  } catch (err) {
    console.error('Gagal memuat laporan harian:', err);
  }
};

const fetchLogs = async () => {
  try {
    const params = { limit: 100 };
    if (hasilFilter.value) params.hasil = hasilFilter.value;
    const [logRes, sumRes] = await Promise.all([
      api.get('/laporan/log', { params }),
      api.get('/laporan/ringkasan-log'),
    ]);
    logs.value = logRes.data;
    ringkasan.value = sumRes.data;
  } catch (err) {
    console.error('Gagal memuat log percobaan:', err);
  }
};

const refreshAll = async () => {
  loading.value = true;
  await Promise.all([fetchHarian(), fetchLogs()]);
  loading.value = false;
};

onMounted(() => {
  refreshAll();
  intervalId = setInterval(() => {
    if (autoRefresh.value) refreshAll();
  }, 5000);
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});
</script>

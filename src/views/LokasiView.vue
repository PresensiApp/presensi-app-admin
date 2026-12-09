<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-2xl font-bold">Manajemen Lokasi Kantor</h2>
      <p class="text-sm text-slate-400">Tambah atau hapus titik koordinat geofencing presensi (radius 10–1000 meter)</p>
    </div>

    <!-- Form Tambah Lokasi -->
    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl space-y-4">
      <div class="flex items-center justify-between bg-slate-950 p-3.5 rounded-xl border border-slate-800">
        <div>
          <p class="text-sm font-medium">Isi Koordinat Lokasi Saat Ini</p>
          <p class="text-xs text-slate-400">Ambil latitude & longitude langsung dari browser</p>
        </div>
        <button
          type="button"
          @click="detectCurrentLocation"
          class="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold transition"
        >
          <LocateFixed class="w-4 h-4" />
          Ambil GPS
        </button>
      </div>

      <form @submit.prevent="addLokasi" class="space-y-4">
        <div>
          <label class="block text-xs text-slate-400 mb-1">Nama Lokasi</label>
          <input
            v-model="form.nama"
            required
            placeholder="Kantor Pusat / Kampus Utama"
            class="w-full px-4 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs text-slate-400 mb-1">Latitude (-90 s.d. 90)</label>
            <input
              v-model.number="form.latitude"
              type="number"
              step="any"
              min="-90"
              max="90"
              required
              placeholder="-7.559421"
              class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
            />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">Longitude (-180 s.d. 180)</label>
            <input
              v-model.number="form.longitude"
              type="number"
              step="any"
              min="-180"
              max="180"
              required
              placeholder="110.856231"
              class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
            />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">Radius (10–1000 m)</label>
            <input
              v-model.number="form.radius_meters"
              type="number"
              min="10"
              max="1000"
              required
              class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
            />
          </div>
        </div>

        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="saving"
            class="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-sm font-semibold transition"
          >
            {{ saving ? 'Menambahkan...' : 'Tambah Lokasi' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Tabel Daftar Lokasi -->
    <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-800/60 text-slate-300 uppercase text-xs">
          <tr>
            <th class="px-6 py-3.5">Nama Lokasi</th>
            <th class="px-6 py-3.5">Koordinat</th>
            <th class="px-6 py-3.5">Radius</th>
            <th class="px-6 py-3.5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="lokasiList.length === 0">
            <td colspan="4" class="px-6 py-8 text-center text-slate-400">Belum ada lokasi terdaftar.</td>
          </tr>
          <tr v-for="loc in lokasiList" :key="loc.id" class="hover:bg-slate-800/40">
            <td class="px-6 py-3.5 font-medium">{{ loc.nama }}</td>
            <td class="px-6 py-3.5 font-mono text-xs text-slate-300">
              <a
                :href="`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`"
                target="_blank"
                class="text-cyan-400 hover:underline"
              >
                {{ loc.latitude }}, {{ loc.longitude }} ↗
              </a>
            </td>
            <td class="px-6 py-3.5 font-mono text-xs">{{ loc.radius_meters }} m</td>
            <td class="px-6 py-3.5 text-right">
              <button
                @click="deleteLokasi(loc.id)"
                class="px-3 py-1.5 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-medium"
              >
                Hapus
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { LocateFixed } from 'lucide-vue-next';
import api from '../services/api';

const lokasiList = ref([]);
const saving = ref(false);
const form = ref({
  nama: '',
  latitude: null,
  longitude: null,
  radius_meters: 50,
});

const fetchLokasi = async () => {
  try {
    const res = await api.get('/lokasi');
    lokasiList.value = res.data;
  } catch (err) {
    console.error('Gagal mengambil daftar lokasi:', err);
  }
};

const detectCurrentLocation = () => {
  if (!navigator.geolocation) {
    alert('Browser tidak mendukung Geolocation.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      form.value.latitude = Number(pos.coords.latitude.toFixed(6));
      form.value.longitude = Number(pos.coords.longitude.toFixed(6));
    },
    (err) => alert('Gagal membaca GPS: ' + err.message),
    { enableHighAccuracy: true }
  );
};

const addLokasi = async () => {
  saving.value = true;
  try {
    await api.post('/lokasi', {
      nama: form.value.nama,
      latitude: Number(form.value.latitude),
      longitude: Number(form.value.longitude),
      radius_meters: Number(form.value.radius_meters),
    });
    form.value = { nama: '', latitude: null, longitude: null, radius_meters: 50 };
    await fetchLokasi();
  } catch (err) {
    alert(err.response?.data?.detail || 'Gagal menambah lokasi.');
  } finally {
    saving.value = false;
  }
};

const deleteLokasi = async (id) => {
  if (!confirm('Hapus lokasi kantor ini?')) return;
  try {
    await api.delete(`/lokasi/${id}`);
    await fetchLokasi();
  } catch (err) {
    alert(err.response?.data?.detail || 'Gagal menghapus lokasi.');
  }
};

onMounted(fetchLokasi);
</script>

<template>
  <div class="max-w-2xl">
    <div class="mb-6">
      <h2 class="text-2xl font-bold">Pengaturan Geofencing Lokasi</h2>
      <p class="text-sm text-slate-400">Tentukan titik koordinat pusat dan radius maksimum presensi sah</p>
    </div>

    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div v-if="successMsg" class="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
        {{ successMsg }}
      </div>

      <div class="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-slate-800">
        <div>
          <p class="text-sm font-medium">Deteksi Otomatis GPS Perangkat</p>
          <p class="text-xs text-slate-400">Isi koordinat berdasarkan posisi laptop saat ini</p>
        </div>
        <button
          type="button"
          @click="detectCurrentLocation"
          class="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold transition"
        >
          <LocateFixed class="w-4 h-4" />
          Ambil Koordinat
        </button>
      </div>

      <form @submit.prevent="saveSettings" class="space-y-4">
        <div>
          <label class="block text-sm text-slate-300 mb-1">Nama Lokasi (Kampus / Kantor)</label>
          <input
            v-model="config.location_name"
            type="text"
            required
            placeholder="Contoh: Gedung Utama Kampus"
            class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-slate-300 mb-1">Latitude</label>
            <input
              v-model.number="config.latitude"
              type="number"
              step="any"
              required
              placeholder="-7.559421"
              class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
            />
          </div>

          <div>
            <label class="block text-sm text-slate-300 mb-1">Longitude</label>
            <input
              v-model.number="config.longitude"
              type="number"
              step="any"
              required
              placeholder="110.856231"
              class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm text-slate-300 mb-1">Batas Radius Sah (Meter)</label>
          <input
            v-model.number="config.radius_meters"
            type="number"
            min="5"
            max="5000"
            required
            placeholder="50"
            class="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-sm"
          />
          <p class="text-xs text-slate-400 mt-1">
            Pengguna di luar radius {{ config.radius_meters || 0 }} meter akan otomatis ditolak sistem.
          </p>
        </div>

        <div class="pt-3 flex items-center justify-between">
          <a
            v-if="config.latitude && config.longitude"
            :href="`https://www.google.com/maps?q=${config.latitude},${config.longitude}`"
            target="_blank"
            class="text-xs text-cyan-400 hover:underline"
          >
            Cek titik di Google Maps ↗
          </a>
          <span v-else></span>

          <button
            type="submit"
            :disabled="saving"
            class="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-sm font-semibold transition"
          >
            {{ saving ? 'Menyimpan...' : 'Simpan Konfigurasi' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { LocateFixed } from 'lucide-vue-next';
import api from '../services/api';

const config = ref({
  location_name: '',
  latitude: null,
  longitude: null,
  radius_meters: 50,
});

const saving = ref(false);
const successMsg = ref('');

const fetchSettings = async () => {
  try {
    const res = await api.get('/geofence');
    if (res.data) config.value = res.data;
  } catch (err) {
    console.error('Belum ada pengaturan geofence:', err);
  }
};

const detectCurrentLocation = () => {
  if (!navigator.geolocation) {
    alert('Browser tidak mendukung Geolocation.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      config.value.latitude = Number(pos.coords.latitude.toFixed(6));
      config.value.longitude = Number(pos.coords.longitude.toFixed(6));
    },
    (err) => alert('Gagal mengambil lokasi GPS: ' + err.message),
    { enableHighAccuracy: true }
  );
};

const saveSettings = async () => {
  saving.value = true;
  successMsg.value = '';
  try {
    await api.put('/geofence', config.value);
    successMsg.value = 'Pengaturan koordinat dan radius berhasil diperbarui.';
  } catch (err) {
    alert(err.response?.data?.detail || 'Gagal menyimpan pengaturan geofence.');
  } finally {
    saving.value = false;
  }
};

onMounted(fetchSettings);
</script>
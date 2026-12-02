<template>
  <div class="min-h-screen flex bg-slate-950 text-slate-100">
    <!-- Sidebar -->
    <aside class="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div class="p-6 border-b border-slate-800">
        <span class="text-lg font-bold tracking-wide text-cyan-400">PRESENSI GEO-AI</span>
        <p class="text-xs text-slate-400 mt-0.5">Administrator Console</p>
      </div>

      <nav class="flex-1 p-4 space-y-1.5">
        <router-link
          to="/logs"
          class="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition"
          active-class="bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
        >
          <ClipboardList class="w-4 h-4" />
          Log Kehadiran
        </router-link>

        <router-link
          to="/users"
          class="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition"
          active-class="bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
        >
          <Users class="w-4 h-4" />
          Data Pengguna
        </router-link>

        <router-link
          to="/geofence"
          class="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition"
          active-class="bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
        >
          <MapPin class="w-4 h-4" />
          Lokasi & Radius
        </router-link>
      </nav>

      <div class="p-4 border-t border-slate-800">
        <button
          @click="logout"
          class="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-sm font-medium transition"
        >
          <LogOut class="w-4 h-4" />
          Keluar
        </button>
      </div>
    </aside>

    <!-- Konten Utama -->
    <main class="flex-1 p-8 overflow-y-auto">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { ClipboardList, Users, MapPin, LogOut } from 'lucide-vue-next';

const router = useRouter();

const logout = () => {
  localStorage.removeItem('admin_token');
  router.push('/login');
};
</script>
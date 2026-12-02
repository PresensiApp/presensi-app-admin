<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h2 class="text-2xl font-bold">Manajemen Data Pengguna</h2>
        <p class="text-sm text-slate-400">Kelola akun dan foto master wajah untuk verifikasi presensi</p>
      </div>
      <button
        @click="openModal()"
        class="flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-sm font-semibold transition"
      >
        <UserPlus class="w-4 h-4" />
        Tambah Pengguna
      </button>
    </div>

    <!-- Search Bar -->
    <div class="mb-4">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Cari nama atau NIM/ID pengguna..."
        class="w-full max-w-sm px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none text-sm"
      />
    </div>

    <!-- Tabel Pengguna -->
    <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-800/60 text-slate-300 uppercase text-xs">
          <tr>
            <th class="px-6 py-3.5">Foto Master</th>
            <th class="px-6 py-3.5">ID / NIM</th>
            <th class="px-6 py-3.5">Nama Lengkap</th>
            <th class="px-6 py-3.5">Email / Username</th>
            <th class="px-6 py-3.5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td colspan="5" class="px-6 py-8 text-center text-slate-400">Memuat data pengguna...</td>
          </tr>
          <tr v-else-if="filteredUsers.length === 0">
            <td colspan="5" class="px-6 py-8 text-center text-slate-400">Tidak ada data pengguna.</td>
          </tr>
          <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-slate-800/40">
            <td class="px-6 py-3">
              <img
                :src="user.face_photo_url || 'https://placehold.co/80x80/1e293b/94a3b8?text=No+Face'"
                alt="Foto Wajah"
                class="w-11 h-11 rounded-full object-cover border border-slate-700"
              />
            </td>
            <td class="px-6 py-3 font-mono text-cyan-400">{{ user.identifier }}</td>
            <td class="px-6 py-3 font-medium">{{ user.full_name }}</td>
            <td class="px-6 py-3 text-slate-400">{{ user.email }}</td>
            <td class="px-6 py-3 text-right space-x-2">
              <button
                @click="openModal(user)"
                class="px-3 py-1.5 rounded bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-xs font-medium"
              >
                Edit
              </button>
              <button
                @click="deleteUser(user.id)"
                class="px-3 py-1.5 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-medium"
              >
                Hapus
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Tambah / Edit -->
    <div v-if="showModal" class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div class="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6">
        <h3 class="text-lg font-bold mb-4">{{ isEdit ? 'Edit Pengguna' : 'Tambah Pengguna Baru' }}</h3>

        <form @submit.prevent="submitForm" class="space-y-4">
          <div>
            <label class="block text-xs text-slate-400 mb-1">NIM / ID Pegawai</label>
            <input v-model="form.identifier" required class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">Nama Lengkap</label>
            <input v-model="form.full_name" required class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">Email / Username Login Mobile</label>
            <input v-model="form.email" type="email" required class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">
              Password {{ isEdit ? '(Kosongkan jika tidak diubah)' : '' }}
            </label>
            <input v-model="form.password" :required="!isEdit" type="password" class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">
              Foto Master Wajah (Wajah menghadap depan jelas, JPG/PNG)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png"
              :required="!isEdit"
              @change="handleFileChange"
              class="w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-cyan-600 file:text-white hover:file:bg-cyan-500"
            />
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" @click="closeModal" class="px-4 py-2 rounded-lg bg-slate-800 text-sm">Batal</button>
            <button type="submit" :disabled="submitting" class="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-semibold">
              {{ submitting ? 'Menyimpan...' : 'Simpan Data' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { UserPlus } from 'lucide-vue-next';
import api from '../services/api';

const users = ref([]);
const loading = ref(false);
const submitting = ref(false);
const searchQuery = ref('');
const showModal = ref(false);
const isEdit = ref(false);
const selectedId = ref(null);

const form = ref({
  identifier: '',
  full_name: '',
  email: '',
  password: '',
  face_photo: null,
});

const filteredUsers = computed(() => {
  const q = searchQuery.value.toLowerCase();
  return users.value.filter(
    (u) => u.full_name?.toLowerCase().includes(q) || u.identifier?.toLowerCase().includes(q)
  );
});

const fetchUsers = async () => {
  loading.value = true;
  try {
    const res = await api.get('/users');
    users.value = res.data;
  } catch (err) {
    console.error('Gagal memuat user:', err);
  } finally {
    loading.value = false;
  }
};

const openModal = (user = null) => {
  if (user) {
    isEdit.value = true;
    selectedId.value = user.id;
    form.value = {
      identifier: user.identifier,
      full_name: user.full_name,
      email: user.email,
      password: '',
      face_photo: null,
    };
  } else {
    isEdit.value = false;
    selectedId.value = null;
    form.value = { identifier: '', full_name: '', email: '', password: '', face_photo: null };
  }
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
};

const handleFileChange = (e) => {
  form.value.face_photo = e.target.files[0] || null;
};

const submitForm = async () => {
  submitting.value = true;
  try {
    const formData = new FormData();
    formData.append('identifier', form.value.identifier);
    formData.append('full_name', form.value.full_name);
    formData.append('email', form.value.email);
    if (form.value.password) formData.append('password', form.value.password);
    if (form.value.face_photo) formData.append('face_photo', form.value.face_photo);

    if (isEdit.value) {
      await api.put(`/users/${selectedId.value}`, formData);
    } else {
      await api.post('/users', formData);
    }
    closeModal();
    await fetchUsers();
  } catch (err) {
    alert(err.response?.data?.detail || 'Gagal menyimpan data pengguna.');
  } finally {
    submitting.value = false;
  }
};

const deleteUser = async (id) => {
  if (!confirm('Yakin ingin menghapus pengguna ini?')) return;
  try {
    await api.delete(`/users/${id}`);
    await fetchUsers();
  } catch (err) {
    alert('Gagal menghapus pengguna.');
  }
};

onMounted(fetchUsers);
</script>
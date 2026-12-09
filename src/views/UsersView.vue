<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h2 class="text-2xl font-bold">Manajemen Karyawan</h2>
        <p class="text-sm text-slate-400">Kelola akun pengguna dan registrasi foto wajah (1–3 foto per karyawan)</p>
      </div>
      <button
        @click="openUserModal()"
        class="flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-sm font-semibold transition"
      >
        <UserPlus class="w-4 h-4" />
        Tambah Karyawan
      </button>
    </div>

    <!-- Search -->
    <div class="mb-4">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Cari nama, Employee ID, atau jabatan..."
        class="w-full max-w-sm px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none text-sm"
      />
    </div>

    <!-- Tabel Karyawan -->
    <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-800/60 text-slate-300 uppercase text-xs">
          <tr>
            <th class="px-6 py-3.5">Employee ID</th>
            <th class="px-6 py-3.5">Nama</th>
            <th class="px-6 py-3.5">Jabatan</th>
            <th class="px-6 py-3.5">Role</th>
            <th class="px-6 py-3.5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td colspan="5" class="px-6 py-8 text-center text-slate-400">Memuat data karyawan...</td>
          </tr>
          <tr v-else-if="filteredUsers.length === 0">
            <td colspan="5" class="px-6 py-8 text-center text-slate-400">Tidak ada data karyawan.</td>
          </tr>
          <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-slate-800/40">
            <td class="px-6 py-3.5 font-mono text-cyan-400">{{ user.employee_id }}</td>
            <td class="px-6 py-3.5 font-medium">{{ user.nama }}</td>
            <td class="px-6 py-3.5 text-slate-400">{{ user.jabatan || '-' }}</td>
            <td class="px-6 py-3.5">
              <span
                :class="[
                  'px-2.5 py-0.5 rounded-full text-xs font-semibold',
                  user.role === 'admin'
                    ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30'
                    : 'bg-slate-800 text-slate-300'
                ]"
              >
                {{ user.role }}
              </span>
            </td>
            <td class="px-6 py-3.5 text-right space-x-2">
              <button
                @click="openFaceModal(user)"
                class="px-3 py-1.5 rounded bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 text-xs font-medium"
              >
                Daftar Wajah
              </button>
              <button
                @click="openUserModal(user)"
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

    <!-- Modal Tambah / Edit Karyawan (JSON) -->
    <div v-if="showUserModal" class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div class="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6">
        <h3 class="text-lg font-bold mb-4">{{ isEdit ? 'Edit Data Karyawan' : 'Tambah Karyawan Baru' }}</h3>

        <form @submit.prevent="submitUserForm" class="space-y-4">
          <div v-if="!isEdit">
            <label class="block text-xs text-slate-400 mb-1">Employee ID (Unik)</label>
            <input
              v-model="userForm.employee_id"
              required
              placeholder="EMP001"
              class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm font-mono"
            />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">Nama Lengkap</label>
            <input
              v-model="userForm.nama"
              required
              placeholder="Budi Santoso"
              class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">Jabatan (Opsional)</label>
            <input
              v-model="userForm.jabatan"
              placeholder="Staff IT"
              class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs text-slate-400 mb-1">Role</label>
            <select
              v-model="userForm.role"
              class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
            >
              <option value="karyawan">karyawan</option>
              <option value="admin">admin</option>
            </select>
          </div>

          <div v-if="!isEdit">
            <label class="block text-xs text-slate-400 mb-1">Password (Minimal 6 karakter)</label>
            <input
              v-model="userForm.password"
              type="password"
              minlength="6"
              required
              class="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm"
            />
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" @click="showUserModal = false" class="px-4 py-2 rounded-lg bg-slate-800 text-sm">
              Batal
            </button>
            <button
              type="submit"
              :disabled="submitting"
              class="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-semibold"
            >
              {{ submitting ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Upload Foto Wajah (POST /users/{id}/wajah) -->
    <div v-if="showFaceModal" class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div class="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6">
        <h3 class="text-lg font-bold">Daftarkan Wajah Karyawan</h3>
        <p class="text-xs text-slate-400 mt-1 mb-4">
          {{ selectedUser?.nama }} ({{ selectedUser?.employee_id }}) — Pilih 1 sampai 3 foto wajah jelas (maks 5 MB/foto). Upload baru menggantikan data wajah lama.
        </p>

        <form @submit.prevent="submitFaceForm" class="space-y-4">
          <input
            type="file"
            accept="image/*"
            multiple
            required
            @change="handleFaceFiles"
            class="w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-cyan-600 file:text-white hover:file:bg-cyan-500"
          />

          <p v-if="faceFiles.length > 0" class="text-xs text-cyan-400">
            {{ faceFiles.length }} file dipilih
          </p>

          <div class="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" @click="showFaceModal = false" class="px-4 py-2 rounded-lg bg-slate-800 text-sm">
              Batal
            </button>
            <button
              type="submit"
              :disabled="uploadingFace"
              class="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-semibold"
            >
              {{ uploadingFace ? 'Mengekstrak Wajah...' : 'Upload Foto Wajah' }}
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

const showUserModal = ref(false);
const isEdit = ref(false);
const selectedId = ref(null);
const userForm = ref({
  employee_id: '',
  nama: '',
  jabatan: '',
  role: 'karyawan',
  password: '',
});

const showFaceModal = ref(false);
const selectedUser = ref(null);
const faceFiles = ref([]);
const uploadingFace = ref(false);

const filteredUsers = computed(() => {
  const q = searchQuery.value.toLowerCase();
  return users.value.filter(
    (u) =>
      u.nama?.toLowerCase().includes(q) ||
      u.employee_id?.toLowerCase().includes(q) ||
      u.jabatan?.toLowerCase().includes(q)
  );
});

const fetchUsers = async () => {
  loading.value = true;
  try {
    const res = await api.get('/users');
    users.value = res.data;
  } catch (err) {
    console.error('Gagal memuat users:', err);
  } finally {
    loading.value = false;
  }
};

const openUserModal = (user = null) => {
  if (user) {
    isEdit.value = true;
    selectedId.value = user.id;
    userForm.value = {
      employee_id: user.employee_id,
      nama: user.nama,
      jabatan: user.jabatan || '',
      role: user.role,
      password: '',
    };
  } else {
    isEdit.value = false;
    selectedId.value = null;
    userForm.value = {
      employee_id: '',
      nama: '',
      jabatan: '',
      role: 'karyawan',
      password: '',
    };
  }
  showUserModal.value = true;
};

const submitUserForm = async () => {
  submitting.value = true;
  try {
    if (isEdit.value) {
      await api.put(`/users/${selectedId.value}`, {
        nama: userForm.value.nama,
        jabatan: userForm.value.jabatan || null,
        role: userForm.value.role,
      });
    } else {
      await api.post('/users', {
        employee_id: userForm.value.employee_id.trim(),
        nama: userForm.value.nama,
        jabatan: userForm.value.jabatan || null,
        role: userForm.value.role,
        password: userForm.value.password,
      });
    }
    showUserModal.value = false;
    await fetchUsers();
  } catch (err) {
    alert(err.response?.data?.detail || 'Gagal menyimpan data karyawan.');
  } finally {
    submitting.value = false;
  }
};

const deleteUser = async (id) => {
  if (!confirm('Hapus karyawan ini secara permanen?')) return;
  try {
    await api.delete(`/users/${id}`);
    await fetchUsers();
  } catch (err) {
    alert(err.response?.data?.detail || 'Gagal menghapus karyawan.');
  }
};

const openFaceModal = (user) => {
  selectedUser.value = user;
  faceFiles.value = [];
  showFaceModal.value = true;
};

const handleFaceFiles = (e) => {
  const files = Array.from(e.target.files || []);
  if (files.length > 3) {
    alert('Maksimal 3 foto wajah.');
    e.target.value = '';
    faceFiles.value = [];
    return;
  }
  faceFiles.value = files;
};

const submitFaceForm = async () => {
  if (faceFiles.value.length < 1 || faceFiles.value.length > 3) {
    alert('Pilih 1 sampai 3 foto.');
    return;
  }
  uploadingFace.value = true;
  try {
    const formData = new FormData();
    faceFiles.value.forEach((file) => {
      formData.append('foto', file);
    });

    const res = await api.post(`/users/${selectedUser.value.id}/wajah`, formData);
    alert(`Berhasil mendaftarkan ${res.data.jumlah_foto} foto wajah.`);
    showFaceModal.value = false;
  } catch (err) {
    alert(err.response?.data?.detail || 'Gagal mendaftarkan wajah.');
  } finally {
    uploadingFace.value = false;
  }
};

onMounted(fetchUsers);
</script>

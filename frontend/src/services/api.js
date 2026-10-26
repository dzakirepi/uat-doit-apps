import axios from 'axios';

// Konfigurasi instance Axios global
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:2766/api',
  withCredentials: true,
  timeout: 15000,
  headers: { 
    'Content-Type': 'application/json' 
  },
});

/**
 * Helper untuk mengekstrak pesan eror dari respons Axios / Server Backend
 * @param {Object} error - Objek error bawaan Axios
 * @param {string} fallback - Pesan cadangan jika tidak ada pesan dari server
 * @returns {string} Pesan error yang user-friendly
 */
export const errorMessage = (error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') => {
  // 1. Penanganan masalah jaringan / server mati (No Response)
  if (!error.response) {
    return 'Tidak dapat terhubung ke backend. Pastikan Golang berjalan di port 2766.';
  }

  // 2. Ambil data eror dari payload backend
  const serverData = error.response.data;

  // 3. Cari pesan eror yang paling spesifik dari respons backend
  if (serverData) {
    if (typeof serverData === 'string') return serverData;
    if (serverData.message) return serverData.message;
    if (serverData.error) return serverData.error;
  }

  // 4. Kembali ke pesan bawaan jika tidak ada kecocokan di atas
  return fallback;
};

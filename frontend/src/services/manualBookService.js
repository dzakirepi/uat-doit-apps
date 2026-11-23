
import { api } from '../services/api';

// Mengambil data dari response Fiber.
// Mendukung response berbentuk { data: [...] } atau langsung array/object.
const unwrap = (response) => {
  const result = response?.data;
  return result?.data ?? result;
};

export const manualBookService = {
  // Master customer
  async getCustomers() {
    const response = await api.get('/customers/options');
    return unwrap(response) || [];
  },

  // Project berdasarkan customer
  async getProjects(customerId) {
    const response = await api.get('/projects/options', {
      params: { customer_id: customerId },
    });

    return unwrap(response) || [];
  },

  // Daftar Manual Book
  async getAll(params = {}) {
    const response = await api.get('/manual-books/', { params });
    return unwrap(response) || [];
  },

  // Detail Manual Book
  async getById(id) {
    const response = await api.get(`/manual-books/${id}`);
    return unwrap(response);
  },

  // Buat Manual Book
  async create(payload) {
    const response = await api.post('/manual-books/', payload);
    return unwrap(response);
  },

  // Update Manual Book
  async update(id, payload) {
    const response = await api.put(`/manual-books/${id}`, payload);
    return unwrap(response);
  },

  // Hapus Manual Book
  async remove(id) {
    const response = await api.delete(`/manual-books/${id}`);
    return unwrap(response);
  },

  // Riwayat revision
  async getRevisions(id) {
    const response = await api.get(`/manual-books/${id}/revisions`);
    return unwrap(response) || [];
  },

  // Publish
  async publish(id) {
    const response = await api.post(`/manual-books/${id}/publish`);
    return unwrap(response);
  },

  // Download DOCX
  async exportDOCX(id) {
    const response = await api.get(`/manual-books/${id}/export`, {
      responseType: 'blob',
    });

    return response.data;
  },
};

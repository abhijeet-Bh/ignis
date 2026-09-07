import { create } from 'zustand';
import axios from 'axios';

const API = `http://${window.location.hostname}:3001/api/dsa`;

const useDSAStore = create((set, get) => ({
  entries: [],
  stats: null,
  analytics: null,
  isLoading: false,
  isLoadingAnalytics: false,

  fetchEntries: async (filters = {}) => {
    set({ isLoading: true });
    try {
      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.operation_id) params.append('operation_id', filters.operation_id);
      if (filters.difficulty) params.append('difficulty', filters.difficulty);
      if (filters.status) params.append('status', filters.status);

      const { data } = await axios.get(`${API}?${params.toString()}`);
      set({ entries: data });
    } catch (err) {
      console.error('Failed to fetch DSA entries:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchStats: async (operation_id) => {
    try {
      const params = operation_id ? `?operation_id=${operation_id}` : '';
      const { data } = await axios.get(`${API}/stats${params}`);
      set({ stats: data });
    } catch (err) {
      console.error('Failed to fetch DSA stats:', err);
    }
  },

  fetchAnalytics: async (operation_id) => {
    set({ isLoadingAnalytics: true });
    try {
      const params = operation_id ? `?operation_id=${operation_id}` : '';
      const { data } = await axios.get(`${API}/analytics${params}`);
      set({ analytics: data });
    } catch (err) {
      console.error('Failed to fetch DSA analytics:', err);
    } finally {
      set({ isLoadingAnalytics: false });
    }
  },

  addEntry: async (entryData) => {
    try {
      const config = entryData instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
      const { data } = await axios.post(API, entryData, config);
      set(state => ({ entries: [data, ...state.entries] }));
      return { success: true, entry: data };
    } catch (err) {
      console.error('Failed to add entry:', err);
      return { success: false };
    }
  },

  updateEntry: async (id, entryData) => {
    try {
      const config = entryData instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
      const { data } = await axios.put(`${API}/${id}`, entryData, config);
      set(state => ({
        entries: state.entries.map(e => e.id === id ? data : e)
      }));
      return { success: true, entry: data };
    } catch (err) {
      console.error('Failed to update entry:', err);
      return { success: false };
    }
  },

  deleteEntry: async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      set(state => ({ entries: state.entries.filter(e => e.id !== id) }));
      return { success: true };
    } catch (err) {
      console.error('Failed to delete entry:', err);
      return { success: false };
    }
  },
}));

export default useDSAStore;

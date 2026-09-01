import { create } from 'zustand';
import { jobsApi } from '../services/api';
import useOperationStore from './useOperationStore';

const useJobStore = create((set, get) => ({
  jobs: [],
  stats: null,
  isLoading: false,
  error: null,
  filters: {
    status: '',
    priority: '',
    search: ''
  },
  
  setFilters: (filters) => set((state) => ({ 
    filters: { ...state.filters, ...filters } 
  })),

  fetchJobs: async (operationId) => {
    set({ isLoading: true });
    try {
      const data = await jobsApi.getAll({ operation_id: operationId });
      set({ jobs: data, isLoading: false });
    } catch (error) {
      console.error("Failed to fetch jobs", error);
      set({ isLoading: false });
    }
  },

  fetchStats: async (operationId) => {
    try {
      const stats = await jobsApi.getStats(operationId ? { operation_id: operationId } : undefined);
      set({ stats });
    } catch (error) {
      console.error("Failed to fetch stats", error);
    }
  },

  addJob: async (jobData) => {
    try {
      const newJob = await jobsApi.create(jobData);
      set((state) => ({ jobs: [newJob, ...state.jobs] }));
      get().fetchStats(useOperationStore.getState().activeOperationId);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  updateJob: async (id, jobData) => {
    try {
      const updatedJob = await jobsApi.update(id, jobData);
      set((state) => ({
        jobs: state.jobs.map(job => job.id === id ? updatedJob : job)
      }));
      get().fetchStats(useOperationStore.getState().activeOperationId);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  deleteJob: async (id) => {
    try {
      await jobsApi.delete(id);
      set((state) => ({
        jobs: state.jobs.filter(job => job.id !== id)
      }));
      get().fetchStats(useOperationStore.getState().activeOperationId);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}));

export default useJobStore;

import { create } from 'zustand';
import { jobsApi } from '../services/api';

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

  fetchJobs: async () => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.search) params.search = filters.search;
      
      const jobs = await jobsApi.getAll(params);
      set({ jobs, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchStats: async () => {
    try {
      const stats = await jobsApi.getStats();
      set({ stats });
    } catch (error) {
      console.error("Failed to fetch stats", error);
    }
  },

  addJob: async (jobData) => {
    try {
      const newJob = await jobsApi.create(jobData);
      set((state) => ({ jobs: [newJob, ...state.jobs] }));
      get().fetchStats();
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
      get().fetchStats();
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
      get().fetchStats();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}));

export default useJobStore;

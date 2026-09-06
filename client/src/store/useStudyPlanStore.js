import { create } from 'zustand';
import { studyPlanApi } from '../services/api';

const useStudyPlanStore = create((set, get) => ({
  plans: [],
  plan: null,
  selectedPlanId: null,
  pauses: [],
  activity: [],
  stats: null,
  isLoading: false,

  fetchPlansForOperation: async (operationId) => {
    if (!operationId) {
        set({ plans: [], plan: null, selectedPlanId: null, pauses: [], activity: [], stats: null });
        return;
    }
    set({ isLoading: true });
    try {
      const plans = await studyPlanApi.getAll({ operation_id: operationId });
      set({ plans, isLoading: false });
    } catch (error) {
      console.error("Failed to fetch study plans", error);
      set({ isLoading: false });
    }
  },

  selectPlan: async (planId) => {
    if (!planId) {
      set({ plan: null, selectedPlanId: null, pauses: [], activity: [], stats: null });
      return;
    }
    set({ isLoading: true, selectedPlanId: planId });
    try {
      const fullData = await studyPlanApi.getById(planId);
      const activity = await studyPlanApi.getActivity(planId);
      const stats = await studyPlanApi.getStats(planId);
      set({ 
          plan: fullData, 
          pauses: fullData.pauses,
          activity,
          stats,
          isLoading: false 
      });
    } catch (error) {
      console.error("Failed to fetch plan details", error);
      set({ isLoading: false, plan: null, pauses: [], activity: [], stats: null });
    }
  },

  clearSelectedPlan: () => {
    set({ plan: null, selectedPlanId: null, pauses: [], activity: [], stats: null });
  },

  createPlan: async (data) => {
    try {
      const newPlan = await studyPlanApi.create(data);
      // Reload plans list
      const plans = await studyPlanApi.getAll({ operation_id: data.operation_id });
      set({ plans });
      return { success: true, plan: newPlan };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || error.message };
    }
  },

  updatePlan: async (id, data) => {
    try {
      const updatedPlan = await studyPlanApi.update(id, data);
      set(state => ({ 
          plan: state.plan?.id === id ? { ...state.plan, ...updatedPlan } : state.plan,
          plans: state.plans.map(p => p.id === id ? { ...p, ...updatedPlan } : p)
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || error.message };
    }
  },

  pausePlan: async (id) => {
    try {
      const updatedPlan = await studyPlanApi.pause(id);
      set(state => ({ 
          plan: state.plan?.id === id ? { ...state.plan, ...updatedPlan } : state.plan,
          plans: state.plans.map(p => p.id === id ? { ...p, ...updatedPlan } : p)
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || error.message };
    }
  },

  resumePlan: async (id) => {
    try {
      const updatedPlan = await studyPlanApi.resume(id);
      const fullData = await studyPlanApi.getById(id);
      set(state => ({ 
          plan: state.plan?.id === id ? fullData : state.plan,
          pauses: state.plan?.id === id ? fullData.pauses : state.pauses,
          plans: state.plans.map(p => p.id === id ? { ...p, ...updatedPlan } : p)
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || error.message };
    }
  },

  completePlan: async (id) => {
    try {
      const updatedPlan = await studyPlanApi.complete(id);
      set(state => ({ 
          plan: state.plan?.id === id ? { ...state.plan, ...updatedPlan } : state.plan,
          plans: state.plans.map(p => p.id === id ? { ...p, ...updatedPlan } : p)
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || error.message };
    }
  },
  
  abandonPlan: async (id) => {
      try {
          const updatedPlan = await studyPlanApi.updateStatus(id, { status: 'ABANDONED' });
          set(state => ({
              plan: state.plan?.id === id ? { ...state.plan, ...updatedPlan } : state.plan,
              plans: state.plans.map(p => p.id === id ? { ...p, ...updatedPlan } : p)
          }));
          return { success: true };
      } catch (error) {
          return { success: false, error: error.response?.data?.error || error.message };
      }
  },

  restartPlan: async (id) => {
      try {
          // Restarting implies putting it back to ACTIVE. 
          // We don't reset pauses or dates here, just let them continue from where they left off or edit dates manually.
          const updatedPlan = await studyPlanApi.updateStatus(id, { status: 'ACTIVE' });
          set(state => ({
              plan: state.plan?.id === id ? { ...state.plan, ...updatedPlan } : state.plan,
              plans: state.plans.map(p => p.id === id ? { ...p, ...updatedPlan } : p)
          }));
          return { success: true };
      } catch (error) {
          return { success: false, error: error.response?.data?.error || error.message };
      }
  },

  deletePlan: async (id) => {
    try {
      await studyPlanApi.delete(id);
      set(state => ({
        plans: state.plans.filter(p => p.id !== id),
        plan: state.selectedPlanId === id ? null : state.plan,
        selectedPlanId: state.selectedPlanId === id ? null : state.selectedPlanId
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || error.message };
    }
  }
}));

export default useStudyPlanStore;

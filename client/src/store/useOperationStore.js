import { create } from 'zustand';
import { operationsApi } from '../services/api';

const useOperationStore = create((set, get) => ({
  operations: [],
  activeOperationId: null,
  isLoading: false,

  fetchOperations: async () => {
    set({ isLoading: true });
    try {
      const operations = await operationsApi.getAll();
      const currentActive = get().activeOperationId;
      
      // If we don't have an active operation, pick the first one
      let newActive = currentActive;
      if (!currentActive && operations.length > 0) {
        newActive = operations[0].id;
      }
      
      set({ operations, activeOperationId: newActive, isLoading: false });
    } catch (error) {
      console.error("Failed to fetch operations", error);
      set({ isLoading: false });
    }
  },

  setActiveOperation: (id) => {
    set({ activeOperationId: id });
  },

  createOperation: async (data) => {
    try {
      const newOp = await operationsApi.create(data);
      set(state => ({ 
        operations: [newOp, ...state.operations],
        activeOperationId: newOp.id // auto switch to new one
      }));
      return { success: true, operation: newOp };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  updateOperation: async (id, data) => {
    try {
      const updatedOp = await operationsApi.update(id, data);
      set(state => ({
        operations: state.operations.map(op => op.id === id ? updatedOp : op)
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  deleteOperation: async (id) => {
    try {
      await operationsApi.delete(id);
      set(state => {
        const newOps = state.operations.filter(op => op.id !== id);
        return {
          operations: newOps,
          activeOperationId: state.activeOperationId === id && newOps.length > 0 ? newOps[0].id : state.activeOperationId
        };
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}));

export default useOperationStore;

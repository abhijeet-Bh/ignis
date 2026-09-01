import { create } from 'zustand';
import { settingsApi } from '../services/api';

const useSettingsStore = create((set) => ({
  settings: null,
  isLoading: false,

  fetchSettings: async () => {
    set({ isLoading: true });
    try {
      const settings = await settingsApi.get();
      set({ settings, isLoading: false });
    } catch (error) {
      console.error("Failed to fetch settings", error);
      set({ isLoading: false });
    }
  },

  updateSettings: async (formData) => {
    try {
      const updatedSettings = await settingsApi.update(formData);
      set({ settings: updatedSettings });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}));

export default useSettingsStore;

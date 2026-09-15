import { create } from 'zustand';
import { atsApi } from '../services/api';

const useATSStore = create((set, get) => ({
  scans: [],
  currentScan: null,
  isScanning: false,
  error: null,
  isLoadingScans: false,

  scanResume: async (resumeText, jdText) => {
    set({ isScanning: true, error: null });
    try {
      const data = await atsApi.scan({ resume_text: resumeText, jd_text: jdText });
      
      // Save it automatically
      const savedScan = await atsApi.saveScans({
        score: data.overall_score || data.score || 0,
        resume_text: resumeText,
        jd_text: jdText,
        keywords_matched: data.keywords_matched,
        keywords_missing: data.keywords_missing,
        section_scores: data.section_scores,
        llm_summary: data.llm_summary,
        llm_suggestions: data.llm_suggestions
      });

      set((state) => ({ 
        currentScan: savedScan,
        scans: [savedScan, ...state.scans],
        isScanning: false 
      }));
      return { success: true, data: savedScan };
    } catch (error) {
      console.error("Failed to scan resume", error);
      const msg = error.response?.data?.error || error.message;
      set({ isScanning: false, error: msg });
      return { success: false, error: msg };
    }
  },

  fetchScans: async () => {
    set({ isLoadingScans: true, error: null });
    try {
      const data = await atsApi.getScans();
      set({ scans: data, isLoadingScans: false });
    } catch (error) {
      console.error("Failed to fetch scans", error);
      set({ isLoadingScans: false, error: error.message });
    }
  },

  deleteScan: async (id) => {
    try {
      await atsApi.deleteScan(id);
      set((state) => ({
        scans: state.scans.filter(s => s.id !== id),
        currentScan: state.currentScan?.id === id ? null : state.currentScan
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  attachScanToJob: async (scanId, jobId) => {
    try {
      await atsApi.attachToJob(scanId, jobId);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  setCurrentScan: (scan) => set({ currentScan: scan }),
  clearCurrentScan: () => set({ currentScan: null, error: null })
}));

export default useATSStore;

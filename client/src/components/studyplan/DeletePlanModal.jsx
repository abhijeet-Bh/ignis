import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, AlertTriangle } from 'lucide-react';

export default function DeletePlanModal({ isOpen, onClose, onConfirm, plan }) {
  if (!isOpen || !plan) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-surface border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-red-500/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-500">
                <Trash2 size={20} />
              </div>
              <div>
                <h2 className="text-xl font-heading font-bold text-white">Delete Plan?</h2>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-6">
            
            <p className="text-gray-300">
              Are you sure you want to permanently delete the study plan <strong className="text-white">"{plan.title}"</strong>? 
            </p>
            
            <div className="flex gap-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
              <AlertTriangle size={20} className="shrink-0 text-red-500" />
              <p>This action cannot be undone. All pause history and plan-specific settings will be lost. (Activity logs in DSA and Jobs will remain intact).</p>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button onClick={() => { onConfirm(plan.id); onClose(); }} className="btn-primary bg-red-500 hover:bg-red-600 shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]">
                Delete Permanently
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

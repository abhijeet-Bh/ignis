import { motion, AnimatePresence } from 'framer-motion';
import { X, Pause, Info } from 'lucide-react';

export default function PauseConfirmModal({ isOpen, onClose, onConfirm, plan }) {
  if (!isOpen || !plan) return null;

  const pausesLeft = 3 - (plan.pause_count || 0);
  
  // Calculate max allowed pause days (10% of total plan duration)
  const totalPlanDays = Math.max(1, Math.ceil((new Date(plan.original_end_date) - new Date(plan.start_date)) / (1000 * 60 * 60 * 24)));
  const maxAllowedPauseDays = totalPlanDays * 0.10;
  const remainingPauseDays = Math.max(0, maxAllowedPauseDays - (plan.total_paused_days || 0));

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
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-amber-500/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500">
                <Pause size={20} />
              </div>
              <div>
                <h2 className="text-xl font-heading font-bold text-white">Pause Plan?</h2>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-6">
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-gray-300 font-medium">Remaining pauses</span>
                <div className="flex items-center gap-2">
                  <span className="text-amber-500 font-bold">{pausesLeft} of 3</span>
                  <div className="flex gap-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className={`w-2 h-2 rounded-full ${i < (3 - pausesLeft) ? 'bg-amber-500' : 'bg-gray-600'}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-gray-300 font-medium">Max pause time left</span>
                <span className="text-amber-500 font-bold">{remainingPauseDays.toFixed(1)} days</span>
              </div>
            </div>

            <div className="flex gap-3 text-sm text-gray-400 bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl text-blue-200">
              <Info size={20} className="shrink-0 text-blue-400" />
              <p>Your deadline will automatically shift forward for each day your plan remains paused, preserving your total working days.</p>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button onClick={onConfirm} className="btn-primary bg-amber-500 hover:bg-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.3)] hover:shadow-[0_0_20px_rgba(245,158,11,0.5)]">
                Confirm Pause
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

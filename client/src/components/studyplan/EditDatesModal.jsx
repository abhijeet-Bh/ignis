import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, AlertTriangle, Lock } from 'lucide-react';
import Datepicker from 'react-tailwindcss-datepicker';

export default function EditDatesModal({ isOpen, onClose, onSubmit, plan }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (plan) {
      setStartDate(plan.start_date.split('T')[0]);
      setEndDate(plan.end_date.split('T')[0]);
    }
  }, [plan]);

  if (!isOpen || !plan) return null;

  const startChangesLeft = 3 - (plan.start_date_changes || 0);
  const endChangesLeft = 3 - (plan.end_date_changes || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      start_date: startDate,
      end_date: endDate
    });
  };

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
          className="relative w-full max-w-md bg-surface border border-white/10 rounded-2xl shadow-2xl"
        >
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500">
                <Calendar size={20} />
              </div>
              <div>
                <h2 className="text-xl font-heading font-bold text-white">Edit Plan Dates</h2>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex gap-3 text-amber-400/90">
              <AlertTriangle size={20} className="shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold mb-1">Warning</p>
                <p>You have <strong className="text-amber-500">{startChangesLeft}</strong> start date changes and <strong className="text-amber-500">{endChangesLeft}</strong> end date changes left.</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end mb-1.5">
                <label className="block text-sm font-medium text-gray-300">Start Date</label>
                <span className="text-xs font-medium text-gray-500">({startChangesLeft} left)</span>
              </div>
              <div className="relative">
                <Datepicker
                  useRange={false}
                  asSingle={true}
                  displayFormat="YYYY-MM-DD"
                  value={{ startDate: startDate, endDate: startDate }}
                  onChange={(val) => setStartDate(val?.startDate || '')}
                  disabled={startChangesLeft === 0}
                  inputClassName={`input-field w-full pr-10 ${startChangesLeft === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
                {startChangesLeft === 0 && (
                  <Lock size={16} className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                )}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end mb-1.5">
                <label className="block text-sm font-medium text-gray-300">End Date</label>
                <span className="text-xs font-medium text-gray-500">({endChangesLeft} left)</span>
              </div>
              <div className="relative">
                <Datepicker
                  useRange={false}
                  asSingle={true}
                  displayFormat="YYYY-MM-DD"
                  value={{ startDate: endDate, endDate: endDate }}
                  onChange={(val) => setEndDate(val?.startDate || '')}
                  disabled={endChangesLeft === 0}
                  inputClassName={`input-field w-full pr-10 ${endChangesLeft === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
                {endChangesLeft === 0 && (
                  <Lock size={16} className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                )}
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-white/5">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={startChangesLeft === 0 && endChangesLeft === 0}
                className="btn-primary"
              >
                Save Changes
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

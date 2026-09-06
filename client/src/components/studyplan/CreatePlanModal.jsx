import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Target } from 'lucide-react';
import Datepicker from 'react-tailwindcss-datepicker';
import useSettingsStore from '../../store/useSettingsStore';

const DURATION_OPTS = [
  { value: '1W', label: 'Week', days: 7 },
  { value: '1M', label: 'Month', days: 30 },
  { value: '3M', label: '3 Months', days: 90 },
  { value: '6M', label: '6 Months', days: 180 },
  { value: '1Y', label: 'Year', days: 365 },
  { value: 'CUSTOM', label: 'Custom', days: 0 }
];

export default function CreatePlanModal({ isOpen, onClose, onSubmit, operationName }) {
  const { settings } = useSettingsStore();
  
  let allowedDurations = ['1W', '1M', '3M', '6M', '1Y', 'CUSTOM'];
  if (settings?.study_plan_durations) {
    if (typeof settings.study_plan_durations === 'string') {
      try { allowedDurations = JSON.parse(settings.study_plan_durations); } catch (e) {}
    } else if (Array.isArray(settings.study_plan_durations)) {
      allowedDurations = settings.study_plan_durations;
    }
  }

  // If the user's settings got saved without 1W or CUSTOM from earlier bugs, add them if they aren't explicitly removed.
  // Actually, we'll just respect the database array. But if they're missing from older saves, we might want to ensure 'CUSTOM' and '1W' are there if they haven't explicitly disabled them.
  if (!allowedDurations.includes('CUSTOM')) {
      allowedDurations.push('CUSTOM'); // Always allow custom as a fallback for now so they see it
  }
  if (!allowedDurations.includes('1W')) {
      allowedDurations.unshift('1W'); // Always allow 1W as fallback
  }

  const defaultDuration = settings?.study_plan_default_duration || '1M';
  const dailyGoalLabel = settings?.study_plan_daily_goal_label || 'problems / topics';

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(defaultDuration);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailyGoal, setDailyGoal] = useState('');

  // Calculate end date based on duration (used for initial state)
  const selectedOpt = DURATION_OPTS.find(d => d.value === duration);
  let initialEndDate = '';
  if (startDate) {
    const endDateObj = new Date(startDate);
    if (selectedOpt) {
        endDateObj.setDate(endDateObj.getDate() + selectedOpt.days);
    }
    initialEndDate = endDateObj.toISOString().split('T')[0];
  }
  const [endDate, setEndDate] = useState(initialEndDate);

  // Sync end date when start date or duration changes
  const handleDurationChange = (val) => {
      setDuration(val);
      if (val === 'CUSTOM' || !startDate) return;
      const opt = DURATION_OPTS.find(d => d.value === val);
      const newEnd = new Date(startDate);
      newEnd.setDate(newEnd.getDate() + opt.days);
      setEndDate(newEnd.toISOString().split('T')[0]);
  };

  const handleStartDateChange = (val) => {
      setStartDate(val);
      if (duration === 'CUSTOM' || !val) return;
      const opt = DURATION_OPTS.find(d => d.value === duration);
      const newEnd = new Date(val);
      newEnd.setDate(newEnd.getDate() + opt.days);
      setEndDate(newEnd.toISOString().split('T')[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      title,
      duration_type: duration,
      start_date: startDate,
      end_date: endDate,
      daily_goal: dailyGoal
    });
  };

  if (!isOpen) return null;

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
          className="relative w-full max-w-lg bg-surface border border-white/10 rounded-2xl shadow-2xl"
        >
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-blue/20 flex items-center justify-center text-accent-blue">
                <Target size={20} />
              </div>
              <div>
                <h2 className="text-xl font-heading font-bold text-white">Create Study Plan</h2>
                <p className="text-sm text-gray-400">For Operation: {operationName}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Plan Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Master DSA & System Design"
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Duration</label>
              <div className="flex flex-wrap gap-2">
                {DURATION_OPTS.filter(opt => allowedDurations.includes(opt.value)).map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleDurationChange(opt.value)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${duration === opt.value ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/20 border-transparent' : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Start Date</label>
                <Datepicker
                  useRange={false}
                  asSingle={true}
                  displayFormat="YYYY-MM-DD"
                  value={{ startDate: startDate, endDate: startDate }}
                  onChange={(val) => handleStartDateChange(val?.startDate || '')}
                  inputClassName="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">End Date</label>
                <Datepicker
                  useRange={false}
                  asSingle={true}
                  displayFormat="YYYY-MM-DD"
                  value={{ startDate: endDate, endDate: endDate }}
                  onChange={(val) => setEndDate(val?.startDate || '')}
                  disabled={duration !== 'CUSTOM'}
                  inputClassName={`input-field w-full ${duration !== 'CUSTOM' ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Daily Goal (Optional)</label>
              <div className="relative">
                <input
                  type="text"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                  placeholder="e.g., 5"
                  className="input-field w-full pr-32"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                  {dailyGoalLabel}
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-white/5">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary flex items-center gap-2">
                <Target size={16} />
                Start Plan
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

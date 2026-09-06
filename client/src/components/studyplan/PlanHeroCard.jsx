import { Pause, Edit2, CheckCircle, Play, AlertTriangle, Trash2, RotateCcw, PenSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PlanHeroCard({ plan, operationName, onPause, onResume, onEditDates, onEditPlan, onComplete, onDelete, onRestart }) {
  if (!plan) return null;

  const totalDays = Math.max(1, Math.ceil((new Date(plan.original_end_date) - new Date(plan.start_date)) / (1000 * 60 * 60 * 24)));
  const daysPassed = Math.max(0, Math.ceil((new Date() - new Date(plan.start_date)) / (1000 * 60 * 60 * 24)));
  const progressPct = plan.status === 'COMPLETED' ? 100 : Math.min(100, Math.round((daysPassed / totalDays) * 100));

  const pausesLeft = 3 - (plan.pause_count || 0);
  const editsLeft = (3 - (plan.start_date_changes || 0)) + (3 - (plan.end_date_changes || 0));
  
  const statusColors = {
    ACTIVE: 'bg-green-500/20 text-green-400 border-green-500/30',
    PAUSED: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    COMPLETED: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    ABANDONED: 'bg-red-500/20 text-red-400 border-red-500/30'
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 relative overflow-hidden"
    >
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-xs font-medium text-gray-300 border border-white/5">
              Operation {operationName}
            </span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusColors[plan.status] || 'bg-white/10 text-white'}`}>
              {plan.status}
            </span>
          </div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              📘 {plan.title}
            </h2>
            <button onClick={onEditPlan} className="text-gray-400 hover:text-white transition-colors" title="Edit Plan Details">
              <PenSquare size={16} />
            </button>
          </div>
          <p className="text-sm text-gray-400">
            Duration: {plan.duration_type} · {new Date(plan.start_date).toLocaleDateString()} &rarr; {new Date(plan.end_date).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm font-medium mb-2">
          <span className="text-gray-400">Progress</span>
          <span className="text-white">{progressPct}% <span className="text-gray-500 text-xs font-normal">({Math.min(daysPassed, totalDays)} / {totalDays} days)</span></span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden relative">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full rounded-full ${plan.status === 'COMPLETED' ? 'bg-blue-500' : plan.status === 'PAUSED' ? 'bg-amber-500' : 'bg-gradient-to-r from-orange-500 to-red-500'}`}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {plan.status === 'ACTIVE' && (
          <button 
            onClick={onPause}
            disabled={pausesLeft <= 0}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group relative"
          >
            <Pause size={16} />
            <span className="font-medium text-sm">Pause <span className="opacity-70 text-xs">({pausesLeft} left)</span></span>
          </button>
        )}
        
        {plan.status === 'PAUSED' && (
          <button 
            onClick={onResume}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 text-green-500 hover:bg-green-500/20 border border-green-500/20 transition-colors"
          >
            <Play size={16} />
            <span className="font-medium text-sm">Resume Plan</span>
          </button>
        )}

        {plan.status !== 'COMPLETED' && plan.status !== 'ABANDONED' && (
          <>
            <button 
              onClick={onEditDates}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <Edit2 size={16} />
              <span className="font-medium text-sm">Edit Dates</span>
            </button>
            <button 
              onClick={onDelete}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
              title="Delete Plan"
            >
              <Trash2 size={16} />
            </button>
            <button 
              onClick={onComplete}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/20 transition-colors ml-auto"
            >
              <CheckCircle size={16} />
              <span className="font-medium text-sm">Mark Complete</span>
            </button>
          </>
        )}
        {(plan.status === 'COMPLETED' || plan.status === 'ABANDONED') && (
          <>
            <button 
              onClick={onRestart}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20 transition-colors"
            >
              <RotateCcw size={16} />
              <span className="font-medium text-sm">Restart Plan</span>
            </button>
            <button 
              onClick={onDelete}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors ml-auto"
              title="Delete Plan"
            >
              <Trash2 size={16} />
              <span className="font-medium text-sm">Delete Plan</span>
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

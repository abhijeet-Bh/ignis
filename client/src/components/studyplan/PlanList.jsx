import { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, Calendar, ArrowRight, CheckCircle2, Play, Pause } from 'lucide-react';
import EmptyPlanState from './EmptyPlanState';

const getStatusDetails = (status) => {
  switch (status) {
    case 'ACTIVE': return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: Play };
    case 'PAUSED': return { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: Pause };
    case 'COMPLETED': return { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: CheckCircle2 };
    default: return { color: 'text-gray-400', bg: 'bg-white/5', border: 'border-white/10', icon: Target };
  }
};

export default function PlanList({ plans, onSelect, onCreate, operationName }) {
  const [filter, setFilter] = useState('ALL');

  if (!plans || plans.length === 0) {
    return <EmptyPlanState onCreate={onCreate} operationName={operationName} />;
  }

  const tabs = ['ALL', 'ACTIVE', 'PAUSED', 'COMPLETED', 'ABANDONED'];
  
  const filteredPlans = plans.filter(p => filter === 'ALL' || p.status === filter);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h2 className="text-xl font-heading font-bold text-white">All Plans</h2>
        
        {/* Pill Shaped Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                filter === tab 
                  ? 'bg-accent-blue text-white shadow-[0_0_10px_rgba(59,130,246,0.3)]' 
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button onClick={onCreate} className="btn-primary flex items-center gap-2 px-4 py-2 text-sm shrink-0">
          <Target size={16} /> New Plan
        </button>
      </div>

      {filteredPlans.length === 0 ? (
        <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
          <p className="text-gray-400">No {filter !== 'ALL' ? filter.toLowerCase() : ''} plans found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPlans.map((p, index) => {
          const status = getStatusDetails(p.status);
          const StatusIcon = status.icon;
          
          return (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              key={p.id}
              onClick={() => onSelect(p.id)}
              className="glass-panel p-5 cursor-pointer hover:border-accent-blue/50 transition-colors group relative overflow-hidden flex flex-col h-full"
            >
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-accent-blue/10 transition-colors pointer-events-none" />
              
              <div className="flex justify-between items-start mb-4">
                <div className={`px-2 py-1 rounded border flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${status.bg} ${status.border} ${status.color}`}>
                  <StatusIcon size={12} />
                  {p.status}
                </div>
                <div className="text-gray-400 group-hover:text-accent-blue transition-colors">
                  <ArrowRight size={20} />
                </div>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">{p.title}</h3>
              
              <div className="mt-auto pt-4 flex items-center gap-2 text-sm text-gray-400">
                <Calendar size={14} />
                <span>
                  {new Date(p.start_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  {' - '}
                  {new Date(p.end_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
      )}
    </div>
  );
}

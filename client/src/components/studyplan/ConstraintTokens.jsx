import { Lock, Unlock, PauseCircle, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const TokenWidget = ({ label, icon: Icon, max, used, delay }) => {
  const remaining = max - used;
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="flex-1 bg-surface border border-white/5 rounded-xl p-3 flex items-center justify-between"
    >
      <div className="flex items-center gap-2">
        <Icon size={16} className={remaining === 0 ? 'text-gray-600' : 'text-gray-400'} />
        <span className="text-xs font-medium text-gray-400">{label}</span>
      </div>
      <div className="flex items-center gap-1">
        {Array.from({ length: max }).map((_, i) => (
          <div 
            key={i} 
            className={`w-2.5 h-2.5 rounded-full border ${i < used ? 'bg-orange-500 border-orange-500' : 'border-gray-600 bg-transparent'}`}
          />
        ))}
      </div>
    </motion.div>
  );
};

export default function ConstraintTokens({ plan }) {
  if (!plan) return null;
  
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <TokenWidget 
        label="Pauses Used" 
        icon={PauseCircle} 
        max={3} 
        used={plan.pause_count || 0} 
        delay={0.1}
      />
      <TokenWidget 
        label="Start Date Edits" 
        icon={Calendar} 
        max={3} 
        used={plan.start_date_changes || 0} 
        delay={0.2}
      />
      <TokenWidget 
        label="End Date Edits" 
        icon={Calendar} 
        max={3} 
        used={plan.end_date_changes || 0} 
        delay={0.3}
      />
    </div>
  );
}

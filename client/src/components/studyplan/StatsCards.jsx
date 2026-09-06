import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect } from 'react';
import { Target, Zap, CheckSquare, Trophy } from 'lucide-react';

const StatCard = ({ icon: Icon, value, label, delay = 0, suffix = '' }) => {
  const count = useMotionValue(0);
  const rounded = useTransform(count, Math.round);

  useEffect(() => {
    const animation = animate(count, typeof value === 'number' ? value : parseFloat(value) || 0, { duration: 1.5, delay });
    return animation.stop;
  }, [value, delay]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-panel p-4 flex flex-col justify-center relative overflow-hidden group"
    >
      <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/5 rounded-full blur-xl group-hover:bg-accent-blue/10 transition-colors" />
      <Icon className="text-gray-500 mb-2" size={20} />
      <div className="text-2xl font-heading font-bold text-white flex items-baseline">
        <motion.span>{typeof value === 'number' ? rounded : value}</motion.span>
        {suffix && <span className="text-sm ml-1 text-gray-400">{suffix}</span>}
      </div>
      <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mt-1">{label}</div>
    </motion.div>
  );
};

export default function StatsCards({ stats, plan }) {
  if (!stats || !plan) return null;

  const daysPassed = Math.max(0, Math.ceil((new Date() - new Date(plan.start_date)) / (1000 * 60 * 60 * 24)));

  return (
    <div className="grid grid-cols-2 gap-4">
      <StatCard 
        icon={Target} 
        value={daysPassed} 
        label="Days In" 
        delay={0.1} 
      />
      <StatCard 
        icon={Zap} 
        value={stats.currentStreak || 0} 
        label="Cur Streak" 
        suffix="d"
        delay={0.2} 
      />
      <StatCard 
        icon={CheckSquare} 
        value={stats.totalTasks || 0} 
        label="Tasks Done" 
        delay={0.3} 
      />
      <StatCard 
        icon={Trophy} 
        value={stats.onTrackPct || 0} 
        label="On Track" 
        suffix="%"
        delay={0.4} 
      />
    </div>
  );
}

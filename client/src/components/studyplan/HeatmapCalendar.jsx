import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';

export default function HeatmapCalendar({ plan, activity = [] }) {
  if (!plan) return null;

  const { start_date, end_date } = plan;
  
  const { grid, maxScore } = useMemo(() => {
    const start = new Date(start_date);
    const end = new Date(end_date);
    const days = [];
    
    let current = new Date(start);
    const activityMap = {};
    activity.forEach(a => activityMap[a.date] = a);

    let currentMax = 1;

    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      const data = activityMap[dateStr];
      const score = data ? data.total : 0;
      if (score > currentMax) currentMax = score;
      
      days.push({
        date: dateStr,
        score,
        data
      });
      current.setDate(current.getDate() + 1);
    }
    return { grid: days, maxScore: currentMax };
  }, [start_date, end_date, activity]);

  const getColorClass = (score) => {
    if (score === 0) return 'bg-white/5 border-white/5';
    // Simplified scaling for heatmap
    if (score <= 2) return 'bg-orange-900/40 border-orange-800/50';
    if (score <= 5) return 'bg-orange-600/60 border-orange-500/50';
    return 'bg-orange-400 border-orange-300/50';
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="glass-panel p-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-6">Activity Heatmap</h3>
      
      <div className="flex flex-wrap gap-1.5 justify-start">
        {grid.map((day, i) => (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(i * 0.01, 0.5) }}
            key={day.date}
            title={`${day.date}: ${day.score} activities`}
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-sm border ${getColorClass(day.score)} ${day.date === todayStr ? 'ring-1 ring-white/60 ring-offset-1 ring-offset-base' : ''}`}
          />
        ))}
      </div>
      
      <div className="mt-6 flex items-center justify-end gap-2 text-xs text-gray-500">
        <span>Less</span>
        <div className="w-3 h-3 rounded-sm bg-white/5"></div>
        <div className="w-3 h-3 rounded-sm bg-orange-900/40"></div>
        <div className="w-3 h-3 rounded-sm bg-orange-600/60"></div>
        <div className="w-3 h-3 rounded-sm bg-orange-400"></div>
        <span>More</span>
      </div>
    </div>
  );
}

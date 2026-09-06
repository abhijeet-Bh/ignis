import { Flame, Shield } from 'lucide-react';
import useSettingsStore from '../../store/useSettingsStore';

export default function StreakWidget({ stats }) {
  const { settings } = useSettingsStore();
  const protectedStreak = settings?.streak_protection;

  if (!stats) return null;

  // Mock mini grid for last 7 days
  const miniGrid = Array(7).fill(0).map((_, i) => i < 5 ? 1 : 0); // Just a visual mock for now

  return (
    <div className="glass-panel p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl" />
      
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Streak</h3>
        {protectedStreak && (
          <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-blue-400 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">
            <Shield size={12} />
            Protected
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20 text-white">
          <Flame size={32} />
        </div>
        <div>
          <div className="text-4xl font-heading font-bold text-white">{stats.currentStreak || 0}</div>
          <div className="text-sm text-gray-400">Current Day Streak</div>
        </div>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-white/5">
        <div className="text-xs text-gray-500">
          Longest: <span className="text-gray-300 font-bold">{stats.longestStreak || 0} days</span>
        </div>
        
        <div className="flex gap-1">
          {miniGrid.map((active, i) => (
            <div 
              key={i} 
              className={`w-2 h-4 rounded-full ${active ? 'bg-orange-500' : 'bg-white/5'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

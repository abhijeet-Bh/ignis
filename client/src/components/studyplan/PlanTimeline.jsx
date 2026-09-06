import { motion } from 'framer-motion';

export default function PlanTimeline({ plan, pauses = [] }) {
  if (!plan) return null;

  const start = new Date(plan.start_date).getTime();
  const end = new Date(plan.end_date).getTime();
  const originalEnd = new Date(plan.original_end_date).getTime();
  const totalMs = end - start;
  
  const getPct = (timestamp) => {
    return Math.max(0, Math.min(100, ((timestamp - start) / totalMs) * 100));
  };

  const today = new Date().getTime();
  const todayPct = getPct(today);

  return (
    <div className="glass-panel p-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-6">Plan Timeline</h3>
      
      <div className="relative h-12 mb-2">
        {/* Base Timeline Track */}
        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-2 bg-white/5 rounded-full overflow-hidden">
          
          {/* Progress fill */}
          <div 
            className="absolute top-0 bottom-0 left-0 bg-white/10"
            style={{ width: `${todayPct}%` }}
          />

          {/* Pauses overlay */}
          {pauses.map((p, i) => {
            const pStart = new Date(p.paused_at).getTime();
            const pEnd = p.resumed_at ? new Date(p.resumed_at).getTime() : Math.min(today, end);
            const left = getPct(pStart);
            const width = getPct(pEnd) - left;
            return (
              <div 
                key={i}
                className="absolute top-0 bottom-0 bg-amber-500/80"
                style={{ left: `${left}%`, width: `${width}%` }}
                title={`Paused ${p.paused_days ? p.paused_days.toFixed(1) : 'current'} days`}
              />
            );
          })}
        </div>

        {/* Start / End Markers */}
        <div className="absolute top-1/2 -translate-y-1/2 left-0 w-3 h-3 rounded-full bg-gray-500 border-2 border-surface -ml-1.5" />
        <div className="absolute top-1/2 -translate-y-1/2 right-0 w-3 h-3 rounded-full bg-accent-blue border-2 border-surface -mr-1.5" />

        {/* Today Marker */}
        {today >= start && today <= end && (
          <div 
            className="absolute top-0 bottom-0 w-[2px] bg-red-500 z-10"
            style={{ left: `${todayPct}%` }}
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-red-500/20 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded border border-red-500/30">
              TODAY
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between text-xs font-medium text-gray-400">
        <span>{new Date(start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        <span>{new Date(end).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
      </div>
      
      {plan.end_date !== plan.original_end_date && (
        <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-gray-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
          Deadline shifted by {Math.ceil((end - originalEnd) / (1000 * 60 * 60 * 24))} days due to pauses
        </div>
      )}
    </div>
  );
}

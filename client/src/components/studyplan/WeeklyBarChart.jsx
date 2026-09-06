import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { useMemo } from 'react';

export default function WeeklyBarChart({ activity = [], plan }) {
  const data = useMemo(() => {
    if (!plan || activity.length === 0) return [];
    
    // Group by week (7 days)
    const weeks = [];
    const start = new Date(plan.start_date);
    
    let currentWeek = 1;
    let weekTotal = 0;
    let daysInWeek = 0;
    
    // sort activity by date
    const sorted = [...activity].sort((a,b) => new Date(a.date) - new Date(b.date));
    
    // Simplistic weekly grouping based on activity dates
    sorted.forEach((item) => {
        // Just for visual grouping in this example, normally you'd align strictly to calendar weeks
        weekTotal += item.total;
        daysInWeek++;
        if (daysInWeek === 7) {
            weeks.push({ name: `W${currentWeek}`, total: weekTotal });
            currentWeek++;
            weekTotal = 0;
            daysInWeek = 0;
        }
    });
    
    if (daysInWeek > 0) {
        weeks.push({ name: `W${currentWeek}`, total: weekTotal });
    }

    return weeks.slice(-12); // Last 12 weeks max
  }, [activity, plan]);

  if (data.length === 0) return null;

  const avg = data.length > 0 ? data.reduce((sum, item) => sum + item.total, 0) / data.length : 0;

  return (
    <div className="glass-panel p-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-6">Weekly Progress</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <defs>
              <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis hide />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: '#1F2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', fontSize: '12px' }}
            />
            <ReferenceLine y={avg} stroke="#4b5563" strokeDasharray="3 3" />
            <Bar dataKey="total" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill="url(#orangeGradient)" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

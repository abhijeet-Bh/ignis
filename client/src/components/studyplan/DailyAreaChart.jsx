import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useMemo } from 'react';

export default function DailyAreaChart({ activity = [] }) {
  const data = useMemo(() => {
    // Get last 30 days of activity
    const sorted = [...activity].sort((a,b) => new Date(a.date) - new Date(b.date));
    return sorted.slice(-30).map(item => ({
      ...item,
      displayDate: new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    }));
  }, [activity]);

  if (data.length === 0) return null;

  return (
    <div className="glass-panel p-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-6">Daily Output (30d)</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="displayDate" 
              stroke="#4b5563" 
              fontSize={10} 
              tickLine={false} 
              axisLine={false} 
              minTickGap={20}
            />
            <YAxis hide />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1F2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', fontSize: '12px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Area 
              type="monotone" 
              dataKey="total" 
              stroke="#f97316" 
              strokeWidth={2}
              fill="url(#areaGradient)" 
              dot={{ r: 3, fill: '#f97316', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#fff', stroke: '#f97316', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

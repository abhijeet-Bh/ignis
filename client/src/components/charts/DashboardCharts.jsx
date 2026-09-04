import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, CartesianGrid, AreaChart, Area 
} from 'recharts';

const STATUS_COLORS = {
  'Wishlist': '#6B7280',    // gray-500
  'Applied': '#3B82F6',     // blue-500
  'Screening': '#8B5CF6',   // purple-500
  'Interview': '#F59E0B',   // amber-500
  'Offer': '#10B981',       // emerald-500
  'Rejected': '#F43F5E',    // rose-500
  'Accepted': '#4ade80'     // green-400
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-elevated border border-white/10 p-3 rounded-lg shadow-xl">
        <p className="text-white font-medium mb-1">{label || payload[0].name}</p>
        <p className="text-accent-blue font-bold">
          {payload[0].value} {payload[0].value === 1 ? 'Job' : 'Jobs'}
        </p>
      </div>
    );
  }
  return null;
};

export function StatusDonut({ data }) {
  if (!data || data.length === 0) return <EmptyChart message="No status data yet" />;
  
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="count"
            nameKey="status"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || STATUS_COLORS['Wishlist']} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ApplicationFunnel({ data }) {
  // Convert standard DB data into funnel format
  // We want to show a progressive funnel: Applied -> Screening -> Interview -> Offer
  
  if (!data || data.length === 0) return <EmptyChart message="No funnel data yet" />;
  
  const getCount = (status) => {
    const found = data.find(d => d.status === status);
    return found ? found.count : 0;
  };

  const funnelData = [
    { name: 'Applied', value: getCount('Applied') + getCount('Screening') + getCount('Interview') + getCount('Offer') + getCount('Rejected') + getCount('Accepted') },
    { name: 'Screening', value: getCount('Screening') + getCount('Interview') + getCount('Offer') + getCount('Accepted') },
    { name: 'Interview', value: getCount('Interview') + getCount('Offer') + getCount('Accepted') },
    { name: 'Offer', value: getCount('Offer') + getCount('Accepted') },
    { name: 'Rejected', value: getCount('Rejected') }
  ].filter(d => d.value > 0);

  if (funnelData.length === 0) return <EmptyChart message="Apply to jobs to see funnel" />;

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={funnelData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
          <XAxis type="number" hide />
          <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF' }} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
          <Bar dataKey="value" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={24}>
            {funnelData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={Object.values(STATUS_COLORS)[index + 1]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="h-64 w-full flex items-center justify-center text-gray-500 text-sm">
      {message}
    </div>
  );
}

export function ApplicationsTimelineChart({ data }) {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const currentDay = today.getDate();

  const formattedData = [];
  for (let i = 1; i <= currentDay; i++) {
    const d = new Date(currentYear, currentMonth, i);
    const dateStr = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0')
    ].join('-');
    // The database might store applied_at as full timestamp string, so we need to parse and sum counts for the matching day
    const dailyCount = (data || []).reduce((acc, item) => {
      if (!item.date) return acc;
      const itemDate = new Date(item.date);
      if (isNaN(itemDate.getTime())) return acc;
      
      if (
        itemDate.getFullYear() === d.getFullYear() &&
        itemDate.getMonth() === d.getMonth() &&
        itemDate.getDate() === d.getDate()
      ) {
        return acc + item.count;
      }
      return acc;
    }, 0);
    
    formattedData.push({
      date: dateStr,
      count: dailyCount,
      formattedDate: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    });
  }

  const maxCount = Math.max(0, ...formattedData.map(item => item.count));
  const yAxisMax = maxCount + 1;

  const CustomTimelineTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-elevated border border-white/10 p-3 rounded-lg shadow-xl">
          <p className="text-gray-400 text-sm mb-1">{payload[0].payload.formattedDate}</p>
          <p className="text-white font-bold">Applications: <span className="text-accent-blue">{payload[0].value}</span></p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={formattedData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#60A5FA" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis 
            dataKey="formattedDate" 
            stroke="#9CA3AF" 
            tick={{ fill: '#9CA3AF', fontSize: 12 }} 
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis 
            stroke="#9CA3AF" 
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            dx={-10}
            domain={[0, yAxisMax]}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTimelineTooltip />} cursor={{ stroke: '#4B5563', strokeWidth: 1, strokeDasharray: '3 3' }} />
          <Area 
            type="monotone" 
            dataKey="count" 
            stroke="#1D4ED8" 
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorCount)"
            dot={{ r: 4, fill: '#1F2937', stroke: '#1D4ED8', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#1D4ED8', stroke: '#fff', strokeWidth: 2 }}
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const LEARNING_COLORS = {
  'DSA': '#3B82F6',           // blue-500
  'SystemDesign': '#8B5CF6',  // purple-500
  'Learning': '#10B981',      // emerald-500
};

export function LearningTypeDonutChart({ data }) {
  if (!data || data.length === 0) return <EmptyChart message="No learning logs this month" />;
  
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            nameKey="name"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={LEARNING_COLORS[entry.name] || '#6B7280'} />
            ))}
          </Pie>
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-elevated border border-white/10 p-3 rounded-lg shadow-xl">
                    <p className="text-white font-medium mb-1">{payload[0].name}</p>
                    <p className="text-emerald-400 font-bold">
                      {payload[0].value} {payload[0].value === 1 ? 'Log' : 'Logs'}
                    </p>
                  </div>
                );
              }
              return null;
            }} 
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LearningTimelineChart({ data }) {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const currentDay = today.getDate();

  const formattedData = [];
  for (let i = 1; i <= currentDay; i++) {
    const d = new Date(currentYear, currentMonth, i);
    const dateStr = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0')
    ].join('-');
    const dailyCount = (data || []).reduce((acc, item) => {
      if (!item.date) return acc;
      const itemDate = new Date(item.date);
      if (isNaN(itemDate.getTime())) return acc;
      
      if (
        itemDate.getFullYear() === d.getFullYear() &&
        itemDate.getMonth() === d.getMonth() &&
        itemDate.getDate() === d.getDate()
      ) {
        return acc + item.count;
      }
      return acc;
    }, 0);
    
    formattedData.push({
      date: dateStr,
      count: dailyCount,
      formattedDate: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    });
  }

  const maxCount = Math.max(0, ...formattedData.map(item => item.count));
  const yAxisMax = maxCount + 1;

  const CustomTimelineTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-elevated border border-white/10 p-3 rounded-lg shadow-xl">
          <p className="text-gray-400 text-sm mb-1">{payload[0].payload.formattedDate}</p>
          <p className="text-white font-bold">Topics Learned: <span className="text-emerald-400">{payload[0].value}</span></p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={formattedData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorLearningCount" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34D399" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#34D399" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis 
            dataKey="formattedDate" 
            stroke="#9CA3AF" 
            tick={{ fill: '#9CA3AF', fontSize: 12 }} 
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis 
            stroke="#9CA3AF" 
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            dx={-10}
            domain={[0, yAxisMax]}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTimelineTooltip />} cursor={{ stroke: '#4B5563', strokeWidth: 1, strokeDasharray: '3 3' }} />
          <Area 
            type="monotone" 
            dataKey="count" 
            stroke="#059669" 
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorLearningCount)"
            dot={{ r: 4, fill: '#1F2937', stroke: '#059669', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#059669', stroke: '#fff', strokeWidth: 2 }}
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

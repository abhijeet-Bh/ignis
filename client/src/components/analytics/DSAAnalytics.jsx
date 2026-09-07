import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Trophy, Timer, Zap, TrendingDown, TrendingUp, Clock, BarChart2, Target, Tag } from 'lucide-react';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatSecs(secs) {
  if (!secs) return '—';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

function secsToMins(secs) {
  return secs ? Math.round((secs / 60) * 10) / 10 : 0;
}

const DIFF_COLORS = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#f43f5e' };
const PALETTE = ['#3b82f6', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316', '#a3e635', '#14b8a6', '#f43f5e'];

const diffBadge = {
  Easy: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Hard: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

// ─── Shared UI ────────────────────────────────────────────────────────────────

function SectionCard({ title, icon: Icon, accent = 'text-gray-400', children, className = '' }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`glass-panel border border-white/10 rounded-2xl p-6 ${className}`}>
      <h3 className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-5 ${accent}`}>
        <Icon size={14} />{title}
      </h3>
      {children}
    </motion.div>
  );
}

function KPICard({ icon: Icon, label, value, sub, color, glow }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className={`glass-panel border rounded-2xl px-5 py-4 flex items-center gap-4 ${glow}`}>
      <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-heading font-bold text-white leading-none">{value}</p>
        {sub && <p className="text-[11px] text-gray-500 mt-0.5 max-w-[130px] truncate">{sub}</p>}
        <p className="text-xs text-gray-400 mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-white/10 rounded-xl px-3 py-2 text-xs shadow-2xl">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }} className="font-semibold">
          {p.name}: {formatter ? formatter(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <BarChart2 size={32} className="text-gray-700 mb-3" />
      <p className="text-gray-500 text-sm max-w-xs">{message}</p>
    </div>
  );
}

// ─── KPI Row ─────────────────────────────────────────────────────────────────

function KPIRow({ data }) {
  const { summary } = data;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <KPICard icon={Trophy} label="DSA Problems Solved" value={summary.total_solved ?? '—'}
        color="bg-gradient-to-br from-blue-500 to-cyan-500" glow="border-blue-500/20" />
      <KPICard icon={Timer} label="Avg Time per Problem"
        value={formatSecs(summary.avg_seconds)}
        sub={summary.avg_seconds ? 'across timed problems' : 'no time data yet'}
        color="bg-gradient-to-br from-amber-400 to-orange-500" glow="border-amber-500/20" />
      <KPICard icon={Zap} label="Fastest Solve"
        value={formatSecs(summary.min_seconds)}
        sub={summary.fastest_problem?.title || undefined}
        color="bg-gradient-to-br from-emerald-500 to-teal-500" glow="border-emerald-500/20" />
      <KPICard icon={TrendingDown} label="Slowest Solve"
        value={formatSecs(summary.max_seconds)}
        sub={summary.slowest_problem?.title || undefined}
        color="bg-gradient-to-br from-rose-500 to-red-500" glow="border-rose-500/20" />
    </div>
  );
}

// ─── Time by Difficulty ──────────────────────────────────────────────────────

function TimingByDifficulty({ data }) {
  const chartData = ['Easy', 'Medium', 'Hard'].map(d => {
    const found = data.timingByDifficulty.find(x => x.difficulty === d);
    return { name: d, avg: found ? secsToMins(found.avg_seconds) : 0, count: found?.count ?? 0, avg_seconds: found?.avg_seconds ?? 0, min_seconds: found?.min_seconds ?? 0, max_seconds: found?.max_seconds ?? 0 };
  });
  const hasData = chartData.some(d => d.avg > 0);

  return (
    <SectionCard title="Average Time by Difficulty" icon={Clock} accent="text-amber-400">
      {!hasData ? <EmptyState message="Log time for your problems to see timing breakdowns." /> : (
        <div className="space-y-4">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={44}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `${v}m`} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip formatter={v => `${v} min avg`} />} />
              <Bar dataKey="avg" name="Avg Time" radius={[8, 8, 0, 0]}>
                {chartData.map(d => <Cell key={d.name} fill={DIFF_COLORS[d.name] || '#6b7280'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-3 gap-3">
            {chartData.filter(d => d.count > 0).map(d => (
              <div key={d.name} className="bg-white/5 rounded-xl p-3 text-center">
                <p className="text-xs text-gray-500 mb-1">{d.name}</p>
                <p className="text-lg font-bold font-mono" style={{ color: DIFF_COLORS[d.name] }}>{formatSecs(d.avg_seconds)}</p>
                <p className="text-[11px] text-gray-600">{d.count} timed</p>
                {d.min_seconds > 0 && <p className="text-[10px] text-gray-700 mt-0.5">{formatSecs(d.min_seconds)} – {formatSecs(d.max_seconds)}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
}

// ─── Solve Volume Over Time ───────────────────────────────────────────────────

function SolveVolume({ data }) {
  const [view, setView] = useState('weekly');
  const chartData = view === 'weekly'
    ? data.solvesByWeek.map(d => ({ name: d.week, count: d.count }))
    : data.solvesByMonth.map(d => ({ name: d.month, count: d.count }));

  return (
    <SectionCard title="Problems Solved Over Time" icon={TrendingUp} accent="text-blue-400">
      <div className="flex gap-2 mb-4">
        {['weekly', 'monthly'].map(v => (
          <button key={v} onClick={() => setView(v)}
            className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-all ${view === v ? 'bg-accent-blue text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
            {v}
          </button>
        ))}
      </div>
      {chartData.length === 0 ? <EmptyState message="No solve history yet. Start logging problems!" /> : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="count" name="Problems" stroke="#3b82f6" strokeWidth={2} fill="url(#areaGrad)" dot={{ fill: '#3b82f6', r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </SectionCard>
  );
}

// ─── Improvement Trend ───────────────────────────────────────────────────────

function ImprovementTrend({ data }) {
  const dayMap = {};
  data.timeTrend.forEach(({ day, difficulty, avg_seconds }) => {
    if (!dayMap[day]) dayMap[day] = { day };
    dayMap[day][difficulty] = secsToMins(avg_seconds);
  });
  const chartData = Object.values(dayMap).sort((a, b) => a.day > b.day ? 1 : -1);
  const difficulties = [...new Set(data.timeTrend.map(d => d.difficulty))];

  return (
    <SectionCard title="Time Trend — Are You Getting Faster?" icon={Timer} accent="text-emerald-400" className="col-span-full">
      {chartData.length === 0 ? <EmptyState message="Log time for at least a few problems to see your improvement trend." /> : (
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="day" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => `${v}m`} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip formatter={v => `${v} min avg`} />} />
            <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
            {difficulties.map(diff => (
              <Line key={diff} type="monotone" dataKey={diff} name={diff}
                stroke={DIFF_COLORS[diff] || '#6b7280'} strokeWidth={2.5}
                dot={{ r: 3, fill: DIFF_COLORS[diff] }} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </SectionCard>
  );
}

// ─── Category Breakdown ──────────────────────────────────────────────────────

function CategoryBreakdown({ data }) {
  const topCats = data.countByCategory.slice(0, 10);
  const timingCats = data.timingByCategory.slice(0, 8);
  const maxCount = topCats[0]?.count ?? 1;
  const maxSecs = timingCats[0]?.avg_seconds ?? 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <SectionCard title="Problems by Category" icon={Tag} accent="text-purple-400">
        {topCats.length === 0 ? <EmptyState message="Tag your problems to see category breakdown." /> : (
          <div className="space-y-2.5">
            {topCats.map((c, i) => (
              <div key={c.category}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-300 font-medium">{c.category}</span>
                  <span className="text-gray-500">{c.count}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.round((c.count / maxCount) * 100)}%`, background: PALETTE[i % PALETTE.length] }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="Avg Time by Category" icon={Timer} accent="text-amber-400">
        {timingCats.length === 0 ? <EmptyState message="Log time for problems to see category timing." /> : (
          <div className="space-y-2.5">
            {timingCats.map((c) => (
              <div key={c.category}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-300 font-medium">{c.category}</span>
                  <span className="text-amber-400 font-mono">{formatSecs(c.avg_seconds)}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-amber-500/60 transition-all duration-700"
                    style={{ width: `${Math.round((c.avg_seconds / maxSecs) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// ─── Fastest & Slowest Problems ──────────────────────────────────────────────

function ProblemTable({ title, problems, icon: Icon, iconColor, onSelect }) {
  return (
    <SectionCard title={title} icon={Icon} accent={iconColor}>
      {problems.length === 0 ? <EmptyState message="Log time for problems to see this ranking." /> : (
        <div className="space-y-2">
          {problems.map((p, i) => (
            <button key={p.id} onClick={() => onSelect?.(p)}
              className="w-full flex items-center gap-3 px-3 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-left group">
              <span className="text-xl font-heading font-bold text-gray-700 w-5 flex-shrink-0">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white group-hover:text-accent-blue transition-colors truncate">{p.title}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {p.difficulty && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${diffBadge[p.difficulty] || ''}`}>{p.difficulty}</span>
                  )}
                  {p.category?.slice(0, 2).map(c => (
                    <span key={c} className="text-[10px] text-gray-600">{c}</span>
                  ))}
                </div>
              </div>
              <span className="text-sm font-mono font-bold text-amber-400 flex-shrink-0">{formatSecs(p.time_taken)}</span>
            </button>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

// ─── Donut Pie ────────────────────────────────────────────────────────────────

function DistributionPie({ data, dataKey, nameKey, title, icon: Icon, colors }) {
  if (!data?.length) return <SectionCard title={title} icon={Icon}><EmptyState message="No data yet." /></SectionCard>;
  return (
    <SectionCard title={title} icon={Icon} accent="text-gray-400">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} dataKey={dataKey} nameKey={nameKey} cx="50%" cy="50%"
            outerRadius={75} innerRadius={40} paddingAngle={3}>
            {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
          </Pie>
          <Tooltip formatter={(v, n) => [v, n]} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
        </PieChart>
      </ResponsiveContainer>
    </SectionCard>
  );
}

// ─── Difficulty Volume ────────────────────────────────────────────────────────

function DifficultyVolume({ data }) {
  const chartData = data.countByDifficulty;
  return (
    <SectionCard title="Volume by Difficulty" icon={BarChart2} accent="text-blue-400">
      {chartData.length === 0 ? <EmptyState message="No data yet." /> : (
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barSize={44}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="difficulty" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" name="Count" radius={[8, 8, 0, 0]}>
              {chartData.map(d => <Cell key={d.difficulty} fill={DIFF_COLORS[d.difficulty] || '#6b7280'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </SectionCard>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export default function DSAAnalytics({ data, isLoading, onEntrySelect }) {
  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <div className="w-10 h-10 border-2 border-accent-blue border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-gray-500">Loading analytics...</p>
    </div>
  );

  if (!data) return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <BarChart2 size={48} className="text-gray-700 mb-4" />
      <p className="text-gray-400 text-lg font-semibold">No data available</p>
      <p className="text-gray-600 text-sm mt-1">Select an operation or start logging problems.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <KPIRow data={data} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TimingByDifficulty data={data} />
        <SolveVolume data={data} />
      </div>
      <ImprovementTrend data={data} />
      <CategoryBreakdown data={data} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ProblemTable title="Fastest Solves" problems={data.fastestProblems}
          icon={Zap} iconColor="text-emerald-400" onSelect={onEntrySelect} />
        <ProblemTable title="Slowest Solves" problems={data.slowestProblems}
          icon={TrendingDown} iconColor="text-rose-400" onSelect={onEntrySelect} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DifficultyVolume data={data} />
        <DistributionPie data={data.countByPlatform} dataKey="count" nameKey="platform"
          title="By Platform" icon={Target} colors={PALETTE} />
        <DistributionPie data={data.countByStatus} dataKey="count" nameKey="status"
          title="By Status" icon={Trophy}
          colors={['#10b981','#f59e0b','#f43f5e','#3b82f6','#8b5cf6','#6b7280']} />
      </div>
    </div>
  );
}

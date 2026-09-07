import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Layers, BookOpen, Plus, Search, Filter, Flame, Trophy, Calendar, TrendingUp, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import useDSAStore from '../store/useDSAStore';
import useOperationStore from '../store/useOperationStore';
import DSATable from '../components/dsa/DSATable';
import DSAForm from '../components/dsa/DSAForm';
import DSAEntryModal from '../components/dsa/DSAEntryModal';
import ActivityHeatmap from '../components/dsa/ActivityHeatmap';

// ─── Tab Config ───────────────────────────────────────────────────────────────

const TABS = [
  { key: 'DSA',          label: 'DSA Problems',  icon: Code2,     color: 'text-blue-400',    activeGradient: 'from-blue-500 to-cyan-500',     bg: 'bg-blue-500/10   border-blue-500/30'   },
  { key: 'SystemDesign', label: 'System Design', icon: Layers,    color: 'text-purple-400',  activeGradient: 'from-purple-500 to-indigo-600', bg: 'bg-purple-500/10 border-purple-500/30' },
  { key: 'Learning',     label: 'Learning Log',  icon: BookOpen,  color: 'text-emerald-400', activeGradient: 'from-emerald-500 to-teal-500',  bg: 'bg-emerald-500/10 border-emerald-500/30' },
];

// ─── Countdown Timer ────────────────────────────────────────────────────────────

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState('');
  
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
      const diff = endOfDay - now;
      
      if (diff <= 0) {
        setTimeLeft('00:00:00');
        return;
      }
      
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24).toString().padStart(2, '0');
      const m = Math.floor((diff / 1000 / 60) % 60).toString().padStart(2, '0');
      const s = Math.floor((diff / 1000) % 60).toString().padStart(2, '0');
      
      setTimeLeft(`${h}:${m}:${s}`);
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, []);

  return <span>{timeLeft}</span>;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, color, glow, valueClass = "text-white", extraContent = null, showPulse = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className={`glass-panel px-5 py-4 flex items-center gap-4 border relative overflow-hidden ${glow}`}
    >
      {showPulse && (
        <span className="absolute top-3 right-3 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
        </span>
      )}
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <p className={`text-2xl font-heading font-bold leading-none ${valueClass}`}>{value ?? '—'}</p>
          {extraContent}
        </div>
        <p className="text-xs text-gray-400 mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DSALog() {
  const { entries, stats, isLoading, fetchEntries, fetchStats, addEntry, updateEntry, deleteEntry } = useDSAStore();
  const { activeOperationId } = useOperationStore();

  const [activeTab, setActiveTab] = useState('DSA');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [viewingEntry, setViewingEntry] = useState(null);
  const [search, setSearch] = useState('');
  const [filterDiff, setFilterDiff] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchEntries({ operation_id: activeOperationId });
    fetchStats(activeOperationId);
  }, [activeOperationId, fetchEntries, fetchStats]);

  const filteredEntries = useMemo(() => {
    return entries.filter(e => {
      if (e.type !== activeTab) return false;
      if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterDiff && e.difficulty !== filterDiff) return false;
      if (filterStatus && e.status !== filterStatus) return false;
      return true;
    });
  }, [entries, search, filterDiff, filterStatus, activeTab]);

  const handleOpenForm = (entry = null) => {
    setEditingEntry(entry);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingEntry(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (formData) => {
    let res;
    if (editingEntry) {
      res = await updateEntry(editingEntry.id, formData);
      if (res.success) toast.success('Entry updated!');
      else toast.error('Failed to update entry');
    } else {
      res = await addEntry(formData);
      if (res.success) toast.success('Entry added!');
      else toast.error('Failed to add entry');
    }
    if (res.success) {
      handleCloseForm();
      fetchStats(activeOperationId);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    const res = await deleteEntry(id);
    if (res.success) { toast.success('Entry deleted'); fetchStats(activeOperationId); }
    else toast.error('Failed to delete');
  };

  const handleView = (entry) => setViewingEntry(entry);

  const currentTab = TABS.find(t => t.key === activeTab);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6 pb-10"
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white mb-1">Preparation Logs</h1>
          <p className="text-gray-400">Track problems, system design, and your learning journey.</p>
        </div>
        <button
          onClick={() => handleOpenForm()}
          className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          <Plus size={18} /> Add Entry
        </button>
      </header>

      {/* ── Stats Bar ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Trophy}    label="Problems Solved"  value={stats?.dsa_solved}  color="bg-gradient-to-br from-blue-500 to-cyan-500"    glow="border-blue-500/20" />
        <StatCard icon={Calendar}  label="This Week"   value={stats?.this_week}   color="bg-gradient-to-br from-purple-500 to-indigo-600" glow="border-purple-500/20" />
        <StatCard 
          icon={Flame}     
          label="Day Streak"  
          value={stats?.streak ? `${stats.streak}🔥` : '0'} 
          color={stats?.streak_at_risk ? "bg-gradient-to-br from-red-500 to-rose-600" : (stats?.streak > 0 ? "bg-gradient-to-br from-emerald-500 to-teal-500" : "bg-gradient-to-br from-gray-500 to-gray-600")}
          glow={stats?.streak_at_risk ? "border-red-500/30" : (stats?.streak > 0 ? "border-emerald-500/30" : "border-gray-500/20")}
          valueClass={stats?.streak_at_risk ? "text-red-500" : (stats?.streak > 0 ? "text-emerald-500" : "text-white")}
          extraContent={
            stats?.streak_at_risk && (
              <span className="text-[10px] uppercase font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                Breaks in <CountdownTimer />
              </span>
            )
          }
          showPulse={!!stats?.streak_at_risk}
        />
        <StatCard icon={Star}      label="Avg Rating"  value={stats?.avg_rating}  color="bg-gradient-to-br from-amber-500 to-orange-500"  glow="border-amber-500/20" />
      </div>

      {/* ── Activity Heatmap ───────────────────────────────────── */}
      <div className="glass-panel p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-emerald-400" />
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Activity Heatmap</h2>
          <span className="text-xs text-gray-600">— last 365 days</span>
        </div>
        <ActivityHeatmap activity={stats?.activity || []} />
      </div>

      {/* ── Tab Navigation ─────────────────────────────────────── */}
      <div className="flex items-center gap-2 flex-wrap bg-white/5 p-1.5 rounded-2xl border border-white/5 w-full sm:w-fit">
        {TABS.map(tab => {
          const isActive = tab.key === activeTab;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setSearch(''); setFilterDiff(''); setFilterStatus(''); }}
              className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive ? 'text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="tabIndicator"
                  className={`absolute inset-0 rounded-xl bg-gradient-to-r ${tab.activeGradient} opacity-20 border ${tab.bg}`}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <Icon size={16} className={isActive ? tab.color : ''} />
              <span className="relative">{tab.label}</span>
              <span className="relative ml-1 px-2 py-0.5 bg-white/10 rounded-full text-[10px] font-bold">
                {entries.filter(e => e.type === tab.key).length}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Filters ────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-48 max-w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            className="input-field w-full pl-9 text-sm"
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Difficulty filter (DSA only) */}
        {activeTab === 'DSA' && (
          <select
            className="input-field text-sm appearance-none"
            value={filterDiff}
            onChange={e => setFilterDiff(e.target.value)}
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        )}

        {/* Status filter */}
        <select
          className="input-field text-sm appearance-none"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {activeTab === 'DSA'          && ['Solved', 'Attempted', 'Revisit'].map(s => <option key={s} value={s}>{s}</option>)}
          {activeTab === 'SystemDesign' && ['Studied', 'InProgress', 'ToReview'].map(s => <option key={s} value={s}>{s}</option>)}
          {activeTab === 'Learning'     && ['To Read', 'InProgress', 'Completed'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        {/* Results count */}
        <span className="text-xs text-gray-500 ml-auto">
          {filteredEntries.length} result{filteredEntries.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Content Grid ───────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="glass-panel h-48 animate-pulse opacity-40" />
            ))}
          </div>
        ) : filteredEntries.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-panel p-16 text-center flex flex-col items-center justify-center"
          >
            <div className={`w-20 h-20 mb-6 rounded-full flex items-center justify-center ${currentTab?.bg || 'bg-white/5'}`}>
              {currentTab && <currentTab.icon size={36} className={currentTab.color} />}
            </div>
            <h3 className="text-xl font-heading font-bold text-white mb-2">
              No {currentTab?.label} entries yet
            </h3>
            <p className="text-gray-400 max-w-sm mb-6">
              {activeTab === 'DSA' && 'Start logging your preparation. Every problem solved brings you closer to your goal.'}
              {activeTab === 'SystemDesign' && 'Log your system design study sessions. Deep dives compound over time.'}
              {activeTab === 'Learning' && 'Bookmark resources you\'ve read, watched, or completed. Build your knowledge library.'}
            </p>
            <button onClick={() => handleOpenForm()} className="btn-primary flex items-center gap-2">
              <Plus size={16} /> Add First Entry
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <DSATable 
              entries={filteredEntries}
              activeTab={activeTab}
              onView={handleView}
              onEdit={handleOpenForm}
              onDelete={handleDelete}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Form Drawer ────────────────────────────────────────── */}
      <DSAForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        entry={editingEntry}
        activeTab={activeTab}
      />

      {/* ── Detail Modal ───────────────────────────────────────── */}
      <DSAEntryModal
        entry={viewingEntry}
        isOpen={!!viewingEntry}
        onClose={() => setViewingEntry(null)}
        onEdit={handleOpenForm}
      />
    </motion.div>
  );
}

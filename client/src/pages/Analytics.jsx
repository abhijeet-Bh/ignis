import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, Code2, Briefcase, BookOpen, ChevronDown } from 'lucide-react';
import useDSAStore from '../store/useDSAStore';
import useOperationStore from '../store/useOperationStore';
import DSAAnalytics from '../components/analytics/DSAAnalytics';
import DSAEntryModal from '../components/dsa/DSAEntryModal';
import DSAForm from '../components/dsa/DSAForm';

const TABS = [
  { key: 'DSA', label: 'DSA', icon: Code2 },
  { key: 'Jobs', label: 'Jobs', icon: Briefcase, soon: true },
  { key: 'Learning', label: 'Learning', icon: BookOpen, soon: true },
];

export default function Analytics() {
  const [activeTab, setActiveTab] = useState('DSA');
  const [opFilter, setOpFilter] = useState(null); // null = all operations
  const [isOpOpen, setIsOpOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [editEntry, setEditEntry] = useState(null);

  const { operations, activeOperationId } = useOperationStore();
  const { analytics, isLoadingAnalytics, fetchAnalytics, updateEntry } = useDSAStore();

  // Default to active operation on mount
  useEffect(() => {
    const opId = opFilter ?? activeOperationId ?? null;
    fetchAnalytics(opId);
  }, [opFilter, activeOperationId]);

  const currentOp = operations.find(o => o.id === opFilter);

  return (
    <div className="h-full overflow-y-auto custom-scrollbar">
      <div className="px-6 py-8 max-w-7xl mx-auto space-y-8">

        {/* ── Header ────────────────────────────────────────────────────── */}
        <header className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-heading font-bold text-white mb-1">Analytics</h1>
            <p className="text-gray-400">Deep insights into your preparation journey.</p>
          </div>

          {/* Operation Filter */}
          <div className="relative">
            <button onClick={() => setIsOpOpen(v => !v)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium text-gray-300 transition-all">
              <span>{currentOp ? currentOp.name : 'All Operations'}</span>
              <ChevronDown size={15} className={`text-gray-500 transition-transform ${isOpOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpOpen && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 top-full mt-2 w-52 bg-surface border border-white/10 rounded-xl shadow-2xl z-30 overflow-hidden">
                <button onClick={() => { setOpFilter(null); setIsOpOpen(false); }}
                  className={`w-full text-left px-4 py-3 text-sm transition-colors ${opFilter === null ? 'text-accent-blue bg-accent-blue/10' : 'text-gray-300 hover:bg-white/5'}`}>
                  All Operations
                </button>
                {operations.map(op => (
                  <button key={op.id} onClick={() => { setOpFilter(op.id); setIsOpOpen(false); }}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors ${opFilter === op.id ? 'text-accent-blue bg-accent-blue/10' : 'text-gray-300 hover:bg-white/5'}`}>
                    {op.name}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </header>

        {/* ── Tab Bar ───────────────────────────────────────────────────── */}
        <div className="flex gap-2">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.key && !tab.soon;
            return tab.soon ? (
              <div key={tab.key}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 text-gray-600 text-sm font-semibold cursor-not-allowed opacity-50">
                <Icon size={15} /> {tab.label}
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/5 text-gray-500 ml-1">Soon</span>
              </div>
            ) : (
              <motion.button key={tab.key} onClick={() => setActiveTab(tab.key)}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${active ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/30' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}>
                <Icon size={15} /> {tab.label}
              </motion.button>
            );
          })}
        </div>

        {/* ── Content ───────────────────────────────────────────────────── */}
        {activeTab === 'DSA' && (
          <DSAAnalytics
            data={analytics}
            isLoading={isLoadingAnalytics}
            onEntrySelect={setSelectedEntry}
          />
        )}
      </div>

      {/* DSA Entry Detail Modal */}
      <DSAEntryModal
        entry={selectedEntry}
        isOpen={!!selectedEntry}
        onClose={() => setSelectedEntry(null)}
        onEdit={(e) => { setSelectedEntry(null); setEditEntry(e); }}
      />

      {/* DSA Edit Form */}
      {editEntry && (
        <DSAForm
          isOpen={!!editEntry}
          onClose={() => setEditEntry(null)}
          activeTab={editEntry?.type || 'DSA'}
          entry={editEntry}
          onSubmit={async (data) => {
            await updateEntry(editEntry.id, data);
            setEditEntry(null);
            fetchAnalytics(opFilter ?? activeOperationId ?? null);
          }}
        />
      )}
    </div>
  );
}

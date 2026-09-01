import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Edit2, Trash2, ChevronDown, Calendar, Layers } from 'lucide-react';

const STATUS_STYLES = {
  Studied:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  InProgress: 'bg-amber-500/10  text-amber-400  border-amber-500/20',
  ToReview:   'bg-blue-500/10   text-blue-400   border-blue-500/20',
};

const CATEGORY_COLORS = {
  'Distributed Systems': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'Databases':           'bg-blue-500/10   text-blue-400   border-blue-500/20',
  'Caching':             'bg-amber-500/10  text-amber-400  border-amber-500/20',
  'API Design':          'bg-cyan-500/10   text-cyan-400   border-cyan-500/20',
  'Messaging':           'bg-rose-500/10   text-rose-400   border-rose-500/20',
  'CDN':                 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

export default function SystemDesignCard({ entry, onEdit, onDelete, onView, index }) {
  const [expanded, setExpanded] = useState(false);
  const statusStyle = STATUS_STYLES[entry.status] || STATUS_STYLES.Studied;
  const catStyle = CATEGORY_COLORS[entry.category?.[0]] || 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.04 }}
      onClick={() => onView(entry)}
      className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden group hover:border-purple-500/30 hover:shadow-[0_0_15px_rgba(139,92,246,0.15)] transition-all cursor-pointer"
    >
      {/* Top accent — purple for system design */}
      <div className="h-1 w-full bg-gradient-to-r from-purple-500 to-indigo-600" />

      <div className="p-5">
        {/* Header Row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 mr-3">
            <h3 className="font-heading font-bold text-white text-base leading-snug mb-2">{entry.title}</h3>
            <div className="flex items-center gap-2 flex-wrap">
              {entry.category?.[0] && (
                <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border flex items-center gap-1 ${catStyle}`}>
                  <Layers size={10} /> {entry.category[0]}
                </span>
              )}
              <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${statusStyle}`}>
                {entry.status}
              </span>
            </div>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            {entry.url && (
              <a href={entry.url} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="p-1.5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
                <ExternalLink size={14} />
              </a>
            )}
            <button onClick={e => { e.stopPropagation(); onEdit(entry); }} className="p-1.5 text-gray-400 hover:text-accent-blue bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
              <Edit2 size={14} />
            </button>
            <button onClick={e => { e.stopPropagation(); onDelete(entry.id); }} className="p-1.5 text-gray-400 hover:text-rose-400 bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Notes preview */}
        {entry.notes && (
          <>
            <AnimatePresence initial={false}>
              <motion.div
                key={expanded ? 'open' : 'closed'}
                initial={{ height: expanded ? 'auto' : 44 }}
                animate={{ height: expanded ? 'auto' : 44 }}
                className="overflow-hidden relative"
              >
                <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-wrap">{entry.notes}</p>
                {!expanded && (
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#111827]/80 to-transparent" />
                )}
              </motion.div>
            </AnimatePresence>
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              <ChevronDown size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
              {expanded ? 'Show less' : 'Show notes'}
            </button>
          </>
        )}

        {/* Date */}
        {entry.solved_at && (
          <div className="flex items-center gap-1.5 mt-3 text-xs text-gray-500 border-t border-white/5 pt-3">
            <Calendar size={12} /> Studied {formatDate(entry.solved_at)}
          </div>
        )}
      </div>
    </motion.div>
  );
}

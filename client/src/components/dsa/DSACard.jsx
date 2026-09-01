import { motion } from 'framer-motion';
import { ExternalLink, Edit2, Trash2, Star, Clock, Code2, Tag } from 'lucide-react';

const DIFFICULTY_STYLES = {
  Easy:   { bar: 'bg-gradient-to-r from-emerald-500 to-teal-500', badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', glow: 'shadow-[0_0_10px_rgba(16,185,129,0.2)]' },
  Medium: { bar: 'bg-gradient-to-r from-amber-400 to-orange-500',  badge: 'bg-amber-500/10  border-amber-500/20  text-amber-400',  glow: 'shadow-[0_0_10px_rgba(245,158,11,0.2)]'  },
  Hard:   { bar: 'bg-gradient-to-r from-rose-500 to-red-500',     badge: 'bg-rose-500/10   border-rose-500/20   text-rose-400',   glow: 'shadow-[0_0_10px_rgba(244,63,94,0.2)]'   },
};

const STATUS_STYLES = {
  Solved:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Attempted: 'bg-amber-500/10  text-amber-400  border-amber-500/20',
  Revisit:   'bg-rose-500/10   text-rose-400   border-rose-500/20',
};

const PLATFORM_COLORS = {
  LeetCode:     'text-amber-400',
  HackerRank:   'text-emerald-400',
  Codeforces:   'text-blue-400',
  GeeksForGeeks:'text-green-400',
  InterviewBit: 'text-purple-400',
  Other:        'text-gray-400',
};

const CATEGORY_COLORS = [
  'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  'bg-pink-500/10 text-pink-400 border-pink-500/20',
  'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
];

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={12}
          className={i <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}
        />
      ))}
    </div>
  );
}

export default function DSACard({ entry, onEdit, onDelete, onView, index }) {
  const diff = DIFFICULTY_STYLES[entry.difficulty] || DIFFICULTY_STYLES.Medium;
  const statusStyle = STATUS_STYLES[entry.status] || STATUS_STYLES.Solved;
  const platformColor = PLATFORM_COLORS[entry.platform] || 'text-gray-400';

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.04 }}
      whileHover={{ y: -4 }}
      onClick={() => onView(entry)}
      className={`relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex flex-col group ${diff.glow} hover:border-white/20 transition-all cursor-pointer`}
    >
      {/* Top difficulty bar */}
      <div className={`h-1 w-full ${diff.bar}`} />

      <div className="p-5 flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 mr-3">
            <h3 className="font-heading font-bold text-white text-base leading-snug mb-1 truncate">
              {entry.title}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              {entry.platform && (
                <span className={`text-xs font-semibold ${platformColor}`}>{entry.platform}</span>
              )}
              {entry.difficulty && (
                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${diff.badge}`}>
                  {entry.difficulty}
                </span>
              )}
            </div>
          </div>
          {/* Actions (visible on hover) */}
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

        {/* Category Tags */}
        {entry.category?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {entry.category.slice(0, 4).map((cat, i) => (
              <span key={cat} className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold uppercase tracking-wide ${CATEGORY_COLORS[i % CATEGORY_COLORS.length]}`}>
                {cat}
              </span>
            ))}
            {entry.category.length > 4 && (
              <span className="px-2 py-0.5 rounded-lg border border-white/10 text-[10px] text-gray-500">+{entry.category.length - 4}</span>
            )}
          </div>
        )}

        {/* Complexity */}
        {(entry.time_complexity || entry.space_complexity) && (
          <div className="flex items-center gap-3 mb-3 text-xs font-mono">
            {entry.time_complexity && (
              <span className="flex items-center gap-1 text-cyan-400">
                <Code2 size={12} /> T: {entry.time_complexity}
              </span>
            )}
            {entry.space_complexity && (
              <span className="flex items-center gap-1 text-purple-400">
                <Code2 size={12} /> S: {entry.space_complexity}
              </span>
            )}
          </div>
        )}

        {/* Approach snippet */}
        {entry.approach && (
          <p className="text-xs text-gray-400 line-clamp-2 mb-3 leading-relaxed flex-1">
            {entry.approach}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${statusStyle}`}>
              {entry.status}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {entry.rating > 0 && <StarRating rating={entry.rating} />}
            {entry.solved_at && (
              <div className="flex items-center gap-1 text-[10px] text-gray-500">
                <Clock size={10} />
                {formatDate(entry.solved_at)}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

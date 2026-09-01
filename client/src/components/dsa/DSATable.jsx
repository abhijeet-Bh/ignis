import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Edit2, Trash2, Star, Layers, Calendar, Globe, Code2, BookOpen, Video, FileText, Headphones, Tv, GraduationCap } from 'lucide-react';

const DIFFICULTY_STYLES = {
  Easy:   { badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
  Medium: { badge: 'bg-amber-500/10  border-amber-500/20  text-amber-400'  },
  Hard:   { badge: 'bg-rose-500/10   border-rose-500/20   text-rose-400'   },
};

const STATUS_STYLES = {
  Solved:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Attempted: 'bg-amber-500/10  text-amber-400  border-amber-500/20',
  Revisit:   'bg-rose-500/10   text-rose-400   border-rose-500/20',
  Studied:   'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  InProgress:'bg-amber-500/10  text-amber-400  border-amber-500/20',
  ToReview:  'bg-blue-500/10   text-blue-400   border-blue-500/20',
  'To Read': 'bg-gray-500/10   text-gray-400   border-gray-500/20',
  Completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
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
  'bg-amber-500/10 text-amber-400 border-amber-500/20',
];

const RESOURCE_ICONS = {
  Article:  { icon: FileText,       color: 'text-blue-400',   bg: 'bg-blue-500/10   border-blue-500/20' },
  Video:    { icon: Video,          color: 'text-rose-400',   bg: 'bg-rose-500/10   border-rose-500/20' },
  Course:   { icon: GraduationCap,  color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
  Book:     { icon: BookOpen,       color: 'text-amber-400',  bg: 'bg-amber-500/10  border-amber-500/20' },
  Podcast:  { icon: Headphones,     color: 'text-emerald-400',bg: 'bg-emerald-500/10 border-emerald-500/20' },
  Tutorial: { icon: Tv,             color: 'text-cyan-400',   bg: 'bg-cyan-500/10   border-cyan-500/20' },
};

function StarRating({ rating }) {
  if (!rating) return null;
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

export default function DSATable({ entries, activeTab, onView, onEdit, onDelete }) {
  
  const formatDate = (d) => {
    if (!d) return '-';
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getCategoryTags = (cats) => {
    if (!cats || !cats.length) return '-';
    return (
      <div className="flex flex-wrap gap-1.5">
        {cats.slice(0, 3).map((cat, i) => (
          <span key={cat} className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md border ${CATEGORY_COLORS[i % CATEGORY_COLORS.length]}`}>
            {cat}
          </span>
        ))}
        {cats.length > 3 && (
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md border bg-white/5 border-white/10 text-gray-400">
            +{cats.length - 3}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="w-full bg-surface/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-xs font-bold text-gray-400 uppercase tracking-widest">
              <th className="p-4 whitespace-nowrap">Title</th>
              
              {activeTab === 'DSA' && (
                <>
                  <th className="p-4 whitespace-nowrap">Platform</th>
                  <th className="p-4 whitespace-nowrap">Difficulty</th>
                </>
              )}
              {activeTab === 'Learning' && <th className="p-4 whitespace-nowrap">Type</th>}
              
              <th className="p-4 whitespace-nowrap">Status</th>
              <th className="p-4 whitespace-nowrap">Categories</th>
              
              {(activeTab === 'DSA' || activeTab === 'Learning') && <th className="p-4 whitespace-nowrap">Rating</th>}
              {activeTab === 'SystemDesign' && <th className="p-4 whitespace-nowrap">Solved</th>}
              
              <th className="p-4 whitespace-nowrap text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {entries.map((entry, index) => {
                const statusStyle = STATUS_STYLES[entry.status] || 'bg-white/5 border-white/10 text-white';
                
                return (
                  <motion.tr
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: Math.min(index * 0.03, 0.3) }}
                    onClick={() => onView(entry)}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer group"
                  >
                    {/* Title */}
                    <td className="p-4 max-w-[250px]">
                      <div className="flex items-center gap-2">
                        {entry.url && (
                          <a href={entry.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-gray-500 hover:text-accent-blue transition-colors shrink-0">
                            <ExternalLink size={14} />
                          </a>
                        )}
                        <span className="font-heading font-semibold text-white truncate text-sm">
                          {entry.title}
                        </span>
                      </div>
                    </td>

                    {/* Platform (DSA) */}
                    {activeTab === 'DSA' && (
                      <td className="p-4">
                        <span className={`text-sm font-medium ${PLATFORM_COLORS[entry.platform] || 'text-gray-400'}`}>
                          {entry.platform || '-'}
                        </span>
                      </td>
                    )}

                    {/* Difficulty (DSA) */}
                    {activeTab === 'DSA' && (
                      <td className="p-4">
                        {entry.difficulty ? (
                          <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${DIFFICULTY_STYLES[entry.difficulty]?.badge || DIFFICULTY_STYLES.Medium.badge}`}>
                            {entry.difficulty}
                          </span>
                        ) : '-'}
                      </td>
                    )}

                    {/* Resource Type (Learning) */}
                    {activeTab === 'Learning' && (
                      <td className="p-4">
                        {entry.resource_type ? (() => {
                          const res = RESOURCE_ICONS[entry.resource_type] || RESOURCE_ICONS.Article;
                          const Icon = res.icon;
                          return (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${res.bg} ${res.color}`}>
                              <Icon size={10} /> {entry.resource_type}
                            </span>
                          );
                        })() : '-'}
                      </td>
                    )}

                    {/* Status */}
                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${statusStyle}`}>
                        {entry.status || '-'}
                      </span>
                    </td>

                    {/* Categories */}
                    <td className="p-4">
                      {getCategoryTags(entry.category)}
                    </td>

                    {/* Rating or Date */}
                    {(activeTab === 'DSA' || activeTab === 'Learning') && (
                      <td className="p-4">
                        {entry.rating ? <StarRating rating={entry.rating} /> : '-'}
                      </td>
                    )}
                    {activeTab === 'SystemDesign' && (
                      <td className="p-4">
                        <span className="text-sm font-medium text-gray-400 flex items-center gap-1.5">
                          <Calendar size={12} /> {formatDate(entry.solved_at)}
                        </span>
                      </td>
                    )}

                    {/* Actions */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => { e.stopPropagation(); onEdit(entry); }}
                          className="p-1.5 bg-white/5 hover:bg-accent-blue/20 hover:text-accent-blue border border-white/10 hover:border-accent-blue/30 rounded-lg text-gray-400 transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); onDelete(entry.id); }}
                          className="p-1.5 bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 rounded-lg text-gray-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>

                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}

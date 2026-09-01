import { motion } from 'framer-motion';
import { ExternalLink, Edit2, Trash2, Star, Calendar, BookOpen, Video, FileText, Headphones, Tv, GraduationCap } from 'lucide-react';

const RESOURCE_ICONS = {
  Article:  { icon: FileText,       color: 'text-blue-400',   bg: 'bg-blue-500/10   border-blue-500/20' },
  Video:    { icon: Video,          color: 'text-rose-400',   bg: 'bg-rose-500/10   border-rose-500/20' },
  Course:   { icon: GraduationCap,  color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
  Book:     { icon: BookOpen,       color: 'text-amber-400',  bg: 'bg-amber-500/10  border-amber-500/20' },
  Podcast:  { icon: Headphones,     color: 'text-emerald-400',bg: 'bg-emerald-500/10 border-emerald-500/20' },
  Tutorial: { icon: Tv,             color: 'text-cyan-400',   bg: 'bg-cyan-500/10   border-cyan-500/20' },
};

const STATUS_STYLES = {
  'To Read':    'bg-gray-500/10   text-gray-400   border-gray-500/20',
  'InProgress': 'bg-amber-500/10  text-amber-400  border-amber-500/20',
  'Completed':  'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={12} className={i <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-600'} />
      ))}
    </div>
  );
}

export default function LearningCard({ entry, onEdit, onDelete, onView, index }) {
  const res = RESOURCE_ICONS[entry.resource_type] || RESOURCE_ICONS.Article;
  const Icon = res.icon;
  const statusStyle = STATUS_STYLES[entry.status] || STATUS_STYLES['To Read'];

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
      className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex flex-col group hover:border-white/20 hover:shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-all cursor-pointer"
    >
      {/* Top accent — emerald for learning */}
      <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-cyan-500" />

      <div className="p-5 flex flex-col flex-1">
        {/* Resource type icon + type badge */}
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${res.bg}`}>
            <Icon size={18} className={res.color} />
          </div>
          <div className="flex-1 min-w-0">
            <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${res.bg} ${res.color}`}>
              {entry.resource_type || 'Resource'}
            </span>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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

        {/* Title */}
        <h3 className="font-heading font-bold text-white text-base leading-snug mb-2">{entry.title}</h3>

        {/* Tags */}
        {entry.category?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {entry.category.slice(0, 3).map((tag, i) => (
              <span key={tag} className="px-2 py-0.5 rounded-lg border border-white/10 bg-white/5 text-[10px] text-gray-400 font-medium">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Notes */}
        {entry.notes && (
          <p className="text-xs text-gray-400 line-clamp-3 mb-3 leading-relaxed flex-1">{entry.notes}</p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto">
          <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${statusStyle}`}>
            {entry.status}
          </span>
          <div className="flex items-center gap-3">
            {entry.rating > 0 && <StarRating rating={entry.rating} />}
            {entry.solved_at && (
              <div className="flex items-center gap-1 text-[10px] text-gray-500">
                <Calendar size={10} /> {formatDate(entry.solved_at)}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

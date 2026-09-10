import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { X, ExternalLink, Edit2, Star, Clock, Code2, Globe,
  Layers, BookOpen, Tag, Lightbulb, AlignLeft, Calendar,
  Target, Users, CheckCircle2, AlertCircle, RefreshCw,
  Video, FileText, CheckSquare, Image as ImageIcon, Timer,
  Download, Printer, Monitor
} from 'lucide-react';
import toast from 'react-hot-toast';
import DSAEntryExportTemplate from './DSAEntryExportTemplate';

// ─── Shared style maps (same as cards) ────────────────────────────────────────

const DIFFICULTY_STYLES = {
  Easy:   { bar: 'from-emerald-500 to-teal-500',   badge: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' },
  Medium: { bar: 'from-amber-400 to-orange-500',   badge: 'bg-amber-500/15  border-amber-500/30  text-amber-400'  },
  Hard:   { bar: 'from-rose-500 to-red-500',       badge: 'bg-rose-500/15   border-rose-500/30   text-rose-400'   },
};

const STATUS_META = {
  Solved:    { icon: CheckCircle2, color: 'text-emerald-400', badge: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' },
  Attempted: { icon: AlertCircle,  color: 'text-amber-400',   badge: 'bg-amber-500/15  border-amber-500/30  text-amber-400'  },
  Revisit:   { icon: RefreshCw,    color: 'text-rose-400',    badge: 'bg-rose-500/15   border-rose-500/30   text-rose-400'   },
  Studied:   { icon: CheckCircle2, color: 'text-emerald-400', badge: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' },
  InProgress:{ icon: AlertCircle,  color: 'text-amber-400',   badge: 'bg-amber-500/15  border-amber-500/30  text-amber-400'  },
  ToReview:  { icon: RefreshCw,    color: 'text-blue-400',    badge: 'bg-blue-500/15   border-blue-500/30   text-blue-400'   },
  Completed: { icon: CheckCircle2, color: 'text-emerald-400', badge: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' },
  'To Read': { icon: AlertCircle,  color: 'text-gray-400',    badge: 'bg-gray-500/15   border-gray-500/30   text-gray-400'   },
};

const CATEGORY_COLORS = [
  'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  'bg-pink-500/10 text-pink-400 border-pink-500/20',
  'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  'bg-amber-500/10 text-amber-400 border-amber-500/20',
];

const TAB_META = {
  DSA:          { icon: Code2,    color: 'text-blue-400',    gradient: 'from-blue-500 to-cyan-500'     },
  SystemDesign: { icon: Layers,   color: 'text-purple-400',  gradient: 'from-purple-500 to-indigo-600' },
  Learning:     { icon: BookOpen, color: 'text-emerald-400', gradient: 'from-emerald-500 to-teal-500'  },
};

// ─── Utils ────────────────────────────────────────────────────────────────────

function getYouTubeID(url) {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : null;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={16} className={i <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-700'} />
      ))}
    </div>
  );
}

function Section({ icon: Icon, title, children, accent = 'text-gray-400' }) {
  return (
    <div>
      <h3 className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-3 ${accent}`}>
        <Icon size={13} />
        {title}
      </h3>
      {children}
    </div>
  );
}

function MarkdownBlock({ content }) {
  if (!content) return <p className="text-gray-500 italic text-sm">Nothing recorded.</p>;
  return (
    <div className="prose prose-invert prose-sm max-w-none
      prose-headings:text-white prose-headings:font-heading prose-headings:font-bold prose-headings:mt-4 prose-headings:mb-2
      prose-p:text-gray-300 prose-p:leading-relaxed
      prose-strong:text-white
      prose-em:text-gray-400
      prose-a:text-accent-blue prose-a:no-underline hover:prose-a:underline
      prose-li:text-gray-300 prose-li:my-0.5
      prose-ul:my-2 prose-ol:my-2
      prose-blockquote:border-l-2 prose-blockquote:border-accent-blue/40 prose-blockquote:text-gray-400 prose-blockquote:pl-4 prose-blockquote:not-italic
      prose-hr:border-white/10
      prose-table:w-full prose-table:border-collapse prose-table:border-white/10
      prose-th:border-b prose-th:border-white/10 prose-th:p-2 prose-th:text-left prose-th:text-white
      prose-td:border-b prose-td:border-white/5 prose-td:p-2">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          pre: ({ children }) => <>{children}</>,
          code({node, inline, className, children, ...props}) {
            const match = /language-(\w+)/.exec(className || '');
            const isBlock = match || String(children).includes('\n');
            return isBlock ? (
              <SyntaxHighlighter
                style={vscDarkPlus}
                language={match ? match[1] : 'text'}
                PreTag="div"
                className="my-4 rounded-xl border border-white/10 shadow-lg !bg-[#1e1e1e]"
                customStyle={{
                  margin: '1rem 0',
                  padding: '1rem',
                  fontSize: '0.85rem',
                }}
                {...props}
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            ) : (
              <code className="bg-black/40 text-emerald-300 px-1.5 py-1 rounded-md text-sm font-mono border border-white/10" {...props}>
                {children}
              </code>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

import { pdf } from '@react-pdf/renderer';

// ... other imports

// ─── Main Modal ───────────────────────────────────────────────────────────────

export default function DSAEntryModal({ entry, isOpen, onClose, onEdit }) {
  const handleExport = async () => {
    const toastId = toast.loading('Generating PDF eBook...');

    try {
      // Dynamically import to keep bundle smaller
      const { default: DSAEntryExportTemplate } = await import('./DSAEntryExportTemplate');

      const doc = <DSAEntryExportTemplate entry={entry} diff={diff} statusMeta={statusMeta} />;
      const asPdf = pdf(doc);
      const blob = await asPdf.toBlob();
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${entry.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_ebook.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('eBook Exported Successfully!', { id: toastId });
    } catch (err) {
      console.error('Export Error Full:', err);
      console.error('Stack:', err.stack);
      toast.error(`Export Error: ${err.message || err.toString()}`, { id: toastId, duration: 6000 });
    }
  };

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
    return () => { 
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isOpen]);

  if (!isOpen || !entry) return null;

  const type = entry.type || 'DSA';
  const tabMeta = TAB_META[type] || TAB_META.DSA;
  const TabIcon = tabMeta.icon;
  const diff = DIFFICULTY_STYLES[entry.difficulty];
  const statusMeta = STATUS_META[entry.status] || {};
  const StatusIcon = statusMeta.icon || CheckCircle2;
  const ytId = getYouTubeID(entry.video_url);

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (secs) => {
    if (!secs) return null;
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s`;
    if (m > 0) return `${m}m ${String(s).padStart(2,'0')}s`;
    return `${s}s`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal — 80% viewport */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="relative w-[80vw] max-w-[80vw] bg-surface border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            style={{ height: '80vh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Top gradient accent bar */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${diff?.bar || tabMeta.gradient} flex-shrink-0`} />

            {/* ── Header ─────────────────────────────────────── */}
            <div className="flex items-start justify-between px-8 pt-6 pb-5 border-b border-white/5 flex-shrink-0">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                {/* Type icon */}
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tabMeta.gradient} bg-opacity-20 flex items-center justify-center flex-shrink-0 shadow-lg`}>
                  <TabIcon size={22} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl font-heading font-bold text-white leading-tight mb-2 pr-4">{entry.title}</h1>
                  {/* Meta badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    {entry.platform && (
                      <span className="text-sm font-semibold text-gray-300">{entry.platform}</span>
                    )}
                    {entry.difficulty && diff && (
                      <span className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${diff.badge}`}>
                        {entry.difficulty}
                      </span>
                    )}
                    {entry.status && (
                      <span className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${statusMeta.badge}`}>
                        <StatusIcon size={12} />
                        {entry.status}
                      </span>
                    )}
                    {entry.resource_type && (
                      <span className="px-3 py-1 rounded-full border border-white/15 bg-white/5 text-xs font-bold text-gray-300 uppercase tracking-wider">
                        {entry.resource_type}
                      </span>
                    )}
                    {entry.rating > 0 && <StarRating rating={entry.rating} />}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                {entry.url && (
                  <a href={entry.url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-300 hover:text-white text-sm font-medium transition-all">
                    <ExternalLink size={15} /> Open Link
                  </a>
                )}
                <div className="relative">
                  <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-3 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm font-medium transition-all"
                  >
                    <Download size={15} /> Export eBook
                  </button>
                </div>
                <button
                  onClick={() => { onClose(); onEdit(entry); }}
                  className="flex items-center gap-2 px-3 py-2 bg-accent-blue/10 hover:bg-accent-blue/20 border border-accent-blue/30 rounded-xl text-accent-blue text-sm font-medium transition-all"
                >
                  <Edit2 size={15} /> Edit
                </button>
                <button
                  onClick={onClose}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* ── Body ───────────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto overscroll-contain custom-scrollbar">
              <div className="px-8 py-6 grid grid-cols-4 gap-8">

                {/* ── Left: main content (3/4 width) ─────────── */}
                <div className="col-span-3 space-y-8">

                  {/* Problem Description */}
                  {entry.problem_description && (
                    <Section icon={FileText} title={entry.type === 'DSA' ? 'Problem Description' : 'Requirements'} accent="text-gray-300">
                      <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
                        <MarkdownBlock content={entry.problem_description} />
                      </div>
                    </Section>
                  )}

                  {/* YouTube Embed */}
                  {entry.video_url && ytId && (
                    <Section icon={Video} title="Video Reference" accent="text-rose-400">
                      <iframe
                        src={`https://www.youtube.com/embed/${ytId}`}
                        title="YouTube video player"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full aspect-video rounded-2xl border border-white/10 shadow-lg"
                      />
                    </Section>
                  )}

                  {/* Solution Picture */}
                  {entry.solution_pic && (
                    <Section icon={ImageIcon} title="Solution Diagram" accent="text-indigo-400">
                      <div className="bg-black/30 rounded-2xl border border-white/10 overflow-hidden flex justify-center">
                        <img 
                          src={`http://localhost:3001${entry.solution_pic}`} 
                          alt="Solution Diagram" 
                          className="max-w-full rounded-2xl"
                        />
                      </div>
                    </Section>
                  )}

                  {/* Approach / Notes */}
                  {(entry.approach || entry.notes) && (
                    <Section icon={AlignLeft} title={entry.type === 'DSA' ? 'Approach & Notes' : 'Notes'} accent="text-blue-400">
                      <div className="bg-black/20 rounded-2xl border border-white/5 p-4">
                        <MarkdownBlock content={entry.approach || entry.notes} />
                      </div>
                    </Section>
                  )}

                  {/* Key Learnings */}
                  {entry.key_learnings && (
                    <Section icon={Lightbulb} title="Key Learnings" accent="text-amber-400">
                      <div className="bg-amber-500/5 rounded-2xl border border-amber-500/15 p-5">
                        <MarkdownBlock content={entry.key_learnings} />
                      </div>
                    </Section>
                  )}

                  {/* Test Cases */}
                  {entry.test_cases && (
                    <Section icon={CheckSquare} title="Test Cases" accent="text-emerald-400">
                      <div className="bg-emerald-500/5 rounded-2xl border border-emerald-500/15 p-4">
                        <MarkdownBlock content={entry.test_cases} />
                      </div>
                    </Section>
                  )}

                  {/* Fallback if no content */}
                  {!entry.approach && !entry.notes && !entry.key_learnings && !entry.problem_description && !entry.video_url && !entry.solution_pic && !entry.test_cases && (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <Lightbulb size={36} className="text-gray-700 mb-3" />
                      <p className="text-gray-500 text-sm">No notes or learnings recorded yet.</p>
                      <button
                        onClick={() => { onClose(); onEdit(entry); }}
                        className="mt-3 text-accent-blue text-sm hover:underline flex items-center gap-1"
                      >
                        <Edit2 size={13} /> Add notes
                      </button>
                    </div>
                  )}
                </div>

                {/* ── Right: meta panel (1/3 width) ──────────── */}
                <div className="space-y-7">

                  {/* Category Tags */}
                  {entry.category?.length > 0 && (
                    <Section icon={Tag} title="Categories" accent="text-purple-400">
                      <div className="flex flex-wrap gap-2">
                        {entry.category.map((cat, i) => (
                           <span key={cat} className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${CATEGORY_COLORS[i % CATEGORY_COLORS.length]}`}>
                             {cat}
                           </span>
                        ))}
                      </div>
                    </Section>
                  )}

                  {/* Complexity (DSA only) */}
                  {(entry.time_complexity || entry.space_complexity) && (
                    <Section icon={Code2} title="Complexity" accent="text-cyan-400">
                      <div className="space-y-2">
                        {entry.time_complexity && (
                          <div className="flex items-center justify-between bg-black/30 rounded-xl border border-white/5 px-4 py-2.5">
                            <span className="text-xs text-gray-500 font-medium">Time</span>
                            <code className="text-cyan-400 font-mono text-sm font-bold">{entry.time_complexity}</code>
                          </div>
                        )}
                        {entry.space_complexity && (
                          <div className="flex items-center justify-between bg-black/30 rounded-xl border border-white/5 px-4 py-2.5">
                            <span className="text-xs text-gray-500 font-medium">Space</span>
                            <code className="text-purple-400 font-mono text-sm font-bold">{entry.space_complexity}</code>
                          </div>
                        )}
                      </div>
                    </Section>
                  )}

                  {/* Details */}
                  <Section icon={Calendar} title="Details" accent="text-gray-400">
                    <div className="space-y-3">
                      {entry.time_taken > 0 && (
                        <div className="flex items-center justify-between bg-black/20 rounded-xl border border-white/5 px-3 py-2">
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Timer size={13} /> Time Taken
                          </div>
                          <span className="text-sm font-mono font-bold text-amber-400">{formatTime(entry.time_taken)}</span>
                        </div>
                      )}
                      {entry.solved_at && (
                        <div className="flex items-center gap-2.5 text-sm">
                          <Calendar size={14} className="text-gray-500 flex-shrink-0" />
                          <span className="text-gray-300">{formatDate(entry.solved_at)}</span>
                        </div>
                      )}
                      {entry.platform && (
                        <div className="flex items-center gap-2.5 text-sm">
                          <Globe size={14} className="text-gray-500 flex-shrink-0" />
                          <span className="text-gray-300">{entry.platform}</span>
                        </div>
                      )}
                      {entry.video_url && !ytId && (
                        <div className="flex items-center gap-2.5 text-sm">
                          <Video size={14} className="text-gray-500 flex-shrink-0" />
                          <a href={entry.video_url} target="_blank" rel="noreferrer" className="text-accent-blue hover:underline truncate">
                            {entry.video_url}
                          </a>
                        </div>
                      )}
                    </div>
                  </Section>

                  {/* Divider */}
                  <div className="border-t border-white/5" />

                  {/* Quick actions */}
                  <div className="space-y-2">
                    <button
                      onClick={() => { onClose(); onEdit(entry); }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-300 hover:text-white text-sm font-medium transition-all"
                    >
                      <Edit2 size={15} /> Edit Entry
                    </button>
                    {entry.url && (
                      <a href={entry.url} target="_blank" rel="noreferrer"
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-300 hover:text-white text-sm font-medium transition-all">
                        <ExternalLink size={15} /> Open Problem
                      </a>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

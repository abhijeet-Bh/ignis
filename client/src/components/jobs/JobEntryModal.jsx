import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ExternalLink, Edit2, MapPin, DollarSign, Calendar, Clock,
  Briefcase, Globe, Target, AlertCircle, Building2, Users, AlignLeft
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function MarkdownBlock({ content }) {
  if (!content) return <p className="text-gray-500 italic text-sm">No notes recorded.</p>;
  return (
    <div className="prose prose-invert prose-sm max-w-none
      prose-headings:text-white prose-headings:font-heading prose-headings:font-bold prose-headings:mt-4 prose-headings:mb-2
      prose-p:text-gray-300 prose-p:leading-relaxed
      prose-code:bg-black/40 prose-code:text-emerald-300 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono prose-code:border prose-code:border-white/10
      prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl prose-pre:text-xs prose-pre:leading-relaxed prose-pre:my-3
      prose-strong:text-white
      prose-em:text-gray-400
      prose-a:text-accent-blue prose-a:no-underline hover:prose-a:underline
      prose-li:text-gray-300 prose-li:my-0.5
      prose-ul:my-2 prose-ol:my-2
      prose-blockquote:border-l-2 prose-blockquote:border-accent-blue/40 prose-blockquote:text-gray-400 prose-blockquote:pl-4 prose-blockquote:not-italic
      prose-hr:border-white/10">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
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

export default function JobEntryModal({ job, isOpen, onClose, onEdit }) {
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

  if (!isOpen || !job) return null;

  const getGradient = (name) => {
    const charCode = name?.charCodeAt(0) || 0;
    const gradients = [
      'from-blue-600 to-indigo-600',
      'from-emerald-500 to-teal-600',
      'from-amber-500 to-orange-600',
      'from-rose-500 to-pink-600',
      'from-purple-500 to-fuchsia-600'
    ];
    return gradients[charCode % gradients.length];
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const currencySymbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'C$', AUD: 'A$' };
  const sym = currencySymbols[job.currency] || '$';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="relative w-[70vw] max-w-[70vw] bg-surface border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            style={{ height: '70vh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Top gradient based on priority */}
            <div className={`h-1.5 w-full flex-shrink-0 ${
              job.priority === 'High' ? 'bg-gradient-to-r from-red-500 to-rose-500' :
              job.priority === 'Medium' ? 'bg-gradient-to-r from-amber-400 to-orange-500' :
              'bg-gradient-to-r from-gray-500 to-gray-400'
            }`} />

            {/* Header */}
            <div className="flex items-start justify-between px-8 pt-6 pb-5 border-b border-white/5 flex-shrink-0">
              <div className="flex items-center gap-5 flex-1 min-w-0">
                {job.company_logo ? (
                  <img src={`http://localhost:3001${job.company_logo}`} alt="Logo" className="w-16 h-16 rounded-2xl object-cover shadow-xl border border-white/10 bg-white/5" />
                ) : (
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${getGradient(job.company)} flex items-center justify-center text-white font-bold text-3xl shadow-xl border border-white/10`}>
                    {job.company?.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl font-heading font-bold text-white leading-tight mb-2 pr-4">{job.role}</h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
                    <span className="text-gray-300">{job.company}</span>
                    <StatusBadge status={job.status} />
                    {job.application_type === 'Referral' && (
                      <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-bold uppercase tracking-wider border border-purple-500/20 flex items-center gap-1.5">
                        <Users size={12} /> Referral {job.referral_name ? `(${job.referral_name})` : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                {job.url && (
                  <a href={job.url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-300 hover:text-white text-sm font-medium transition-all">
                    <ExternalLink size={15} /> Link
                  </a>
                )}
                <button
                  onClick={() => { onClose(); onEdit(job); }}
                  className="flex items-center gap-2 px-3 py-2 bg-accent-blue/10 hover:bg-accent-blue/20 border border-accent-blue/30 rounded-xl text-accent-blue text-sm font-medium transition-all"
                >
                  <Edit2 size={15} /> Edit
                </button>
                <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors">
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain custom-scrollbar">
              <div className="px-8 py-6 grid grid-cols-3 gap-8">
                
                {/* Left: Notes (2/3 width) */}
                <div className="col-span-2 space-y-8">
                  <Section icon={AlignLeft} title="Notes & Updates" accent="text-blue-400">
                    <div className="bg-black/20 rounded-2xl border border-white/5 p-5">
                      <MarkdownBlock content={job.notes} />
                    </div>
                  </Section>
                </div>

                {/* Right: Meta panel (1/3 width) */}
                <div className="space-y-7">
                  
                  {/* Badges */}
                  <Section icon={Target} title="Job Details" accent="text-purple-400">
                    <div className="flex flex-wrap gap-2">
                      {job.platform && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
                          <Globe size={14} /> {job.platform}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                        <Briefcase size={14} /> {job.job_type || 'Hybrid'}
                      </div>
                      {job.priority && (
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                          job.priority === 'High' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                          job.priority === 'Medium' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                          'bg-gray-500/10 border-gray-500/20 text-gray-400'
                        }`}>
                          <AlertCircle size={14} /> {job.priority} Priority
                        </div>
                      )}
                    </div>
                  </Section>

                  {/* Salary & Location */}
                  <Section icon={MapPin} title="Location & Comp" accent="text-cyan-400">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5 text-sm">
                        <MapPin size={16} className="text-gray-500 flex-shrink-0" />
                        <span className="text-gray-300">{job.location || 'Location not specified'}</span>
                      </div>
                      
                      {(job.salary_type !== 'Range' || job.salary_min || job.salary_max) && (
                        <div className="flex items-center gap-2.5 text-sm">
                          <DollarSign size={16} className="text-gray-500 flex-shrink-0" />
                          <span className="text-gray-300">
                            {job.salary_type && job.salary_type !== 'Range' 
                              ? job.salary_type 
                              : `${job.salary_min ? `${sym}${(job.salary_min/1000).toFixed(0)}k` : '?'} - ${job.salary_max ? `${sym}${(job.salary_max/1000).toFixed(0)}k` : '?'}`
                            }
                          </span>
                        </div>
                      )}
                    </div>
                  </Section>

                  {/* Dates */}
                  <Section icon={Calendar} title="Timeline" accent="text-gray-400">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5 text-sm">
                        <Calendar size={14} className="text-gray-500 flex-shrink-0" />
                        <span className="text-gray-300">Applied: {formatDate(job.applied_at) || 'Not applied'}</span>
                      </div>
                      {job.deadline && (
                        <div className="flex items-center gap-2.5 text-sm text-rose-400">
                          <Clock size={14} className="text-rose-500 flex-shrink-0" />
                          <span>Due: {formatDate(job.deadline)}</span>
                        </div>
                      )}
                    </div>
                  </Section>

                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

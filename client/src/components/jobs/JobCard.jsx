import { motion } from 'framer-motion';
import { 
  MapPin, DollarSign, Calendar, ExternalLink, Edit2, Trash2, 
  Building2, Users, Globe, Target, AlertCircle, Briefcase, Clock
} from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function JobCard({ job, onEdit, onDelete, onView }) {
  // Generate a random gradient based on company name for the avatar
  const getGradient = (name) => {
    const charCode = name.charCodeAt(0) || 0;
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
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const currencySymbols = {
    USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'C$', AUD: 'A$'
  };
  const sym = currencySymbols[job.currency] || '$';

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
      onClick={() => onView && onView(job)}
      className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl group relative flex flex-col justify-between overflow-hidden shadow-lg transition-all cursor-pointer"
    >
      {/* Priority Indicator Glow */}
      {job.priority === 'High' && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]" />}
      {job.priority === 'Medium' && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]" />}
      
      <div className="flex justify-between items-start mb-5">
        <div className="flex gap-4 items-center">
          {job.company_logo ? (
            <img src={`http://localhost:3001${job.company_logo}`} alt="Logo" className="w-14 h-14 rounded-2xl object-cover shadow-xl border border-white/10 bg-white/5" />
          ) : (
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${getGradient(job.company)} flex items-center justify-center text-white font-bold text-2xl shadow-xl border border-white/10`}>
              {job.company.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h3 className="font-heading font-bold text-lg text-white leading-tight mb-1">{job.role}</h3>
            <div className="flex items-center gap-2">
              <span className="text-gray-300 font-medium">{job.company}</span>
              {job.application_type === 'Referral' && (
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold uppercase tracking-wider border border-purple-500/30 flex items-center gap-1">
                  <Users size={10} /> Referral
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Actions (visible on hover) */}
        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {job.url && (
            <a href={job.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="p-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
              <ExternalLink size={16} />
            </a>
          )}
          <button onClick={(e) => { e.stopPropagation(); onEdit(job); }} className="p-2 text-gray-400 hover:text-accent-blue bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
            <Edit2 size={16} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(job.id); }} className="p-2 text-gray-400 hover:text-accent-rose bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Badges Row */}
      <div className="flex flex-wrap gap-2 mb-5">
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
            <AlertCircle size={14} /> {job.priority}
          </div>
        )}
      </div>

      <div className="space-y-2.5 mb-5 flex-1">
        <div className="flex items-center gap-2.5 text-sm text-gray-400 font-medium">
          <MapPin size={16} className="text-gray-500" />
          <span>{job.location || 'Location not specified'}</span>
        </div>
        
        {(job.salary_type !== 'Range' || job.salary_min || job.salary_max) && (
          <div className="flex items-center gap-2.5 text-sm text-gray-400 font-medium">
            <DollarSign size={16} className="text-gray-500" />
            <span>
              {job.salary_type && job.salary_type !== 'Range' 
                ? job.salary_type 
                : `${job.salary_min ? `${sym}${(job.salary_min/1000).toFixed(0)}k` : '?'} - ${job.salary_max ? `${sym}${(job.salary_max/1000).toFixed(0)}k` : '?'}`
              }
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
        <StatusBadge status={job.status} />
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
            <Calendar size={12} className="text-gray-500" />
            <span>{formatDate(job.applied_at) || 'Not applied'}</span>
          </div>
          {job.deadline && (
            <div className="flex items-center gap-1.5 text-xs text-rose-400 font-medium">
              <Clock size={12} />
              <span>Due: {formatDate(job.deadline)}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

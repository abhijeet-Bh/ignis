import { motion } from 'framer-motion';
import { MapPin, DollarSign, Calendar, ExternalLink, Edit2, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function JobCard({ job, onEdit, onDelete }) {
  // Generate a random gradient based on company name for the avatar
  const getGradient = (name) => {
    const charCode = name.charCodeAt(0) || 0;
    const gradients = [
      'from-blue-500 to-purple-500',
      'from-emerald-400 to-cyan-500',
      'from-amber-400 to-orange-500',
      'from-rose-400 to-red-500',
      'from-indigo-400 to-cyan-400'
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
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5 }}
      className="glass-panel p-5 group relative flex flex-col justify-between overflow-hidden"
    >
      {/* Priority Indicator Line */}
      {job.priority === 'High' && <div className="absolute top-0 left-0 w-full h-1 bg-accent-rose" />}
      {job.priority === 'Medium' && <div className="absolute top-0 left-0 w-full h-1 bg-accent-amber" />}
      
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-4 items-center">
          {job.company_logo ? (
            <img src={`http://localhost:3001${job.company_logo}`} alt="Logo" className="w-12 h-12 rounded-xl object-cover shadow-lg bg-white/5" />
          ) : (
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getGradient(job.company)} flex items-center justify-center text-white font-bold text-xl shadow-lg`}>
              {job.company.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h3 className="font-heading font-semibold text-lg text-white leading-tight">{job.role}</h3>
            <p className="text-gray-400 text-sm">{job.company}</p>
          </div>
        </div>
        
        {/* Actions (visible on hover) */}
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {job.url && (
            <a href={job.url} target="_blank" rel="noreferrer" className="p-1.5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
              <ExternalLink size={16} />
            </a>
          )}
          <button onClick={() => onEdit(job)} className="p-1.5 text-gray-400 hover:text-accent-blue bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
            <Edit2 size={16} />
          </button>
          <button onClick={() => onDelete(job.id)} className="p-1.5 text-gray-400 hover:text-accent-rose bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-3 mb-4 flex-1">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <MapPin size={14} />
          <span>{job.location || 'Location not specified'} • {job.job_type || 'Hybrid'}</span>
        </div>
        
        {(job.salary_type !== 'Range' || job.salary_min || job.salary_max) && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <DollarSign size={14} />
            <span>
              {job.salary_type && job.salary_type !== 'Range' 
                ? job.salary_type 
                : `${job.salary_min ? `${sym}${(job.salary_min/1000).toFixed(0)}k` : '?'} - ${job.salary_max ? `${sym}${(job.salary_max/1000).toFixed(0)}k` : '?'}`
              }
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
        <StatusBadge status={job.status} />
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Calendar size={12} />
          <span>{formatDate(job.applied_at) || 'Not applied yet'}</span>
        </div>
      </div>
    </motion.div>
  );
}

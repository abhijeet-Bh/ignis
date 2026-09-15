import { motion } from 'framer-motion';
import { 
  MapPin, DollarSign, Calendar, ExternalLink, Edit2, Trash2, 
  Users, Globe, AlertCircle, Briefcase, Clock, Building2, Target
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import useSettingsStore from '../../store/useSettingsStore';
import { calculateMatch, getMatchColor } from '../../utils/matchUtils';

export default function JobCard({ job, onEdit, onDelete, onView }) {
  const { settings } = useSettingsStore();
  const { hasMatchData, overallMatch, hasAtsScore, atsScore } = calculateMatch(job, settings);

  // Generate a random gradient based on company name for the avatar
  const getGradient = (name) => {
    const charCode = name.charCodeAt(0) || 0;
    const gradients = [
      'from-blue-500 to-cyan-400',
      'from-emerald-500 to-teal-400',
      'from-amber-500 to-orange-400',
      'from-rose-500 to-pink-400',
      'from-purple-500 to-indigo-400'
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

  const isOutOfProcess = ['Rejected', 'Dropped', 'Accepted'].includes(job.status);
  
  const getRibbonColor = (status) => {
    if (status === 'Rejected') return 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]';
    if (status === 'Accepted') return 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]';
    return 'bg-gray-500 shadow-[0_0_15px_rgba(107,114,128,0.5)]';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={() => onView && onView(job)}
      className="group relative bg-[#13151a] hover:bg-[#1a1d24] border border-white/5 hover:border-white/10 rounded-[20px] p-6 shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden flex flex-col"
    >
      {/* Ribbon for out-of-process jobs */}
      {isOutOfProcess && (
        <div className="absolute -left-12 top-6 -rotate-45 z-20 w-40 text-center">
          <div className={`text-[10px] font-bold text-white uppercase tracking-widest py-1 ${getRibbonColor(job.status)}`}>
            {job.status}
          </div>
        </div>
      )}

      {/* Soft radial glow behind the card on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className={`flex flex-col flex-1 transition-all ${isOutOfProcess ? 'opacity-50 grayscale' : ''}`}>

      {/* Header: Logo, Title, Company */}
      <div className="relative flex justify-between items-start mb-6 z-10">
        <div className="flex gap-4 items-center">
          {job.company_logo ? (
            <img 
              src={`http://${window.location.hostname}:3001${job.company_logo}`} 
              alt="Logo" 
              className="w-16 h-16 rounded-[14px] object-cover bg-white p-1 shadow-lg ring-1 ring-white/10" 
            />
          ) : (
            <div className={`w-16 h-16 rounded-[14px] bg-gradient-to-br ${getGradient(job.company)} flex items-center justify-center text-white font-bold text-2xl shadow-lg ring-1 ring-white/10`}>
              {job.company.charAt(0).toUpperCase()}
            </div>
          )}
          
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-heading font-bold text-xl text-white tracking-tight truncate max-w-[200px]">{job.role}</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 font-medium flex items-center gap-1.5">
                <Building2 size={14} className="opacity-70" />
                {job.company}
              </span>
              {job.application_type === 'Referral' && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 text-[10px] font-bold uppercase tracking-widest border border-purple-500/20 ml-2">
                  <Users size={10} /> Ref
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Hover Actions Pill */}
        <div className="absolute -top-2 -right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0 bg-[#232730] p-1.5 rounded-xl border border-white/10 shadow-xl">
          {job.url && (
            <a href={job.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors">
              <ExternalLink size={16} />
            </a>
          )}
          <button onClick={(e) => { e.stopPropagation(); onEdit(job); }} className="p-1.5 text-gray-400 hover:text-blue-400 rounded-lg hover:bg-blue-500/10 transition-colors">
            <Edit2 size={16} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(job.id); }} className="p-1.5 text-gray-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Grid for details to look structured */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 z-10">
        <div className="flex items-center gap-2.5 text-sm text-gray-300">
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-400 border border-white/5">
            <MapPin size={14} />
          </div>
          <span className="font-medium truncate">{job.location || 'Remote'}</span>
        </div>
        
        <div className="flex items-center gap-2.5 text-sm text-gray-300">
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-400 border border-white/5">
            <DollarSign size={14} />
          </div>
          <span className="font-medium truncate">
            {job.salary_type && job.salary_type !== 'Range' 
              ? job.salary_type 
              : `${job.salary_min ? `${sym}${(job.salary_min/1000).toFixed(0)}k` : '?'} - ${job.salary_max ? `${sym}${(job.salary_max/1000).toFixed(0)}k` : '?'}`
            }
          </span>
        </div>
      </div>

      {/* Clean Badges Row */}
      <div className="flex flex-wrap gap-2 mb-6 z-10">
        {job.platform && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#1a1d24] border border-white/5 text-gray-300 text-xs font-medium">
            <Globe size={14} className="text-blue-400" /> {job.platform}
          </div>
        )}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#1a1d24] border border-white/5 text-gray-300 text-xs font-medium">
          <Briefcase size={14} className="text-emerald-400" /> {job.job_type || 'Hybrid'}
        </div>
        {job.priority && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#1a1d24] border border-white/5 text-gray-300 text-xs font-medium">
            <AlertCircle size={14} className={job.priority === 'High' ? 'text-rose-400' : job.priority === 'Medium' ? 'text-amber-400' : 'text-gray-400'} /> 
            {job.priority} Priority
          </div>
        )}
        {hasMatchData && (
          <div className="w-full mt-2 bg-[#1a1d24] border border-white/5 rounded-xl p-3 pb-5">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                {hasAtsScore ? 'AI ATS Match' : 'Match Score'}
              </span>
              {hasAtsScore && (
                <span className="text-[9px] font-bold text-accent-blue bg-accent-blue/10 px-1.5 py-0.5 rounded border border-accent-blue/20">
                  ATS: {atsScore}%
                </span>
              )}
            </div>
            <div className="relative mx-2">
              {/* Full gradient bar */}
              <div className="w-full h-1.5 bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 rounded-full shadow-inner" />
              
              {/* Pointer */}
              <div 
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center transition-all duration-1000 ease-out z-10"
                style={{ left: `${overallMatch}%` }}
              >
                <div className="w-3 h-3 bg-white rounded-full border-[3px] border-[#1a1d24] shadow-[0_0_10px_rgba(255,255,255,0.4)]" />
                <div className="absolute top-4 flex flex-col items-center">
                  <div className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[4px] border-b-gray-800" />
                  <div className="bg-gray-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded border border-white/10 shadow-xl">
                    {overallMatch}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-5 border-t border-white/5 z-10">
        <StatusBadge status={job.status} />
        
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-500">
            <Calendar size={12} />
            {formatDate(job.applied_at) || 'Not applied'}
          </div>
          {job.deadline && (
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-500/80">
              <Clock size={12} />
              Due {formatDate(job.deadline)}
            </div>
          )}
        </div>
      </div>
      </div>
    </motion.div>
  );
}

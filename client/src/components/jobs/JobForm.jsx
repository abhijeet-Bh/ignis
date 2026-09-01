import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Building2, Briefcase, MapPin, DollarSign, Calendar, 
  Link as LinkIcon, AlignLeft, Target, AlertCircle, Clock 
} from 'lucide-react';

const CustomSwitch = ({ checked, onChange, label }) => (
  <button 
    type="button"
    onClick={() => onChange(!checked)}
    className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors focus:outline-none"
  >
    <div className={`relative flex items-center w-8 h-4 rounded-full p-0.5 transition-colors ${checked ? 'bg-accent-blue' : 'bg-white/10'}`}>
      <motion.div 
        layout
        className="w-3 h-3 bg-white rounded-full shadow-sm"
        animate={{ x: checked ? 16 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </div>
    {label && <span>{label}</span>}
  </button>
);

export default function JobForm({ job, isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    company: '',
    role: '',
    status: 'Wishlist',
    location: '',
    job_type: 'Hybrid',
    salary_min: '',
    salary_max: '',
    salary_type: 'Range',
    url: '',
    notes: '',
    priority: 'Medium',
    applied_at: '',
    deadline: ''
  });

  useEffect(() => {
    if (job) {
      setFormData({
        ...job,
        salary_min: job.salary_min || '',
        salary_max: job.salary_max || '',
        salary_type: job.salary_type || 'Range',
      });
    } else {
      setFormData({
        company: '', role: '', status: 'Wishlist', location: '', job_type: 'Hybrid',
        salary_min: '', salary_max: '', salary_type: 'Range', url: '', notes: '', priority: 'Medium', applied_at: '', deadline: ''
      });
    }
  }, [job, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      salary_min: formData.salary_min ? parseInt(formData.salary_min) : null,
      salary_max: formData.salary_max ? parseInt(formData.salary_max) : null,
      salary_type: formData.salary_type,
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md h-full bg-surface border-l border-white/10 shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5">
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <Target className="text-accent-blue" />
              {job ? 'Edit Application' : 'New Application'}
            </h2>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
            
            {/* 1. Core Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Core Info</h3>
              
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Building2 size={16} /> Company *
                </label>
                <input required type="text" className="input-field w-full" placeholder="e.g. Acme Corp"
                  value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
              </div>
              
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Briefcase size={16} /> Role *
                </label>
                <input required type="text" className="input-field w-full" placeholder="e.g. Frontend Engineer"
                  value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Target size={16} /> Status
                  </label>
                  <select className="input-field w-full appearance-none"
                    value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    {['Wishlist', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected', 'Accepted'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <AlertCircle size={16} /> Priority
                  </label>
                  <select className="input-field w-full appearance-none"
                    value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                    {['Low', 'Medium', 'High'].map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <hr className="border-white/5" />

            {/* 2. Details & Compensation */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Details</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <MapPin size={16} /> Location
                  </label>
                  <input type="text" className="input-field w-full" placeholder="e.g. New York, NY"
                    value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Building2 size={16} /> Type
                  </label>
                  <select className="input-field w-full appearance-none"
                    value={formData.job_type} onChange={e => setFormData({...formData, job_type: e.target.value})}>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-white">
                    <DollarSign size={16} className="text-accent-emerald" /> Salary Information
                  </label>
                  <CustomSwitch 
                    checked={formData.salary_type !== 'Range'}
                    onChange={(checked) => setFormData({...formData, salary_type: checked ? 'Unknown' : 'Range'})}
                    label="Unknown/Nego."
                  />
                </div>

                {formData.salary_type === 'Range' ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Min Salary</label>
                      <input type="number" className="input-field w-full" placeholder="e.g. 100000"
                        value={formData.salary_min} onChange={e => setFormData({...formData, salary_min: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Max Salary</label>
                      <input type="number" className="input-field w-full" placeholder="e.g. 130000"
                        value={formData.salary_max} onChange={e => setFormData({...formData, salary_max: e.target.value})} />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                    <select className="input-field w-full appearance-none"
                      value={formData.salary_type} onChange={e => setFormData({...formData, salary_type: e.target.value})}>
                      <option value="Unknown">Unknown</option>
                      <option value="Negotiable">Negotiable</option>
                      <option value="Undisclosed">Undisclosed</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            <hr className="border-white/5" />

            {/* 3. Links & Timeline */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Timeline & Links</h3>

              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <LinkIcon size={16} /> Job URL
                </label>
                <input type="url" className="input-field w-full" placeholder="https://..."
                  value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <div className="flex items-center h-6 mb-1.5">
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400">
                      <Calendar size={16} /> Applied Date
                    </label>
                  </div>
                  <input type="date" className="input-field w-full"
                    value={formData.applied_at} onChange={e => setFormData({...formData, applied_at: e.target.value})} />
                </div>
                
                <div className="flex flex-col">
                  <div className="flex justify-between items-center h-6 mb-1.5">
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400" title="Company's deadline or your personal mental deadline">
                      <Clock size={16} /> Deadline
                    </label>
                    <CustomSwitch 
                      checked={formData.deadline === ''}
                      onChange={(checked) => setFormData({...formData, deadline: checked ? '' : new Date().toISOString().split('T')[0]})}
                      label="Unknown"
                    />
                  </div>
                  <input type="date" className="input-field w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={formData.deadline === ''}
                    value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} />
                </div>
              </div>
            </div>

            <hr className="border-white/5" />

            {/* 4. Notes */}
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <AlignLeft size={16} /> Notes
                </label>
                <textarea className="input-field w-full h-24 resize-none" placeholder="Interviewer names, thoughts, next steps..."
                  value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>
            </div>

          </form>

          {/* Footer Actions */}
          <div className="p-6 border-t border-white/5 bg-white/5 flex gap-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" onClick={handleSubmit} className="btn-primary flex-1">Save Application</button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

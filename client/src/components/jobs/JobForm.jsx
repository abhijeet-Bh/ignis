import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Building2, Briefcase, MapPin, DollarSign, Calendar, 
  Link as LinkIcon, AlignLeft, Target, AlertCircle, Clock, Image as ImageIcon, Users, Globe 
} from 'lucide-react';
import useSettingsStore from '../../../src/store/useSettingsStore';
import useOperationStore from '../../../src/store/useOperationStore';
import Datepicker from "react-tailwindcss-datepicker";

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
  const { settings } = useSettingsStore();
  const { operations, activeOperationId } = useOperationStore();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    company: '',
    role: '',
    status: 'Wishlist',
    location: '',
    job_type: 'Hybrid',
    salary_min: '',
    salary_max: '',
    salary_type: 'Range',
    currency: 'USD',
    url: '',
    notes: '',
    priority: 'Medium',
    applied_at: '',
    deadline: '',
    operation_id: '',
    application_type: 'Normal',
    referrer_name: '',
    platform: 'LinkedIn'
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (job) {
        setFormData({
          company: job.company, role: job.role, status: job.status, location: job.location || '',
          job_type: job.job_type || 'Hybrid', salary_min: job.salary_min || '',
          salary_max: job.salary_max || '', salary_type: job.salary_type || 'Range',
          currency: job.currency || settings?.base_currency || 'USD', url: job.url || '',
          notes: job.notes || '', priority: job.priority || 'Medium', applied_at: job.applied_at || '',
          deadline: job.deadline || '', operation_id: job.operation_id || activeOperationId || '',
          application_type: job.application_type || 'Normal', referrer_name: job.referrer_name || '',
          platform: job.platform || 'LinkedIn'
        });
        setLogoPreview(job.company_logo ? `http://localhost:3001${job.company_logo}` : null);
      } else {
        setFormData({
          company: '', role: '', status: 'Wishlist', location: '', job_type: 'Hybrid',
          salary_min: '', salary_max: '', salary_type: 'Range', currency: settings?.base_currency || 'USD', url: '', notes: '', priority: 'Medium', applied_at: '', deadline: '', operation_id: activeOperationId || '',
          application_type: 'Normal', referrer_name: '', platform: 'LinkedIn'
        });
        setLogoPreview(null);
      }
      setLogoFile(null);
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [job, isOpen, settings, activeOperationId]);

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // We send FormData so we can support file uploads
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      // Don't send empty strings for nullable fields
      if (formData[key] !== '' && formData[key] !== null) {
        data.append(key, formData[key]);
      } else {
        data.append(key, 'null'); // Backend handles parsing string 'null'
      }
    });

    if (logoFile) {
      data.append('company_logo', logoFile);
    }

    onSubmit(data);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-4xl max-h-full bg-surface border border-white/10 shadow-2xl flex flex-col rounded-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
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

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-8 custom-scrollbar">
            
            {/* 1. Core Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Core Info</h3>
              
              <div className="flex gap-4">
                {settings?.enable_company_logos ? (
                  <div className="flex-none">
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                       Logo
                    </label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-14 h-14 rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-accent-blue transition-all overflow-hidden relative group"
                    >
                      {logoPreview ? (
                        <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={20} className="text-gray-500" />
                      )}
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
                  </div>
                ) : null}

                <div className="flex-1">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Building2 size={16} /> Company *
                  </label>
                  <input required type="text" className="input-field w-full" placeholder="e.g. Acme Corp"
                    value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
                </div>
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
                    <DollarSign size={16} className="text-accent-emerald" /> Salary Info
                  </label>
                  <div className="flex items-center gap-4">
                    <select 
                      className="bg-transparent text-sm text-gray-400 border-none outline-none focus:ring-0 cursor-pointer"
                      value={formData.currency}
                      onChange={e => setFormData({...formData, currency: e.target.value})}
                    >
                      {['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <CustomSwitch 
                      checked={formData.salary_type !== 'Range'}
                      onChange={(checked) => setFormData({...formData, salary_type: checked ? 'Unknown' : 'Range'})}
                      label="Unknown/Nego."
                    />
                  </div>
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
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Platform & Sourcing</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Globe size={16} /> Platform
                  </label>
                  <select 
                    className="input-field w-full appearance-none"
                    value={formData.platform} 
                    onChange={e => setFormData({...formData, platform: e.target.value})}
                  >
                    {(settings?.platforms_list || ["LinkedIn", "GlassDoor", "CareerSite"]).map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Users size={16} /> App Type
                  </label>
                  <select 
                    className="input-field w-full appearance-none"
                    value={formData.application_type} 
                    onChange={e => setFormData({...formData, application_type: e.target.value})}
                  >
                    <option value="Normal">Normal</option>
                    <option value="Referral">Referral</option>
                  </select>
                </div>
              </div>

              {formData.application_type === 'Referral' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Target size={16} /> Referrer Name
                  </label>
                  <input 
                    type="text" 
                    className="input-field w-full" 
                    value={formData.referrer_name} 
                    onChange={e => setFormData({...formData, referrer_name: e.target.value})}
                    placeholder="e.g. John Doe (Manager)"
                  />
                </motion.div>
              )}

              <hr className="border-white/5 my-4" />

              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Timeline & Links</h3>

              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <LinkIcon size={16} /> Job URL
                </label>
                <input type="url" className="input-field w-full" placeholder="https://..."
                  value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} />
              </div>

              <div className="space-y-4">
                <div className="flex flex-col">
                  <div className="flex items-center h-6 mb-1.5">
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400">
                      <Target size={16} /> Operation
                    </label>
                  </div>
                  <select 
                    className="input-field w-full appearance-none"
                    value={formData.operation_id || ''} 
                    onChange={e => setFormData({...formData, operation_id: e.target.value})}
                  >
                    <option value="" disabled>Select Operation</option>
                    {operations.map(op => (
                      <option key={op.id} value={op.id}>{op.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex flex-col relative z-20">
                  <div className="flex items-center h-6 mb-1.5">
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400">
                      <Calendar size={16} /> Applied Date
                    </label>
                  </div>
                  <Datepicker 
                    useRange={false} 
                    asSingle={true} 
                    value={{ startDate: formData.applied_at, endDate: formData.applied_at }} 
                    onChange={val => setFormData({...formData, applied_at: val?.startDate || ''})}
                    inputClassName="input-field w-full"
                    displayFormat="DD/MM/YYYY"
                    primaryColor="blue"
                  />
                </div>
              </div>

              <div className="relative z-10">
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
                <Datepicker 
                  useRange={false} 
                  asSingle={true} 
                  value={{ startDate: formData.deadline, endDate: formData.deadline }} 
                  onChange={val => setFormData({...formData, deadline: val?.startDate || ''})}
                  inputClassName="input-field w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={formData.deadline === ''}
                  displayFormat="DD/MM/YYYY"
                  primaryColor="blue"
                />
              </div>
            </div>

            <hr className="border-white/5" />

            {/* 4. Notes */}
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <AlignLeft size={16} /> Notes
                </label>
                <textarea className="input-field w-full min-h-[150px] resize-y" placeholder="Interviewer names, thoughts, next steps..."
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

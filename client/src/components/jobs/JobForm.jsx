import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Building2, Briefcase, MapPin, DollarSign, Calendar, 
  Link as LinkIcon, AlignLeft, Target, AlertCircle, Clock, Image as ImageIcon, Users, Globe, Star
} from 'lucide-react';
import useSettingsStore from '../../store/useSettingsStore';
import useOperationStore from '../../store/useOperationStore';
import Datepicker from "react-tailwindcss-datepicker";
import LogoPickerModal from './LogoPickerModal';
import toast from 'react-hot-toast';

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
  const { settings, updateSettings } = useSettingsStore();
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
    platform: 'LinkedIn',
    job_id: '',
    experience_min: '',
    experience_max: '',
    skills: [],
    confidence: 0
  });

  const [newSkill, setNewSkill] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoSource, setLogoSource] = useState('upload'); // 'upload' or 'library'
  const [isLogoPickerOpen, setIsLogoPickerOpen] = useState(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (isOpen && !initializedRef.current) {
      initializedRef.current = true;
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
          platform: job.platform || 'LinkedIn', job_id: job.job_id || '', 
          experience_min: job.experience_min !== null ? job.experience_min : '',
          experience_max: job.experience_max !== null ? job.experience_max : '',
          skills: (typeof job.skills === 'string' ? JSON.parse(job.skills || '[]') : job.skills) || [], 
          confidence: job.confidence || 0
        });
        setLogoPreview(job.company_logo ? `http://${window.location.hostname}:3001${job.company_logo}` : null);
        if (job.company_logo && !job.company_logo.startsWith('blob:')) {
          setLogoSource('library');
        } else {
          setLogoSource('upload');
        }
      } else {
        setFormData({
          company: '', role: '', status: 'Wishlist', location: '', job_type: 'Hybrid',
          salary_min: '', salary_max: '', salary_type: 'Range', currency: settings?.base_currency || 'USD', url: '', notes: '', priority: 'Medium', applied_at: '', deadline: '', operation_id: activeOperationId || '',
          application_type: 'Normal', referrer_name: '', platform: 'LinkedIn',
          job_id: '', experience_min: '', experience_max: '', skills: [], confidence: 0
        });
        setLogoPreview(null);
        setLogoSource('upload');
      }
      setLogoFile(null);
      setNewSkill('');
    } else if (!isOpen) {
      initializedRef.current = false;
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [job, isOpen, settings, activeOperationId]);

  if (!isOpen) return null;

  const handleSelectLogo = ({ type, file, preview }) => {
    setLogoSource(type);
    setLogoPreview(preview);
    if (type === 'upload' && file) {
      setLogoFile(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'skills') {
        data.append(key, JSON.stringify(formData[key]));
      } else if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
        data.append(key, formData[key]);
      }
    });

    if (logoSource === 'upload' && logoFile) {
      data.append('company_logo_file', logoFile);
    } else if (logoSource === 'library' && logoPreview) {
      const path = logoPreview.replace(`http://${window.location.hostname}:3001`, '');
      data.append('company_logo', path);
    }

    onSubmit(data);
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill('');
    }
  };

  const handleAddSkillToBoth = async () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      const skillName = newSkill.trim();
      setFormData(prev => ({ ...prev, skills: [...prev.skills, skillName] }));
      
      const userSkillsStr = settings?.user_skills || '[]';
      let userSkills = typeof userSkillsStr === 'string' ? JSON.parse(userSkillsStr) : userSkillsStr;
      
      if (!userSkills.includes(skillName)) {
        await updateSettings({ ...settings, user_skills: [...userSkills, skillName] });
        toast.success(`Added ${skillName} to your profile!`);
      }
      
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skillToRemove) }));
  };

  return (
    <>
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
                  <div className="shrink-0">
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                      <ImageIcon size={16} /> Company Logo
                    </label>
                    <div 
                      onClick={() => setIsLogoPickerOpen(true)}
                      className="w-[42px] h-[42px] rounded-lg bg-black/20 border border-white/10 flex items-center justify-center cursor-pointer hover:border-accent-blue hover:bg-white/5 transition-all overflow-hidden relative group"
                      title="Select Logo"
                    >
                      {logoPreview ? (
                        <img src={logoPreview} alt="Logo" className="w-full h-full object-contain bg-white/5" />
                      ) : (
                        <ImageIcon size={18} className="text-gray-500 group-hover:text-accent-blue transition-colors" />
                      )}
                    </div>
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Globe size={16} /> Job ID (Optional)
                  </label>
                  <input type="text" className="input-field w-full" placeholder="e.g. REQ-1234"
                    value={formData.job_id} onChange={e => setFormData({...formData, job_id: e.target.value})} />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Clock size={16} /> Required Experience (Years)
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <input type="number" min="0" max="50" step="0.1" className="input-field w-full pr-12" placeholder="Min"
                        value={formData.experience_min} onChange={e => setFormData({...formData, experience_min: e.target.value})} />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-bold">MIN</span>
                    </div>
                    <div className="flex-1 relative">
                      <input type="number" min="0" max="50" step="0.1" className="input-field w-full pr-12" placeholder="Max"
                        value={formData.experience_max} onChange={e => setFormData({...formData, experience_max: e.target.value})} />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-bold">MAX</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-2">
                  <Target size={16} /> Required Skills
                </label>
                <div className="flex flex-wrap gap-2 mb-3 bg-black/20 p-3 rounded-xl border border-white/5 min-h-[50px]">
                  <AnimatePresence>
                    {formData.skills.map(s => (
                      <motion.span 
                        key={s} 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        className="px-2 py-1 bg-accent-blue/10 text-accent-blue border border-accent-blue/20 rounded-md text-xs flex items-center gap-1.5 font-medium"
                      >
                        {s}
                        <button type="button" onClick={() => handleRemoveSkill(s)} className="hover:text-white transition-colors"><X size={12} /></button>
                      </motion.span>
                    ))}
                    {formData.skills.length === 0 && <span className="text-gray-500 text-xs py-1">No skills added</span>}
                  </AnimatePresence>
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => { 
                      if(e.key === 'Enter') { 
                        e.preventDefault(); 
                        if (e.shiftKey) {
                          handleAddSkillToBoth();
                        } else {
                          handleAddSkill(); 
                        }
                      } 
                    }}
                    placeholder="E.g., React, Python..." 
                    className="input-field flex-1 text-sm py-2" 
                  />
                  <button type="button" onClick={handleAddSkill} className="btn-secondary px-3 text-sm">Add</button>
                  <button type="button" onClick={handleAddSkillToBoth} className="btn-primary px-3 text-sm whitespace-nowrap" title="Shift + Enter">Add in Profile + Job</button>
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-sm font-medium text-gray-400 mb-2">
                  <span className="flex items-center gap-1.5"><Star size={16} /> Confidence Rating</span>
                  <span className="text-accent-blue font-bold">{formData.confidence}/5</span>
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({...formData, confidence: formData.confidence === star ? 0 : star})}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star 
                        size={28} 
                        fill={star <= formData.confidence ? '#F59E0B' : 'transparent'} 
                        className={star <= formData.confidence ? 'text-amber-500' : 'text-gray-600'} 
                      />
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">Rate how confident you are in your match for this role.</p>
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

      {settings?.enable_company_logos && (
        <LogoPickerModal 
          isOpen={isLogoPickerOpen}
          onClose={() => setIsLogoPickerOpen(false)}
          onSelectLogo={handleSelectLogo}
          currentLogoPreview={logoPreview}
        />
      )}
    </>
  );
}

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, User, Briefcase, Coins, Building, Save, Target, Trash2, ShieldAlert, Plus, X, Globe, Edit3, Star, ScanSearch, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import useSettingsStore from '../store/useSettingsStore';
import useOperationStore from '../store/useOperationStore';
import MotivationDeleteModal from '../components/operations/MotivationDeleteModal';
import AddOperationModal from '../components/operations/AddOperationModal';
import DataBackupTab from '../components/settings/DataBackupTab';

const CustomToggle = ({ checked, onChange }) => (
  <button 
    type="button"
    onClick={() => onChange(!checked)}
    className="flex items-center justify-center w-12 h-6 rounded-full transition-colors focus:outline-none"
    style={{ backgroundColor: checked ? '#3B82F6' : '#374151' }}
  >
    <motion.div 
      layout
      className="w-4 h-4 bg-white rounded-full shadow-md"
      animate={{ x: checked ? 12 : -12 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    />
  </button>
);

export default function Settings() {
  const { settings, updateSettings, isLoading } = useSettingsStore();
  const { operations, updateOperation } = useOperationStore();
  
  const [activeTab, setActiveTab] = useState('profile');
  
  // Profile State
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [enableLogos, setEnableLogos] = useState(false);
  const [enableGlobalTracker, setEnableGlobalTracker] = useState(false);
  const [streakProtection, setStreakProtection] = useState(true);
  const [globalRating, setGlobalRating] = useState(true);
  const [platformsList, setPlatformsList] = useState([]);
  const [newPlatform, setNewPlatform] = useState('');
  const [userExperienceYears, setUserExperienceYears] = useState('');
  const [userExperienceMonths, setUserExperienceMonths] = useState('');
  const [userSkills, setUserSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [previewImage, setPreviewImage] = useState(null);
  const [file, setFile] = useState(null);
  const [groqApiKey, setGroqApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingGroq, setIsTestingGroq] = useState(false);
  const [groqStatus, setGroqStatus] = useState(null); // null | 'success' | 'error'
  
  // Study Plan Settings
  const [studyPlanDurations, setStudyPlanDurations] = useState(['1W', '1M', '3M', '6M', '1Y', 'CUSTOM']);
  const [studyPlanDefaultDuration, setStudyPlanDefaultDuration] = useState('1M');
  const [studyPlanDailyGoalLabel, setStudyPlanDailyGoalLabel] = useState('problems / topics');
  
  // Operation Controls State
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [operationToEdit, setOperationToEdit] = useState(null);
  const [selectedOp, setSelectedOp] = useState(null);
  const [modalMode, setModalMode] = useState('delete'); // 'delete' or 'drop'

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (settings) {
      setName(settings.name || '');
      setTitle(settings.title || '');
      setBaseCurrency(settings.base_currency || 'USD');
      setEnableLogos(Boolean(settings.enable_company_logos));
      setEnableGlobalTracker(Boolean(settings.enable_global_tracker));
      setStreakProtection(settings.streak_protection !== 0); // Default to true if undefined or 1
      setGlobalRating(settings.global_rating !== 0);
      if (settings.user_experience !== undefined && settings.user_experience !== null && settings.user_experience !== '') {
        const exp = parseFloat(settings.user_experience);
        const y = Math.floor(exp);
        const m = Math.round((exp - y) * 12);
        setUserExperienceYears(y === 0 && m === 0 ? '' : y);
        setUserExperienceMonths(y === 0 && m === 0 ? '' : m);
      } else {
        setUserExperienceYears('');
        setUserExperienceMonths('');
      }
      setUserSkills(settings.user_skills || []);
      setPlatformsList(settings.platforms_list || ["LinkedIn", "GlassDoor", "CareerSite"]);
      
      // Parse study plan settings
      try {
        setStudyPlanDurations(settings.study_plan_durations ? JSON.parse(settings.study_plan_durations) : ['1M', '3M', '6M', '1Y', 'CUSTOM']);
      } catch (e) {
        setStudyPlanDurations(['1M', '3M', '6M', '1Y', 'CUSTOM']);
      }
      setStudyPlanDefaultDuration(settings.study_plan_default_duration || '1M');
      setStudyPlanDailyGoalLabel(settings.study_plan_daily_goal_label || 'problems / topics');

      if (settings.profile_picture) {
        setPreviewImage(`http://${window.location.hostname}:3001${settings.profile_picture}`);
      }
      setGroqApiKey(settings.groq_api_key || '');
    }
  }, [settings]);

  const handleImageChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result);
      reader.readAsDataURL(selected);
    }
  };

  const handleAddPlatform = () => {
    if (newPlatform.trim() && !platformsList.includes(newPlatform.trim())) {
      setPlatformsList([...platformsList, newPlatform.trim()]);
      setNewPlatform('');
    }
  };

  const handleRemovePlatform = (platformToRemove) => {
    setPlatformsList(platformsList.filter(p => p !== platformToRemove));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !userSkills.includes(newSkill.trim())) {
      setUserSkills([...userSkills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setUserSkills(userSkills.filter(s => s !== skillToRemove));
  };

  const toggleStudyPlanDuration = (duration) => {
    if (studyPlanDurations.includes(duration)) {
      setStudyPlanDurations(studyPlanDurations.filter(d => d !== duration));
    } else {
      setStudyPlanDurations([...studyPlanDurations, duration]);
    }
  };

  const handleTestGroq = async () => {
    if (!groqApiKey.trim()) {
      toast.error('Please enter an API key first');
      return;
    }
    
    setIsTestingGroq(true);
    setGroqStatus(null);
    try {
      const response = await fetch(`http://${window.location.hostname}:3001/api/ats/test-groq`, {
        method: 'GET'
      });
      const data = await response.json();
      if (data.success) {
        setGroqStatus('success');
        toast.success('Connection successful!');
      } else {
        setGroqStatus('error');
        toast.error('Connection failed: Invalid API key');
      }
    } catch (error) {
      setGroqStatus('error');
      toast.error('Connection failed');
    } finally {
      setIsTestingGroq(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name);
    formData.append('title', title);
    formData.append('base_currency', baseCurrency);
    formData.append('enable_company_logos', enableLogos);
    formData.append('enable_global_tracker', enableGlobalTracker);
    formData.append('streak_protection', streakProtection);
    formData.append('global_rating', globalRating);
    const expY = parseInt(userExperienceYears) || 0;
    const expM = parseInt(userExperienceMonths) || 0;
    const totalExp = expY + (expM / 12);
    formData.append('user_experience', totalExp > 0 ? totalExp.toFixed(2) : '');
    
    formData.append('user_skills', JSON.stringify(userSkills));
    formData.append('onboarding_completed', settings.onboarding_completed);
    formData.append('platforms_list', JSON.stringify(platformsList));
    formData.append('study_plan_durations', JSON.stringify(studyPlanDurations));
    formData.append('study_plan_default_duration', studyPlanDefaultDuration);
    formData.append('study_plan_daily_goal_label', studyPlanDailyGoalLabel);
    formData.append('groq_api_key', groqApiKey);
    if (file) {
      formData.append('profile_picture', file);
    }

    const res = await updateSettings(formData);
    if (res.success) {
      toast.success('Settings saved successfully');
    } else {
      toast.error('Failed to save settings: ' + res.error);
    }
  };

  const handleStatusChange = async (op, newStatus) => {
    await updateOperation(op.id, { ...op, status: newStatus });
    toast.success(`Operation status updated to ${newStatus}`);
  };

  const triggerModal = (op, mode) => {
    setSelectedOp(op);
    setModalMode(mode);
    setIsDeleteModalOpen(true);
  };

  if (isLoading && !settings) {
    return <div className="text-gray-400">Loading settings...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl space-y-8"
    >
      <header>
        <h1 className="text-3xl font-heading font-bold text-white mb-2">Settings & Controls</h1>
        <p className="text-gray-400">Manage your profile, preferences, and operations.</p>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-white/10 gap-8 mb-6">
        <button 
          onClick={() => setActiveTab('profile')}
          className={`pb-3 font-medium transition-colors ${activeTab === 'profile' ? 'text-accent-blue border-b-2 border-accent-blue' : 'text-gray-400 hover:text-gray-300'}`}
        >
          Profile & Preferences
        </button>
        <button 
          onClick={() => setActiveTab('operations')}
          className={`pb-3 font-medium transition-colors ${activeTab === 'operations' ? 'text-accent-blue border-b-2 border-accent-blue' : 'text-gray-400 hover:text-gray-300'}`}
        >
          Operation Controls
        </button>
        <button 
          onClick={() => setActiveTab('backup')}
          className={`pb-3 font-medium transition-colors ${activeTab === 'backup' ? 'text-accent-blue border-b-2 border-accent-blue' : 'text-gray-400 hover:text-gray-300'}`}
        >
          Data & Backups
        </button>
      </div>

      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-8">
          {/* Profile Section */}
          <div className="glass-panel p-8 space-y-6">
            <h2 className="text-xl font-heading font-semibold text-white border-b border-white/5 pb-4">Profile Information</h2>
            
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              <div className="flex flex-col items-center gap-3">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-24 rounded-2xl bg-white/5 border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-accent-blue hover:bg-white/10 transition-all overflow-hidden relative group"
                >
                  {previewImage ? (
                    <>
                      <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Camera className="text-white" />
                      </div>
                    </>
                  ) : (
                    <>
                      <Camera className="text-gray-400 mb-1" />
                      <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Upload</span>
                    </>
                  )}
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
              </div>

              <div className="flex-1 space-y-4 w-full">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <User size={16} /> Display Name
                  </label>
                  <input type="text" className="input-field w-full" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Briefcase size={16} /> Professional Title
                  </label>
                  <input type="text" className="input-field w-full" value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Target size={16} /> Total Experience
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <input type="number" min="0" max="50" className="input-field w-full pr-12" placeholder="0" value={userExperienceYears} onChange={e => setUserExperienceYears(e.target.value)} />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-bold">YRS</span>
                    </div>
                    <div className="flex-1 relative">
                      <input type="number" min="0" max="11" className="input-field w-full pr-12" placeholder="0" value={userExperienceMonths} onChange={e => {
                        let val = parseInt(e.target.value);
                        if (val > 11) val = 11;
                        if (val < 0) val = 0;
                        setUserExperienceMonths(isNaN(val) ? '' : val);
                      }} />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-bold">MOS</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* User Skills Section */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-2">
                <Target size={16} /> My Skills
              </label>
              <div className="flex flex-wrap gap-2 mb-3 bg-black/20 p-4 rounded-xl border border-white/5 min-h-[60px]">
                <AnimatePresence>
                  {userSkills.map(s => (
                    <motion.span 
                      key={s} 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-sm flex items-center gap-2 font-medium"
                    >
                      {s}
                      <button type="button" onClick={() => handleRemoveSkill(s)} className="hover:text-white transition-colors"><X size={14} /></button>
                    </motion.span>
                  ))}
                  {userSkills.length === 0 && <span className="text-gray-500 text-sm italic py-1">No skills added yet</span>}
                </AnimatePresence>
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                  placeholder="E.g., React, Python, AWS..." 
                  className="input-field flex-1" 
                />
                <button type="button" onClick={handleAddSkill} className="btn-secondary px-6">Add</button>
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="glass-panel p-8 space-y-6">
            <h2 className="text-xl font-heading font-semibold text-white border-b border-white/5 pb-4">Application Preferences</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Coins size={16} /> Base Currency
                </label>
                <select 
                  className="input-field w-full appearance-none" 
                  value={baseCurrency} 
                  onChange={e => setBaseCurrency(e.target.value)}
                >
                  {['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col">
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Building size={16} /> Company Logos
                </label>
                <div className="h-10 flex items-center justify-between px-4 bg-black/20 rounded-xl border border-white/5">
                  <span className="text-sm text-gray-300">Enable Logos</span>
                  <CustomToggle checked={enableLogos} onChange={setEnableLogos} />
                </div>
              </div>
              <div className="flex flex-col">
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Globe size={16} /> Global Tracker
                </label>
                <div className="h-10 flex items-center justify-between px-4 bg-black/20 rounded-xl border border-white/5">
                  <span className="text-sm text-gray-300">Enable</span>
                  <CustomToggle checked={enableGlobalTracker} onChange={setEnableGlobalTracker} />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Globe size={16} /> Streak Protection
                </label>
                <div className="h-10 flex items-center justify-between px-4 bg-black/20 rounded-xl border border-white/5">
                  <span className="text-sm text-gray-300">Enable</span>
                  <CustomToggle checked={streakProtection} onChange={setStreakProtection} />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Star size={16} /> Global Rating
                </label>
                <div className="h-10 flex items-center justify-between px-4 bg-black/20 rounded-xl border border-white/5">
                  <span className="text-sm text-gray-300">Enable</span>
                  <CustomToggle checked={globalRating} onChange={setGlobalRating} />
                </div>
              </div>
            </div>

            {/* Platform Settings */}
            <div className="pt-4 border-t border-white/5">
              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-3">
                <Target size={16} /> Custom Platforms
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {platformsList.map(platform => (
                  <span key={platform} className="px-3 py-1 bg-white/10 text-white rounded-full text-sm flex items-center gap-2">
                    {platform}
                    <button 
                      type="button" 
                      onClick={() => handleRemovePlatform(platform)}
                      className="text-gray-400 hover:text-red-400 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  className="input-field max-w-xs" 
                  placeholder="Add new platform..." 
                  value={newPlatform}
                  onChange={e => setNewPlatform(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddPlatform())}
                />
                <button 
                  type="button" 
                  onClick={handleAddPlatform}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors flex items-center gap-2"
                >
                  <Plus size={16} /> Add
                </button>
              </div>
            </div>

          </div>

          {/* Study Plan Settings Section */}
          <div className="glass-panel p-8 space-y-6">
            <h2 className="text-xl font-heading font-semibold text-white border-b border-white/5 pb-4">Study Plan Settings</h2>
            
            <div className="space-y-6">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-3">
                  <Target size={16} /> Allowed Plan Durations
                </label>
                <div className="flex flex-wrap gap-3">
                  {[
                    { value: '1W', label: 'Week' },
                    { value: '1M', label: 'Month' },
                    { value: '3M', label: '3 Months' },
                    { value: '6M', label: '6 Months' },
                    { value: '1Y', label: 'Year' },
                    { value: 'CUSTOM', label: 'Custom' }
                  ].map(opt => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer bg-black/20 px-3 py-2 rounded-xl border border-white/5 hover:bg-white/5 transition-colors">
                      <input 
                        type="checkbox" 
                        checked={studyPlanDurations.includes(opt.value)}
                        onChange={() => toggleStudyPlanDuration(opt.value)}
                        className="rounded border-gray-600 bg-gray-800 text-accent-blue focus:ring-accent-blue"
                      />
                      <span className="text-sm text-gray-300">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Target size={16} /> Default Plan Duration
                  </label>
                  <select 
                    className="input-field w-full appearance-none" 
                    value={studyPlanDefaultDuration} 
                    onChange={e => setStudyPlanDefaultDuration(e.target.value)}
                  >
                    {[
                      { value: '1W', label: 'Week' },
                      { value: '1M', label: 'Month' },
                      { value: '3M', label: '3 Months' },
                      { value: '6M', label: '6 Months' },
                      { value: '1Y', label: 'Year' },
                      { value: 'CUSTOM', label: 'Custom' }
                    ].filter(o => studyPlanDurations.includes(o.value)).map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Target size={16} /> Daily Goal Label
                  </label>
                  <input 
                    type="text" 
                    className="input-field w-full" 
                    placeholder="e.g. problems / topics" 
                    value={studyPlanDailyGoalLabel}
                    onChange={e => setStudyPlanDailyGoalLabel(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* AI & ATS Settings Section */}
          <div className="glass-panel p-8 space-y-6 border border-accent-blue/20">
            <h2 className="text-xl font-heading font-semibold text-white border-b border-white/5 pb-4 flex items-center gap-2">
              <ScanSearch className="text-accent-blue" /> AI & ATS Settings
            </h2>
            
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-400 flex justify-between items-end">
                  <span>Groq API Key</span>
                  <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="text-xs text-accent-blue hover:underline flex items-center gap-1">
                    Get Free Key <ExternalLink size={12} />
                  </a>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input 
                      type={showApiKey ? "text" : "password"} 
                      className="input-field w-full pr-12 font-mono text-sm" 
                      placeholder="gsk_..." 
                      value={groqApiKey}
                      onChange={e => setGroqApiKey(e.target.value)}
                    />
                    <button 
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-300 font-bold uppercase"
                    >
                      {showApiKey ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <button 
                    type="button" 
                    onClick={handleTestGroq}
                    disabled={isTestingGroq}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-white text-sm font-medium transition-colors flex items-center gap-2 min-w-[140px] justify-center"
                  >
                    {isTestingGroq ? (
                      <span className="flex items-center gap-2">Testing...</span>
                    ) : (
                      <span className="flex items-center gap-2">Test Connection</span>
                    )}
                  </button>
                </div>
                {groqStatus === 'success' && <p className="text-xs text-emerald-400 font-medium">✅ Connection successful</p>}
                {groqStatus === 'error' && <p className="text-xs text-rose-400 font-medium">❌ Connection failed</p>}
              </div>
              <p className="text-xs text-gray-500">
                Your resume text is NOT stored in the database. You will provide it dynamically each time you run a scan on the ATS Scanner page to ensure it's tailored perfectly for the job.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button type="submit" className="btn-primary flex items-center gap-2 px-8 py-3">
              <Save size={18} />
              Save Settings
            </button>
          </div>
        </form>
      )}

      {activeTab === 'operations' && (
        <div className="space-y-4">
          <div className="flex justify-end mb-2">
            <button 
              onClick={() => {
                setOperationToEdit(null);
                setIsAddModalOpen(true);
              }}
              className="btn-primary flex items-center gap-2 px-4 py-2"
            >
              <Plus size={16} /> New Operation
            </button>
          </div>
          {operations.length === 0 ? (
            <div className="text-gray-500 text-center py-10">No operations found.</div>
          ) : (
            operations.map(op => (
              <div key={op.id} className="glass-panel p-6 flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{op.name}</h3>
                  <div className="flex gap-4 text-sm text-gray-400">
                    <span>Created: {new Date(op.created_at).toLocaleDateString()}</span>
                    <span>Target: {new Date(op.target_date).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <select 
                    value={op.status}
                    onChange={(e) => handleStatusChange(op, e.target.value)}
                    className="bg-white/5 border border-white/10 text-white rounded-lg py-1.5 px-3 text-sm appearance-none outline-none focus:border-accent-blue transition-colors min-w-[120px]"
                  >
                    <option value="Active">Active</option>
                    <option value="Success">Success</option>
                    <option value="Failed">Failed</option>
                    <option value="Paused">Paused</option>
                    <option value="Postponed">Postponed</option>
                    <option value="Dropped" disabled={operations.length === 1}>Dropped</option>
                  </select>

                  <button 
                    onClick={() => {
                      setOperationToEdit(op);
                      setIsAddModalOpen(true);
                    }}
                    title="Edit Operation"
                    className="px-3 py-1.5 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg border border-blue-500/20 transition-colors text-sm font-medium flex items-center gap-1.5"
                  >
                    <Edit3 size={16} /> Edit
                  </button>

                  {op.status !== 'Dropped' && (
                    <button 
                      onClick={() => triggerModal(op, 'drop')}
                      disabled={operations.length === 1}
                      title={operations.length === 1 ? "Cannot drop the only operation" : "Drop Operation"}
                      className="px-3 py-1.5 text-orange-400 bg-orange-500/10 hover:bg-orange-500/20 rounded-lg border border-orange-500/20 transition-colors text-sm font-medium flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShieldAlert size={16} /> Drop
                    </button>
                  )}

                  <button 
                    onClick={() => triggerModal(op, 'delete')}
                    disabled={operations.length === 1}
                    title={operations.length === 1 ? "Cannot delete the only operation" : "Delete Operation"}
                    className="px-3 py-1.5 text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg border border-red-500/20 transition-colors text-sm font-medium flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'backup' && <DataBackupTab />}

      {selectedOp && (
        <MotivationDeleteModal 
          operation={selectedOp} 
          mode={modalMode}
          isOpen={isDeleteModalOpen} 
          onClose={() => {
            setIsDeleteModalOpen(false);
            setTimeout(() => setSelectedOp(null), 300); // clear after animation
          }} 
        />
      )}

      {/* Add / Edit Operation Modal */}
      <AddOperationModal 
        isOpen={isAddModalOpen} 
        operation={operationToEdit}
        onClose={() => {
          setIsAddModalOpen(false);
          setOperationToEdit(null);
        }} 
      />

    </motion.div>
  );
}

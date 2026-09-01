import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, User, Briefcase, Coins, Building, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import useSettingsStore from '../store/useSettingsStore';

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
  
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [enableLogos, setEnableLogos] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [file, setFile] = useState(null);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (settings) {
      setName(settings.name || '');
      setTitle(settings.title || '');
      setBaseCurrency(settings.base_currency || 'USD');
      setEnableLogos(Boolean(settings.enable_company_logos));
      if (settings.profile_picture) {
        setPreviewImage(`http://localhost:3001${settings.profile_picture}`);
      }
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

  const handleSave = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name);
    formData.append('title', title);
    formData.append('base_currency', baseCurrency);
    formData.append('enable_company_logos', enableLogos);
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

  if (isLoading && !settings) {
    return <div className="text-gray-400">Loading settings...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl space-y-8"
    >
      <header>
        <h1 className="text-3xl font-heading font-bold text-white mb-2">Settings</h1>
        <p className="text-gray-400">Manage your profile and application preferences.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-8">
        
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
            </div>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="glass-panel p-8 space-y-6">
          <h2 className="text-xl font-heading font-semibold text-white border-b border-white/5 pb-4">Application Preferences</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
              <p className="text-xs text-gray-500 mt-2">
                This will be your default currency, but you can override it per job.
              </p>
            </div>

            <div>
              <label className="flex items-center justify-between text-sm font-medium text-gray-400 mb-1.5 h-10">
                <span className="flex items-center gap-1.5"><Building size={16} /> Company Logos</span>
                <CustomToggle checked={enableLogos} onChange={setEnableLogos} />
              </label>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5 mt-1">
                <p className="text-xs text-gray-400 leading-relaxed">
                  Enable this to upload custom company logos when adding or editing job applications.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" className="btn-primary flex items-center gap-2 px-8 py-3">
            <Save size={18} />
            Save Settings
          </button>
        </div>
      </form>
    </motion.div>
  );
}

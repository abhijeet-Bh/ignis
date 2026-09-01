import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, ArrowRight, CheckCircle2, Rocket, Target } from 'lucide-react';
import useSettingsStore from '../../store/useSettingsStore';
import useOperationStore from '../../store/useOperationStore';
import Datepicker from "react-tailwindcss-datepicker";

export default function OnboardingFlow() {
  const { updateSettings } = useSettingsStore();
  const { createOperation } = useOperationStore();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Profile state
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  // Operation state
  const [opName, setOpName] = useState('Operation Dualis');
  const [opDate, setOpDate] = useState('');

  const handleImageChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selected);
    }
  };

  const handleNext = () => {
    if (step === 1 && name.trim()) setStep(2);
    if (step === 2 && opName.trim() && opDate) handleComplete();
  };

  const handleComplete = async () => {
    setLoading(true);
    
    // 1. Create Operation
    await createOperation({
      name: opName,
      target_date: opDate,
      status: 'Active'
    });

    // 2. Update Settings (Profile + Complete Onboarding)
    const formData = new FormData();
    formData.append('name', name);
    formData.append('title', title);
    formData.append('onboarding_completed', true);
    if (file) formData.append('profile_picture', file);
    
    await updateSettings(formData);
    
    setLoading(false);
    // Modal will naturally unmount because settings.onboarding_completed will become true
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-base/95 backdrop-blur-xl">
      <div className="w-full max-w-lg p-8">
        
        <div className="mb-8 flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Rocket className="text-white w-8 h-8" />
          </div>
        </div>

        <h1 className="text-3xl font-heading font-bold text-center text-white mb-2">
          Welcome to Ignis
        </h1>
        <p className="text-center text-gray-400 mb-10">
          Your centralized command center for achieving ambitious goals.
        </p>

        <div className="relative min-h-[360px]">
          <AnimatePresence mode="wait">
            
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex flex-col items-center gap-4">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-24 h-24 rounded-2xl bg-white/5 border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-accent-blue transition-all overflow-hidden relative group"
                  >
                    {preview ? (
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <Camera className="text-gray-400 mb-1" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Photo</span>
                      </>
                    )}
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">What should we call you?</label>
                  <input type="text" className="input-field w-full text-center text-lg" placeholder="e.g. John Doe"
                    value={name} onChange={e => setName(e.target.value)} autoFocus />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Professional Title</label>
                  <input type="text" className="input-field w-full text-center" placeholder="e.g. Software Engineer"
                    value={title} onChange={e => setTitle(e.target.value)} />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-center mb-6">
                  <Target className="w-10 h-10 text-accent-emerald mx-auto mb-3" />
                  <h3 className="text-white font-medium mb-1">Define Your First Operation</h3>
                  <p className="text-sm text-gray-400">An Operation is a specific goal you want to track, like a job switch or learning a new skill.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Operation Name</label>
                  <input type="text" className="input-field w-full text-lg" placeholder="e.g. Operation NextLevel"
                    value={opName} onChange={e => setOpName(e.target.value)} autoFocus />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Target Completion Date</label>
                  <Datepicker 
                    useRange={false} 
                    asSingle={true} 
                    value={{ startDate: opDate, endDate: opDate }} 
                    onChange={val => setOpDate(val?.startDate || '')}
                    inputClassName="input-field w-full"
                    displayFormat="DD/MM/YYYY"
                    primaryColor="blue"
                  />
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        <div className="mt-8 flex justify-end">
          <button 
            onClick={handleNext}
            disabled={loading || (step === 1 && !name.trim()) || (step === 2 && (!opName.trim() || !opDate))}
            className="btn-primary flex items-center gap-2 px-8 py-3 w-full justify-center disabled:opacity-50"
          >
            {loading ? 'Initializing...' : step === 1 ? 'Continue' : 'Ignite'}
            {!loading && (step === 1 ? <ArrowRight size={18} /> : <CheckCircle2 size={18} />)}
          </button>
        </div>

      </div>
    </div>
  );
}

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, AlertTriangle, AlertOctagon, Heart, Loader2 } from 'lucide-react';
import useOperationStore from '../../store/useOperationStore';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function MotivationDeleteModal({ operation, mode = 'delete', isOpen, onClose }) {
  const { deleteOperation, updateOperation } = useOperationStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [typedName, setTypedName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !operation) return null;

  const handleNext = () => {
    if (step === 2 && typedName !== operation.name) return;
    setStep(s => s + 1);
  };

  const handleAction = async () => {
    setLoading(true);
    if (mode === 'delete') {
      const res = await deleteOperation(operation.id);
      if (res.success) {
        toast.success('Operation deleted forever.');
        navigate('/');
      } else {
        toast.error('Failed to delete operation');
      }
    } else {
      const res = await updateOperation(operation.id, { ...operation, status: 'Dropped' });
      if (res.success) {
        toast.success('Operation dropped.');
      } else {
        toast.error('Failed to drop operation');
      }
    }
    setLoading(false);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-surface border border-white/10 shadow-2xl rounded-2xl overflow-hidden p-8"
        >
          {step === 1 && (
            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
                <ShieldAlert className="text-red-500 w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-4">Are you sure about this?</h3>
                <p className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400 font-bold text-xl italic leading-relaxed">
                  "Success is not final, failure is not fatal: it is the courage to continue that counts."
                </p>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={onClose} className="btn-primary flex-1">Never mind, I'll keep going</button>
                <button onClick={handleNext} className="px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                  Yes, {mode === 'delete' ? 'delete' : 'drop'} it
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="text-orange-500 w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-4">Confirm your intent</h3>
                <p className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500 font-bold text-xl italic mb-6">
                  "He who has a why to live can bear almost any how."
                </p>
                <p className="text-gray-400 mb-4 text-sm">
                  Type <strong className="text-white bg-white/10 px-2 py-0.5 rounded">{operation.name}</strong> to confirm you really want to abandon this goal.
                </p>
                <input 
                  type="text" 
                  className="input-field w-full text-center" 
                  placeholder={operation.name}
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Cancel</button>
                <button 
                  onClick={handleNext} 
                  disabled={typedName !== operation.name}
                  className="btn-secondary flex-1 disabled:opacity-50 !bg-red-500/20 !text-red-400 !border-red-500/30"
                >
                  Confirm Typing
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center">
                <Heart className="text-blue-500 w-8 h-8 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-4">Take a deep breath...</h3>
                <p className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 font-bold text-xl italic mb-6">
                  Don't lose your progress in an impulsive decision.
                </p>
                <p className="text-gray-400 text-sm">
                  Are you absolutely certain you want to {mode === 'delete' ? 'permanently delete this' : 'drop this operation'}?
                </p>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={onClose} className="btn-primary flex-1 bg-blue-600 hover:bg-blue-500">I'll sleep on it</button>
                <button 
                  onClick={handleAction} 
                  disabled={loading}
                  className="px-4 py-2 text-red-500 hover:text-red-400 transition-colors"
                >
                  {loading ? <Loader2 className="animate-spin w-5 h-5 mx-auto" /> : `Yes, ${mode === 'delete' ? 'delete forever' : 'drop it'}`}
                </button>
              </div>
            </div>
          )}

        </motion.div>
      </div>
    </AnimatePresence>
  );
}

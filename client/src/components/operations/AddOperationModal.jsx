import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, X, Loader2 } from 'lucide-react';
import useOperationStore from '../../store/useOperationStore';
import toast from 'react-hot-toast';
import Datepicker from "react-tailwindcss-datepicker";

export default function AddOperationModal({ isOpen, onClose }) {
  const { createOperation } = useOperationStore();
  const [loading, setLoading] = useState(false);
  const [opName, setOpName] = useState('');
  const [opDate, setOpDate] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!opName.trim() || !opDate) return;
    
    setLoading(true);
    const res = await createOperation({
      name: opName,
      target_date: opDate,
      status: 'Active'
    });
    
    setLoading(false);
    if (res.success) {
      toast.success('Operation created successfully!');
      setOpName('');
      setOpDate('');
      onClose();
    } else {
      toast.error('Failed to create operation: ' + res.error);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-surface border border-white/10 shadow-2xl rounded-2xl overflow-visible p-8"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>

          <div className="text-center mb-6">
            <div className="mx-auto w-16 h-16 bg-accent-blue/10 rounded-full flex items-center justify-center mb-4">
              <Target className="text-accent-blue w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Create New Operation</h3>
            <p className="text-sm text-gray-400 mt-2">Define a new goal or operation to track your progress.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5 text-left">Operation Name</label>
              <input 
                type="text" 
                className="input-field w-full text-left" 
                placeholder="e.g. Operation NextLevel"
                value={opName} 
                onChange={e => setOpName(e.target.value)} 
                autoFocus 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5 text-left">Target Completion Date</label>
              <Datepicker 
                useRange={false} 
                asSingle={true} 
                value={{ startDate: opDate, endDate: opDate }} 
                onChange={val => setOpDate(val?.startDate || '')}
                inputClassName="input-field w-full text-left"
                displayFormat="DD/MM/YYYY"
                primaryColor="blue"
              />
            </div>

            <div className="pt-4">
              <button 
                type="submit" 
                disabled={loading || !opName.trim() || !opDate}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Create Operation'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

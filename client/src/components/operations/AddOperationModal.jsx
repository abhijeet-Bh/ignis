import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, X, Loader2, AlertTriangle } from 'lucide-react';
import useOperationStore from '../../store/useOperationStore';
import toast from 'react-hot-toast';
import Datepicker from "react-tailwindcss-datepicker";

export default function AddOperationModal({ isOpen, onClose, operation = null }) {
  const { createOperation, updateOperation } = useOperationStore();
  const [loading, setLoading] = useState(false);
  const [opName, setOpName] = useState('');
  const [opDate, setOpDate] = useState('');
  const [startDate, setStartDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (operation) {
        setOpName(operation.name || '');
        setOpDate(operation.target_date || '');
        setStartDate(operation.created_at ? operation.created_at.split('T')[0].split(' ')[0] : '');
      } else {
        setOpName('');
        setOpDate('');
        setStartDate(new Date().toISOString().split('T')[0]);
      }
    }
  }, [isOpen, operation]);

  if (!isOpen) return null;

  const isEditing = !!operation;
  const changesLeft = isEditing ? Math.max(0, 3 - (operation.target_date_changes || 0)) : 3;
  const dateChangeMaxed = isEditing && changesLeft === 0;

  const startDateChangesLeft = isEditing ? Math.max(0, 3 - (operation.created_at_changes || 0)) : 3;
  const startDateChangeMaxed = isEditing && startDateChangesLeft === 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!opName.trim() || !opDate || !startDate) return;
    
    setLoading(true);
    let res;
    
    if (isEditing) {
      res = await updateOperation(operation.id, {
        name: opName,
        target_date: opDate,
        created_at: startDate,
        status: operation.status
      });
    } else {
      res = await createOperation({
        name: opName,
        target_date: opDate,
        created_at: startDate,
        status: 'Active'
      });
    }
    
    setLoading(false);
    if (res.success) {
      toast.success(isEditing ? 'Operation updated successfully!' : 'Operation created successfully!');
      onClose();
    } else {
      toast.error(`Failed to ${isEditing ? 'update' : 'create'} operation: ${res.error}`);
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
            <h3 className="text-xl font-bold text-white">{isEditing ? 'Edit Operation' : 'Create New Operation'}</h3>
            <p className="text-sm text-gray-400 mt-2">{isEditing ? 'Update your operation details.' : 'Define a new goal or operation to track your progress.'}</p>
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
              <label className="block text-sm font-medium text-gray-400 mb-1.5 text-left">Start Date</label>
              
              {isEditing && (
                <div className={`flex items-center gap-2 text-xs p-2 rounded mb-2 border ${startDateChangeMaxed ? 'text-red-400 bg-red-500/10 border-red-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20'}`}>
                  <AlertTriangle size={14} />
                  {startDateChangeMaxed 
                    ? "You have reached the maximum number of start date changes (3/3)."
                    : `You can only change the start date 3 times. You have ${startDateChangesLeft} changes left.`}
                </div>
              )}
              
              <Datepicker 
                useRange={false} 
                asSingle={true} 
                value={{ startDate: startDate, endDate: startDate }} 
                onChange={val => {
                  if (!startDateChangeMaxed || val?.startDate === (operation?.created_at ? operation.created_at.split('T')[0].split(' ')[0] : '')) {
                    setStartDate(val?.startDate || '');
                  }
                }}
                disabled={startDateChangeMaxed}
                inputClassName={`input-field w-full text-left ${startDateChangeMaxed ? 'opacity-50 cursor-not-allowed' : ''}`}
                displayFormat="DD/MM/YYYY"
                primaryColor="blue"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5 text-left">Target Completion Date</label>
              
              {isEditing && (
                <div className={`flex items-center gap-2 text-xs p-2 rounded mb-2 border ${dateChangeMaxed ? 'text-red-400 bg-red-500/10 border-red-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20'}`}>
                  <AlertTriangle size={14} />
                  {dateChangeMaxed 
                    ? "You have reached the maximum number of target date changes (3/3)."
                    : `You can only change the target date 3 times. You have ${changesLeft} changes left.`}
                </div>
              )}
              
              <Datepicker 
                useRange={false} 
                asSingle={true} 
                value={{ startDate: opDate, endDate: opDate }} 
                onChange={val => {
                  if (!dateChangeMaxed || val?.startDate === operation?.target_date) {
                    setOpDate(val?.startDate || '');
                  }
                }}
                disabled={dateChangeMaxed}
                inputClassName={`input-field w-full text-left ${dateChangeMaxed ? 'opacity-50 cursor-not-allowed' : ''}`}
                displayFormat="DD/MM/YYYY"
                primaryColor="blue"
              />
            </div>

            <div className="pt-4">
              <button 
                type="submit" 
                disabled={loading || !opName.trim() || !opDate || !startDate}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (isEditing ? 'Save Changes' : 'Create Operation')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

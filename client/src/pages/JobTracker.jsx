import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import useJobStore from '../store/useJobStore';
import JobCard from '../components/jobs/JobCard';
import JobForm from '../components/jobs/JobForm';
import JobEntryModal from '../components/jobs/JobEntryModal';
import useOperationStore from '../store/useOperationStore';
import useSettingsStore from '../store/useSettingsStore';

export default function JobTracker() {
  const { jobs, isLoading, fetchJobs, addJob, updateJob, deleteJob } = useJobStore();
  const { activeOperationId } = useOperationStore();
  const { settings } = useSettingsStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);

  useEffect(() => {
    if (settings?.enable_global_tracker) {
      fetchJobs();
    } else if (activeOperationId) {
      fetchJobs(activeOperationId);
    }
  }, [fetchJobs, activeOperationId, settings?.enable_global_tracker]);

  const handleOpenForm = (job = null) => {
    setEditingJob(job);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingJob(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (formData) => {
    if (editingJob) {
      const res = await updateJob(editingJob.id, formData);
      if (res.success) {
        toast.success('Job updated successfully');
        handleCloseForm();
      } else {
        toast.error('Failed to update job');
      }
    } else {
      const res = await addJob(formData);
      if (res.success) {
        toast.success('Job added successfully');
        handleCloseForm();
      } else {
        toast.error('Failed to add job');
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this job application?')) {
      const res = await deleteJob(id);
      if (res.success) {
        toast.success('Job deleted');
      } else {
        toast.error('Failed to delete job');
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <header className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white mb-2">Job Tracker</h1>
          <p className="text-gray-400">Manage your job applications and interviews.</p>
        </div>
        <button onClick={() => handleOpenForm()} className="btn-primary flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Add Job
        </button>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-panel p-6 h-48 flex flex-col justify-between opacity-50 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/5"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-white/10 rounded w-3/4"></div>
                  <div className="h-3 bg-white/5 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-panel p-12 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 mb-6 bg-white/5 rounded-full flex items-center justify-center text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <h3 className="text-xl font-heading font-semibold text-white mb-2">No jobs tracked yet</h3>
          <p className="text-gray-400 max-w-md mb-6">Start your Operation Dualis mission by tracking your first job application.</p>
          <button onClick={() => handleOpenForm()} className="btn-primary">Add First Job</button>
        </div>
      ) : (
        <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {jobs.map(job => (
              <JobCard 
                key={job.id} 
                job={job} 
                onEdit={handleOpenForm}
                onDelete={handleDelete}
                onView={(job) => setViewingJob(job)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <JobForm 
        job={editingJob}
        isOpen={isFormOpen} 
        onClose={handleCloseForm} 
        onSubmit={handleSubmit}
      />
      
      <JobEntryModal
        job={viewingJob}
        isOpen={!!viewingJob}
        onClose={() => setViewingJob(null)}
        onEdit={handleOpenForm}
      />
    </motion.div>
  );
}

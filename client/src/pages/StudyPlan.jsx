import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

import useOperationStore from '../store/useOperationStore';
import useStudyPlanStore from '../store/useStudyPlanStore';

import PlanHeroCard from '../components/studyplan/PlanHeroCard';
import ConstraintTokens from '../components/studyplan/ConstraintTokens';
import PlanTimeline from '../components/studyplan/PlanTimeline';
import HeatmapCalendar from '../components/studyplan/HeatmapCalendar';
import StatsCards from '../components/studyplan/StatsCards';
import WeeklyBarChart from '../components/studyplan/WeeklyBarChart';
import DailyAreaChart from '../components/studyplan/DailyAreaChart';
import StreakWidget from '../components/studyplan/StreakWidget';
import EmptyPlanState from '../components/studyplan/EmptyPlanState';
import PlanList from '../components/studyplan/PlanList';

import CreatePlanModal from '../components/studyplan/CreatePlanModal';
import EditDatesModal from '../components/studyplan/EditDatesModal';
import EditPlanModal from '../components/studyplan/EditPlanModal';
import PauseConfirmModal from '../components/studyplan/PauseConfirmModal';
import DeletePlanModal from '../components/studyplan/DeletePlanModal';
import { ArrowLeft } from 'lucide-react';

export default function StudyPlan() {
  const { operations, activeOperationId } = useOperationStore();
  const { plans, plan, selectedPlanId, pauses, activity, stats, isLoading, fetchPlansForOperation, selectPlan, clearSelectedPlan, createPlan, updatePlan, pausePlan, resumePlan, completePlan, deletePlan, restartPlan } = useStudyPlanStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditPlanModalOpen, setIsEditPlanModalOpen] = useState(false);
  const [isPauseModalOpen, setIsPauseModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const activeOp = operations.find(o => o.id === activeOperationId);

  useEffect(() => {
    if (activeOperationId) {
      fetchPlansForOperation(activeOperationId);
    }
  }, [activeOperationId, fetchPlansForOperation]);

  const handleCreatePlan = async (data) => {
    const res = await createPlan({ ...data, operation_id: activeOperationId });
    if (res.success) {
      toast.success('Study plan created!');
      setIsCreateModalOpen(false);
    } else {
      toast.error(res.error || 'Failed to create plan');
    }
  };

  const handleEditDates = async (data) => {
    const res = await updatePlan(plan.id, data);
    if (res.success) {
      toast.success('Dates updated successfully');
      setIsEditModalOpen(false);
    } else {
      toast.error(res.error || 'Failed to update dates');
    }
  };

  const handleEditPlanDetails = async (data) => {
    const res = await updatePlan(plan.id, data);
    if (res.success) {
      toast.success('Plan updated successfully');
      setIsEditPlanModalOpen(false);
    } else {
      toast.error(res.error || 'Failed to update plan');
    }
  };

  const handlePause = async () => {
    const res = await pausePlan(plan.id);
    if (res.success) {
      toast.success('Plan paused');
      setIsPauseModalOpen(false);
    } else {
      toast.error(res.error || 'Failed to pause plan');
    }
  };

  const handleResume = async () => {
    const res = await resumePlan(plan.id);
    if (res.success) {
      toast.success('Plan resumed');
    } else {
      toast.error(res.error || 'Failed to resume plan');
    }
  };

  const handleComplete = async () => {
    const res = await completePlan(plan.id);
    if (res.success) {
      toast.success('Plan completed! Great job!');
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f97316', '#ef4444', '#3b82f6', '#10b981']
      });
    } else {
      toast.error(res.error || 'Failed to complete plan');
    }
  };

  const handleDelete = async (id) => {
    const res = await deletePlan(id);
    if (res.success) {
      toast.success('Plan deleted');
    } else {
      toast.error(res.error || 'Failed to delete plan');
    }
  };

  const handleRestart = async (id) => {
    const res = await restartPlan(id);
    if (res.success) {
      toast.success('Plan restarted!');
    } else {
      toast.error(res.error || 'Failed to restart plan');
    }
  };

  if (!activeOperationId) {
    return (
      <div className="p-8 flex items-center justify-center h-full text-gray-500">
        Please select an active operation first.
      </div>
    );
  }

  if (isLoading && !plan && plans.length === 0) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-blue"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-white mb-2">Study Plan</h1>
        <p className="text-gray-400">Track and enforce your preparation commitments.</p>
      </div>

      {selectedPlanId ? (
        <div className="animate-fade-in">
          <div className="mb-6 flex items-center gap-4">
            <button onClick={clearSelectedPlan} className="text-gray-400 hover:text-white transition-colors flex items-center gap-1.5 text-sm font-medium">
              <ArrowLeft size={16} /> Back to Plans
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column (60% equivalent ~ 7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <PlanHeroCard 
                plan={plan} 
                operationName={activeOp?.name}
                onPause={() => setIsPauseModalOpen(true)}
                onResume={handleResume}
                onEditDates={() => setIsEditModalOpen(true)}
                onEditPlan={() => setIsEditPlanModalOpen(true)}
                onComplete={handleComplete}
                onDelete={() => setIsDeleteModalOpen(true)}
                onRestart={() => handleRestart(plan.id)}
              />
              
              <ConstraintTokens plan={plan} />
              <PlanTimeline plan={plan} pauses={pauses} />
              <HeatmapCalendar plan={plan} activity={activity} />
            </div>

            {/* Right Column (40% equivalent ~ 5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <StatsCards stats={stats} plan={plan} />
              <StreakWidget stats={stats} />
              <WeeklyBarChart activity={activity} plan={plan} />
              <DailyAreaChart activity={activity} />
            </div>
          </div>
        </div>
      ) : (
        <PlanList 
          plans={plans}
          onSelect={selectPlan}
          onCreate={() => setIsCreateModalOpen(true)}
          operationName={activeOp?.name}
        />
      )}

      {/* Modals */}
      <CreatePlanModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        onSubmit={handleCreatePlan}
        operationName={activeOp?.name}
      />

      <EditDatesModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        onSubmit={handleEditDates}
        plan={plan}
      />

      <EditPlanModal 
        isOpen={isEditPlanModalOpen} 
        onClose={() => setIsEditPlanModalOpen(false)} 
        onSubmit={handleEditPlanDetails}
        plan={plan}
      />

      <PauseConfirmModal 
        isOpen={isPauseModalOpen} 
        onClose={() => setIsPauseModalOpen(false)} 
        onConfirm={handlePause}
        plan={plan}
      />

      <DeletePlanModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        plan={plan}
      />
    </div>
  );
}

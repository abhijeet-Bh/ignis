import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import useJobStore from '../store/useJobStore';
import useOperationStore from '../store/useOperationStore';
import useSettingsStore from '../store/useSettingsStore';
import useDSAStore from '../store/useDSAStore';
import { StatusDonut, ApplicationFunnel, ApplicationsTimelineChart, LearningTimelineChart, LearningTypeDonutChart } from '../components/charts/DashboardCharts';
import { Briefcase, Send, Users, Award, Target, CalendarDays, LineChart as LineChartIcon, UserPlus, FileText, BookOpen, PieChart as PieChartIcon } from 'lucide-react';

export default function Dashboard() {
  const { stats, fetchStats, jobs, fetchJobs, isLoading } = useJobStore();
  const { stats: dsaStats, fetchStats: fetchDSAStats } = useDSAStore();
  const { operations, activeOperationId } = useOperationStore();
  const { settings } = useSettingsStore();

  const activeOp = operations.find(o => o.id === activeOperationId);

  useEffect(() => {
    if (settings?.enable_global_tracker) {
      fetchStats();
      fetchJobs();
      fetchDSAStats();
    } else if (activeOperationId) {
      fetchStats(activeOperationId);
      fetchJobs(activeOperationId);
      fetchDSAStats(activeOperationId);
    }
  }, [fetchStats, fetchJobs, fetchDSAStats, activeOperationId, settings?.enable_global_tracker]);

  const StatCard = ({ title, value, icon: Icon, color, delay }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-panel p-6 flex items-center gap-4"
    >
      <div className={`w-12 h-12 rounded-xl bg-${color}/10 text-${color} flex items-center justify-center`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-gray-400 text-sm">{title}</p>
        <h3 className="text-3xl font-heading font-bold text-white">{value || 0}</h3>
      </div>
    </motion.div>
  );

  const getCount = (status) => {
    if (!stats || !stats.byStatus) return 0;
    const found = stats.byStatus.find(s => s.status === status);
    return found ? found.count : 0;
  };

  const totalApplications = stats ? stats.total : 0;
  const activeInterviews = getCount('Interview');
  const offers = getCount('Offer') + getCount('Accepted');
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const isCurrentMonth = (dateStr) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  };

  const thisMonthLearningTotal = dsaStats?.learningTimeline?.filter(d => isCurrentMonth(d.date)).reduce((sum, item) => sum + item.count, 0) || 0;
  const thisMonthAppsTotal = stats?.applicationsTimeline?.filter(d => isCurrentMonth(d.date)).reduce((sum, item) => sum + item.count, 0) || 0;
  const nonWishlist = totalApplications - getCount('Wishlist');

  // Days left calculation
  const getDaysLeft = () => {
    if (!activeOp?.target_date) return null;
    const target = new Date(activeOp.target_date);
    const now = new Date();
    const diffTime = target - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysLeft = getDaysLeft();

  // Referral vs Normal
  const getReferralCount = (type) => {
    if (!stats || !stats.referralStats) return 0;
    const found = stats.referralStats.find(s => s.application_type === type);
    return found ? found.count : 0;
  };

  const normalCount = getReferralCount('Normal');
  const referralCount = getReferralCount('Referral');
  const referralPercentage = totalApplications > 0 ? Math.round((referralCount / totalApplications) * 100) : 0;
  const successRate = totalApplications > 0 ? Math.round((offers / totalApplications) * 100) : 0;

  if (!activeOp && !settings?.enable_global_tracker) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
        <Target size={48} className="text-gray-600" />
        <h2 className="text-2xl font-bold text-white">No Active Operation</h2>
        <p className="text-gray-400">Select or create an operation from the sidebar.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="text-3xl font-heading font-bold text-white">{settings?.enable_global_tracker ? 'Global Tracker' : activeOp?.name}</h1>
            {!settings?.enable_global_tracker && activeOp && (
              <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded border ${
                  activeOp.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                  activeOp.status === 'Failed' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                  activeOp.status === 'Paused' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                  activeOp.status === 'Dropped' ? 'bg-gray-500/10 text-gray-400 border-gray-500/20' :
                  'bg-blue-500/10 text-blue-400 border-blue-500/20'
                }`}
              >
                {activeOp.status}
              </span>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-4 text-gray-400">
            {!settings?.enable_global_tracker && daysLeft !== null && (
              <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                <CalendarDays size={14} className={daysLeft < 7 ? 'text-red-400' : 'text-accent-blue'} />
                <span className={`font-medium ${daysLeft < 7 ? 'text-red-400' : 'text-white'}`}>
                  {daysLeft > 0 ? `${daysLeft} Days Left` : daysLeft === 0 ? 'Target Date is Today' : `${Math.abs(daysLeft)} Days Past Due`}
                </span>
              </div>
            )}
            {!settings?.enable_global_tracker && activeOp && (
              <span className="text-sm">Created {new Date(activeOp.created_at).toLocaleDateString()}</span>
            )}
          </div>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3 bg-white/5 p-2 pr-4 rounded-xl border border-white/5">
          <div className="text-right hidden sm:block">
            <h2 className="text-sm font-heading font-bold text-white">{settings?.name || 'Agent'}</h2>
            <p className="text-xs text-gray-400">{settings?.title || 'Software Engineer'}</p>
          </div>
          {settings?.profile_picture ? (
            <img src={`http://${window.location.hostname}:3001${settings.profile_picture}`} alt="Profile" className="w-10 h-10 rounded-lg object-cover shadow-lg border border-white/10" />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-accent-blue to-accent-purple flex items-center justify-center shadow-lg">
              <span className="font-bold text-white text-lg">{settings?.name ? settings.name.charAt(0).toUpperCase() : 'A'}</span>
            </div>
          )}
        </div>
      </header>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Tracked" value={totalApplications} icon={Briefcase} color="accent-blue" delay={0.1} />
        <StatCard title="Applications Sent" value={nonWishlist} icon={Send} color="accent-purple" delay={0.2} />
        <StatCard title="Active Interviews" value={activeInterviews} icon={Users} color="accent-amber" delay={0.3} />
        <StatCard title="Offers Received" value={offers} icon={Award} color="accent-emerald" delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Learning Timeline Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.40 }}
          className="glass-panel p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BookOpen className="text-emerald-400" />
              <h3 className="text-lg font-heading font-semibold text-white">Current Month's Learning</h3>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg shadow-sm">
              <BookOpen size={14} className="text-emerald-400" />
              <span className="text-sm font-bold text-emerald-400">{thisMonthLearningTotal}</span>
            </div>
          </div>
          <LearningTimelineChart data={dsaStats?.learningTimeline} />
        </motion.div>

        {/* Learning Donut Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.42 }}
          className="glass-panel p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <PieChartIcon className="text-emerald-400" />
            <h3 className="text-lg font-heading font-semibold text-white">Topic Breakdown</h3>
          </div>
          <LearningTypeDonutChart data={dsaStats?.typeBreakdown} />
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45 }}
          className="glass-panel p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <LineChartIcon className="text-accent-blue" />
              <h3 className="text-lg font-heading font-semibold text-white">Current Month's Applications</h3>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg shadow-sm">
              <Send size={14} className="text-accent-blue" />
              <span className="text-sm font-bold text-accent-blue">{thisMonthAppsTotal}</span>
            </div>
          </div>
          <ApplicationsTimelineChart data={stats?.applicationsTimeline} />
        </motion.div>

        {/* Breakdown Stats */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.48 }}
          className="glass-panel p-6 space-y-6 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-lg font-heading font-semibold text-white mb-6">Strategy Insights</h3>
            
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg"><FileText size={18} className="text-blue-400" /></div>
                  <div>
                    <p className="text-sm text-gray-400">Normal Apps</p>
                    <p className="text-xl font-bold text-white">{normalCount}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-lg"><UserPlus size={18} className="text-purple-400" /></div>
                  <div>
                    <p className="text-sm text-gray-400">Referrals</p>
                    <p className="text-xl font-bold text-white">{referralCount}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-purple-400">{referralPercentage}%</p>
                  <p className="text-xs text-gray-500">of total</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/5 text-center">
            <p className="text-gray-400 text-sm mb-1">Overall Success Rate</p>
            <p className="text-3xl font-heading font-bold text-emerald-400">{successRate}%</p>
            <p className="text-xs text-gray-500 mt-1">Offers / Total Applications</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Funnel Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-panel p-6 lg:col-span-2"
        >
          <h3 className="text-lg font-heading font-semibold text-white mb-6">Application Funnel</h3>
          <ApplicationFunnel data={stats?.byStatus} />
        </motion.div>

        {/* Status Donut */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="glass-panel p-6"
        >
          <h3 className="text-lg font-heading font-semibold text-white mb-6">Status Breakdown</h3>
          <StatusDonut data={stats?.byStatus} />
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="glass-panel p-6"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-heading font-semibold text-white">Recent Activity</h3>
          <Link to="/jobs" className="text-sm text-accent-blue hover:text-white transition-colors">View All Tracker</Link>
        </div>
        
        <div className="space-y-4">
          {jobs.slice(0, 5).map(job => (
            <div key={job.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
              <div className="flex items-center gap-4">
                {job.company_logo ? (
                  <img src={`http://${window.location.hostname}:3001${job.company_logo}`} alt="Logo" className="w-10 h-10 rounded-lg object-cover shadow-sm bg-white/5 border border-white/10" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center text-white font-bold">
                    {job.company.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h4 className="text-white font-medium">{job.role}</h4>
                  <p className="text-gray-400 text-sm">{job.company}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2.5 py-1 rounded bg-white/10 text-xs font-medium text-gray-300">
                  {job.status}
                </span>
                <p className="text-xs text-gray-500 mt-1">
                  Updated {new Date(job.updated_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
          {jobs.length === 0 && !isLoading && (
            <p className="text-gray-500 text-center py-4">No activity in this operation yet.</p>
          )}
        </div>
      </motion.div>

    </motion.div>
  );
}

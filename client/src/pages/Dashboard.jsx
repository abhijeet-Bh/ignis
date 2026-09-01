import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import useJobStore from '../store/useJobStore';
import { StatusDonut, ApplicationFunnel } from '../components/charts/DashboardCharts';
import { Briefcase, Send, Users, Award, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { stats, fetchStats, jobs, fetchJobs, isLoading } = useJobStore();

  useEffect(() => {
    fetchStats();
    fetchJobs(); // Fetch recent jobs for activity feed
  }, [fetchStats, fetchJobs]);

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
  
  // Calculate response rate (anything past 'Applied' / Total non-wishlist)
  const nonWishlist = totalApplications - getCount('Wishlist');
  const responded = nonWishlist - getCount('Applied');
  const responseRate = nonWishlist > 0 ? Math.round((responded / nonWishlist) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <header className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Overview of your Operation Dualis mission progress.</p>
      </header>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Tracked" value={totalApplications} icon={Briefcase} color="accent-blue" delay={0.1} />
        <StatCard title="Applications Sent" value={nonWishlist} icon={Send} color="accent-purple" delay={0.2} />
        <StatCard title="Active Interviews" value={activeInterviews} icon={Users} color="accent-amber" delay={0.3} />
        <StatCard title="Offers Received" value={offers} icon={Award} color="accent-emerald" delay={0.4} />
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
          <Link to="/jobs" className="text-sm text-accent-blue hover:text-white transition-colors">View All</Link>
        </div>
        
        <div className="space-y-4">
          {jobs.slice(0, 5).map(job => (
            <div key={job.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center text-white font-bold">
                  {job.company.charAt(0).toUpperCase()}
                </div>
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
            <p className="text-gray-500 text-center py-4">No recent activity.</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, BarChart2, BookOpen, Layers, Code, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Job Tracker', path: '/jobs', icon: Briefcase },
  // Placeholders for future phases
  { name: 'DSA Log', path: '/dsa', icon: Code, comingSoon: true },
  { name: 'System Design', path: '/system-design', icon: Layers, comingSoon: true },
  { name: 'Learning Log', path: '/learning', icon: BookOpen, comingSoon: true },
  { name: 'Analytics', path: '/analytics', icon: BarChart2, comingSoon: true }
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-64 border-r border-white/5 bg-base/50 backdrop-blur-xl h-screen flex flex-col pt-6 pb-6 px-4 sticky top-0">
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-accent-blue to-accent-purple flex items-center justify-center">
          <span className="font-bold text-white text-lg">D</span>
        </div>
        <h1 className="text-xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          Operation Dualis
        </h1>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          
          return item.comingSoon ? (
            <div key={item.name} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 opacity-60 cursor-not-allowed">
              <item.icon size={20} />
              <span className="font-medium text-sm">{item.name}</span>
              <span className="ml-auto text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/5 text-gray-400">Soon</span>
            </div>
          ) : (
            <Link key={item.name} to={item.path} className="relative block">
              {isActive && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute inset-0 bg-white/5 border border-white/10 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isActive ? 'text-accent-blue' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}>
                <item.icon size={20} />
                <span className="font-medium text-sm">{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>
      
      <div className="mt-auto pt-4 border-t border-white/5">
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-gray-200 hover:bg-white/5 w-full transition-colors">
          <Settings size={20} />
          <span className="font-medium text-sm">Settings</span>
        </button>
      </div>
    </aside>
  );
}

import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, BarChart2, BookOpen, Layers, Code, Settings, ChevronDown, Rocket } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import useSettingsStore from '../../store/useSettingsStore';
import useOperationStore from '../../store/useOperationStore';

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
  const { settings } = useSettingsStore();
  const { operations, activeOperationId, setActiveOperation } = useOperationStore();
  const isSettingsActive = location.pathname === '/settings';
  
  const [isOpMenuOpen, setIsOpMenuOpen] = useState(false);
  const activeOp = operations.find(o => o.id === activeOperationId);

  return (
    <aside className="w-64 border-r border-white/5 bg-base/50 backdrop-blur-xl h-screen flex flex-col pt-6 pb-6 px-4 sticky top-0 z-40">
      
      {/* Brand */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
          <Rocket className="text-white w-4 h-4" />
        </div>
        <h1 className="text-xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          Ignis
        </h1>
      </div>

      {/* User & Operation Selector */}
      <div className="mb-8">
        <div className="flex items-center gap-3 px-2 mb-4">
          {settings?.profile_picture ? (
            <img src={`http://localhost:3001${settings.profile_picture}`} alt="Profile" className="w-10 h-10 rounded-xl object-cover shadow-lg border border-white/10" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent-blue to-accent-purple flex items-center justify-center shadow-lg">
              <span className="font-bold text-white text-lg">{settings?.name ? settings.name.charAt(0).toUpperCase() : 'A'}</span>
            </div>
          )}
          <div className="overflow-hidden flex-1">
            <h1 className="text-sm font-heading font-bold text-white truncate">{settings?.name || 'Agent'}</h1>
            <p className="text-xs text-gray-400 truncate">{settings?.title || 'Software Engineer'}</p>
          </div>
        </div>

        {/* Operation Dropdown */}
        <div className="relative px-2">
          <button 
            onClick={() => setIsOpMenuOpen(!isOpMenuOpen)}
            className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors"
          >
            <div className="overflow-hidden flex-1 text-left">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-0.5">Active Operation</p>
              <p className="text-sm text-white font-medium truncate">{activeOp?.name || 'None'}</p>
            </div>
            <ChevronDown size={16} className={`text-gray-400 transition-transform ${isOpMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isOpMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute left-2 right-2 top-full mt-2 bg-surface border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
              >
                <div className="max-h-48 overflow-y-auto custom-scrollbar">
                  {operations.map(op => (
                    <button
                      key={op.id}
                      onClick={() => { setActiveOperation(op.id); setIsOpMenuOpen(false); }}
                      className={`w-full text-left px-4 py-3 text-sm transition-colors ${op.id === activeOperationId ? 'bg-accent-blue/10 text-accent-blue' : 'text-gray-300 hover:bg-white/5'}`}
                    >
                      {op.name}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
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
        <Link to="/settings" className="relative block">
          {isSettingsActive && (
            <motion.div
              layoutId="activeNavIndicator"
              className="absolute inset-0 bg-white/5 border border-white/10 rounded-xl"
              initial={false}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          )}
          <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isSettingsActive ? 'text-accent-blue' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}>
            <Settings size={20} />
            <span className="font-medium text-sm">Settings</span>
          </div>
        </Link>
      </div>
    </aside>
  );
}

import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, BarChart2, BookOpen, Layers, Code, Settings, ChevronDown, Rocket, Target, ScanSearch, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import useSettingsStore from '../../store/useSettingsStore';
import useOperationStore from '../../store/useOperationStore';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Job Tracker', path: '/jobs', icon: Briefcase },
  { name: 'ATS Scanner', path: '/ats', icon: ScanSearch },
  { name: 'Preparation Logs', path: '/dsa', icon: Code },
  { name: 'Study Plan', path: '/study-plan', icon: Target },
  { name: 'Analytics', path: '/analytics', icon: BarChart2 }
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const { settings } = useSettingsStore();
  const { operations, activeOperationId, setActiveOperation } = useOperationStore();
  const isSettingsActive = location.pathname === '/settings';
  
  const [isOpMenuOpen, setIsOpMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const activeOp = operations.find(o => o.id === activeOperationId);

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <aside 
        className={`fixed md:sticky top-0 left-0 z-50 h-screen ${isCollapsed ? 'md:w-20' : 'md:w-64'} w-64 border-r border-white/5 bg-base/95 backdrop-blur-xl flex flex-col pt-6 pb-6 px-4 transition-[width,transform] duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        
        {/* Toggle Button for Desktop */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex absolute -right-3 top-10 w-6 h-6 bg-surface border border-white/10 rounded-full items-center justify-center text-gray-400 hover:text-white z-50 hover:scale-110 transition-transform shadow-lg"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Brand */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} mb-8 transition-all overflow-hidden`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20 shrink-0">
            <Rocket className="text-white w-4 h-4" />
          </div>
          {!isCollapsed && (
            <h1 className="text-2xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">
              IGNIS
            </h1>
          )}
        </div>

        {/* Operation Selector */}
        {!isCollapsed ? (
          <div className="mb-8">
            <div className="relative">
              <button 
                onClick={() => setIsOpMenuOpen(!isOpMenuOpen)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors"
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
        ) : (
          <div className="mb-8 flex justify-center cursor-pointer" onClick={() => setIsCollapsed(false)} title="Click to expand and change operation">
             <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-accent-blue font-bold text-sm shrink-0">
               {activeOp?.name ? activeOp.name.charAt(0).toUpperCase() : '-'}
             </div>
          </div>
        )}

        <nav className="flex-1 space-y-2 overflow-y-auto custom-scrollbar overflow-x-hidden">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            
            return item.comingSoon ? (
              <div key={item.name} className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-xl text-gray-500 opacity-60 cursor-not-allowed`} title={isCollapsed ? item.name + ' (Soon)' : ''}>
                <item.icon size={20} className="shrink-0" />
                {!isCollapsed && (
                  <>
                    <span className="font-medium text-sm whitespace-nowrap">{item.name}</span>
                    <span className="ml-auto text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/5 text-gray-400">Soon</span>
                  </>
                )}
              </div>
            ) : (
              <Link key={item.name} to={item.path} className="relative block" onClick={() => onClose && onClose()} title={isCollapsed ? item.name : ''}>
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute inset-0 bg-white/5 border border-white/10 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <div className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-xl transition-colors ${isActive ? 'text-accent-blue' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}>
                  <item.icon size={20} className="shrink-0" />
                  {!isCollapsed && <span className="font-medium text-sm whitespace-nowrap">{item.name}</span>}
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="mt-auto pt-4 border-t border-white/5 overflow-hidden">
          <Link to="/settings" className="relative block" onClick={() => onClose && onClose()} title={isCollapsed ? 'Settings' : ''}>
            {isSettingsActive && (
              <motion.div
                layoutId="activeNavIndicator"
                className="absolute inset-0 bg-white/5 border border-white/10 rounded-xl"
                initial={false}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <div className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-xl transition-colors ${isSettingsActive ? 'text-accent-blue' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}>
              <Settings size={20} className="shrink-0" />
              {!isCollapsed && <span className="font-medium text-sm whitespace-nowrap">Settings</span>}
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}

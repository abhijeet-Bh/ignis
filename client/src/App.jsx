import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard';
import JobTracker from './pages/JobTracker';
import Settings from './pages/Settings';
import DSALog from './pages/DSALog';

function App() {
  const location = useLocation();

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="jobs" element={<JobTracker />} />
            <Route path="dsa" element={<DSALog />} />
            <Route path="settings" element={<Settings />} />
            {/* Fallback for other routes */}
            <Route path="*" element={<Dashboard />} />
          </Route>
        </Routes>
      </AnimatePresence>
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1F2937',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)'
          }
        }} 
      />
    </>
  );
}

export default App;

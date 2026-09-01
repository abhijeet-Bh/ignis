import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import useSettingsStore from '../../store/useSettingsStore';
import useOperationStore from '../../store/useOperationStore';
import Sidebar from './Sidebar';
import OnboardingFlow from '../onboarding/OnboardingFlow';

export default function AppShell() {
  const { settings, fetchSettings, isLoading: loadingSettings } = useSettingsStore();
  const { fetchOperations } = useOperationStore();

  useEffect(() => {
    fetchSettings();
    fetchOperations();
  }, [fetchSettings, fetchOperations]);

  if (loadingSettings) {
    return <div className="min-h-screen bg-base flex items-center justify-center text-white">Loading...</div>;
  }

  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-base text-gray-100">
      {settings && settings.onboarding_completed === 0 && <OnboardingFlow />}
      
      <Sidebar />
      <main className="flex-1 overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-8 h-full">
          <AnimatePresence mode="wait">
            <div key={location.pathname} className="h-full">
              <Outlet />
            </div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import useSettingsStore from '../../store/useSettingsStore';
import Sidebar from './Sidebar';

export default function AppShell() {
  const { fetchSettings } = useSettingsStore();

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <div className="flex min-h-screen bg-base text-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8 h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

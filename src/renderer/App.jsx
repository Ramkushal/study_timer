import { useState, useEffect } from 'react';
import { useSubjectStore } from './store/useSubjectStore';
import { useTimerStore } from './store/useTimerStore';
import { LayoutDashboard, BookOpen, Timer, BarChart3 } from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import TimerPage from './pages/TimerPage';
import Analytics from './pages/Analytics';
import Tasks from './pages/Tasks';
import { CheckSquare } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const fetchSubjects = useSubjectStore(state => state.fetchSubjects);
  const restoreActiveSession = useTimerStore(state => state.restoreActiveSession);
  const isRunning = useTimerStore(state => state.isRunning);

  useEffect(() => {
    fetchSubjects();
    restoreActiveSession();
  }, [fetchSubjects, restoreActiveSession]);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'timer', label: 'Timer', icon: Timer },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 }
  ];

  return (
    <div className="flex h-screen bg-white text-green-950 overflow-hidden">
      {/* Sidebar - Hidden on small screens */}
      <aside className="hidden md:flex w-64 border-r border-green-100 bg-white/60 flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-green-900 flex items-center gap-2">
            <Timer className="text-emerald-600" />
            StudyTimer
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                  ? 'bg-emerald-600 shadow-lg shadow-emerald-900/20 text-white'
                  : 'text-green-600 hover:text-green-800 hover:bg-green-100'
                  }`}
              >
                <Icon size={20} className={isActive ? "text-emerald-50" : ""} />
                <span className="font-medium">{tab.label}</span>
                {tab.id === 'timer' && isRunning && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 relative pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto h-full">
          {activeTab === 'dashboard' && <Dashboard onNavigate={setActiveTab} />}
          {activeTab === 'subjects' && <Subjects />}
          {activeTab === 'timer' && <TimerPage />}
          {activeTab === 'tasks' && <Tasks />}
          {activeTab === 'analytics' && <Analytics />}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-green-100 flex justify-around p-2 z-50 px-4">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all relative ${isActive
                ? 'text-emerald-600'
                : 'text-green-600 hover:bg-green-50'
                }`}
            >
              <Icon size={24} className={isActive ? "text-emerald-600" : ""} />
              <span className="text-[10px] font-medium">{tab.label}</span>
              {tab.id === 'timer' && isRunning && (
                <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;

import { useEffect, useState } from 'react';
import { useSubjectStore } from '../store/useSubjectStore';
import { useTimerStore } from '../store/useTimerStore';
import { Play, Square, Loader2 } from 'lucide-react';

const formatTime = (totalSeconds) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export default function TimerPage() {
  const subjects = useSubjectStore(state => state.subjects);
  const { activeSubject, isRunning, elapsedTime, startTimer, stopTimer, tick } = useTimerStore();
  const [selectedSubjectId, setSelectedSubjectId] = useState('');

  // Setup interval to tick the UI when running
  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, tick]);

  const activeSubData = subjects.find(s => s.id === activeSubject);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in fade-in zoom-in-95 duration-500">

      {!isRunning ? (
        <div className="w-full max-w-md bg-white border border-green-100 p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-bold mb-6 text-center text-green-900">Start a new session</h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-green-600 mb-2">Select Subject</label>
              <select
                className="w-full bg-white border border-green-100 rounded-xl p-3 text-green-800 focus:ring-2 focus:ring-blue-500 focus:outline-none appearance-none"
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
              >
                <option value="" disabled>-- Choose a subject --</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                if (selectedSubjectId) startTimer(Number(selectedSubjectId));
              }}
              disabled={!selectedSubjectId}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-teal-600 disabled:from-slate-800 disabled:to-slate-800 disabled:text-green-500 text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
            >
              <Play fill="currentColor" />
              START STUDYING
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center w-full max-w-2xl relative">

          {/* Active Subject Info */}
          <div className="mb-8 inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white border border-green-100 shadow-xl shadow-slate-950/50">
            <span className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: activeSubData?.color || '#3b82f6' }} />
            <span className="text-xl font-medium text-green-800">{activeSubData?.name || 'Unknown'}</span>
          </div>

          {/* Huge Timer Display */}
          <div className="font-mono text-8xl md:text-9xl font-bold tracking-tighter mb-12 text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 drop-shadow-2xl">
            {formatTime(elapsedTime)}
          </div>

          {/* Stop Button */}
          <button
            onClick={stopTimer}
            className="mx-auto bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 p-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all hover:shadow-lg hover:shadow-red-500/20 active:scale-95 group"
          >
            <Square className="group-hover:fill-red-500 transition-colors" />
            <span className="text-xl tracking-widest">STOP TIMER</span>
          </button>
        </div>
      )}
    </div>
  );
}

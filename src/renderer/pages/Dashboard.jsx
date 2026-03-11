import { useEffect, useState } from 'react';
import { useSubjectStore } from '../store/useSubjectStore';
import { useTimerStore } from '../store/useTimerStore';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Play, Square, TrendingUp, Clock, Target } from 'lucide-react';

export default function Dashboard({ onNavigate }) {
    const subjects = useSubjectStore(state => state.subjects);
    const { isRunning, elapsedTime, activeSubject, startTimer, stopTimer } = useTimerStore();

    const [dailyData, setDailyData] = useState([]);
    const [totalToday, setTotalToday] = useState(0);

    useEffect(() => {
        const fetchToday = async () => {
            const today = new Date().toISOString().split('T')[0];
            const data = await window.electron.ipcRenderer.invoke('get-daily-analytics', { dateStr: today });

            let sum = 0;
            const chartData = data.map(d => {
                sum += d.total_duration;
                const sub = subjects.find(s => s.id === d.subject_id);
                return {
                    name: sub?.name || 'Unknown',
                    value: Math.round(d.total_duration / 60), // In minutes
                    color: sub?.color || '#cccccc'
                };
            });

            setDailyData(chartData);
            setTotalToday(sum);
        };

        if (subjects.length > 0) {
            fetchToday();
        }
    }, [subjects, isRunning]); // Re-fetch when timer stops (isRunning changes)

    const formatHours = (seconds) => {
        return (seconds / 3600).toFixed(1);
    };

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-green-900">Welcome Back</h2>
                    <p className="text-green-600 mt-1">Here's your study overview for today.</p>
                </div>
            </header>

            {/* Top Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-green-100 p-6 rounded-2xl flex items-center gap-4">
                    <div className="p-4 bg-emerald-500/10 text-emerald-600 rounded-xl">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-green-600 text-sm font-medium">Today's Focus</p>
                        <p className="text-3xl font-bold text-green-900">{formatHours(totalToday)} <span className="text-lg text-green-500 font-normal">hrs</span></p>
                    </div>
                </div>

                <div className="bg-white border border-green-100 p-6 rounded-2xl flex items-center gap-4">
                    <div className="p-4 bg-teal-500/10 text-teal-600 rounded-xl">
                        <Target size={24} />
                    </div>
                    <div>
                        <p className="text-green-600 text-sm font-medium">Top Subject</p>
                        <p className="text-xl font-bold text-green-900 truncate max-w-[120px] sm:max-w-xs">
                            {dailyData.length > 0 ? [...dailyData].sort((a, b) => b.value - a.value)[0].name : 'None'}
                        </p>
                    </div>
                </div>

                <div
                    onClick={() => onNavigate('timer')}
                    className="bg-emerald-600 hover:bg-emerald-500 transition-colors cursor-pointer p-6 rounded-2xl flex items-center gap-4 shadow-lg shadow-emerald-900/20 group"
                >
                    <div className="p-4 bg-white/10 text-white rounded-xl group-hover:scale-110 transition-transform">
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-emerald-100 text-sm font-medium">Current Status</p>
                        <p className="text-xl font-bold text-white">
                            {isRunning ? 'Timer Running' : 'Start Session'}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Quick Start List */}
                <section className="bg-white border border-green-100 rounded-3xl p-6">
                    <h3 className="text-lg font-semibold mb-4 text-green-800">Quick Start</h3>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {subjects.map(sub => (
                            <div
                                key={sub.id}
                                className="flex items-center justify-between p-4 rounded-xl border border-green-100 hover:border-green-300 hover:bg-green-50/50 transition flex-shrink-0"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)]" style={{ backgroundColor: sub.color, boxShadow: `0 0 10px ${sub.color}80` }} />
                                    <span className="font-medium text-green-800">{sub.name}</span>
                                </div>
                                {isRunning && activeSubject === sub.id ? (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            stopTimer();
                                        }}
                                        className="w-10 h-10 rounded-full bg-red-100 hover:bg-red-500 hover:text-white flex items-center justify-center text-red-500 transition-colors group"
                                        title="Stop Timer"
                                    >
                                        <Square fill="currentColor" size={16} className="group-hover:fill-white" />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => {
                                            startTimer(sub.id);
                                            onNavigate('timer');
                                        }}
                                        disabled={isRunning}
                                        className="w-10 h-10 rounded-full bg-green-100 hover:bg-emerald-600 hover:text-white flex items-center justify-center text-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        title="Start Timer"
                                    >
                                        <Play fill="currentColor" size={16} className="ml-1" />
                                    </button>
                                )}
                            </div>
                        ))}
                        {subjects.length === 0 && (
                            <div className="text-center text-green-500 py-8">
                                No subjects yet. Add one in the Subjects tab!
                            </div>
                        )}
                    </div>
                </section>

                {/* Daily Distribution Pie */}
                <section className="bg-white border border-green-100 rounded-3xl p-6 flex flex-col">
                    <h3 className="text-lg font-semibold mb-2 text-green-800">Today's Distribution</h3>
                    <div className="flex-1 min-h-[250px]">
                        {dailyData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={dailyData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {dailyData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#dcfce7', borderRadius: '0.75rem', color: '#064e3b' }}
                                        itemStyle={{ color: '#064e3b' }}
                                        formatter={(val) => [`${val} mins`, 'Time']}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-green-600 text-sm">
                                No study data for today yet.
                            </div>
                        )}
                    </div>
                    {/* Legend */}
                    <div className="flex flex-wrap gap-4 justify-center mt-2">
                        {dailyData.map((d, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm text-green-600">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                                {d.name}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

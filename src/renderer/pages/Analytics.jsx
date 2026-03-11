import { useState, useEffect } from 'react';
import { useSubjectStore } from '../store/useSubjectStore';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    ComposedChart, Line, Cell
} from 'recharts';

export default function Analytics() {
    const [activeTab, setActiveTab] = useState('daily');
    const subjects = useSubjectStore(state => state.subjects);

    const [chartData, setChartData] = useState([]);
    const [priorityData, setPriorityData] = useState([]);

    useEffect(() => {
        fetchData(activeTab);
    }, [activeTab, subjects]);

    const fetchData = async (period) => {
        let data = [];

        if (period === 'daily') {
            const today = new Date().toISOString().split('T')[0];
            data = await window.electron.ipcRenderer.invoke('get-daily-analytics', { dateStr: today });
            formatData(data);
        } else if (period === 'weekly') {
            const now = new Date();
            const end = now.toISOString().split('T')[0];
            const start = new Date(now.setDate(now.getDate() - 6)).toISOString().split('T')[0];
            data = await window.electron.ipcRenderer.invoke('get-weekly-analytics', { startWeek: start, endWeek: end });

            // Map raw date-based data into 7 days array
            const last7Days = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                last7Days.push(d.toISOString().split('T')[0]);
            }

            const formatted = last7Days.map(dateStr => {
                const found = data.find(item => item.date === dateStr);
                const durationMins = found ? Math.round(found.total_duration / 60) : 0;
                // Format display as "Mon", "Tue", etc
                const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
                return {
                    name: dayName,
                    duration: durationMins,
                    color: '#059669', // Emerald 600
                    priority: 0 // Weekly bar chart doesn't need priority calculation
                };
            });
            setChartData(formatted);
            setPriorityData([]); // Don't show priority for weekly view
            return; // Skip standard formatting
        } else if (period === 'monthly') {
            const now = new Date();
            const end = now.toISOString().split('T')[0];
            const start = new Date(now.setDate(now.getDate() - 29)).toISOString().split('T')[0]; // Last 30 days
            data = await window.electron.ipcRenderer.invoke('get-monthly-analytics', { startMonth: start, endMonth: end });

            // Map raw date-based data into 30 days array
            const last30Days = [];
            for (let i = 29; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                last30Days.push(d.toISOString().split('T')[0]);
            }

            const formatted = last30Days.map(dateStr => {
                const found = data.find(item => item.date === dateStr);
                const durationMins = found ? Math.round(found.total_duration / 60) : 0;
                // Format display as "MM/DD"
                const dayName = new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                return {
                    name: dayName,
                    duration: durationMins,
                    color: '#059669', // Emerald 600
                    priority: 0
                };
            });
            setChartData(formatted);
            setPriorityData([]); // Don't show priority for monthly view
            return; // Skip standard formatting
        }
    };

    const formatData = (rawData) => {
        let sum = 0;
        const formatted = rawData.map(d => {
            sum += d.total_duration;
            const sub = subjects.find(s => s.id === d.subject_id);
            return {
                subject_id: d.subject_id,
                name: sub?.name || 'Unknown',
                duration: Math.round(d.total_duration / 60), // Convert to minutes
                color: sub?.color || '#333'
            };
        });

        setChartData(formatted);

        // Calculate priority
        if (sum > 0) {
            const priorities = formatted.map(d => ({
                ...d,
                priority: ((d.duration * 60 / sum) * 100).toFixed(1)
            })).sort((a, b) => b.priority - a.priority);
            setPriorityData(priorities);
        } else {
            setPriorityData([]);
        }
    };

    return (
        <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
            <header className="flex flex-col gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-green-900">Analytics</h2>
                    <p className="text-green-600 mt-2">Deep dive into your study metrics and productivity.</p>
                </div>

                <div className="flex flex-wrap gap-2 bg-white border border-green-100 p-1 w-fit max-w-full rounded-xl">
                    {['daily', 'weekly', 'monthly'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors capitalize whitespace-nowrap ${activeTab === tab
                                ? 'bg-indigo-600 text-white shadow-lg'
                                : 'text-green-600 hover:text-green-800 hover:bg-green-100'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </header >

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main Chart */}
                <section className={`bg-white border border-green-100 rounded-3xl p-6 min-h-[400px] flex flex-col ${(activeTab === 'weekly' || activeTab === 'monthly') ? 'col-span-1 lg:col-span-3' : 'col-span-1 lg:col-span-2'}`}>
                    <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-green-800">
                        {activeTab === 'weekly' ? 'Last 7 Days Activity' : activeTab === 'monthly' ? 'Last 30 Days Activity' : 'Study Time Distribution'}
                    </h3>
                    <div className="flex-1">
                        {chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8' }} />
                                    <YAxis stroke="#64748b" tick={{ fill: '#94a3b8' }} />
                                    <Tooltip
                                        cursor={{ fill: '#f0fdf4' }}
                                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#dcfce7', borderRadius: '0.75rem', color: '#064e3b' }}
                                        formatter={(val) => [`${val} mins`, 'Time']}
                                    />
                                    <Bar dataKey="duration" radius={[6, 6, 0, 0]}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-green-500">
                                Not enough data for this period.
                            </div>
                        )}
                    </div>
                </section>

                {/* Priority Sidebar */}
                {(activeTab !== 'weekly' && activeTab !== 'monthly') && (
                    <section className="bg-white border border-green-100 rounded-3xl p-6">
                        <h3 className="text-xl font-semibold mb-6 text-green-800">Subject Priority</h3>

                        <div className="space-y-4">
                            {priorityData.length > 0 ? priorityData.map(item => (
                                <div key={item.subject_id} className="group relative">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-medium text-green-800">{item.name}</span>
                                        <span className="text-green-600 font-mono">{item.priority}%</span>
                                    </div>
                                    <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-green-100">
                                        <div
                                            className="h-full rounded-full transition-all duration-1000 ease-out"
                                            style={{
                                                width: `${item.priority}%`,
                                                backgroundColor: item.color,
                                                boxShadow: `0 0 10px ${item.color}80`
                                            }}
                                        />
                                    </div>
                                </div>
                            )) : (
                                <p className="text-sm text-green-500 text-center py-4">No data to calculate priorities.</p>
                            )}
                        </div>
                    </section>
                )}
            </div>

        </div >
    );
}

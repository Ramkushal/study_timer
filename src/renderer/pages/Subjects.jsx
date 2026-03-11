import { useState } from 'react';
import { useSubjectStore } from '../store/useSubjectStore';
import { Plus, Trash2, Tag, Book } from 'lucide-react';

const COLORS = [
    '#ef4444', '#f97316', '#f59e0b', '#84cc16',
    '#22c55e', '#06b6d4', '#3b82f6', '#6366f1',
    '#a855f7', '#ec4899'
];

export default function Subjects() {
    const subjects = useSubjectStore(state => state.subjects);
    const addSubject = useSubjectStore(state => state.addSubject);
    const deleteSubject = useSubjectStore(state => state.deleteSubject);

    const [newName, setNewName] = useState('');
    const [newColor, setNewColor] = useState(COLORS[6]); // Default blue

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newName.trim()) return;
        await addSubject(newName.trim(), newColor);
        setNewName('');
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header>
                <h2 className="text-3xl font-bold text-green-900">
                    Subjects
                </h2>
                <p className="text-green-600 mt-2">Manage your study topics and color coding.</p>
            </header>

            {/* Add New Subject */}
            <section className="bg-white border border-green-100 rounded-2xl p-6">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-green-800">
                    <Plus className="text-blue-500" size={20} />
                    Create New Subject
                </h3>
                <form onSubmit={handleAdd} className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                        <div className="flex-1 relative">
                            <Book className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500" size={18} />
                            <input
                                type="text"
                                placeholder="e.g., Data Structures, Machine Learning"
                                value={newName}
                                onChange={e => setNewName(e.target.value)}
                                className="w-full bg-white border border-green-100 rounded-xl py-3 pl-10 pr-4 text-green-800 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                autoFocus
                            />
                        </div>

                        <div className="flex overflow-x-auto items-center gap-2 bg-white px-4 py-2 rounded-xl border border-green-100 h-12 max-w-full custom-scrollbar">
                            <Tag size={16} className="text-green-500 flex-shrink-0" />
                            <div className="flex gap-2 ml-2 min-w-max">
                                {COLORS.map(c => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => setNewColor(c)}
                                        className={`w-6 h-6 rounded-full transition-transform hover:scale-110 flex-shrink-0 ${newColor === c ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950 scale-110' : ''}`}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={!newName.trim()}
                            className="w-full sm:w-auto bg-emerald-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-900/20 h-12 flex-shrink-0"
                        >
                            Add Subject
                        </button>
                    </div>
                </form>
            </section>

            {/* List Subjects */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjects.map(subject => (
                    <div
                        key={subject.id}
                        className="group bg-white border border-green-100 rounded-2xl p-5 hover:border-green-300 transition-colors flex flex-col justify-between"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="w-4 h-12 rounded-full"
                                style={{ backgroundColor: subject.color }}
                            />
                            <div className="flex-1">
                                <h4 className="font-semibold text-lg text-green-800">{subject.name}</h4>
                                <p className="text-sm text-green-500">Subject #{subject.id}</p>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={() => deleteSubject(subject.id)}
                                className="text-green-600 hover:text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                title="Archive subject"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {subjects.length === 0 && (
                    <div className="col-span-full py-12 text-center text-green-500 border-2 border-dashed border-green-100 rounded-2xl">
                        No subjects created yet. Add your first study topic to get started!
                    </div>
                )}
            </section>
        </div>
    );
}

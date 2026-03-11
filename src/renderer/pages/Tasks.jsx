import { useState, useEffect } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { Plus, Trash2, CheckCircle2, Circle, Edit2, X, Check } from 'lucide-react';

export default function Tasks() {
    const { tasks, fetchTasks, addTask, toggleTaskCompletion, deleteTask, updateTask } = useTaskStore();
    const [newTaskTitle, setNewTaskTitle] = useState('');

    // Editing state
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleAdd = (e) => {
        e.preventDefault();
        if (!newTaskTitle.trim()) return;
        addTask(newTaskTitle.trim());
        setNewTaskTitle('');
    };

    const startEdit = (task) => {
        setEditingId(task.id);
        setEditTitle(task.title);
    };

    const saveEdit = (id) => {
        if (editTitle.trim()) {
            updateTask(id, editTitle.trim());
        }
        setEditingId(null);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditTitle('');
    };

    const activeTasks = tasks.filter(t => !t.is_completed);
    const completedTasks = tasks.filter(t => t.is_completed);

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
            <header>
                <h2 className="text-3xl font-bold text-green-900">
                    Tasks
                </h2>
                <p className="text-green-600 mt-2">Manage your to-do lists and assignments.</p>
            </header>

            {/* Add New Task */}
            <section className="bg-white border border-green-100 rounded-2xl p-6">
                <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-4">
                    <input
                        type="text"
                        placeholder="What needs to be done?"
                        value={newTaskTitle}
                        onChange={e => setNewTaskTitle(e.target.value)}
                        className="flex-1 bg-white border border-green-100 rounded-xl py-4 px-5 text-green-800 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-lg w-full"
                        autoFocus
                    />
                    <button
                        type="submit"
                        disabled={!newTaskTitle.trim()}
                        className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-4 sm:py-0 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2"
                    >
                        <Plus size={20} />
                        Add
                    </button>
                </form>
            </section>

            {/* Tasks List */}
            <section className="space-y-6">
                {/* Active Tasks */}
                <div className="space-y-3">
                    {activeTasks.map(task => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            onToggle={() => toggleTaskCompletion(task.id, true)}
                            onDelete={() => deleteTask(task.id)}
                            isEditing={editingId === task.id}
                            editTitle={editTitle}
                            setEditTitle={setEditTitle}
                            onStartEdit={() => startEdit(task)}
                            onSaveEdit={() => saveEdit(task.id)}
                            onCancelEdit={cancelEdit}
                        />
                    ))}
                    {tasks.length > 0 && activeTasks.length === 0 && (
                        <p className="text-center text-green-500 py-4 italic">All caught up! 🎉</p>
                    )}
                </div>

                {/* Completed Tasks */}
                {completedTasks.length > 0 && (
                    <div className="pt-6 border-t border-green-100 space-y-3">
                        <h3 className="text-sm font-semibold text-green-500 uppercase tracking-wider mb-4">Completed</h3>
                        {completedTasks.map(task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                onToggle={() => toggleTaskCompletion(task.id, false)}
                                onDelete={() => deleteTask(task.id)}
                                isEditing={false} // don't allow editing completed tasks (or implement if desired)
                            />
                        ))}
                    </div>
                )}

                {tasks.length === 0 && (
                    <div className="py-16 text-center text-green-500 border-2 border-dashed border-green-100 rounded-2xl">
                        You have no tasks. Add one above to get started.
                    </div>
                )}
            </section>
        </div>
    );
}

// Sub-component for individual task
function TaskItem({
    task, onToggle, onDelete,
    isEditing, editTitle, setEditTitle, onStartEdit, onSaveEdit, onCancelEdit
}) {
    const isCompleted = Boolean(task.is_completed);

    return (
        <div className={`group flex items-center gap-4 bg-white border border-green-100 p-4 rounded-xl transition-all ${isCompleted ? 'opacity-60' : 'hover:border-green-300'}`}>

            <button
                onClick={onToggle}
                className={`flex-shrink-0 transition-colors ${isCompleted ? 'text-emerald-500' : 'text-green-500 hover:text-emerald-400'}`}
            >
                {isCompleted ? <CheckCircle2 size={24} /> : <Circle size={24} />}
            </button>

            <div className="flex-1">
                {isEditing ? (
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') onSaveEdit();
                                if (e.key === 'Escape') onCancelEdit();
                            }}
                            className="flex-1 bg-white border border-emerald-500/50 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-green-800"
                            autoFocus
                        />
                        <button onClick={onSaveEdit} className="p-1.5 text-emerald-500 hover:bg-emerald-500/10 rounded-md">
                            <Check size={18} />
                        </button>
                        <button onClick={onCancelEdit} className="p-1.5 text-green-600 hover:bg-green-100 rounded-md">
                            <X size={18} />
                        </button>
                    </div>
                ) : (
                    <span className={`text-lg transition-colors ${isCompleted ? 'text-green-500 line-through' : 'text-green-800'}`}>
                        {task.title}
                    </span>
                )}
            </div>

            {!isEditing && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!isCompleted && (
                        <button
                            onClick={onStartEdit}
                            className="p-2 text-green-500 hover:text-emerald-600 hover:bg-blue-400/10 rounded-lg transition-colors"
                            title="Edit Task"
                        >
                            <Edit2 size={18} />
                        </button>
                    )}
                    <button
                        onClick={onDelete}
                        className="p-2 text-green-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="Delete Task"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            )}
        </div>
    );
}

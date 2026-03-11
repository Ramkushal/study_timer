import { create } from 'zustand';

export const useTaskStore = create((set, get) => ({
    tasks: [],
    isLoading: false,

    fetchTasks: async () => {
        set({ isLoading: true });
        try {
            const data = await window.electron.ipcRenderer.invoke('get-tasks');
            set({ tasks: data || [], isLoading: false });
        } catch (error) {
            console.error('Failed to fetch tasks', error);
            set({ isLoading: false });
        }
    },

    addTask: async (title) => {
        try {
            const id = await window.electron.ipcRenderer.invoke('create-task', { title });
            set((state) => ({
                // New tasks go to the top
                tasks: [{ id, title, is_completed: 0, created_at: new Date().toISOString() }, ...state.tasks]
            }));
        } catch (error) {
            console.error('Failed to add task', error);
        }
    },

    updateTask: async (id, title) => {
        try {
            await window.electron.ipcRenderer.invoke('update-task', { id, title });
            set((state) => ({
                tasks: state.tasks.map(t => t.id === id ? { ...t, title } : t)
            }));
        } catch (error) {
            console.error('Failed to update task', error);
        }
    },

    toggleTaskCompletion: async (id, isCompleted) => {
        try {
            await window.electron.ipcRenderer.invoke('toggle-task-completion', { id, isCompleted });
            // Re-fetch to guarantee DB sorting order (completed go to bottom)
            const data = await window.electron.ipcRenderer.invoke('get-tasks');
            set({ tasks: data });
        } catch (error) {
            console.error('Failed to toggle task completion', error);
        }
    },

    deleteTask: async (id) => {
        try {
            await window.electron.ipcRenderer.invoke('delete-task', { id });
            set((state) => ({
                tasks: state.tasks.filter(t => t.id !== id)
            }));
        } catch (error) {
            console.error('Failed to delete task', error);
        }
    }
}));

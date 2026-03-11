import { create } from 'zustand';

export const useSubjectStore = create((set, get) => ({
    subjects: [],
    isLoading: false,

    fetchSubjects: async () => {
        set({ isLoading: true });
        try {
            const data = await window.electron.ipcRenderer.invoke('get-subjects');
            set({ subjects: data, isLoading: false });
        } catch (error) {
            console.error('Failed to fetch subjects', error);
            set({ isLoading: false });
        }
    },

    addSubject: async (name, color) => {
        try {
            const id = await window.electron.ipcRenderer.invoke('create-subject', { name, color });
            set((state) => ({
                subjects: [{ id, name, color, is_archived: 0 }, ...state.subjects]
            }));
        } catch (error) {
            console.error('Failed to add subject', error);
        }
    },

    updateSubject: async (id, name, color) => {
        try {
            await window.electron.ipcRenderer.invoke('update-subject', { id, name, color });
            set((state) => ({
                subjects: state.subjects.map(s => s.id === id ? { ...s, name, color } : s)
            }));
        } catch (error) {
            console.error('Failed to update subject', error);
        }
    },

    deleteSubject: async (id) => {
        try {
            await window.electron.ipcRenderer.invoke('delete-subject', { id });
            set((state) => ({
                subjects: state.subjects.filter(s => s.id !== id)
            }));
        } catch (error) {
            console.error('Failed to delete subject', error);
        }
    }
}));

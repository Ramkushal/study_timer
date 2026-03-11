import { create } from 'zustand';

export const useTimerStore = create((set, get) => ({
    activeSubject: null,
    startTime: null,
    isRunning: false,
    elapsedTime: 0, // In seconds

    // Start a new session
    startTimer: async (subjectId) => {
        const now = Date.now();
        set({ activeSubject: subjectId, startTime: now, isRunning: true, elapsedTime: 0 });
        // Persist to SQLite active_session for crash recovery
        await window.electron.ipcRenderer.invoke('set-active-session', { subjectId, startTime: now });
    },

    // Stop the current session
    stopTimer: async () => {
        const { activeSubject, startTime } = get();
        if (!activeSubject || !startTime) return;

        const endTime = Date.now();
        // Duration in seconds
        const duration = Math.floor((endTime - startTime) / 1000);
        const date = new Date(startTime).toISOString().split('T')[0];

        try {
            // Save full session
            await window.electron.ipcRenderer.invoke('save-session', {
                subjectId: activeSubject,
                startTime,
                endTime,
                duration,
                date
            });

            // Reset state
            set({ activeSubject: null, startTime: null, isRunning: false, elapsedTime: 0 });
        } catch (error) {
            console.error('Failed to save session', error);
        }
    },

    // Refresh active session from DB (on app startup)
    restoreActiveSession: async () => {
        try {
            const active = await window.electron.ipcRenderer.invoke('get-active-session');
            if (active) {
                const now = Date.now();
                const elapsed = Math.floor((now - active.start_time) / 1000);
                set({
                    activeSubject: active.subject_id,
                    startTime: active.start_time,
                    isRunning: true,
                    elapsedTime: elapsed
                });
            }
        } catch (error) {
            console.error('Failed to restore active session', error);
        }
    },

    // Tick function to update UI. Called via a setInterval in a component.
    tick: () => {
        const { startTime, isRunning } = get();
        if (isRunning && startTime) {
            set({ elapsedTime: Math.floor((Date.now() - startTime) / 1000) });
        }
    }
}));

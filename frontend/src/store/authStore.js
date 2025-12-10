import { create } from 'zustand';

const useAuthStore = create((set, get) => ({
    user: null,
    tokens: null,
    isAuthenticated: false,

    setAuth: (user, tokens) => {
        set({
            user,
            tokens,
            isAuthenticated: true,
        });
        // Persist to localStorage
        localStorage.setItem('auth-storage', JSON.stringify({ user, tokens, isAuthenticated: true }));
    },

    updateUser: (userData) => {
        set((state) => {
            const newUser = { ...state.user, ...userData };
            localStorage.setItem('auth-storage', JSON.stringify({
                user: newUser,
                tokens: state.tokens,
                isAuthenticated: state.isAuthenticated
            }));
            return { user: newUser };
        });
    },

    logout: () => {
        set({
            user: null,
            tokens: null,
            isAuthenticated: false,
        });
        localStorage.removeItem('auth-storage');
    },

    getAccessToken: () => {
        const state = get();
        return state.tokens?.access || null;
    },

    isTeacher: () => {
        const state = get();
        return state.user?.role === 'TEACHER';
    },

    isStudent: () => {
        const state = get();
        return state.user?.role === 'STUDENT';
    },

    // Initialize from localStorage
    init: () => {
        const stored = localStorage.getItem('auth-storage');
        if (stored) {
            try {
                const data = JSON.parse(stored);
                set(data);
            } catch (error) {
                console.error('Failed to parse stored auth data:', error);
                localStorage.removeItem('auth-storage');
            }
        }
    },
}));

// Initialize on load
useAuthStore.getState().init();

export default useAuthStore;

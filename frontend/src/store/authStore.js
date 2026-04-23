import { create } from 'zustand';

function getStoredUser() {
  try {
    const raw = localStorage.getItem('smartseason_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getStoredToken() {
  return localStorage.getItem('smartseason_token') || null;
}

const useAuthStore = create((set) => ({
  user: getStoredUser(),
  token: getStoredToken(),

  setAuth: (user, token) => {
    localStorage.setItem('smartseason_user', JSON.stringify(user));
    localStorage.setItem('smartseason_token', token);
    set({ user, token });
  },

  clearAuth: () => {
    localStorage.removeItem('smartseason_user');
    localStorage.removeItem('smartseason_token');
    set({ user: null, token: null });
  },
}));

export default useAuthStore;

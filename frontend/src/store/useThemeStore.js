import { create } from 'zustand';

const useThemeStore = create((set) => ({
  isDark: true,

  init: () => {
    const stored = localStorage.getItem('theme');
    const isDark = stored ? stored === 'dark' : true;
    document.documentElement.classList.toggle('dark', isDark);
    set({ isDark });
  },

  toggle: () => set((state) => {
    const next = !state.isDark;
    localStorage.setItem('theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
    return { isDark: next };
  }),
}));

export default useThemeStore;

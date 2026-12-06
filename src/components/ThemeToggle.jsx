"use client";

import { useTheme } from './ThemeProvider';

export default function ThemeToggle({ variant = 'icon', className = '' }) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === 'dark';

  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        aria-pressed={isDark}
        className={`inline-flex items-center justify-center gap-2.5 px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer bg-brand-softblue/80 text-brand-blue border-blue-200/70 hover:bg-brand-blue hover:text-white dark:bg-[#142342] dark:text-slate-100 dark:border-slate-700 dark:hover:bg-[#1c315c] ${className}`}
      >
        <i
          className={`fa-solid ${
            isDark ? 'fa-sun text-amber-400' : 'fa-moon text-brand-blue dark:text-blue-300'
          }`}
          aria-hidden="true"
        ></i>
        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer shrink-0 bg-brand-softblue/90 text-brand-blue border-blue-200/60 hover:bg-brand-blue hover:text-white dark:bg-[#142342] dark:text-amber-300 dark:border-slate-700 dark:hover:bg-[#1e3461] dark:hover:text-amber-200 ${className}`}
    >
      <i
        className={`fa-solid text-sm transition-transform duration-300 ${
          isDark ? 'fa-sun rotate-0' : 'fa-moon'
        }`}
        aria-hidden="true"
      ></i>
    </button>
  );
}

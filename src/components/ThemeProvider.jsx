"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';

export const THEME_STORAGE_KEY = 'hh-theme';
const THEME_CHANGE_EVENT = 'hh-theme-change';

const ThemeContext = createContext({
  theme: 'light',
  mounted: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

function readStoredTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

function getServerThemeSnapshot() {
  return 'light';
}

function subscribeTheme(onStoreChange) {
  if (typeof window === 'undefined') return () => {};

  const onStorage = (event) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      onStoreChange();
    }
  };
  const onLocalChange = () => onStoreChange();

  window.addEventListener('storage', onStorage);
  window.addEventListener(THEME_CHANGE_EVENT, onLocalChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, onLocalChange);
  };
}

function subscribeHydrated() {
  return () => {};
}

function applyThemeClass(nextTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', nextTheme === 'dark');
}

function persistTheme(nextTheme) {
  const normalized = nextTheme === 'dark' ? 'dark' : 'light';
  applyThemeClass(normalized);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage write errors in restricted browsing modes
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }
}

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    readStoredTheme,
    getServerThemeSnapshot
  );
  const mounted = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  const setTheme = useCallback((next) => {
    persistTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    const current = readStoredTheme();
    persistTheme(current === 'dark' ? 'light' : 'dark');
  }, []);

  const value = useMemo(
    () => ({ theme, mounted, setTheme, toggleTheme }),
    [theme, mounted, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

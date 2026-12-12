'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Moon, Sun } from 'lucide-react';
import styles from './ColorMode.module.css';

const THEME_STORAGE_KEY = 'theme';
const THEME_CHANGE_EVENT = 'convex-theme-change';
const THEME_COLOR_DARK = '#0E1117';
const THEME_COLOR_LIGHT = '#EAEEF5';

function getSavedTheme(): 'light' | 'dark' | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
  return null;
}

function syncThemeDocument(isLight: boolean) {
  const root = document.documentElement;
  root.classList.toggle('light', isLight);
  root.style.colorScheme = isLight ? 'light' : 'dark';

  const color = isLight ? THEME_COLOR_LIGHT : THEME_COLOR_DARK;
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      meta.content = color;
    });
}

export default function ColorMode() {
  const [isLight, setIsLight] = useState(false);
  const rafIdsRef = useRef<{ outer: number | null; inner: number | null }>({
    outer: null,
    inner: null,
  });

  const applyThemeWithSuppression = useCallback((nextIsLight: boolean) => {
    const root = document.documentElement;

    if (rafIdsRef.current.outer !== null) {
      cancelAnimationFrame(rafIdsRef.current.outer);
    }
    if (rafIdsRef.current.inner !== null) {
      cancelAnimationFrame(rafIdsRef.current.inner);
    }

    // Suppress colour transitions for one frame so the theme swaps atomically.
    root.classList.add('theme-switching');
    syncThemeDocument(nextIsLight);
    void root.offsetHeight;

    rafIdsRef.current.outer = requestAnimationFrame(() => {
      rafIdsRef.current.outer = null;
      rafIdsRef.current.inner = requestAnimationFrame(() => {
        rafIdsRef.current.inner = null;
        root.classList.remove('theme-switching');
      });
    });
  }, []);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: light)');
    const saved = getSavedTheme();
    const shouldBeLight = saved !== null ? saved === 'light' : mql.matches;

    setIsLight(shouldBeLight);
    syncThemeDocument(shouldBeLight);

    const handleSystemChange = (event: MediaQueryListEvent) => {
      // Explicit user preference takes precedence over OS theme changes.
      if (getSavedTheme() !== null) return;
      applyThemeWithSuppression(event.matches);
      setIsLight(event.matches);
    };

    const handleThemeSync = (event: Event) => {
      const detail = (event as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setIsLight(detail);
      }
    };

    mql.addEventListener('change', handleSystemChange);
    window.addEventListener(THEME_CHANGE_EVENT, handleThemeSync);
    const rafIds = rafIdsRef.current;

    return () => {
      mql.removeEventListener('change', handleSystemChange);
      window.removeEventListener(THEME_CHANGE_EVENT, handleThemeSync);
      if (rafIds.outer !== null) {
        cancelAnimationFrame(rafIds.outer);
      }
      if (rafIds.inner !== null) {
        cancelAnimationFrame(rafIds.inner);
      }
      document.documentElement.classList.remove('theme-switching');
    };
  }, [applyThemeWithSuppression]);

  const toggleColorMode = () => {
    const nextIsLight = !isLight;
    applyThemeWithSuppression(nextIsLight);
    setIsLight(nextIsLight);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextIsLight ? 'light' : 'dark');
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }

    window.dispatchEvent(
      new CustomEvent<boolean>(THEME_CHANGE_EVENT, { detail: nextIsLight })
    );
  };

  return (
    <button
      type="button"
      onClick={toggleColorMode}
      className={styles.toggle}
      aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
    >
      {isLight ? (
        <Moon size={18} strokeWidth={1.75} aria-hidden="true" focusable="false" />
      ) : (
        <Sun size={18} strokeWidth={1.75} aria-hidden="true" focusable="false" />
      )}
    </button>
  );
}

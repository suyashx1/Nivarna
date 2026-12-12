import { useState, useEffect, useCallback } from 'react';

export const THEME_STORAGE_KEY = 'nivarna_theme_v1';
export const THEME_MODES = ['light', 'dark', 'system'];

export function getStoredThemePreference() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'system';
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return THEME_MODES.includes(raw) ? raw : 'system';
  } catch {
    return 'system';
  }
}

export function resolveEffectiveTheme(preference) {
  if (preference === 'light' || preference === 'dark') return preference;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
}

export function applyThemeToDocument(preference) {
  const effective = resolveEffectiveTheme(preference);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.toggle('dark', effective === 'dark');
    root.setAttribute('data-theme', effective);
    root.style.colorScheme = effective;
  }
  return effective;
}

export function useTheme() {
  const [themePreference, setThemePreference] = useState(() => getStoredThemePreference());
  const [resolvedTheme, setResolvedTheme] = useState(() =>
    applyThemeToDocument(getStoredThemePreference())
  );

  const setTheme = useCallback((nextPref) => {
    const safePref = THEME_MODES.includes(nextPref) ? nextPref : 'system';
    setThemePreference(safePref);
    try {
      window.localStorage?.setItem(THEME_STORAGE_KEY, safePref);
    } catch {
      // ignore
    }
    const nextResolved = applyThemeToDocument(safePref);
    setResolvedTheme(nextResolved);
    window.dispatchEvent(
      new CustomEvent('nivarna-theme-change', {
        detail: { preference: safePref, resolved: nextResolved },
      })
    );
  }, []);

  useEffect(() => {
    setResolvedTheme(applyThemeToDocument(themePreference));

    const handleCustom = (e) => {
      if (e?.detail?.preference) {
        setThemePreference(e.detail.preference);
        setResolvedTheme(e.detail.resolved || resolveEffectiveTheme(e.detail.preference));
      }
    };

    const media =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const handleMedia = () => {
      if (themePreference === 'system') {
        setResolvedTheme(applyThemeToDocument('system'));
      }
    };

    window.addEventListener('nivarna-theme-change', handleCustom);
    media?.addEventListener?.('change', handleMedia);
    return () => {
      window.removeEventListener('nivarna-theme-change', handleCustom);
      media?.removeEventListener?.('change', handleMedia);
    };
  }, [themePreference]);

  return {
    themePreference,
    resolvedTheme,
    isDark: resolvedTheme === 'dark',
    setTheme,
  };
}

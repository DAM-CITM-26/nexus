// src/hooks/useAppearance.js
//
// Guarda las preferencias en localStorage y las aplica como atributos de <html>:
//   data-theme="light" | "dark"
//   data-contrast="normal" | "high"
//   data-large-text="true" | "false"
// Así puedes darles estilo desde el CSS con :root[data-theme='dark'] { ... }
import { useEffect, useState } from 'react';

// useState que se guarda y se recupera de localStorage
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* sin almacenamiento disponible: se ignora */
    }
  }, [key, value]);

  return [value, setValue];
}

export function useAppearance() {
  const [theme, setTheme] = usePersistentState('app-theme', 'claro'); // 'claro' | 'oscuro'
  const [highContrast, setHighContrast] = usePersistentState('app-high-contrast', false);
  const [largeText, setLargeText] = usePersistentState('app-large-text', false);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme === 'oscuro' ? 'dark' : 'light';
    root.dataset.contrast = highContrast ? 'high' : 'normal';
    root.dataset.largeText = largeText ? 'true' : 'false';
  }, [theme, highContrast, largeText]);

  return { theme, setTheme, highContrast, setHighContrast, largeText, setLargeText };
}

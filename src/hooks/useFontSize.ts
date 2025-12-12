import { useEffect } from 'react';

export const useFontSize = (scale: number = 1) => {
  useEffect(() => {
    // Clamp scale between 0.8 (80%) and 1.5 (150%)
    const clampedScale = Math.max(0.8, Math.min(1.5, scale));
    document.documentElement.style.setProperty('--font-scale', clampedScale.toString());

    // Persist to localStorage for consistency across sessions
    localStorage.setItem('fontScale', clampedScale.toString());
  }, [scale]);
};

export const getFontScale = (): number => {
  if (typeof window === 'undefined') return 1;
  const stored = localStorage.getItem('fontScale');
  return stored ? parseFloat(stored) : 1;
};

export const setFontScale = (scale: number) => {
  const clampedScale = Math.max(0.8, Math.min(1.5, scale));
  document.documentElement.style.setProperty('--font-scale', clampedScale.toString());
  localStorage.setItem('fontScale', clampedScale.toString());
};

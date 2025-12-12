'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface FontSizeContextType {
  scale: number;
  setScale: (scale: number) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  resetFontSize: () => void;
}

const FontSizeContext = createContext<FontSizeContextType | undefined>(undefined);

export const FontSizeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [scale, setScaleState] = useState(1);
  const [mounted, setMounted] = useState(false);

  // Initialize from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('fontScale');
    const initialScale = stored ? parseFloat(stored) : 1;
    setScaleState(initialScale);
    setMounted(true);
  }, []);

  const setScale = (newScale: number) => {
    const clampedScale = Math.max(0.5, Math.min(1.2, newScale));
    setScaleState(clampedScale);
    document.documentElement.style.setProperty('--font-scale', clampedScale.toString());
    localStorage.setItem('fontScale', clampedScale.toString());
  };

  const increaseFontSize = () => setScale(scale + 0.1);
  const decreaseFontSize = () => setScale(scale - 0.1);
  const resetFontSize = () => setScale(1);

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <FontSizeContext.Provider
      value={{
        scale,
        setScale,
        increaseFontSize,
        decreaseFontSize,
        resetFontSize,
      }}
    >
      {children}
    </FontSizeContext.Provider>
  );
};

export const useFontSizeContext = () => {
  const context = useContext(FontSizeContext);
  if (!context) {
    throw new Error('useFontSizeContext must be used within FontSizeProvider');
  }
  return context;
};

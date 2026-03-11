import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const ThemeContext = createContext(null);

const THEMES = {
  kids: {
    name: 'Playground',
    background: '#FFF9C4',
    foreground: '#374151',
    primary: '#FF6B6B',
    secondary: '#4ECDC4',
    accent: '#FFE66D',
    cardBg: '#FFFFFF',
    borderRadius: '1.5rem',
    headingFont: 'Fredoka, sans-serif',
    bodyFont: 'Nunito, sans-serif',
    iconStroke: 3
  },
  adults: {
    name: 'Campus',
    background: '#F2F4F6',
    foreground: '#1F2937',
    primary: '#3B82F6',
    secondary: '#E5E7EB',
    accent: '#6366F1',
    cardBg: '#FFFFFF',
    borderRadius: '0.5rem',
    headingFont: 'DM Serif Display, serif',
    bodyFont: 'Inter, sans-serif',
    iconStroke: 2
  },
  professionals: {
    name: 'Command Center',
    background: '#09090B',
    foreground: '#FAFAFA',
    primary: '#818CF8',
    secondary: '#27272A',
    accent: '#22D3EE',
    cardBg: '#18181B',
    borderRadius: '0px',
    headingFont: 'Space Grotesk, sans-serif',
    bodyFont: 'JetBrains Mono, monospace',
    iconStroke: 1.5
  }
};

export function ThemeProvider({ children }) {
  const { user, updateMode } = useAuth();
  const [mode, setMode] = useState(user?.mode || 'kids');
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (user?.mode && user.mode !== mode) {
      setMode(user.mode);
    }
  }, [user?.mode]);

  useEffect(() => {
    const theme = THEMES[mode];
    const root = document.documentElement;
    
    root.style.setProperty('--theme-background', theme.background);
    root.style.setProperty('--theme-foreground', theme.foreground);
    root.style.setProperty('--theme-primary', theme.primary);
    root.style.setProperty('--theme-secondary', theme.secondary);
    root.style.setProperty('--theme-accent', theme.accent);
    root.style.setProperty('--theme-card-bg', theme.cardBg);
    root.style.setProperty('--theme-border-radius', theme.borderRadius);
    root.style.setProperty('--theme-heading-font', theme.headingFont);
    root.style.setProperty('--theme-body-font', theme.bodyFont);
    
    document.body.style.backgroundColor = theme.background;
    document.body.style.color = theme.foreground;
    document.body.style.fontFamily = theme.bodyFont;
  }, [mode]);

  const switchMode = useCallback(async (newMode) => {
    if (newMode === mode || isTransitioning) return;
    
    setIsTransitioning(true);
    
    // Wait for weather effect to play
    setTimeout(async () => {
      setMode(newMode);
      if (user) {
        await updateMode(newMode);
      }
      
      setTimeout(() => {
        setIsTransitioning(false);
      }, 500);
    }, 1500);
  }, [mode, isTransitioning, user, updateMode]);

  return (
    <ThemeContext.Provider value={{
      mode,
      theme: THEMES[mode],
      themes: THEMES,
      switchMode,
      isTransitioning
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export { THEMES };

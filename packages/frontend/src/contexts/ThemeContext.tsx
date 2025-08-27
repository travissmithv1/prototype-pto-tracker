import React, { createContext, useContext, useState, useEffect } from 'react';

interface Theme {
  mode: 'light' | 'dark';
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    error: string;
    warning: string;
    success: string;
    border: string;
  };
}

const lightTheme: Theme = {
  mode: 'light',
  colors: {
    primary: '#6366f1',
    secondary: '#64748b',
    background: '#ffffff',
    surface: '#fafafa',
    text: '#111827',
    textSecondary: '#6b7280',
    error: '#ef4444',
    warning: '#f59e0b',
    success: '#10b981',
    border: '#e5e7eb',
  },
};

const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    primary: '#818cf8',
    secondary: '#9ca3af',
    background: '#0f0f0f',
    surface: '#1a1a1a',
    text: '#fafafa',
    textSecondary: '#a1a1aa',
    error: '#f87171',
    warning: '#fbbf24',
    success: '#34d399',
    border: '#27272a',
  },
};

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark' ? darkTheme : lightTheme;
  });

  useEffect(() => {
    localStorage.setItem('theme', theme.mode);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme.mode === 'light' ? darkTheme : lightTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
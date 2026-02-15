import { createContext, useContext, useMemo } from 'react';
import * as React from 'react';
import { useAppSelector } from '@store/hooks';
import { colors } from './theme';

interface ThemeContextValue {
  isDark: boolean;
  palette: typeof colors.light;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  palette: colors.light
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const isDark = useAppSelector((s: { settings: { darkMode: any; }; }) => s.settings.darkMode);
  const value = useMemo(
    () => ({ isDark, palette: isDark ? colors.dark : colors.light }),
    [isDark]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

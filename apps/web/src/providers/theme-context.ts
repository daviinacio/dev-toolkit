import { createContext } from "react";

// Kept apart from the provider so that file only exports components (Fast Refresh)

export type Theme = "system" | "light" | "dark";

export interface ThemeState {
  theme: Theme;
  isDarkMode: boolean;
  setTheme: (theme: Theme) => void;
  toggleDarkMode: () => void;
}

export const ThemeContext = createContext<ThemeState | null>(null);

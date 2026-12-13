import { createContext } from "react";

// Kept apart from the provider so that file only exports components (Fast Refresh)

export type Preferences = {
  locale: string;
  "sidebar-open": boolean;
};

export interface PreferenceContextProps {
  setItem: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  getItem: <K extends keyof Preferences>(key: K) => Preferences[K];
  resetItem: <K extends keyof Preferences>(key: K) => void;
}

export const PreferenceContext = createContext<
  PreferenceContextProps | undefined
>(undefined);

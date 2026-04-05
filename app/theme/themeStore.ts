import { create } from "zustand";

export type ThemeMode = "light" | "dark";

type ThemeState = {
  mode: ThemeMode;
  hasUserSelected: boolean;

  setSystemModeIfUnset: (mode: ThemeMode) => void;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "light",
  hasUserSelected: false,

  setSystemModeIfUnset: (mode) => {
    set((state) => {
      if (state.hasUserSelected) return state;
      return { ...state, mode };
    });
  },

  setMode: (mode) => {
    set((state) => ({
      ...state,
      mode,
      hasUserSelected: true,
    }));
  },

  toggleTheme: () => {
    const next = get().mode === "dark" ? "light" : "dark";
    set((state) => ({
      ...state,
      mode: next,
      hasUserSelected: true,
    }));
  },
}));

export const themeTokens = {
  light: {
    background: "#F7F7FB",
    card: "#FFFFFF",
    text: "#0F172A",
    muted: "#64748B",
    border: "#E2E8F0",
    inputBg: "#FFFFFF",
    primary: "#111827",
    primaryText: "#FFFFFF",
    danger: "#DC2626",
  },
  dark: {
    background: "#0B1220",
    card: "#0F1B2D",
    text: "#E5E7EB",
    muted: "#94A3B8",
    border: "#233247",
    inputBg: "#0B1220",
    primary: "#E5E7EB",
    primaryText: "#0B1220",
    danger: "#F87171",
  },
} as const;

export type ThemeTokens = (typeof themeTokens)[ThemeMode];

export function getThemeTokens(mode: ThemeMode): ThemeTokens {
  return themeTokens[mode];
}


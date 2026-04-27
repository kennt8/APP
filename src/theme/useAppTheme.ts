import { useThemeStore, type ThemeTokens } from "./themeStore";
import { getThemeTokens } from "./themeStore";

export function useAppTheme() {
  const mode = useThemeStore((s) => s.mode);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  const colors: ThemeTokens = getThemeTokens(mode);

  return { mode, colors, toggleTheme };
}


import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { useColorScheme } from "react-native";
import { AuthProvider } from "./auth/AuthContext";
import { useThemeStore, type ThemeMode } from "./theme/themeStore";

function ThemeInitializer({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const setSystemModeIfUnset = useThemeStore((s) => s.setSystemModeIfUnset);

  useEffect(() => {
    if (scheme === "light" || scheme === "dark") {
      setSystemModeIfUnset(scheme as ThemeMode);
    }
  }, [scheme, setSystemModeIfUnset]);

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeInitializer>
        <Stack />
      </ThemeInitializer>
    </AuthProvider>
  );
}

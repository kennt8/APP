import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { useColorScheme } from "react-native";
import { AuthProvider } from "../src/auth/AuthContext";
import { useThemeStore, type ThemeMode } from "../src/theme/themeStore";
import "./firebaseConfig";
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

import React from "react";
import { Pressable, Text, View } from "react-native";
import { useAppTheme } from "../src/theme/useAppTheme";

export function ThemeToggle() {
  const { mode, toggleTheme, colors } = useAppTheme();

  const label = mode === "dark" ? "Light mode" : "Dark mode";

  return (
    <View style={{ alignItems: "flex-end" }}>
      <Pressable
        onPress={toggleTheme}
        accessibilityRole="button"
        style={{
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 999,
        }}
      >
        <Text style={{ color: colors.text, fontWeight: "700" }}>{label}</Text>
      </Pressable>
    </View>
  );
}


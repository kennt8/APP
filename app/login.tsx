import React from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "expo-router";
import { useAuth } from "./auth/AuthContext";
import { useAppTheme } from "./theme/useAppTheme";
import { ThemeToggle } from "./components/ThemeToggle";

type LoginFormValues = {
  email: string;
  password: string;
};

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { colors } = useAppTheme();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: { email: "", password: "" },
    mode: "onSubmit",
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const redirectPath = login(values.email, values.password);
      router.replace(redirectPath as any);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Login failed.";
      Alert.alert("Login failed", message);
    }
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, justifyContent: "center" }}>
        <View
          style={{
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 18,
            padding: 16,
            gap: 12,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 26, fontWeight: "800", color: colors.text }}>Login</Text>
            <ThemeToggle />
          </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600", color: colors.text }}>Email</Text>
          <Controller
            control={control}
            name="email"
            rules={{
              required: "Email is required.",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address.",
              },
            }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={onChange}
                value={value}
                placeholder="enter your email"
                style={{
                  backgroundColor: colors.inputBg,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 12,
                  color: colors.text,
                }}
                placeholderTextColor={colors.muted}
              />
            )}
          />
          {!!errors.email?.message && <Text style={{ color: colors.danger }}>{errors.email.message}</Text>}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600", color: colors.text }}>Password</Text>
          <Controller
            control={control}
            name="password"
            rules={{
              required: "Password is required.",
              minLength: { value: 6, message: "Password must be at least 6 characters." },
            }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                secureTextEntry
                onChangeText={onChange}
                value={value}
                placeholder="enter your password"
                style={{
                  backgroundColor: colors.inputBg,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 12,
                  color: colors.text,
                }}
                placeholderTextColor={colors.muted}
              />
            )}
          />
          {!!errors.password?.message && <Text style={{ color: colors.danger }}>{errors.password.message}</Text>}
        </View>

        <Pressable
          onPress={onSubmit}
          disabled={isSubmitting}
          style={{
            backgroundColor: isSubmitting ? (colors.muted as string) : colors.primary,
            paddingVertical: 14,
            borderRadius: 10,
            alignItems: "center",
            marginTop: 8,
          }}
        >
          <Text style={{ color: colors.primaryText, fontWeight: "800" }}>
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Text>
        </Pressable>

        <View style={{ flexDirection: "row", justifyContent: "center", paddingTop: 8 }}>
          <Text style={{ color: colors.muted }}>New here? </Text>
          <Pressable onPress={() => router.push("/register" as any)}>
            <Text style={{ color: colors.primary, fontWeight: "800" }}>Create an account</Text>
          </Pressable>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}


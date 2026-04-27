import React from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "expo-router";
import { useAuth } from "../src/auth/AuthContext";
import { useAppTheme } from "../src/theme/useAppTheme";
import { ThemeToggle } from "./components/ThemeToggle";

type LoginFormValues = { email: string; password: string };

export default function LoginScreen() {
  const router = useRouter();
  const { login, loginWithGoogle } = useAuth();
  const { colors } = useAppTheme();

  const { control, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<LoginFormValues>({ defaultValues: { email: "", password: "" }, mode: "onSubmit" });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const redirectPath = await login(values.email, values.password);
      router.replace(redirectPath as any);
    } catch (e: any) {
      Alert.alert("Login failed", firebaseErrorMessage(e));
    }
  });

  const onGoogleLogin = async () => {
    try {
      const { redirectPath } = await loginWithGoogle();
      router.replace(redirectPath as any);
    } catch (e: any) {
      Alert.alert("Google Sign-In failed", firebaseErrorMessage(e));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, justifyContent: "center" }}>
        <View style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 26, fontWeight: "800", color: colors.text }}>Login</Text>
            <ThemeToggle />
          </View>

          {/* Email */}
          <View style={{ gap: 6 }}>
            <Text style={{ fontWeight: "600", color: colors.text }}>Email</Text>
            <Controller control={control} name="email"
              rules={{ required: "Email is required.", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email." } }}
              render={({ field: { onChange, value } }) => (
                <TextInput autoCapitalize="none" keyboardType="email-address" onChangeText={onChange} value={value}
                  placeholder="enter your email" placeholderTextColor={colors.muted}
                  style={{ backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, color: colors.text }} />
              )} />
            {!!errors.email?.message && <Text style={{ color: colors.danger }}>{errors.email.message}</Text>}
          </View>

          {/* Password */}
          <View style={{ gap: 6 }}>
            <Text style={{ fontWeight: "600", color: colors.text }}>Password</Text>
            <Controller control={control} name="password"
              rules={{ required: "Password is required.", minLength: { value: 6, message: "At least 6 characters." } }}
              render={({ field: { onChange, value } }) => (
                <TextInput secureTextEntry onChangeText={onChange} value={value}
                  placeholder="enter your password" placeholderTextColor={colors.muted}
                  style={{ backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, color: colors.text }} />
              )} />
            {!!errors.password?.message && <Text style={{ color: colors.danger }}>{errors.password.message}</Text>}
          </View>

          {/* Sign In button */}
          <Pressable onPress={onSubmit} disabled={isSubmitting}
            style={{ backgroundColor: isSubmitting ? colors.muted : colors.primary, paddingVertical: 14, borderRadius: 10, alignItems: "center", marginTop: 8 }}>
            <Text style={{ color: colors.primaryText, fontWeight: "800" }}>{isSubmitting ? "Signing in..." : "Sign In"}</Text>
          </Pressable>

          {/* Divider */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <Text style={{ color: colors.muted }}>or</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>

          {/* Google Sign-In button */}
          <Pressable onPress={onGoogleLogin}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
              backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.border,
              paddingVertical: 14, borderRadius: 10 }}>
            <Text style={{ fontSize: 18 }}>G</Text>
            <Text style={{ color: colors.text, fontWeight: "800" }}>Continue with Google</Text>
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

// Maps common Firebase error codes to readable messages
function firebaseErrorMessage(e: any): string {
  const code: string = e?.code ?? "";
  if (code === "auth/user-not-found") return "No account found with this email.";
  if (code === "auth/wrong-password") return "Incorrect password.";
  if (code === "auth/email-already-in-use") return "An account with this email already exists.";
  if (code === "auth/invalid-email") return "Invalid email address.";
  if (code === "auth/too-many-requests") return "Too many attempts. Please try again later.";
  if (code === "auth/network-request-failed") return "Network error. Check your connection.";
  return e?.message ?? "An error occurred.";
}
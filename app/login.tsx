import React from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "expo-router";
import { useAuth } from "./auth/AuthContext";

type LoginFormValues = {
  email: string;
  password: string;
};

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();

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
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, justifyContent: "center" }}>
      <View style={{ gap: 12 }}>
        <Text style={{ fontSize: 26, fontWeight: "700" }}>Login</Text>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Email</Text>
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
                placeholder="you@example.com"
                style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                  padding: 12,
                }}
              />
            )}
          />
          {!!errors.email?.message && <Text style={{ color: "crimson" }}>{errors.email.message}</Text>}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Password</Text>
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
                placeholder="••••••"
                style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                  padding: 12,
                }}
              />
            )}
          />
          {!!errors.password?.message && <Text style={{ color: "crimson" }}>{errors.password.message}</Text>}
        </View>

        <Pressable
          onPress={onSubmit}
          disabled={isSubmitting}
          style={{
            backgroundColor: isSubmitting ? "#999" : "#111",
            paddingVertical: 14,
            borderRadius: 10,
            alignItems: "center",
            marginTop: 8,
          }}
        >
          <Text style={{ color: "white", fontWeight: "700" }}>{isSubmitting ? "Signing in..." : "Sign In"}</Text>
        </Pressable>

        <View style={{ flexDirection: "row", justifyContent: "center", paddingTop: 8 }}>
          <Text>New here? </Text>
          <Pressable onPress={() => router.push("/register" as any)}>
            <Text style={{ color: "#2563eb", fontWeight: "700" }}>Create an account</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}


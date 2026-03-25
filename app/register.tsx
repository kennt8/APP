import React from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "expo-router";
import { useAuth } from "./auth/AuthContext";

type RegisterFormValues = {
  email: string;
  password: string;
  confirmPassword: string;
};

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: { email: "", password: "", confirmPassword: "" },
    mode: "onSubmit",
  });

  const passwordValue = watch("password");

  const onSubmit = handleSubmit(async (values) => {
    try {
      register(values.email, values.password);
      router.replace("/setup" as any);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Registration failed.";
      Alert.alert("Registration failed", message);
    }
  });

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, justifyContent: "center" }}>
      <View style={{ gap: 12 }}>
        <Text style={{ fontSize: 26, fontWeight: "700" }}>Register</Text>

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
                placeholder="Create a password"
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

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Confirm Password</Text>
          <Controller
            control={control}
            name="confirmPassword"
            rules={{
              required: "Please confirm your password.",
              validate: (value) => value === passwordValue || "Passwords do not match.",
            }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                secureTextEntry
                onChangeText={onChange}
                value={value}
                placeholder="Re-enter password"
                style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                  padding: 12,
                }}
              />
            )}
          />
          {!!errors.confirmPassword?.message && (
            <Text style={{ color: "crimson" }}>{errors.confirmPassword.message}</Text>
          )}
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
          <Text style={{ color: "white", fontWeight: "700" }}>{isSubmitting ? "Creating..." : "Create Account"}</Text>
        </Pressable>

        <View style={{ flexDirection: "row", justifyContent: "center", paddingTop: 8 }}>
          <Text>Already have an account? </Text>
          <Pressable onPress={() => router.push("/login" as any)}>
            <Text style={{ color: "#2563eb", fontWeight: "700" }}>Sign in</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}


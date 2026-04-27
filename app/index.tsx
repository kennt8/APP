import React from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { useAuth } from "../src/auth/AuthContext";
import { useRouter } from "expo-router";
import { useAppTheme } from "../src/theme/useAppTheme";
import { ThemeToggle } from "./components/ThemeToggle";

export default function Index() {
  const router = useRouter();
  const { currentUserEmail, profile, logout } = useAuth();
  const { colors } = useAppTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, justifyContent: "center" }}>
        <View
          style={{
            gap: 12,
            alignItems: "center",
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 18,
            padding: 16,
          }}
        >
          <View style={{ width: "100%", flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 28, fontWeight: "900", color: colors.text }}>Homepage</Text>
            <ThemeToggle />
          </View>

        {currentUserEmail && profile ? (
          <>
            {profile.photoUrl ? (
              <Image
                source={{ uri: profile.photoUrl }}
                style={{ width: 96, height: 96, borderRadius: 48 }}
                resizeMode="cover"
              />
            ) : null}
            <Text style={{ fontSize: 18, fontWeight: "700" }}>
              Welcome, {profile.firstName} {profile.lastName}
            </Text>
            <Text style={{ color: colors.muted, textAlign: "center" }}>Signed in as {currentUserEmail}</Text>
            <Text style={{ color: colors.muted, textAlign: "center" }}>
              Homepage redirect: {profile.homepageRedirect}
            </Text>
            <View style={{ width: "100%", marginTop: 8 }}>
              <Pressable
                onPress={() => {
                  logout();
                  router.replace("/login" as any);
                }}
                style={{
                  backgroundColor: colors.primary,
                  paddingVertical: 14,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: colors.primaryText, fontWeight: "900" }}>Logout</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={{ textAlign: "center", color: colors.muted }}>
              You are not logged in. Create an account or sign in to continue.
            </Text>
            <View style={{ width: "100%", gap: 10, marginTop: 8 }}>
              <Pressable
                onPress={() => router.replace("/login" as any)}
                style={{
                  backgroundColor: colors.primary,
                  paddingVertical: 14,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: colors.primaryText, fontWeight: "900" }}>Login</Text>
              </Pressable>
              <Pressable
                onPress={() => router.replace("/register" as any)}
                style={{
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  borderWidth: 1,
                  paddingVertical: 14,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: colors.text, fontWeight: "900" }}>Register</Text>
              </Pressable>
            </View>
          </>
        )}
        </View>
      </ScrollView>
    </View>
  );
}

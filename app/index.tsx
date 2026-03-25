import React from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { useAuth } from "./auth/AuthContext";
import { useRouter } from "expo-router";

export default function Index() {
  const router = useRouter();
  const { currentUserEmail, profile, logout } = useAuth();

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, justifyContent: "center" }}>
      <View style={{ gap: 12, alignItems: "center" }}>
        <Text style={{ fontSize: 28, fontWeight: "800" }}>Homepage</Text>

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
            <Text style={{ color: "#666" }}>Signed in as {currentUserEmail}</Text>
            <Text style={{ color: "#666" }}>Homepage redirect: {profile.homepageRedirect}</Text>
            <View style={{ width: "100%", marginTop: 8 }}>
              <Pressable
                onPress={() => {
                  logout();
                  router.replace("/login" as any);
                }}
                style={{
                  backgroundColor: "#111",
                  paddingVertical: 14,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "white", fontWeight: "700" }}>Logout</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={{ textAlign: "center", color: "#444" }}>
              You are not logged in. Create an account or sign in to continue.
            </Text>
            <View style={{ width: "100%", gap: 10, marginTop: 8 }}>
              <Pressable
                onPress={() => router.replace("/login" as any)}
                style={{
                  backgroundColor: "#111",
                  paddingVertical: 14,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "white", fontWeight: "700" }}>Login</Text>
              </Pressable>
              <Pressable
                onPress={() => router.replace("/register" as any)}
                style={{
                  backgroundColor: "#e5e7eb",
                  paddingVertical: 14,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontWeight: "700" }}>Register</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

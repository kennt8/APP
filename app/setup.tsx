import React from "react";
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "expo-router";
import { Profile, useAuth } from "./auth/AuthContext";

type SetupFormValues = {
  photoUrl: string;
  firstName: string;
  lastName: string;
  homepageRedirect: string;
};

function isPhotoUrl(value: string) {
  const v = value.trim();
  return v.startsWith("http://") || v.startsWith("https://") || v.startsWith("data:image/");
}

export default function SetupScreen() {
  const router = useRouter();
  const { pendingSetupEmail, completeSetup } = useAuth();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SetupFormValues>({
    defaultValues: { photoUrl: "", firstName: "", lastName: "", homepageRedirect: "/" },
    mode: "onSubmit",
  });

  const photoUrlValue = watch("photoUrl");

  const onSubmit = handleSubmit(async (values) => {
    try {
      const nextProfile: Profile = {
        photoUrl: values.photoUrl.trim(),
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        homepageRedirect: values.homepageRedirect.trim(),
      };
      const redirectPath = completeSetup(nextProfile);
      router.replace(redirectPath as any);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Setup failed.";
      Alert.alert("Setup failed", message);
    }
  });

  if (!pendingSetupEmail) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, justifyContent: "center" }}>
        <View style={{ gap: 12 }}>
          <Text style={{ fontSize: 24, fontWeight: "700" }}>Complete setup</Text>
          <Text>This setup flow starts right after registration.</Text>
          <Pressable
            onPress={() => router.replace("/register" as any)}
            style={{ backgroundColor: "#111", paddingVertical: 14, borderRadius: 10, alignItems: "center" }}
          >
            <Text style={{ color: "white", fontWeight: "700" }}>Go to Registration</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, justifyContent: "center" }}>
      <View style={{ gap: 12 }}>
        <Text style={{ fontSize: 26, fontWeight: "700" }}>Account Setup</Text>

        {!!photoUrlValue && isPhotoUrl(photoUrlValue) ? (
          <View style={{ alignItems: "center" }}>
            <Image
              source={{ uri: photoUrlValue.trim() }}
              style={{ width: 96, height: 96, borderRadius: 48, marginBottom: 8 }}
            />
            <Text style={{ color: "#666" }}>Photo preview</Text>
          </View>
        ) : null}

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Profile Photo</Text>
          <Controller
            control={control}
            name="photoUrl"
            rules={{
              required: "Profile photo is required.",
              validate: (value) => isPhotoUrl(value) || "Use a valid image URL (http/https) or data URL.",
            }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                autoCapitalize="none"
                onChangeText={onChange}
                value={value}
                placeholder="https://example.com/avatar.png"
                style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                  padding: 12,
                }}
              />
            )}
          />
          {!!errors.photoUrl?.message && <Text style={{ color: "crimson" }}>{errors.photoUrl.message}</Text>}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>First Name</Text>
          <Controller
            control={control}
            name="firstName"
            rules={{
              required: "First name is required.",
              pattern: {
                value: /^[A-Za-z][A-Za-z\s'-]*$/,
                message: "Use letters only (spaces, hyphen, apostrophe allowed).",
              },
            }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                autoCapitalize="words"
                onChangeText={onChange}
                value={value}
                placeholder="Jane"
                style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                  padding: 12,
                }}
              />
            )}
          />
          {!!errors.firstName?.message && <Text style={{ color: "crimson" }}>{errors.firstName.message}</Text>}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Last Name</Text>
          <Controller
            control={control}
            name="lastName"
            rules={{
              required: "Last name is required.",
              pattern: {
                value: /^[A-Za-z][A-Za-z\s'-]*$/,
                message: "Use letters only (spaces, hyphen, apostrophe allowed).",
              },
            }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                autoCapitalize="words"
                onChangeText={onChange}
                value={value}
                placeholder="Doe"
                style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                  padding: 12,
                }}
              />
            )}
          />
          {!!errors.lastName?.message && <Text style={{ color: "crimson" }}>{errors.lastName.message}</Text>}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Homepage Redirect</Text>
          <Controller
            control={control}
            name="homepageRedirect"
            rules={{
              required: "Homepage redirect is required.",
              validate: (value) => value.trim().startsWith("/") || "Must start with '/'.",
            }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                autoCapitalize="none"
                onChangeText={onChange}
                value={value}
                placeholder="/"
                style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                  padding: 12,
                }}
              />
            )}
          />
          {!!errors.homepageRedirect?.message && (
            <Text style={{ color: "crimson" }}>{errors.homepageRedirect.message}</Text>
          )}
          <Text style={{ color: "#666" }}>
            Tip: keep it as <Text style={{ fontWeight: "700" }}>/</Text> for this demo.
          </Text>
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
          <Text style={{ color: "white", fontWeight: "700" }}>
            {isSubmitting ? "Saving..." : "Finish Setup"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}


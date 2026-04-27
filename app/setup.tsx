import React from "react";
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Profile, useAuth } from "../src/auth/AuthContext";
import { useAppTheme } from "../src/theme/useAppTheme";
import { ThemeToggle } from "../src/components/ThemeToggle";

type SetupFormValues = {
  photoUrl: string;
  firstName: string;
  lastName: string;
  homepageRedirect: string;
};

function isPhotoUrl(value: string) {
  const v = value.trim();
  // Expo ImagePicker returns local URIs like `file://...` or sometimes `content://...`.
  return (
    v.startsWith("http://") ||
    v.startsWith("https://") ||
    v.startsWith("data:image/") ||
    v.startsWith("file://") ||
    v.startsWith("content://")
  );
}

export default function SetupScreen() {
  const router = useRouter();
  const { pendingSetupEmail, completeSetup } = useAuth();
  const { colors } = useAppTheme();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetupFormValues>({
    defaultValues: { photoUrl: "", firstName: "", lastName: "", homepageRedirect: "/" },
    mode: "onSubmit",
  });

  const pickProfilePhoto = async (onChange: (nextValue: string) => void) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission required", "Please allow photo access to select a profile photo.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const uri = result.assets?.[0]?.uri;
      if (!uri) {
        Alert.alert("No image selected", "Please try selecting a different photo.");
        return;
      }

      // Store the local URI in-memory (no persistence required).
      onChange(uri);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not pick photo.";
      Alert.alert("Photo selection failed", message);
    }
  };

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
              <Text style={{ fontSize: 24, fontWeight: "800", color: colors.text }}>Complete setup</Text>
              <ThemeToggle />
            </View>
            <Text style={{ color: colors.muted }}>This setup flow starts right after registration.</Text>
            <Pressable
              onPress={() => router.replace("/register" as any)}
              style={{
                backgroundColor: colors.primary,
                paddingVertical: 14,
                borderRadius: 10,
                alignItems: "center",
              }}
            >
              <Text style={{ color: colors.primaryText, fontWeight: "900" }}>Go to Registration</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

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
            <Text style={{ fontSize: 26, fontWeight: "900", color: colors.text }}>Account Setup</Text>
            <ThemeToggle />
          </View>

        <View style={{ gap: 6 }}>
          <Controller
            control={control}
            name="photoUrl"
            rules={{
              required: "Profile photo is required.",
              validate: (value) => isPhotoUrl(value) || "Use a valid image URL (http/https) or data URL.",
            }}
            render={({ field: { onChange, value } }) => (
              <View style={{ gap: 8 }}>
                <Text style={{ fontWeight: "700", color: colors.text }}>Profile Photo</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => pickProfilePhoto(onChange)}
                  style={{
                    alignSelf: "center",
                    width: 96,
                    height: 96,
                    borderRadius: 48,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.inputBg,
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  {value ? (
                    <Image
                      source={{ uri: value }}
                      style={{ width: 96, height: 96, borderRadius: 48 }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={{ color: colors.muted, fontWeight: "800" }}>Tap</Text>
                  )}
                </Pressable>
                <Text style={{ color: colors.muted, textAlign: "center" }}>Tap the photo to choose from your gallery.</Text>
                {!!errors.photoUrl?.message && <Text style={{ color: colors.danger }}>{errors.photoUrl.message}</Text>}
              </View>
            )}
          />
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "700", color: colors.text }}>First Name</Text>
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
          {!!errors.firstName?.message && (
            <Text style={{ color: colors.danger }}>{errors.firstName.message}</Text>
          )}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "700", color: colors.text }}>Last Name</Text>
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
          {!!errors.lastName?.message && (
            <Text style={{ color: colors.danger }}>{errors.lastName.message}</Text>
          )}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "700", color: colors.text }}>Homepage Redirect</Text>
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
          {!!errors.homepageRedirect?.message && (
            <Text style={{ color: colors.danger }}>{errors.homepageRedirect.message}</Text>
          )}
          <Text style={{ color: colors.muted }}>
            Tip: keep it as <Text style={{ fontWeight: "900", color: colors.text }}>/</Text> for this demo.
          </Text>
        </View>

        <Pressable
          onPress={onSubmit}
          disabled={isSubmitting}
          style={{
            backgroundColor: isSubmitting ? colors.muted : colors.primary,
            paddingVertical: 14,
            borderRadius: 10,
            alignItems: "center",
            marginTop: 8,
          }}
        >
          <Text style={{ color: colors.primaryText, fontWeight: "900" }}>
            {isSubmitting ? "Saving..." : "Finish Setup"}
          </Text>
        </Pressable>
      </View>
      </ScrollView>
    </View>
  );
}


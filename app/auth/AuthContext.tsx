import React, { createContext, useContext, useEffect, useState } from "react";
import auth, { FirebaseAuthTypes } from "@react-native-firebase/auth";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";

// ─── Google Sign-In config ────────────────────────────────────────────────────
GoogleSignin.configure({
  // Web client ID from google-services.json / GoogleService-Info.plist (type 3)
  webClientId: "521610072575-4bcktkmfcp1p46bof627oconpisiovss.apps.googleusercontent.com",
});

// ─── Types ────────────────────────────────────────────────────────────────────
export type Profile = {
  photoUrl: string;
  firstName: string;
  lastName: string;
  homepageRedirect: string;
};

type AuthContextValue = {
  currentUserEmail: string | null;
  firebaseUser: FirebaseAuthTypes.User | null;
  profile: Profile | null;
  pendingSetupEmail: string | null;
  login: (email: string, password: string) => Promise<string>;
  loginWithGoogle: () => Promise<{ redirectPath: string; needsSetup: boolean }>;
  register: (email: string, password: string) => Promise<void>;
  completeSetup: (profile: Profile) => string;
  logout: () => Promise<void>;
};

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

// ─── Provider ────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [pendingSetupEmail, setPendingSetupEmail] = useState<string | null>(null);
  const [initialising, setInitialising] = useState(true);

  // Listen to Firebase auth state
  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((user) => {
      setFirebaseUser(user);
      if (initialising) setInitialising(false);
    });
    return unsubscribe;
  }, []);

  // ── Email/password login ──────────────────────────────────────────────────
  const login = async (email: string, password: string): Promise<string> => {
    await auth().signInWithEmailAndPassword(email, password);
    // Profile would normally be fetched from Firestore here.
    // For now we return "/" – swap for your Firestore fetch logic.
    return "/";
  };

  // ── Google login ─────────────────────────────────────────────────────────
  const loginWithGoogle = async (): Promise<{ redirectPath: string; needsSetup: boolean }> => {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const signInResult = await GoogleSignin.signIn();

    // Build Firebase credential
    const idToken = signInResult.data?.idToken ?? (signInResult as any).idToken;
    if (!idToken) throw new Error("Google Sign-In did not return an ID token.");

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const result = await auth().signInWithCredential(googleCredential);

    const isNew = result.additionalUserInfo?.isNewUser ?? false;

    if (isNew) {
      // New Google user → send to setup
      setPendingSetupEmail(result.user.email ?? "");
      return { redirectPath: "/setup", needsSetup: true };
    }

    // Returning user – load profile from Firestore here if needed
    return { redirectPath: "/", needsSetup: false };
  };

  // ── Email/password register ───────────────────────────────────────────────
  const register = async (email: string, password: string): Promise<void> => {
    await auth().createUserWithEmailAndPassword(email, password);
    setPendingSetupEmail(email);
  };

  // ── Complete setup ────────────────────────────────────────────────────────
  const completeSetup = (nextProfile: Profile): string => {
    setProfile(nextProfile);
    setPendingSetupEmail(null);
    // TODO: persist profile to Firestore here
    return nextProfile.homepageRedirect || "/";
  };

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = async (): Promise<void> => {
    await auth().signOut();
    try { await GoogleSignin.signOut(); } catch { /* not a Google session */ }
    setProfile(null);
    setPendingSetupEmail(null);
  };

  if (initialising) return null; // Or a splash/loading screen

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        currentUserEmail: firebaseUser?.email ?? null,
        profile,
        pendingSetupEmail,
        login,
        loginWithGoogle,
        register,
        completeSetup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
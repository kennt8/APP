import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

export type Profile = {
  photoUrl: string;
  firstName: string;
  lastName: string;
  homepageRedirect: string; // where we should redirect after login/setup
};

type UserRecord = {
  email: string;
  password: string;
  profile?: Profile;
};

type AuthContextValue = {
  currentUserEmail: string | null;
  pendingSetupEmail: string | null;
  profile: Profile | null;

  register: (email: string, password: string) => void;
  login: (email: string, password: string) => string; // redirect path
  completeSetup: (profile: Profile) => string; // redirect path
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<Record<string, UserRecord>>({});
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [pendingSetupEmail, setPendingSetupEmail] = useState<string | null>(null);

  const profile = useMemo(() => {
    if (!currentUserEmail) return null;
    return users[currentUserEmail]?.profile ?? null;
  }, [currentUserEmail, users]);

  const register = useCallback((email: string, password: string) => {
    const normalized = normalizeEmail(email);
    setUsers((prev) => {
      if (prev[normalized]) {
        throw new Error("An account with this email already exists.");
      }
      return {
        ...prev,
        [normalized]: { email: normalized, password },
      };
    });
    setPendingSetupEmail(normalized);
    setCurrentUserEmail(null); // go through setup first
  }, []);

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = normalizeEmail(email);
      const user = users[normalized];
      if (!user) throw new Error("No account found for this email.");
      if (user.password !== password) throw new Error("Incorrect password.");

      if (!user.profile) {
        // Without persistence, an in-memory user should have a profile only if setup was completed in this session.
        setPendingSetupEmail(normalized);
        setCurrentUserEmail(null);
        return "/";
      }

      setCurrentUserEmail(normalized);
      setPendingSetupEmail(null);
      return user.profile.homepageRedirect || "/";
    },
    [users]
  );

  const completeSetup = useCallback((nextProfile: Profile) => {
    const emailToSetup = pendingSetupEmail;
    if (!emailToSetup) {
      throw new Error("No setup session found. Please register first.");
    }

    setUsers((prev) => {
      const user = prev[emailToSetup];
      if (!user) throw new Error("Account no longer exists. Please register again.");
      return {
        ...prev,
        [emailToSetup]: {
          ...user,
          profile: nextProfile,
        },
      };
    });

    setCurrentUserEmail(emailToSetup);
    setPendingSetupEmail(null);
    return nextProfile.homepageRedirect || "/";
  }, [pendingSetupEmail]);

  const logout = useCallback(() => {
    setCurrentUserEmail(null);
    setPendingSetupEmail(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUserEmail,
      pendingSetupEmail,
      profile,
      register,
      login,
      completeSetup,
      logout,
    }),
    [completeSetup, currentUserEmail, login, pendingSetupEmail, profile, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider.");
  return ctx;
}


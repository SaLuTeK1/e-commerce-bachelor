"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { AUTH_TOKEN_KEY, authApi } from "@/lib/api";
import type { LoginDto, RegisterDto, User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (credentials: LoginDto) => Promise<{ success: boolean; message?: string }>;
  register: (credentials: RegisterDto) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isActive = true;

    queueMicrotask(() => {
      if (!isActive) {
        return;
      }

      const token =
        window.localStorage.getItem(AUTH_TOKEN_KEY) ??
        window.sessionStorage.getItem(AUTH_TOKEN_KEY);

      if (!token) {
        setIsReady(true);
        return;
      }

      authApi
        .me(token)
        .then((currentUser) => {
          if (isActive) {
            setUser(currentUser);
          }
        })
        .catch(() => {
          if (isActive) {
            window.localStorage.removeItem(AUTH_TOKEN_KEY);
            window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
            setUser(null);
          }
        })
        .finally(() => {
          if (isActive) {
            setIsReady(true);
          }
        });
    });

    return () => {
      isActive = false;
    };
  }, []);

  const persistToken = useCallback((token: string, remember?: boolean) => {
    window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    window.localStorage.removeItem(AUTH_TOKEN_KEY);

    if (remember) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    }
  }, []);

  const login = useCallback(async ({ email, password, remember }: LoginDto) => {
    try {
      const response = await authApi.login({ email, password, remember });
      setUser(response.user);
      persistToken(response.accessToken, remember);

      return { success: true };
    } catch {
      return { success: false, message: "Невірний email або пароль." };
    }
  }, [persistToken]);

  const register = useCallback(async ({ name, email, password, confirmPassword }: RegisterDto) => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      return { success: false, message: "Заповніть усі поля форми." };
    }

    if (password !== confirmPassword) {
      return { success: false, message: "Паролі не збігаються." };
    }

    try {
      const response = await authApi.register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
      });

      setUser(response.user);
      persistToken(response.accessToken, true);

      return { success: true };
    } catch {
      return { success: false, message: "Не вдалося створити акаунт. Перевірте дані або спробуйте інший email." };
    }
  }, [persistToken]);

  const logout = useCallback(() => {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isReady,
      login,
      register,
      logout,
    }),
    [isReady, login, logout, register, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setUnauthorizedHandler } from '../../../services/api/client';
import { tokenStorage } from '../../../services/storage/tokenStorage';
import { authService } from '../services/auth.service';
import type { AuthUser, LoginRequest, TokenInfo } from '../types/auth.types';

interface AuthContextValue {
  user: AuthUser | null;
  tokenInfo: TokenInfo | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  login: (payload: LoginRequest, rememberMe?: boolean) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const clearLocalSession = useCallback(async () => {
    await tokenStorage.removeToken();
    setUser(null);
    setTokenInfo(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setTokenInfo(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrateSession() {
      try {
        const existingToken = await tokenStorage.getToken();
        if (!existingToken) {
          return;
        }
        const me = await authService.getMe();
        if (active && me.success) {
          setUser(me.data.user);
          setTokenInfo(me.data.tokenInfo);
        }
      } catch {
        if (active) {
          await clearLocalSession();
        }
      } finally {
        if (active) {
          setIsBootstrapping(false);
        }
      }
    }
    hydrateSession();
    return () => {
      active = false;
    };
  }, [clearLocalSession]);

  const login = useCallback(async (payload: LoginRequest, rememberMe = true): Promise<AuthUser> => {
    const res = await authService.login(payload);
    if (!res.success || !res.data?.token) {
      throw new Error(res.message || 'Authentication failed');
    }
    if (rememberMe) {
      await tokenStorage.setToken(res.data.token);
    } else {
      await tokenStorage.setToken(res.data.token);
    }
    setUser(res.data.user);
    setTokenInfo({
      expiresAt: new Date(Date.now() + res.data.expiresInSeconds * 1000).toISOString(),
      remainingSeconds: res.data.expiresInSeconds,
    });
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if server session is already expired
    } finally {
      await clearLocalSession();
    }
  }, [clearLocalSession]);

  const refreshSession = useCallback(async () => {
    const res = await authService.refresh();
    if (res.success && res.data?.token) {
      await tokenStorage.setToken(res.data.token);
      setUser(res.data.user);
      setTokenInfo({
        expiresAt: new Date(Date.now() + res.data.expiresInSeconds * 1000).toISOString(),
        remainingSeconds: res.data.expiresInSeconds,
      });
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        tokenInfo,
        isAuthenticated: Boolean(user),
        isBootstrapping,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

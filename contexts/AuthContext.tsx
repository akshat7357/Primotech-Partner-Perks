"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, userData?: User, remember?: boolean) => void;
  logout: () => void;
  checkAuth: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Check for existing token on mount
  useEffect(() => {
    const checkExistingAuth = () => {
      try {
        // Prefer persistent login if present, else fall back to session
        const persistentToken = localStorage.getItem('access_token');
        const persistentUser = localStorage.getItem('user_data');
        const sessionToken = sessionStorage.getItem('access_token');
        const sessionUser = sessionStorage.getItem('user_data');
        
        const tokenToUse = persistentToken || sessionToken;
        const userToUse = persistentToken ? persistentUser : (!persistentToken ? sessionUser : null);

        if (tokenToUse) setToken(tokenToUse);
        if (userToUse) setUser(JSON.parse(userToUse));
      } catch (error) {
        console.error('Error checking existing auth:', error);
        // Clear invalid data
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user_data');
      } finally {
        setIsLoading(false);
      }
    };

    checkExistingAuth();
  }, []);

  const login = (newToken: string, userData?: User, remember: boolean = true) => {
    setToken(newToken);
    if (userData) {
      setUser(userData);
      // Choose storage based on remember flag
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem('user_data', JSON.stringify(userData));
    }
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('access_token', newToken);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user_data');
    router.push('/');
  };

  const checkAuth = () => {
    const storedToken = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    return !!storedToken;
  };

  const isAuthenticated = !!token;

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

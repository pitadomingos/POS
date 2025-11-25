"use client";

import { createContext, useState, ReactNode, useContext, useEffect } from 'react';

export type UserRole = 'admin' | 'storeman' | 'cashier';

interface AuthContextType {
  role: UserRole | null;
  login: (role: UserRole) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [role, setRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole') as UserRole | null;
    if (storedRole) {
      setRole(storedRole);
    }
  }, []);

  const login = (role: UserRole) => {
    setRole(role);
    localStorage.setItem('userRole', role);
  };

  const logout = () => {
    setRole(null);
    localStorage.removeItem('userRole');
  };

  const value = {
    role,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

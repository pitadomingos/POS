
"use client";

import { createContext, useState, ReactNode, useContext, useEffect, useMemo } from 'react';
import type { User, UserRole } from '@/lib/types';
import { users } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  login: (role: UserRole) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const role = user?.role || null;

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole') as UserRole | null;
    if (storedRole) {
      // Find the first user that matches the stored role for mock purposes
      const mockUser = users.find(u => u.role === storedRole) || null;
      setUser(mockUser);
    }
  }, []);

  const login = (role: UserRole) => {
    // In a real app, you'd find the user by credentials.
    // Here, we just find the first user with the selected role.
    const mockUser = users.find(u => u.role === role) || null;
    setUser(mockUser);
    if (mockUser) {
      localStorage.setItem('userRole', mockUser.role);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('userRole');
  };

  const value = useMemo(() => ({
    user,
    role,
    login,
    logout,
  }), [user, role]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

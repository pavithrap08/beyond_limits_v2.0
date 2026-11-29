import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { api } from '../services/apiClient';

export interface UserInfo {
  id: number;
  name: string;
  email: string;
  role: string;
  streakDays: number;
  totalPoints: number;
  phone?: string;
  age?: number;
  highestEducation?: string;
  disabilityCategory?: string;
  govtId?: string;
  institution?: string;
  verificationStatus?: string; // 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED'
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  age?: number;
  highestEducation?: string;
  disabilityCategory?: string;
  govtId?: string;
  institution?: string;
  role?: string;
  certificateBase64?: string;
  certificateMimeType?: string;
}

interface AuthContextType {
  user: UserInfo | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ token: string; user: UserInfo }>;
  register: (payload: RegisterPayload) => Promise<{ token: string; user: UserInfo }>;
  logout: () => void;
  updateLocalUser: (updated: Partial<UserInfo>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('bl_token');
      const storedUser = localStorage.getItem('bl_user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch {
      // ignore parsing error
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.login({ email, password });
    const { token: newToken, user: userDto } = response;
    setToken(newToken);
    setUser(userDto);
    localStorage.setItem('bl_token', newToken);
    localStorage.setItem('bl_user', JSON.stringify(userDto));
    return { token: newToken, user: userDto };
  };

  const register = async (payload: RegisterPayload) => {
    const response = await api.register(payload);
    const { token: newToken, user: userDto } = response;
    setToken(newToken);
    setUser(userDto);
    localStorage.setItem('bl_token', newToken);
    localStorage.setItem('bl_user', JSON.stringify(userDto));
    return { token: newToken, user: userDto };
  };

  const updateLocalUser = (updated: Partial<UserInfo>) => {
    setUser((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updated };
      localStorage.setItem('bl_user', JSON.stringify(next));
      return next;
    });
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('bl_token');
    localStorage.removeItem('bl_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isStudent: user?.role === 'student',
        loading,
        login,
        register,
        logout,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

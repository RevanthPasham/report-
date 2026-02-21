import { create } from 'zustand';
import api from '../lib/axios';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  requiresOTP: boolean;
  loginEmail: string | null;
  login: (email: string, password: string, otp?: string) => Promise<{ requiresOTP?: boolean }>;
  register: (name: string, email: string, password: string) => Promise<void>;
  verifyOTP: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Initialize state safely
  let initialToken: string | null = null;
  let initialAuth = false;
  
  if (typeof window !== 'undefined') {
    try {
      initialToken = localStorage.getItem('accessToken');
      initialAuth = !!initialToken;
    } catch (e) {
      console.error('Error accessing localStorage:', e);
    }
  }

  return {
    user: null,
    accessToken: initialToken,
    isAuthenticated: initialAuth,
    requiresOTP: false,
    loginEmail: null,

  login: async (email: string, password: string, otp?: string) => {
    const response = await api.post('/auth/login', { email, password, otp });
    
    if (response.data.requiresOTP) {
      set({ requiresOTP: true, loginEmail: email });
      return { 
        requiresOTP: true,
        message: response.data.message,
        otp: response.data.otp, // OTP for testing if email fails
      };
    }

    const { accessToken, user } = response.data;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(user)); // Store user for refresh
    set({ user, accessToken, isAuthenticated: true, requiresOTP: false, loginEmail: null });
    return { requiresOTP: false };
  },

  register: async (name: string, email: string, password: string) => {
    await api.post('/auth/register', { name, email, password });
  },

  verifyOTP: async (email: string, otp: string) => {
    await api.post('/auth/verify-otp', { email, otp });
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    set({ user: null, accessToken: null, isAuthenticated: false, requiresOTP: false, loginEmail: null });
  },

  setUser: (user: User | null) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
    set({ user });
  },

  setToken: (token: string | null) => {
    if (token) {
      localStorage.setItem('accessToken', token);
    } else {
      localStorage.removeItem('accessToken');
    }
    set({ accessToken: token, isAuthenticated: !!token });
  },

  fetchUser: async () => {
    const token = get().accessToken;
    if (!token) return;

    // Try to get user from localStorage first
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        set({ user, isAuthenticated: true });
        return;
      } catch (e) {
        // Invalid stored user
      }
    }

    // If no stored user, try to fetch from API
    try {
      const response = await api.get('/auth/me');
      const user = response.data;
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, isAuthenticated: true });
    } catch (error) {
      // Token might be invalid, clear everything
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      set({ user: null, accessToken: null, isAuthenticated: false });
    }
  },
  };
});

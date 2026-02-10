import { create } from 'zustand';

interface AuthState {
  isAuthenticated: boolean;
  role: string | null;
  club: string | null;
  clubSlug: string | null;
  token: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
  login: (payload: { 
    token: string; 
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      club?: string | null;
      clubSlug?: string | null;
    }
  }) => void;
  logout: () => void;
}

const AUTH_KEY = 'campusSyncAuth';

const getInitialState = (): Omit<AuthState, 'login' | 'logout'> => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(AUTH_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
  }
  return {
    isAuthenticated: false,
    role: null,
    club: null,
    clubSlug: null,
    token: null,
    user: null,
  };
};

export const useAuthStore = create<AuthState>((set) => ({
  ...getInitialState(),
  login: ({ token, user }) => {
    const state = {
      isAuthenticated: true,
      role: user.role,
      club: user.club || null,
      clubSlug: user.clubSlug || null,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
    set(state);
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_KEY, JSON.stringify(state));
    }
  },
  logout: () => {
    set({ 
      isAuthenticated: false, 
      role: null, 
      club: null, 
      clubSlug: null, 
      token: null, 
      user: null 
    });
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_KEY);
    }
  },
}));
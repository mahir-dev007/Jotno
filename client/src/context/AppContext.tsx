import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getStoredToken, setStoredToken } from '../lib/api';
import {
  flushPendingSyncQueue,
  readLocalCache,
  syncProfileToSupabase,
  syncSupabaseSignOut,
  writeLocalCache,
} from '../lib/syncStore';

export type Lang = 'en' | 'bn';
export type ThemeMode = 'light' | 'dark';
export type UserRole = 'mother' | 'father' | 'doctor' | 'admin';

export interface UserProfile {
  id: string;
  role: UserRole;
  full_name: string;
  username: string;
  dob?: string | null;
  age?: number | null;
  phone?: string | null;
  address?: string | null;
  email: string;
  blood_type?: string | null;
  avatar_url?: string | null;
  preferred_lang: Lang;
  theme_accent?: string;
}

export interface DoctorProfile {
  user_id: string;
  specialization: string;
  is_bmdc_registered: number;
  registration_number?: string;
  years_experience: number;
  workplace?: string;
  qualifications?: string;
  consultation_mode?: string;
  fee_bdt?: number;
  verification_status: 'pending' | 'approved' | 'rejected';
  application_ref: string;
  review_notes?: string | null;
  created_at?: string;
  documents?: Array<{ label: string; fileName: string }>;
}

interface AppContextValue {
  user: UserProfile | null;
  doctorProfile: DoctorProfile | null;
  hasCompletedScreening: boolean;
  loading: boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setSession: (data: {
    token: string;
    user: UserProfile;
    doctorProfile?: DoctorProfile | null;
    hasCompletedScreening?: boolean;
  }) => void;
  refreshMe: () => Promise<void>;
  setHasCompletedScreening: (v: boolean) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [doctorProfile, setDoctorProfile] = useState<DoctorProfile | null>(null);
  const [hasCompletedScreening, setHasCompletedScreening] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('mj_lang');
    return saved === 'bn' ? 'bn' : 'en';
  });
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('mj_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#120822' : '#3E1C71');
    }
    // Sync native Android/iOS Capacitor StatusBar when running inside the mobile app
    import('@capacitor/status-bar')
      .then(({ StatusBar, Style }) => {
        StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => {});
        StatusBar.setBackgroundColor({ color: isDark ? '#120822' : '#F3E8FF' }).catch(() => {});
      })
      .catch(() => {
        // Web browser — ignore
      });
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    localStorage.setItem('mj_theme', next);
    if (getStoredToken()) {
      apiFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ themeAccent: next }),
      }).catch(() => {});
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      localStorage.setItem('mj_lang', next);
      if (getStoredToken()) {
        apiFetch('/api/auth/profile', {
          method: 'PATCH',
          body: JSON.stringify({ preferredLang: next }),
        }).catch(() => {});
      }
    },
    []
  );

  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setDoctorProfile(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch<{
        user: UserProfile;
        doctorProfile?: DoctorProfile | null;
        hasCompletedScreening?: boolean;
      }>('/api/auth/me');
      setUser(data.user);
      setDoctorProfile(data.doctorProfile || null);
      setHasCompletedScreening(data.hasCompletedScreening ?? true);
      writeLocalCache('session_user', data.user);
      if (data.user.preferred_lang === 'bn' || data.user.preferred_lang === 'en') {
        setLangState(data.user.preferred_lang);
        localStorage.setItem('mj_lang', data.user.preferred_lang);
      }
      if (data.user.theme_accent === 'dark' || data.user.theme_accent === 'light') {
        setThemeState(data.user.theme_accent);
        localStorage.setItem('mj_theme', data.user.theme_accent);
      }
      flushPendingSyncQueue().catch(() => {});
    } catch {
      // Preserve cached user profile gracefully if transient network error occurs
      const cached = readLocalCache<UserProfile | null>('session_user', null);
      if (cached && getStoredToken()) {
        setUser(cached);
      } else {
        setStoredToken(null);
        setUser(null);
        setDoctorProfile(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const setSession = useCallback(
    (data: {
      token: string;
      user: UserProfile;
      doctorProfile?: DoctorProfile | null;
      hasCompletedScreening?: boolean;
    }) => {
      setStoredToken(data.token);
      setUser(data.user);
      setDoctorProfile(data.doctorProfile || null);
      setHasCompletedScreening(data.hasCompletedScreening ?? true);
      writeLocalCache('session_user', data.user);
      syncProfileToSupabase(data.user as unknown as Record<string, unknown>).catch(() => {});
      flushPendingSyncQueue().catch(() => {});
    },
    []
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    writeLocalCache('session_user', null);
    writeLocalCache('profile', null);
    writeLocalCache('chat_mother', []);
    writeLocalCache('chat_father', []);
    syncSupabaseSignOut().catch(() => {});
    setUser(null);
    setDoctorProfile(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        doctorProfile,
        hasCompletedScreening,
        loading,
        lang,
        setLang,
        theme,
        setTheme,
        toggleTheme,
        setSession,
        refreshMe,
        setHasCompletedScreening,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseReady } from '../lib/supabase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [runOnboarding, setRunOnboarding] = useState(false);

  // ──────────────────────────────────────
  // On mount: check for existing Supabase session
  // ──────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseReady()) {
      setLoading(false);
      return;
    }

    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          await loadProfile(session.user.id);
        }
      } catch (err) {
        console.warn('Session init error:', err);
      }
      setLoading(false);
    };

    initSession();

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await loadProfile(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      }
    );

    return () => subscription?.unsubscribe();
  }, []);

  // ──────────────────────────────────────
  // Load user profile from Supabase
  // ──────────────────────────────────────
  const loadProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      setUser({
        id: userId,
        displayName: data.display_name,
        avatarUrl: data.avatar_url,
        petSpecies: data.pet_species,
        equippedItems: data.equipped_items || [],
        xp: data.xp || 0,
        level: data.level || 1,
        streak: data.streak || 0,
        title: data.title,
      });
    } catch (err) {
      console.warn('Profile load error:', err);
    }
  };

  // ──────────────────────────────────────
  // Auth Actions
  // ──────────────────────────────────────
  const openModal = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };
  const closeModal = () => setAuthModalOpen(false);

  const login = async (userData) => {
    if (isSupabaseReady()) {
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: userData.email,
          password: userData.password,
        });
        if (error) throw error;
        closeModal();
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    } else {
      // Demo / offline mode fallback
      setUser({
        ...userData,
        id: 'demo-' + Date.now(),
        avatarUrl: userData.avatarUrl || null,
        petSpecies: userData.petSpecies || null,
        equippedItems: userData.equippedItems || [],
        streak: userData.streak || 5,
      });
      closeModal();
      return { success: true };
    }
  };

  const signup = async (userData) => {
    if (isSupabaseReady()) {
      try {
        const { error } = await supabase.auth.signUp({
          email: userData.email,
          password: userData.password,
          options: {
            data: { display_name: userData.displayName },
          },
        });
        if (error) throw error;
        closeModal();
        setRunOnboarding(true);
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    } else {
      // Demo mode fallback
      const newUser = {
        ...userData,
        id: 'demo-' + Date.now(),
        avatarUrl: null,
        petSpecies: null,
        equippedItems: [],
        streak: 0,
      };
      setUser(newUser);
      closeModal();
      setRunOnboarding(true);
      return { success: true };
    }
  };

  const logout = async () => {
    if (isSupabaseReady()) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  // ──────────────────────────────────────
  // Profile Updates (synced to Supabase when available)
  // ──────────────────────────────────────
  const updateProfile = async (updates) => {
    setUser(prev => ({ ...prev, ...updates }));

    if (isSupabaseReady() && user?.id && !user.id.startsWith('demo-')) {
      try {
        // Map camelCase to snake_case for DB
        const dbUpdates = {};
        if (updates.displayName !== undefined) dbUpdates.display_name = updates.displayName;
        if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl;
        if (updates.petSpecies !== undefined) dbUpdates.pet_species = updates.petSpecies;
        if (updates.equippedItems !== undefined) dbUpdates.equipped_items = updates.equippedItems;
        if (updates.xp !== undefined) dbUpdates.xp = updates.xp;
        if (updates.level !== undefined) dbUpdates.level = updates.level;
        if (updates.streak !== undefined) dbUpdates.streak = updates.streak;
        if (updates.title !== undefined) dbUpdates.title = updates.title;

        if (Object.keys(dbUpdates).length > 0) {
          await supabase.from('profiles').update(dbUpdates).eq('id', user.id);
        }
      } catch (err) {
        console.warn('Profile sync error:', err);
      }
    }
  };

  const addXP = async (amount) => {
    if (!user) return;

    const newXp = Math.max(0, (user.xp || 0) + amount);
    const newLevel = Math.floor(newXp / 100) + 1;

    setUser(prev => ({ ...prev, xp: newXp, level: newLevel }));

    if (isSupabaseReady() && user?.id && !user.id.startsWith('demo-')) {
      try {
        await supabase
          .from('profiles')
          .update({ xp: newXp, level: newLevel })
          .eq('id', user.id);
      } catch (err) {
        console.warn('XP sync error:', err);
      }
    }
  };

  // ──────────────────────────────────────
  // Context Value
  // ──────────────────────────────────────
  const value = {
    user,
    loading,
    isAuthModalOpen,
    authMode,
    runOnboarding,
    openModal,
    closeModal,
    login,
    signup,
    logout,
    addXP,
    updateProfile,
    setRunOnboarding,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

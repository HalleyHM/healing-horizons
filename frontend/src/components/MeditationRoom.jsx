import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Headphones, Wind, Users, Circle } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { supabase, isSupabaseReady } from '../lib/supabase';
import { useTranslation } from 'react-i18next';

export const MeditationRoom = () => {
  const { t } = useTranslation();
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10 * 60); // Default 10 minutes
  const { user, addXP } = useAuth();
  const [sessionCompleted, setSessionCompleted] = useState(false);

  // ── Group Meditation (Realtime Presence) ──
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [presenceChannel, setPresenceChannel] = useState(null);

  // Join group meditation presence
  useEffect(() => {
    if (!isSupabaseReady() || !user?.id || user.id.startsWith('demo-')) return;

    const channel = supabase.channel('meditation-room', {
      config: { presence: { key: user.id } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const users = Object.values(state).flat().map(p => ({
          id: p.user_id,
          name: p.display_name,
          meditating: p.is_meditating,
        }));
        setOnlineUsers(users);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: user.id,
            display_name: user.displayName,
            is_meditating: false,
            joined_at: new Date().toISOString(),
          });
        }
      });

    setPresenceChannel(channel);

    return () => {
      channel.untrack();
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Broadcast meditation state changes
  useEffect(() => {
    if (!presenceChannel || !user?.id || user.id.startsWith('demo-')) return;

    presenceChannel.track({
      user_id: user.id,
      display_name: user.displayName,
      is_meditating: isActive,
      joined_at: new Date().toISOString(),
    });
  }, [isActive, presenceChannel]);

  // ── Timer Logic ──
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      setSessionCompleted(true);
      addXP(100);

      // Save session to DB
      if (isSupabaseReady() && user?.id && !user.id.startsWith('demo-')) {
        supabase.from('meditation_sessions').insert({
          user_id: user.id,
          duration_seconds: 10 * 60,
          xp_earned: 100,
        }).then(({ error }) => {
          if (error) console.warn('Session save error:', error);
        });
      }

      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, addXP, user]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(10 * 60);
    setSessionCompleted(false);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const meditatingCount = onlineUsers.filter(u => u.meditating).length;

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-24 relative">
      <div className="absolute inset-0 bg-blue-100/10 dark:bg-blue-900/10 backdrop-blur-3xl rounded-[4rem] pointer-events-none" />
      
      <div className="text-center mb-16 relative z-10">
        <h2 className="text-4xl font-serif text-gray-900 dark:text-blue-200 mb-4 flex items-center justify-center gap-3">
          <Wind className="text-blue-400 animate-pulse" /> {t('meditation.title')}
        </h2>
        <p className="text-gray-500 dark:text-blue-100/50">{t('meditation.desc')}</p>
      </div>

      <div className="flex flex-col items-center justify-center relative z-10">
        {/* Group Meditation Presence Bar */}
        {onlineUsers.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-10 flex items-center gap-3 bg-white/60 dark:bg-white/5 backdrop-blur-md px-6 py-3 rounded-full border border-blue-100 dark:border-blue-900/30 shadow-sm"
          >
            <Users size={18} className="text-blue-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-blue-200">
              {onlineUsers.length} online
            </span>
            {meditatingCount > 0 && (
              <span className="text-sm text-green-500 font-medium flex items-center gap-1.5 ml-2 border-l border-gray-200 dark:border-white/10 pl-3">
                <Circle size={8} className="fill-green-500" />
                {meditatingCount} meditating now
              </span>
            )}
            {/* Avatars */}
            <div className="flex -space-x-2 ml-2">
              {onlineUsers.slice(0, 5).map((u, i) => (
                <div 
                  key={u.id || i}
                  className={`w-7 h-7 rounded-full border-2 border-white dark:border-[#1a1a24] bg-pastel-purple/30 flex items-center justify-center text-xs font-bold text-pastel-purple ${u.meditating ? 'ring-2 ring-green-400' : ''}`}
                  title={u.name}
                >
                  {u.name?.charAt(0) || '?'}
                </div>
              ))}
              {onlineUsers.length > 5 && (
                <div className="w-7 h-7 rounded-full border-2 border-white dark:border-[#1a1a24] bg-gray-200 dark:bg-white/10 flex items-center justify-center text-xs font-bold text-gray-500">
                  +{onlineUsers.length - 5}
                </div>
              )}
            </div>
          </motion.div>
        )}

        <motion.div 
          animate={isActive ? { scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] } : {}}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="relative flex items-center justify-center"
        >
          {/* Breathing Circles */}
          {isActive && (
             <>
                <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="absolute w-[300px] h-[300px] rounded-full border-2 border-blue-300/30 dark:border-blue-500/20" />
                <motion.div animate={{ scale: [1, 2, 1], opacity: [0.3, 0, 0.3] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute w-[300px] h-[300px] rounded-full border-2 border-blue-300/30 dark:border-blue-500/20" />
             </>
          )}

          <div className="w-[300px] h-[300px] bg-white/70 dark:bg-black/30 backdrop-blur-xl rounded-full shadow-2xl flex flex-col items-center justify-center border border-white/20 z-10">
            <div className="text-6xl font-mono text-gray-800 dark:text-blue-100 mb-4 tracking-wider">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
            
            <div className="flex gap-4">
               <button onClick={toggleTimer} className="w-14 h-14 bg-pastel-purple text-gray-900 rounded-full flex items-center justify-center shadow-lg shadow-pastel-purple/30 hover:scale-105 transition-transform">
                 {isActive ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
               </button>
               <button onClick={resetTimer} className="w-14 h-14 bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-white rounded-full flex items-center justify-center hover:scale-105 transition-transform">
                 <RotateCcw size={20} />
               </button>
            </div>
          </div>
        </motion.div>

        {sessionCompleted && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-12 text-center text-green-500 bg-green-50 dark:bg-green-900/20 px-8 py-4 rounded-full border border-green-200 dark:border-green-800 flex items-center gap-2">
            <Headphones /> Session Complete! Taking a deep breath... +100 XP awarded to your Profile.
          </motion.div>
        )}
      </div>
    </section>
  );
};

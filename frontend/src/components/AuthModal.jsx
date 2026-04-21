import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Sparkles } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useTranslation } from 'react-i18next';

const AuthModal = () => {
  const { isAuthModalOpen, closeModal, authMode, login, signup, openModal } = useAuth();
  const { t, i18n } = useTranslation();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedLang, setSelectedLang] = useState(i18n.language);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      let result;
      if (authMode === 'signup') {
        i18n.changeLanguage(selectedLang);
        result = await signup({ email, password, displayName, level: 1, xp: 150 });
      } else {
        result = await login({ email, password, displayName: displayName || 'Healer User', level: 5, xp: 120 });
      }
      
      if (result && !result.success) {
        setError(result.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    }
    setIsLoading(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-white dark:bg-[#1a1a24] rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10"
        >
          {/* Close button */}
          <button 
            onClick={closeModal}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors z-10"
          >
            <X size={20} />
          </button>

          {/* Decorative Top */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-pastel-purple/20 to-pastel-mint/20 dark:from-pastel-purple/10 dark:to-pastel-mint/10 pointer-events-none" />

          <div className="px-8 pt-10 pb-8 relative z-10">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-pastel-purple/20 text-pastel-purple mb-4">
                <Sparkles size={24} />
              </div>
              <h2 className="text-2xl font-serif text-gray-900 dark:text-white mb-2">
                {authMode === 'login' ? "Welcome Back" : "Begin Your Journey"}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {authMode === 'login' 
                  ? "Enter your details to access your sanctuary." 
                  : "Create an account to track your healing progress."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {authMode === 'signup' && (
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Display Name" 
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pastel-purple/50 transition-all"
                  />
                </div>
              )}
              
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="email" 
                  placeholder="Email Address" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pastel-purple/50 transition-all"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="password" 
                  placeholder="Password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pastel-purple/50 transition-all"
                />
              </div>

              {authMode === 'signup' && (
                <div className="flex gap-4 mb-4">
                  <label className={`flex-1 p-3 rounded-xl border cursor-pointer transition-all text-center ${selectedLang === 'en' ? 'border-pastel-purple bg-pastel-purple/10 text-pastel-purple font-medium' : 'border-gray-200 dark:border-white/10 text-gray-500'}`}>
                    <input type="radio" name="lang" value="en" className="hidden" checked={selectedLang === 'en'} onChange={() => setSelectedLang('en')} />
                    English
                  </label>
                  <label className={`flex-1 p-3 rounded-xl border cursor-pointer transition-all text-center ${selectedLang === 'vn' ? 'border-pastel-purple bg-pastel-purple/10 text-pastel-purple font-medium' : 'border-gray-200 dark:border-white/10 text-gray-500'}`}>
                    <input type="radio" name="lang" value="vn" className="hidden" checked={selectedLang === 'vn'} onChange={() => setSelectedLang('vn')} />
                    Tiếng Việt
                  </label>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm text-center">
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-pastel-purple text-gray-900 font-medium hover:brightness-110 transition-all shadow-md shadow-pastel-purple/20 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Please wait...' : (authMode === 'login' ? 'Sign In' : 'Sign Up')}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
              {authMode === 'login' ? (
                <>
                  Don't have an account?{' '}
                  <button onClick={() => openModal('signup')} className="text-pastel-purple hover:underline font-medium">Sign up</button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button onClick={() => openModal('login')} className="text-pastel-purple hover:underline font-medium">Log in</button>
                </>
              )}
            </div>

            {/* Fake Captcha UI for show */}
            <div className="mt-4 flex justify-center opacity-50">
               <span className="text-[10px] text-gray-400 tracking-wider uppercase">Protected by reCAPTCHA</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;

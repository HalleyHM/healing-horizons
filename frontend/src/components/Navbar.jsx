import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, LogOut } from 'lucide-react';

import LocalClock from './LocalClock';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../store/AuthContext';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, openModal, logout } = useAuth();

  const handleNavClick = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const toggleLanguage = () => {
    // Luân phiên giữa tiếng Anh và tiếng Việt
    const newLang = i18n.language === 'en' ? 'vn' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/60 dark:bg-[#121212]/60 border-b border-gray-200 dark:border-white/10 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Section */}
          <div className="flex-shrink-0 flex items-center cursor-pointer hover:opacity-80 transition-opacity">
            <span className="font-serif text-2xl tracking-wide text-pastel-purple font-bold">
              {t('navbar.healing_horizons')}
            </span>
          </div>

          {/* Center Navigation Links (Hidden on small screens) */}
          <div className="hidden lg:flex flex-1 justify-center items-center gap-8 text-sm font-medium text-gray-500 dark:text-gray-300">
             <button onClick={() => handleNavClick('hero')} className="hover:text-pastel-purple hover:-translate-y-0.5 transition-all">{user ? 'Dashboard' : 'Home'}</button>
             <button onClick={() => handleNavClick('lab')} className="hover:text-pastel-purple hover:-translate-y-0.5 transition-all">Lab</button>
             <button onClick={() => handleNavClick('meditation')} className="hover:text-pastel-purple hover:-translate-y-0.5 transition-all">Meditation</button>
             <button onClick={() => handleNavClick('soul-garden')} className="hover:text-pastel-purple hover:-translate-y-0.5 transition-all">Garden</button>
          </div>

          {/* Right portion: Clock, Theme, Lang, Auth */}
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block">
              <LocalClock />
            </div>

            <div className="h-6 w-px bg-gray-300 dark:bg-white/20 mx-2"></div>

            <button
              onClick={toggleLanguage}
              className="tour-step-language flex items-center space-x-1 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              title="Change Language"
            >
              <Globe className="w-5 h-5 opacity-80" />
              <span className="text-xs font-semibold uppercase opacity-80">
                {i18n.language === 'vn' ? 'VN' : 'EN'}
              </span>
            </button>

            <div className="tour-step-theme flex items-center">
              <ThemeToggle />
            </div>

            <div className="h-6 w-px bg-gray-300 dark:bg-white/20 mx-1 hidden sm:block"></div>

            {user ? (
              <div className="flex items-center space-x-4">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-semibold">{user.displayName}</span>
                  <span className="text-xs text-pastel-purple">Lvl {user.level} • {user.xp} XP</span>
                </div>
                <button onClick={logout} className="p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-colors" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <>
                <button onClick={() => openModal('login')} className="hidden sm:inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors duration-300">
                  {t('navbar.login')}
                </button>
                <button onClick={() => openModal('signup')} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full bg-pastel-purple text-gray-900 hover:brightness-110 shadow-sm transition-all duration-300">
                  {t('navbar.signup')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

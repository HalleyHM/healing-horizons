import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Camera, Flame, Star, Award, Gift, ChevronRight } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { PetShop } from './PetShop';
import { useTranslation } from 'react-i18next';

// Pet Species definitions mapped to simple emojis/SVGs for demo
const PET_SPECIES = [
  { id: 'cloud_bunny', name: 'Cloud Bunny', bio: 'A soft bunny made of dreams. Loves peaceful music.', icon: '🐇', color: 'bg-blue-50 text-blue-400' },
  { id: 'fat_cat', name: 'Marshmallow Cat', bio: 'A chonky cat that absorbs your stress by napping.', icon: '🐱', color: 'bg-orange-50 text-orange-400' },
  { id: 'bean_plant', name: 'Sprout Bean', bio: 'A little bean that grows alongside your healing journey.', icon: '🌱', color: 'bg-green-50 text-green-500' }
];

export const Dashboard = () => {
  const { t } = useTranslation();
  const { user, updateProfile, openModal } = useAuth();
  const fileInputRef = useRef(null);
  const containerRef = useRef(null);
  const [showPetSelect, setShowPetSelect] = useState(!user?.petSpecies);
  const [isShopOpen, setIsShopOpen] = useState(false);

  if (!user) {
    return (
      <div className={`w-full max-w-7xl mx-auto px-4 py-20 text-center relative ${isShopOpen ? 'z-[100]' : 'z-10'}`}>
        <div className="bg-white/50 dark:bg-white/5 backdrop-blur-md rounded-[3rem] p-12 border border-gray-100 dark:border-white/10 shadow-lg">
          <h2 className="text-3xl font-serif text-gray-900 dark:text-pastel-purple mb-6">{t('dashboard.greeting')}</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">{t('dashboard.guest_desc')}</p>
          <button onClick={() => openModal('signup')} className="px-8 py-3 rounded-full bg-pastel-purple text-gray-900 font-medium hover:brightness-110 transition-all shadow-md">
            {t('dashboard.get_started')}
          </button>
        </div>
      </div>
    );
  }

  // Handle Avatar Upload simulation
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Create a local blob URL to simulate file upload
      const imageUrl = URL.createObjectURL(file);
      updateProfile({ avatarUrl: imageUrl });
    }
  };

  const handleSelectPet = (petId) => {
    updateProfile({ petSpecies: petId });
    setShowPetSelect(false);
  };

  const currentPet = PET_SPECIES.find(p => p.id === user.petSpecies);
  
  // Calculate Progress (XP to next level = 100)
  const currentLevelXp = user.xp % 100;
  const progressPercentage = (currentLevelXp / 100) * 100;

  return (
    <div className={`w-full max-w-7xl mx-auto px-4 py-12 relative min-h-[80vh] ${isShopOpen ? 'z-[100]' : 'z-10'}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: User Profile & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="bg-white/80 dark:bg-[#1a1a24]/90 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-sm border border-gray-100 dark:border-white/5 relative overflow-hidden"
          >
            {/* Background Blob */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-pastel-purple/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            
            <div className="flex flex-col items-center text-center relative z-10">
              {/* Avatar Upload Area */}
              <div className="relative group mb-4">
                <div className="w-28 h-28 rounded-full border-4 border-white dark:border-[#2a2a35] shadow-lg overflow-hidden bg-gray-100 dark:bg-black/20 flex items-center justify-center">
                  {user.avatarUrl ? (
                     <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                     <span className="text-4xl font-serif text-pastel-purple">{user.displayName.charAt(0)}</span>
                  )}
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                >
                  <Camera size={16} />
                </button>
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" />
              </div>

              <h2 className="text-2xl font-serif text-gray-900 dark:text-white font-bold">{user.displayName}</h2>
              <div className="inline-flex items-center gap-1.5 mt-2 bg-gray-100 dark:bg-white/5 px-3 py-1 rounded-full">
                 <Award size={14} className="text-pastel-purple" />
                 <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{t('dashboard.level', { level: user.level })}</span>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className="mt-8">
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span className="text-gray-500 dark:text-gray-400">{t('dashboard.xp_progress')}</span>
                <span className="text-pastel-purple">{currentLevelXp} / 100 XP</span>
              </div>
              <div className="h-3 w-full bg-gray-100 dark:bg-black/30 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }} animate={{ width: `${progressPercentage}%` }} transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-blue-400 to-pastel-purple rounded-full"
                />
              </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 gap-4 mt-8">
               <div className="bg-orange-50 dark:bg-orange-900/10 p-4 rounded-3xl border border-orange-100 dark:border-orange-500/10 flex flex-col items-center">
                 <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-500 flex items-center justify-center mb-2">
                   <Flame size={20} />
                 </div>
                 <span className="text-2xl font-bold text-gray-900 dark:text-white">{user.streak}</span>
                 <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t('dashboard.streak')}</span>
               </div>
               <div className="bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-3xl border border-yellow-100 dark:border-yellow-500/10 flex flex-col items-center">
                 <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-500/20 text-yellow-500 flex items-center justify-center mb-2">
                   <Star size={20} />
                 </div>
                 <span className="text-2xl font-bold text-gray-900 dark:text-white">{user.xp * 2}</span>
                 <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{t('dashboard.coins')}</span>
               </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Pet Area */}
        <div className="lg:col-span-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="h-full bg-white/70 dark:bg-[#1a1a24]/80 backdrop-blur-xl rounded-[3rem] p-8 lg:p-12 shadow-sm border border-gray-100 dark:border-white/5 flex flex-col relative overflow-hidden"
          >
            {showPetSelect || !user.petSpecies ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-pastel-purple/20 text-pastel-purple mb-6">
                  <Gift size={32} />
                </div>
                <h3 className="text-3xl font-serif text-gray-900 dark:text-white mb-4">{t('dashboard.choose_companion')}</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-10 max-w-md">{t('dashboard.adopt_desc')}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl">
                  {PET_SPECIES.map(pet => (
                    <motion.button 
                      whileHover={{ y: -10 }} whileTap={{ scale: 0.95 }}
                      key={pet.id}
                      onClick={() => handleSelectPet(pet.id)}
                      className={`p-6 rounded-[2rem] border-2 border-transparent hover:border-pastel-purple transition-all shadow-sm flex flex-col items-center text-center bg-white dark:bg-white/5 dark:hover:bg-white/10`}
                    >
                      <div className={`w-24 h-24 rounded-full flex items-center justify-center text-5xl mb-4 ${pet.color}`}>
                        {pet.icon}
                      </div>
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{pet.name}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{pet.bio}</p>
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center">
                {/* Pet Environment Ground */}
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[80%] h-[150px] bg-gradient-to-t from-gray-100/50 to-transparent dark:from-white/5 rounded-[100%] blur-sm pointer-events-none" />
                
                {/* Pet Status Header */}
                <div className="absolute top-8 left-8 right-8 flex justify-between items-start">
                   <div>
                     <h3 className="text-2xl font-serif font-bold text-gray-900 dark:text-white flex items-center gap-3">
                       {currentPet?.name}
                       <span className="text-sm font-medium px-3 py-1 bg-green-100 text-green-600 rounded-full">{t('dashboard.pet_happy')}</span>
                     </h3>
                     <p className="text-sm text-gray-500 mt-1">{t('dashboard.pet_energy')}</p>
                   </div>
                   <button onClick={() => setIsShopOpen(true)} className="flex items-center gap-2 text-sm font-medium text-pastel-purple hover:underline bg-pastel-purple/10 px-4 py-2 rounded-full transition-colors">
                     {t('dashboard.open_shop')} <ChevronRight size={16} />
                   </button>
                </div>

                {/* Animated Pet Display 3D */}
                <InteractivePet3D user={user} currentPet={currentPet} />

                {/* Micro-interaction indicator */}
                <div className="mt-16 text-center text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Star size={16} className="text-yellow-400" />
                  {t('dashboard.pet_joy')}
                </div>
              </div>
            )}
          </motion.div>
        </div>

      </div>
      <PetShop isOpen={isShopOpen} onClose={() => setIsShopOpen(false)} />
    </div>
  );
};

// High-performance 3D Pet Component preventing main dashboard re-renders
const InteractivePet3D = ({ user, currentPet }) => {
  return (
    <div className="relative z-10 w-48 h-48 sm:w-72 sm:h-72 cursor-pointer flex items-center justify-center">
      <div className={`absolute inset-0 rounded-full flex items-center justify-center text-[8rem] sm:text-[10rem] clay-3d ${currentPet?.color}`}>
        {currentPet?.icon || '🐰'}
      </div>
    </div>
  );
};

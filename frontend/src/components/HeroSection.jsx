import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Sparkles, Leaf, Cloud, Heart, Music, Moon, Sun, Bird } from 'lucide-react';
import { useTheme } from '../utils/theme';

const MeteorShower = () => {
  const meteors = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    top: `${Math.random() * -50}%`,
    left: `${Math.random() * 100 + 20}%`, 
    delay: Math.random() * 5,
    duration: Math.random() * 1.5 + 1.5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Background Orbs / Glow for night */}
      <div className="absolute top-1/2 left-1/4 w-[500px] h-[300px] bg-blue-900/20 rounded-[100%] blur-[120px] -rotate-12 mix-blend-screen" />
      <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-purple-900/20 rounded-[100%] blur-[100px] rotate-45 mix-blend-screen" />

      {meteors.map((meteor) => (
        <motion.div
          key={meteor.id}
          className="absolute h-0.5 w-[150px] bg-gradient-to-r from-blue-200 to-transparent rounded-full drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]"
          style={{ top: meteor.top, left: meteor.left, rotate: "-45deg" }}
          animate={{
            x: [100, -2000],
            y: [-100, 2000],
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: meteor.duration,
            repeat: Infinity,
            delay: meteor.delay,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
};

const DaySkyTheme = () => {
  const leaves = Array.from({ length: 9 }).map((_, i) => ({
    id: i,
    top: `${Math.random() * -20}vh`,
    left: `${Math.random() * 100}vw`,
    scale: Math.random() * 0.5 + 0.5,
    duration: Math.random() * 10 + 10,
    swayDuration: Math.random() * 3 + 2,
    delay: Math.random() * 5
  }));
  const clouds = Array.from({ length: 4 }).map((_, i) => ({
    id: i,
    top: `${Math.random() * 40}%`,
    delay: Math.random() * 5,
    duration: Math.random() * 20 + 25,
    scale: Math.random() * 1 + 0.8,
    opacity: Math.random() * 0.5 + 0.3
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Sun */}
      <motion.div 
        className="absolute top-[10%] right-[15%] text-yellow-500 opacity-90"
        animate={{ rotate: 360, scale: [1, 1.05, 1] }}
        transition={{ rotate: { duration: 60, repeat: Infinity, ease: "linear" }, scale: { duration: 4, repeat: Infinity, ease: "easeInOut" } }}
      >
        <Sun size={120} className="fill-yellow-200 drop-shadow-[0_0_40px_rgba(250,204,21,0.5)]" strokeWidth={1.5} />
      </motion.div>

      {/* Clouds */}
      {clouds.map(cloud => (
        <motion.div
           key={`cloud-${cloud.id}`}
           className="absolute text-white"
           style={{ top: cloud.top, scale: cloud.scale, opacity: cloud.opacity, left: "-30%" }}
           animate={{ x: ["0vw", "130vw"] }}
           transition={{ duration: cloud.duration, repeat: Infinity, ease: "linear", delay: cloud.delay }}
        >
          <Cloud size={160} className="fill-white drop-shadow-xl" strokeWidth={0} />
        </motion.div>
      ))}

      {/* Falling Leaves */}
      {leaves.map(leaf => (
        <motion.div
           key={`leaf-${leaf.id}`}
           className="absolute text-green-300 dark:text-green-500 opacity-60"
           style={{ top: leaf.top, left: leaf.left, scale: leaf.scale }}
           animate={{ 
             y: ["-10vh", "110vh"],
             x: ["-20px", "20px", "-20px"],
             rotate: [0, 180, 360]
           }}
           transition={{ 
             y: { duration: leaf.duration, repeat: Infinity, ease: "linear", delay: leaf.delay }, 
             x: { duration: leaf.swayDuration, repeat: Infinity, ease: "easeInOut" },
             rotate: { duration: leaf.duration, repeat: Infinity, ease: "linear" }
           }}
        >
          <Leaf size={24} strokeWidth={1.5} />
        </motion.div>
      ))}
    </div>
  );
};

const HeroSection = () => {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  // Parallax effects
  const yText = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacityText = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  
  const yPet1 = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const yPet2 = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const yPet3 = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const yPet4 = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const yPet5 = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"]);

  return (
    <div 
      ref={containerRef}
      className="relative h-[90vh] flex items-center justify-center overflow-hidden"
    >
      {isDark ? <MeteorShower /> : <DaySkyTheme />}

      {/* Floating Pet Elements */}
      <motion.div 
        style={{ y: yPet1 }}
        animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }}
        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
        className="absolute left-[20%] top-1/3 opacity-90"
      >
        <div className="w-24 h-24 bg-white/80 dark:bg-white/10 backdrop-blur-xl rounded-[2rem] shadow-xl border border-gray-200 dark:border-white/20 flex items-center justify-center">
          <Sparkles className="w-10 h-10 text-pastel-purple" />
        </div>
      </motion.div>

      <motion.div 
        style={{ y: yPet2 }}
        animate={{ y: [0, 20, 0], rotate: [0, -10, 10, 0] }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut", delay: 1 }}
        className="absolute right-[20%] bottom-1/3 opacity-90"
      >
        <div className="w-20 h-20 bg-white/80 dark:bg-white/10 backdrop-blur-xl rounded-full shadow-xl border border-gray-200 dark:border-white/20 flex items-center justify-center">
          <Leaf className="w-8 h-8 text-pastel-mint" />
        </div>
      </motion.div>

      {/* Additional Floating Widgets to fill the void */}
      <motion.div 
        style={{ y: yPet3 }}
        animate={{ y: [0, -10, 0], x: [0, 10, 0], rotate: [0, 10, -10, 0] }}
        transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 0.5 }}
        className="absolute left-[10%] bottom-1/4 opacity-80"
      >
        <div className="w-16 h-16 bg-white/70 dark:bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 flex items-center justify-center">
          <Cloud className="w-6 h-6 text-blue-500 dark:text-blue-400" />
        </div>
      </motion.div>

      <motion.div 
        style={{ y: yPet4 }}
        animate={{ y: [0, 15, 0], scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 2 }}
        className="absolute right-[12%] top-1/4 opacity-80"
      >
        <div className="w-14 h-14 bg-white/70 dark:bg-white/5 backdrop-blur-md rounded-full shadow-lg border border-gray-200 dark:border-white/10 flex items-center justify-center relative">
           <Heart className="w-5 h-5 text-pink-500 hover:fill-pink-500 fill-pink-500/20 dark:text-pink-400 dark:fill-pink-400/20 transition-all cursor-pointer" />
        </div>
      </motion.div>

      <motion.div 
        style={{ y: yPet5 }}
        animate={{ y: [0, -25, 0], rotate: [0, 45, 0] }}
        transition={{ repeat: Infinity, duration: 9, ease: "easeInOut", delay: 1.5 }}
        className="absolute left-1/2 top-[10%] opacity-80 ml-[-250px]"
      >
        <div className="w-12 h-12 bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-full shadow-md border border-gray-200 dark:border-white/10 flex items-center justify-center">
          <Music className="w-5 h-5 text-purple-500 dark:text-purple-400" />
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div 
        style={{ y: yText, opacity: opacityText }}
        className="relative z-10 text-center max-w-3xl px-6"
      >
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-5xl md:text-7xl font-serif text-pastel-purple mb-6 leading-tight"
        >
          {t('hero.title')}
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="text-lg md:text-xl mb-10 leading-relaxed max-w-2xl mx-auto font-medium"
        >
          <span className="bg-gradient-to-r from-blue-500 to-pastel-purple text-transparent bg-clip-text dark:from-blue-300 dark:to-[#dcd3ff] drop-shadow-sm">
            {t('hero.subtitle')}
          </span>
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button className="tour-step-start px-8 py-4 rounded-full bg-pastel-purple text-gray-900 hover:brightness-110 shadow-lg shadow-pastel-purple/30 transition-all duration-300 font-medium text-lg w-full sm:w-auto hover:-translate-y-1">
            {t('hero.cta_start')}
          </button>
          <button className="px-8 py-4 rounded-full bg-white dark:bg-white/5 border border-pastel-purple/30 text-gray-800 dark:text-gray-200 hover:bg-pastel-purple/5 transition-all duration-300 font-medium text-lg w-full sm:w-auto hover:-translate-y-1">
            {t('hero.cta_community')}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default HeroSection;

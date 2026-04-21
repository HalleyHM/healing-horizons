import React, { useRef, lazy, Suspense } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import OnboardingTour from './components/OnboardingTour';
import { useAuth } from './store/AuthContext';

import { Dashboard } from './components/Dashboard';

// ── Lazy-loaded heavy components for code-splitting ──
const HeroSection = lazy(() => import('./components/HeroSection'));
const PersonalityLab = lazy(() => import('./components/PersonalityLab').then(m => ({ default: m.PersonalityLab })));
const MeditationRoom = lazy(() => import('./components/MeditationRoom').then(m => ({ default: m.MeditationRoom })));
const SoulGarden = lazy(() => import('./components/SoulGarden').then(m => ({ default: m.SoulGarden })));
const AIChatbot = lazy(() => import('./components/AIChatbot').then(m => ({ default: m.AIChatbot })));

// Loading fallback for lazy components
const SectionLoader = () => (
  <div className="w-full flex items-center justify-center py-32">
    <div className="w-10 h-10 border-4 border-pastel-purple/30 border-t-pastel-purple rounded-full animate-spin" />
  </div>
);

function App() {
  const { user } = useAuth();
  
  // Custom Parallax Background Scroll Provider
  const { scrollYProgress } = useScroll();
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  const SectionWrapper = ({ id, children }) => (
    <motion.section 
      id={id}
      initial={{ opacity: 0, y: 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="relative z-10 w-full"
    >
      {children}
    </motion.section>
  );

  return (
    <div className="min-h-screen flex flex-col font-sans relative overflow-x-hidden">
      {/* Global Parallax Background Layer */}
      <div 
        className="fixed inset-0 pointer-events-none z-0"
      >
        <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] bg-pastel-purple/10 dark:bg-purple-900/10 rounded-full blur-[120px] animate-float-particle" />
        <div className="absolute bottom-[20%] right-[10%] w-[600px] h-[600px] bg-blue-300/10 dark:bg-blue-900/10 rounded-full blur-[150px] animate-float-particle" style={{ animationDelay: '-4s' }} />
      </div>

      <div className="relative z-50">
        <OnboardingTour />
        <AuthModal />
        <Navbar />
      </div>
      
      <Suspense fallback={<SectionLoader />}>
        <main className="flex-grow flex flex-col relative z-10 space-y-32 pb-32">
          <SectionWrapper id="hero">
            {user ? <Dashboard /> : <HeroSection />}
          </SectionWrapper>
          
          <SectionWrapper id="lab">
            <PersonalityLab />
          </SectionWrapper>
          
          <SectionWrapper id="meditation">
            <MeditationRoom />
          </SectionWrapper>
          
          <SectionWrapper id="soul-garden">
            <SoulGarden />
          </SectionWrapper>
        </main>
        
        <div className="relative z-50">
          <AIChatbot />
        </div>
      </Suspense>
    </div>
  );
}

export default App;

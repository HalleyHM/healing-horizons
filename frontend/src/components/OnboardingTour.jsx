import React from 'react';
import { Joyride, STATUS } from 'react-joyride';
import { useAuth } from '../store/AuthContext';
import { useTheme } from '../utils/theme';

const OnboardingTour = () => {
  const { runOnboarding, setRunOnboarding } = useAuth();
  const { isDark } = useTheme();

  const steps = [
    {
      target: 'body',
      content: 'Welcome to Healing Horizons! Let us take a quick tour to find your safe space.',
      placement: 'center',
    },
    {
      target: '.tour-step-language',
      content: 'You can change your language preferences at any time right here.',
      placement: 'bottom',
    },
    {
      target: '.tour-step-theme',
      content: 'Feel free to toggle between Light Mode and Dark Mode whenever you need to rest your eyes.',
      placement: 'bottom',
    },
    {
      target: '.tour-step-start',
      content: 'Click here whenever you are ready to begin your meditation and track your Energy/Streak!',
      placement: 'top',
    }
  ];

  const handleJoyrideCallback = (data) => {
    const { status } = data;
    const finishedStatuses = [STATUS.FINISHED, STATUS.SKIPPED];
    
    if (finishedStatuses.includes(status)) {
      setRunOnboarding(false);
    }
  };

  return (
    <Joyride
      steps={steps}
      run={runOnboarding}
      continuous={true}
      showSkipButton={true}
      showProgress={false}
      callback={handleJoyrideCallback}
      styles={{
        options: {
          arrowColor: isDark ? '#1a1a24' : '#fff',
          backgroundColor: isDark ? '#1a1a24' : '#fff',
          overlayColor: 'rgba(0, 0, 0, 0.5)',
          primaryColor: '#a8e6cf',
          textColor: isDark ? '#f0f0f0' : '#333',
          zIndex: 1000,
        },
        buttonNext: {
          backgroundColor: '#dcd3ff',
          color: '#121212',
          borderRadius: '999px',
          padding: '8px 16px',
        },
        buttonBack: {
          color: isDark ? '#b0acb8' : '#6b6375',
        },
        buttonSkip: {
          color: '#aa3bff',
          opacity: 0.8
        }
      }}
    />
  );
};

export default OnboardingTour;

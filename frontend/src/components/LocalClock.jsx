import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const LocalClock = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { i18n } = useTranslation();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000); // Cập nhật mỗi giây
    return () => clearInterval(timer);
  }, []);

  const formatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };

  const locale = i18n.language === 'vn' ? 'vi-VN' : 'en-US';

  return (
    <div className="flex items-center text-sm font-medium opacity-80 select-none">
      {currentTime.toLocaleString(locale, formatOptions)}
    </div>
  );
};

export default LocalClock;

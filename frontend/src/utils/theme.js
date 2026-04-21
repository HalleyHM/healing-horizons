import { useEffect, useState } from 'react';

// Kiểm tra xem hiện tại có phải là giờ tối không (từ 18h đến 5h59 sáng)
export const isNightTime = () => {
  const currentHour = new Date().getHours();
  return currentHour >= 18 || currentHour < 6;
};

// Custom hook quản lý giao diện
export const useTheme = () => {
  const [isDark, setIsDark] = useState(() => {
    // Ưu tiên localStorage nếu user đã tự điều chỉnh
    const savedTheme = localStorage.getItem('theme-preference');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    // Nếu chưa, sử dụng logic thời gian hệ thống auto
    return isNightTime();
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme-preference', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme-preference', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  return { isDark, toggleTheme };
};

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
  fallbackLng: 'en',
  lng: 'en',
  resources: {
    en: {
      translations: {
        navbar: {
          healing_horizons: "Healing Horizons",
          login: "Login",
          signup: "Sign up"
        },
        hero: {
          title: "A Safe Space to Heal",
          subtitle: "Welcome to Healing Horizons. Close your eyes, take a deep breath, and let the journey begin.",
          cta_start: "Start Your Journey",
          cta_community: "Join Community"
        },
        dashboard: {
          greeting: "Your Sanctuary Awaits",
          guest_desc: "Please sign in or create an account to view your dashboard and adopt a healing pet.",
          get_started: "Get Started",
          level: "Level {{level}} Healer",
          xp_progress: "XP Progress",
          streak: "Day Streak",
          coins: "Total Coins",
          choose_companion: "Choose Your Companion",
          adopt_desc: "Adopt a healing pet to accompany you on your mental wellness journey. They will grow and react to your progress!",
          pet_happy: "Happy",
          pet_energy: "Energy is vibrating high today!",
          open_shop: "Open Pet Shop",
          pet_joy: "Your pet bounded with joy when you completed your recent meditation!"
        },
        lab: {
          title: "Personality Lab",
          desc: "Discover your emotional archetype to personalize your healing.",
          question_prefix: "Question",
          of: "of",
          archetype_is: "Your Archetype Is",
          archetype_desc: "This title has been added to your profile card. Keep nurturing your soul.",
          retake: "Retake Quiz"
        },
        meditation: {
          title: "Meditation Room",
          desc: "Find your center. Choose a guided path or breathe at your own pace.",
          breathing: "Breathing Exercise",
          deep_sleep: "Deep Sleep",
          focus: "Focus & Clarity",
          start: "Start",
          stop: "Stop",
          breathe_in: "Breathe In...",
          hold: "Hold...",
          breathe_out: "Breathe Out..."
        },
        garden: {
          title: "Soul Garden",
          desc: "Plant your thoughts, share your journey, and grow together.",
          new_post: "Plant a new thought...",
          share: "Share",
          anonymous: "Anonymous",
          reply: "Reply",
          write_reply: "Write a kind reply..."
        },
        chat: {
          title: "Lumina AI",
          powered_by: "Powered by Gemini AI",
          fallback: "Always here to listen",
          placeholder: "Share your feelings...",
          thinking: "Lumina is thinking..."
        }
      }
    },
    vn: {
      translations: {
        navbar: {
          healing_horizons: "Healing Horizons",
          login: "Đăng nhập",
          signup: "Đăng ký"
        },
        hero: {
          title: "Không Gian An Toàn Để Chữa Lành",
          subtitle: "Chào mừng đến với Healing Horizons. Hãy nhắm mắt lại, hít một hơi thật sâu, và bắt đầu hành trình của bạn.",
          cta_start: "Bắt đầu hành trình thiền",
          cta_community: "Tham gia cộng đồng"
        },
        dashboard: {
          greeting: "Khu Trú Ẩn Của Bạn",
          guest_desc: "Vui lòng đăng nhập hoặc tạo tài khoản để xem bảng điều khiển và nhận thú cưng chữa lành.",
          get_started: "Bắt đầu ngay",
          level: "Người chữa lành Cấp {{level}}",
          xp_progress: "Tiến độ XP",
          streak: "Ngày liên tiếp",
          coins: "Tổng xu",
          choose_companion: "Chọn Người Bạn Đồng Hành",
          adopt_desc: "Nhận nuôi một bé thú cưng để đi cùng bạn trên hành trình chữa lành. Chúng sẽ lớn lên và phản ứng với tiến bộ của bạn!",
          pet_happy: "Vui vẻ",
          pet_energy: "Năng lượng hôm nay đang rất cao!",
          open_shop: "Mở Cửa Hàng",
          pet_joy: "Thú cưng của bạn nhảy cẫng lên vì vui sướng khi bạn hoàn thành bài thiền gần nhất!"
        },
        lab: {
          title: "Phòng Thí Nghiệm Tính Cách",
          desc: "Khám phá nguyên mẫu cảm xúc của bạn để cá nhân hóa hành trình chữa lành.",
          question_prefix: "Câu hỏi",
          of: "trên",
          archetype_is: "Nguyên Mẫu Của Bạn Là",
          archetype_desc: "Danh hiệu này đã được thêm vào hồ sơ của bạn. Hãy tiếp tục nuôi dưỡng tâm hồn nhé.",
          retake: "Làm Lại"
        },
        meditation: {
          title: "Phòng Thiền",
          desc: "Tìm lại sự tĩnh lặng. Chọn một bài thiền có hướng dẫn hoặc tự thở theo nhịp của bạn.",
          breathing: "Tập Thở Căn Bản",
          deep_sleep: "Ngủ Sâu",
          focus: "Tập Trung & Tĩnh Tâm",
          start: "Bắt đầu",
          stop: "Dừng",
          breathe_in: "Hít vào...",
          hold: "Giữ lại...",
          breathe_out: "Thở ra..."
        },
        garden: {
          title: "Khu Vườn Tâm Hồn",
          desc: "Gieo trồng những suy nghĩ, chia sẻ hành trình và cùng nhau phát triển.",
          new_post: "Gieo một suy nghĩ mới...",
          share: "Chia sẻ",
          anonymous: "Vô danh",
          reply: "Phản hồi",
          write_reply: "Viết một lời hồi đáp tử tế..."
        },
        chat: {
          title: "Lumina AI",
          powered_by: "Cung cấp bởi Gemini AI",
          fallback: "Luôn ở đây để lắng nghe",
          placeholder: "Chia sẻ cảm xúc của bạn...",
          thinking: "Lumina đang suy nghĩ..."
        }
      }
    }
  },
  ns: ['translations'],
  defaultNS: 'translations'
});

export default i18n;

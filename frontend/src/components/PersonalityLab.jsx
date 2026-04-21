import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useTranslation } from 'react-i18next';

// 10 Deep Psychological Questions
const QUESTIONS = [
  { q: "How do you usually recharge your inner battery?", options: [{ label: "Being alone in a quiet space", score: "introvert" }, { label: "Sharing energy with close friends", score: "extrovert" }] },
  { q: "When faced with an unexpected obstacle, you tend to:", options: [{ label: "Analyze the root cause logically", score: "thinker" }, { label: "Acknowledge how it makes you feel first", score: "feeler" }] },
  { q: "Your ideal healing sanctuary looks like:", options: [{ label: "A grounded, quiet forest cabin", score: "grounded" }, { label: "A vast, open sky above the clouds", score: "dreamer" }] },
  { q: "How do you process a difficult memory?", options: [{ label: "I try to understand why it happened", score: "thinker" }, { label: "I let myself feel the emotions fully", score: "feeler" }] },
  { q: "In a group discussion, you are usually:", options: [{ label: "The listener who absorbs energy", score: "introvert" }, { label: "The speaker who guides the flow", score: "extrovert" }] },
  { q: "When making a life-changing decision, you rely on:", options: [{ label: "Practicality and structure", score: "grounded" }, { label: "Intuition and boundless possibilities", score: "dreamer" }] },
  { q: "What brings you the most comfort?", options: [{ label: "A detailed plan for the future", score: "thinker" }, { label: "A deep, meaningful conversation", score: "feeler" }] },
  { q: "How do you handle conflict?", options: [{ label: "I step back to protect my peace", score: "introvert" }, { label: "I address it to clear the air", score: "extrovert" }] },
  { q: "Your preferred creative outlet is:", options: [{ label: "Building, organizing, or crafting", score: "grounded" }, { label: "Writing, painting, or imagining", score: "dreamer" }] },
  { q: "At the end of a long journey, you feel:", options: [{ label: "Relieved to be back to reality", score: "thinker" }, { label: "Changed by the emotional experience", score: "feeler" }] }
];

const ARCHETYPES = {
  "Dreamy Healer": {
    en: "You are a gentle soul who connects deeply with the emotions of others. Your intuition is your greatest strength, allowing you to navigate the world with empathy and grace. \n\nHowever, you often absorb too much energy from your surroundings. Your healing journey should focus on setting healthy boundaries and protecting your peace. \n\nSpend time in the Meditation Room or the Soul Garden to ground your overflowing thoughts.",
    vn: "Bạn là một tâm hồn dịu dàng, kết nối sâu sắc với cảm xúc của người khác. Trực giác là sức mạnh lớn nhất của bạn, giúp bạn bước đi trong thế giới này bằng sự thấu cảm và thanh tao. \n\nTuy nhiên, bạn thường hấp thụ quá nhiều năng lượng từ môi trường xung quanh. Hành trình chữa lành của bạn nên tập trung vào việc thiết lập ranh giới lành mạnh và bảo vệ sự bình yên của mình. \n\nHãy dành thời gian trong Phòng Thiền hoặc Khu Vườn Tâm Hồn để xoa dịu những suy nghĩ miên man."
  },
  "Grounded Observer": {
    en: "You are an anchor in the storm. Practical, analytical, and deeply observant, you prefer to understand the world through logic and structure before letting your emotions take over. \n\nWhile your stability is admirable, it can sometimes turn into overthinking. You may build walls to protect yourself from vulnerability. \n\nYour healing path involves learning to let go of control. Practice breathing exercises to release pent-up mental tension.",
    vn: "Bạn là mỏ neo trong cơn bão. Thực tế, phân tích và quan sát sâu sắc, bạn thích hiểu thế giới qua lăng kính logic và cấu trúc trước khi để cảm xúc lên tiếng. \n\nMặc dù sự ổn định của bạn rất đáng ngưỡng mộ, nó đôi khi biến thành sự suy nghĩ quá mức (overthinking). Bạn có thể tự xây lên những bức tường để bảo vệ mình khỏi sự tổn thương. \n\nHành trình chữa lành của bạn là học cách buông bỏ sự kiểm soát. Hãy tập các bài tập thở để giải phóng căng thẳng tinh thần dồn nén."
  },
  "Balanced Wanderer": {
    en: "You possess a rare equilibrium. You know when to dream and when to stay grounded, when to feel and when to think. You are a natural mediator. \n\nYour challenge is that you often put others' balance before your own, neglecting your personal emotional maintenance. \n\nRemember to adopt a healing companion (Pet) and check in with your own needs daily. Your harmony is a gift to the world, but it starts with you.",
    vn: "Bạn sở hữu một trạng thái cân bằng hiếm có. Bạn biết khi nào nên mơ mộng và khi nào nên thực tế, khi nào nên cảm nhận và khi nào nên suy nghĩ. Bạn là một người hòa giải bẩm sinh. \n\nThử thách của bạn là bạn thường đặt sự cân bằng của người khác lên trên bản thân, bỏ bê việc chăm sóc cảm xúc cá nhân. \n\nHãy nhớ nhận nuôi một người bạn đồng hành (Thú cưng) và tự kiểm tra nhu cầu của chính mình mỗi ngày. Sự hài hòa của bạn là món quà cho thế giới, nhưng nó phải bắt đầu từ chính bạn."
  }
};

export const PersonalityLab = () => {
  const { t, i18n } = useTranslation();
  const { user, updateProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [resultTitle, setResultTitle] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleAnswer = (score) => {
    const newAnswers = [...answers, score];
    setAnswers(newAnswers);
    
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      // Calculate Result based on dominant traits
      const dreamerCount = newAnswers.filter(a => a === 'dreamer' || a === 'feeler').length;
      const groundedCount = newAnswers.filter(a => a === 'grounded' || a === 'thinker').length;
      
      let calculatedTitle = "Balanced Wanderer";
      if (dreamerCount > groundedCount + 2) calculatedTitle = "Dreamy Healer";
      if (groundedCount > dreamerCount + 2) calculatedTitle = "Grounded Observer";

      setResultTitle(calculatedTitle);
      setTimeout(() => setIsFlipped(true), 500);
      updateProfile({ title: calculatedTitle });
    }
  };

  const getTranslatedQuestion = (qObj) => {
    // For a real production app, questions should be in config.js. 
    // Here we simulate translation by translating the options manually if VN is selected, 
    // or we just rely on English for the psychological questions to save space.
    // Given the prompt, we will leave questions in English for simplicity, but UI elements are translated.
    return qObj.q; 
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-20 relative">
      <div className="absolute top-20 right-10 w-64 h-64 bg-pastel-mint/20 rounded-full blur-[80px] pointer-events-none animate-float-particle" />
      
      <div className="text-center mb-12 relative z-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-pastel-purple/20 text-pastel-purple mb-4">
          <Brain size={32} />
        </div>
        <h2 className="text-4xl font-serif text-gray-900 dark:text-white mb-4">{t('lab.title')}</h2>
        <p className="text-gray-600 dark:text-gray-300">{t('lab.desc')}</p>
      </div>

      <div className="flex justify-center perspective-[1000px] relative z-10">
        <AnimatePresence mode="wait">
          {!resultTitle ? (
            <motion.div 
               key="quiz"
               initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
               className="bg-white/80 dark:bg-[#1a1a24]/90 backdrop-blur-xl p-8 sm:p-10 rounded-[3rem] border border-gray-100 dark:border-white/5 shadow-xl w-full max-w-2xl"
            >
              <div className="text-sm font-semibold text-pastel-purple uppercase tracking-wider mb-8">
                {t('lab.question_prefix')} {step + 1} {t('lab.of')} {QUESTIONS.length}
              </div>
              <h3 className="text-2xl text-gray-900 dark:text-white font-serif mb-8 leading-relaxed">
                {getTranslatedQuestion(QUESTIONS[step])}
              </h3>
              <div className="space-y-4">
                {QUESTIONS[step].options.map((opt, i) => (
                  <button 
                    key={i} onClick={() => handleAnswer(opt.score)}
                    className="w-full text-left p-6 rounded-2xl bg-gray-50 dark:bg-white/5 hover:bg-pastel-purple/10 dark:hover:bg-pastel-purple/10 border border-transparent hover:border-pastel-purple transition-all text-lg font-medium text-gray-800 dark:text-gray-200 group flex justify-between items-center"
                  >
                    {opt.label}
                    <ArrowRight size={20} className="text-pastel-purple opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ rotateY: 90 }} animate={{ rotateY: isFlipped ? 0 : 90 }} transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-pastel-purple to-blue-300 p-1 rounded-[3rem] w-full max-w-2xl shadow-2xl relative"
            >
              <div className="bg-white dark:bg-[#1a1a24] p-8 sm:p-12 rounded-[2.8rem] text-center h-full flex flex-col items-center justify-center">
                 <CheckCircle size={48} className="text-green-400 mb-6" />
                 <h4 className="text-gray-500 dark:text-gray-400 uppercase tracking-widest text-sm font-bold mb-2">{t('lab.archetype_is')}</h4>
                 <h2 className="text-4xl font-serif text-pastel-purple mb-6">{resultTitle}</h2>
                 
                 <div className="text-left text-gray-700 dark:text-gray-300 space-y-4 mb-8 bg-gray-50 dark:bg-black/20 p-6 rounded-3xl border border-gray-100 dark:border-white/5 whitespace-pre-line text-sm sm:text-base leading-relaxed">
                    {ARCHETYPES[resultTitle]?.[i18n.language] || ARCHETYPES[resultTitle]?.vn || ARCHETYPES[resultTitle]?.en || "Kết quả đang được cập nhật..."}
                 </div>

                 <p className="text-gray-500 dark:text-gray-400 italic mb-6 text-sm">{t('lab.archetype_desc')}</p>
                 <button onClick={() => {setResultTitle(null); setStep(0); setAnswers([]); setIsFlipped(false)}} className="px-8 py-3 border border-gray-200 dark:border-white/10 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all font-medium">
                   {t('lab.retake')}
                 </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

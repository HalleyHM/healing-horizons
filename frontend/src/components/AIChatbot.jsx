import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const AI_API_KEY = import.meta.env.VITE_AI_API_KEY;
const AI_API_URL = import.meta.env.VITE_AI_API_URL;

const SYSTEM_PROMPT = `You are Lumina, a warm, empathetic AI wellness companion for the mental health app "Healing Horizons". 
Your role is to listen, validate feelings, and gently suggest coping strategies. 
Keep responses concise (2-4 sentences), compassionate, and never diagnose or prescribe medication. 
If someone expresses suicidal thoughts, kindly direct them to professional resources (988 Suicide & Crisis Lifeline). 
Use a gentle, poetic tone that matches the app's healing aesthetic.`;

// Rule-based fallback responses when no AI API key is configured
const FALLBACK_RESPONSES = {
  sad: "I'm so sorry you're feeling down. Try finding a comfortable spot and do a 5-minute breathing session in the Meditation Room. You are not alone. 💜",
  depressed: "I hear that weight you're carrying. Please know that seeking help is a sign of strength. Would you like to try a gentle breathing exercise together?",
  happy: "That's wonderful to hear! Cherish this energy and maybe share it in the Soul Garden to uplift someone else! 🌱",
  good: "I'm so glad! Your positive energy is radiant. Keep nurturing yourself — you deserve this peace.",
  anxious: "Breathe in... and out. The anxiety feels big right now, but your capacity to heal is bigger. Would you like a mindful exercise?",
  stress: "Stress can feel overwhelming, but you've handled tough moments before. Let's take 3 slow breaths together. Ready?",
  lonely: "Loneliness can ache deeply. Remember, you're part of the Healing Horizons community — visit the Soul Garden and connect with others who understand. 💚",
  angry: "That frustration is valid. Sometimes we need to acknowledge our fire before we can cool it. Would you like to try a grounding exercise?",
  tired: "Rest is not laziness — it's essential medicine. Be gentle with yourself today. Even small steps count. 🌙",
  default: "I hear you. Healing is not linear, and it's okay to feel this way. I'm here whenever you need to talk. 💜",
};

const getFallbackResponse = (input) => {
  const lower = input.toLowerCase();
  for (const [keyword, response] of Object.entries(FALLBACK_RESPONSES)) {
    if (keyword !== 'default' && lower.includes(keyword)) {
      return response;
    }
  }
  return FALLBACK_RESPONSES.default;
};

const callAIAPI = async (messages) => {
  if (!AI_API_KEY || !AI_API_URL) return null;

  try {
    // Build conversation content for Gemini API format
    const contents = [];
    
    // Add chat history.
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      const role = msg.sender === 'user' ? 'user' : 'model';
      
      // If consecutive same role, merge text to prevent 400 Bad Request
      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        contents[contents.length - 1].parts[0].text += "\n\n" + msg.text;
      } else {
        contents.push({ role, parts: [{ text: msg.text }] });
      }
    }

    const response = await fetch(`${AI_API_URL}?key=${AI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 256,
        },
      }),
    });

    if (!response.ok) throw new Error(`API Error: ${response.status}`);

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || null;
  } catch (err) {
    console.warn('AI API call failed, using fallback:', err);
    return null;
  }
};

export const AIChatbot = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am Lumina, your AI companion. How are you feeling right now? 💜' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = { sender: 'user', text: input.trim() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsTyping(true);

    // Try AI API first, then fall back to rule-based
    let reply = null;
    if (AI_API_KEY) {
      reply = await callAIAPI(updatedMessages);
    }
    if (!reply) {
      // Simulate small delay for natural feeling
      await new Promise(r => setTimeout(r, 800));
      reply = getFallbackResponse(userMessage.text);
    }

    setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
    setIsTyping(false);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-8 left-8 w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-xl shadow-blue-500/30 z-40 transition-transform ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}
      >
        <Bot size={32} />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="fixed bottom-8 left-8 w-80 sm:w-96 bg-white dark:bg-[#1a1a24] rounded-3xl shadow-2xl border border-gray-100 dark:border-white/10 overflow-hidden flex flex-col z-50 h-[500px]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 flex justify-between items-center text-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full"><Bot size={20} /></div>
                <div>
                  <h3 className="font-bold">{t('chat.title')}</h3>
                  <p className="text-xs text-blue-100">
                    {AI_API_KEY ? t('chat.powered_by') : t('chat.fallback')}
                  </p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors"><X size={20}/></button>
            </div>

            {/* Messages Area */}
            <div className="flex-grow p-4 overflow-y-auto bg-gray-50 dark:bg-black/20 flex flex-col gap-4">
              {messages.map((msg, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.sender === 'user' ? 'bg-blue-500 text-white rounded-br-none' : 'bg-white dark:bg-[#2a2a35] dark:text-gray-200 text-gray-800 rounded-bl-none shadow-sm'}`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              
              {/* Typing indicator */}
              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="bg-white dark:bg-[#2a2a35] p-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin text-blue-500" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">{t('chat.thinking')}</span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-4 bg-white dark:bg-[#1a1a24] border-t border-gray-100 dark:border-white/5 flex gap-2 shrink-0">
              <input 
                type="text" value={input} onChange={(e) => setInput(e.target.value)}
                placeholder={t('chat.placeholder')}
                disabled={isTyping}
                className="flex-grow bg-gray-100 dark:bg-white/5 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white disabled:opacity-50"
              />
              <button 
                type="submit" 
                disabled={isTyping || !input.trim()}
                className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition-colors flex shrink-0 disabled:opacity-50"
              >
                <Send size={18} className="-ml-0.5 mt-0.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

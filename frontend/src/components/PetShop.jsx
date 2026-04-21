import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Star, Sparkles, X } from 'lucide-react';
import { useAuth } from '../store/AuthContext';

const SHOP_ITEMS = [
  { id: 'magic_wand', name: 'Magic Wand', price: 150, icon: '🪄', type: 'accessory' },
  { id: 'sunglasses', name: 'Cool Shades', price: 100, icon: '🕶️', type: 'accessory' },
  { id: 'angel_wings', name: 'Angel Wings', price: 300, icon: '👼', type: 'accessory' },
  { id: 'coffee_mug', name: 'Coffee Mug', price: 80, icon: '☕', type: 'food' },
  { id: 'flower_crown', name: 'Flower Crown', price: 200, icon: '🌸', type: 'accessory' },
  { id: 'cozy_blanket', name: 'Cozy Blanket', price: 120, icon: '🛏️', type: 'body' }
];

export const PetShop = ({ isOpen, onClose }) => {
  const { user, updateProfile, addXP } = useAuth();
  const [purchaseAlert, setPurchaseAlert] = useState(null);

  if (!isOpen) return null;

  const handleBuy = (item) => {
    if (user.xp >= item.price) {
       addXP(-item.price); // Deduct XP
       const existingItems = user.equippedItems || [];
       if (!existingItems.includes(item.id)) {
          updateProfile({ equippedItems: [...existingItems, item.id] });
          setPurchaseAlert(`Successfully purchased ${item.name}!`);
       } else {
          setPurchaseAlert(`You already own ${item.name}!`);
       }
    } else {
       setPurchaseAlert(`Not enough XP to buy ${item.name}.`);
    }
    setTimeout(() => setPurchaseAlert(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-4xl bg-white/95 dark:bg-[#1a1a24]/95 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/20 p-8 relative overflow-hidden flex flex-col max-h-[85vh]"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900 dark:hover:text-white z-10">
          <X size={24} />
        </button>

        <div className="flex justify-between items-center mb-8 border-b border-gray-100 dark:border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 text-yellow-600 rounded-full">
              <ShoppingBag size={24} />
            </div>
            <div>
              <h2 className="text-3xl font-serif text-gray-900 dark:text-white">Sanctuary Shop</h2>
              <p className="text-gray-500 text-sm">Spend your healing energy (XP) on rewards.</p>
            </div>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 px-6 py-3 rounded-full border border-yellow-200 dark:border-yellow-500/20 flex items-center gap-2">
            <Star className="text-yellow-500" size={20} />
            <span className="text-xl font-bold text-gray-900 dark:text-white">{user?.xp || 0} XP</span>
          </div>
        </div>

        {/* AnimatePurchase Alert */}
        <AnimatePresence>
          {purchaseAlert && (
            <motion.div 
              initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}
              className="mb-6 p-4 bg-pastel-purple/20 text-pastel-purple border border-pastel-purple/50 rounded-2xl w-full text-center font-medium"
            >
              {purchaseAlert}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-grow overflow-y-auto pr-4 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SHOP_ITEMS.map((item) => {
              const hasItem = user?.equippedItems?.includes(item.id);
              return (
                <motion.div 
                  whileHover={{ y: -5 }}
                  key={item.id} className={`p-6 rounded-[2rem] border ${hasItem ? 'border-green-200 bg-green-50/50 dark:border-green-900/30' : 'border-gray-200 hover:border-pastel-purple dark:border-white/10 dark:bg-white/5'} transition-all bg-white relative`}
                >
                  <div className="text-6xl text-center mb-4 drop-shadow-xl">{item.icon}</div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white text-center mb-1">{item.name}</h3>
                  <div className="text-center font-medium text-pastel-purple text-sm mb-4">{item.price} XP</div>
                  
                  <button 
                    onClick={() => handleBuy(item)}
                    disabled={hasItem}
                    className={`w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                      hasItem 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-white/5' 
                        : 'bg-pastel-purple text-gray-900 hover:brightness-110 shadow-md'
                    }`}
                  >
                    {hasItem ? 'Equipped' : 'Purchase'} {hasItem && <Sparkles size={16}/>}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

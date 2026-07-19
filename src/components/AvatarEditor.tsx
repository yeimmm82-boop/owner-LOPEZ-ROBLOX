/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SKIN_COLORS } from '../data';
import { motion } from 'motion/react';
import { Shield, RefreshCw, Layers, Check, Ruler } from 'lucide-react';
import { AvatarCategory } from '../types';

export const AvatarEditor: React.FC = () => {
  const { 
    user, inventory, equippedIds, toggleEquipItem, 
    updateSkinColor, updateScale 
  } = useApp();

  const [activeCategory, setActiveCategory] = useState<AvatarCategory>('hats');

  if (!user) return null;

  // Filter inventory by category
  const categoryItems = inventory.filter(item => item.category === activeCategory);

  // Categories configurations
  const categories: { id: AvatarCategory; label: string }[] = [
    { id: 'hats', label: 'Sombreros' },
    { id: 'hair', label: 'Pelo' },
    { id: 'faces', label: 'Caras' },
    { id: 'shirts', label: 'Camisas' },
    { id: 'pants', label: 'Pantalones' },
    { id: 'accessories', label: 'Accesorios' },
  ];

  // Helper to find what emoji is equipped for rendering the 2D avatar preview
  const getEquippedItemOfCategory = (cat: AvatarCategory) => {
    const equipped = inventory.find(item => item.category === cat && equippedIds.includes(item.id));
    return equipped ? equipped.imageUrl : null;
  };

  const equippedHat = getEquippedItemOfCategory('hats');
  const equippedHair = getEquippedItemOfCategory('hair');
  const equippedFace = getEquippedItemOfCategory('faces') || '😀';
  const equippedShirt = getEquippedItemOfCategory('shirts');
  const equippedPants = getEquippedItemOfCategory('pants');
  const equippedAcc = getEquippedItemOfCategory('accessories');

  return (
    <div className="p-6 space-y-8 font-sans max-w-6xl mx-auto">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-500" />
          Editor de Avatar
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Personaliza tu apariencia en owner LOPEZ ROBLOX. Equipa ropa, cambia el color de piel y ajusta tus proporciones físicas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Grid Section: 2D Blocky Character Canvas Preview */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col items-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Visualizador de Avatar 2D</span>

          {/* Blocky Character Canvas wrapper */}
          <div className="relative w-64 h-80 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-inner p-4">
            <div 
              style={{ 
                transform: `scale(${user.scale.width}, ${user.scale.height})`,
                transition: 'transform 0.3s ease'
              }}
              className="flex flex-col items-center justify-center relative mt-8"
            >
              {/* Accessory: Wings (behind body) */}
              {equippedAcc === '🪶' && (
                <div className="absolute -top-6 text-6xl animate-pulse z-0 select-none">
                  👼
                </div>
              )}

              {/* Accessory: Hat (top of head) */}
              <div className="h-8 relative z-20 text-3xl flex items-center justify-center select-none">
                {equippedHat && (
                  <motion.span initial={{ y: -10 }} animate={{ y: 2 }}>
                    {equippedHat}
                  </motion.span>
                )}
              </div>

              {/* Hair (merged on head) */}
              <div className="absolute -top-1.5 z-15 text-2xl select-none">
                {equippedHair && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {equippedHair}
                  </motion.span>
                )}
              </div>

              {/* Head */}
              <div 
                style={{ backgroundColor: user.skinColor }}
                className="w-12 h-12 rounded-lg border border-slate-700/20 shadow-md relative z-10 flex items-center justify-center text-xl select-none"
              >
                <span>{equippedFace}</span>
              </div>

              {/* Torso & Arms */}
              <div className="flex items-start gap-1 mt-1 z-10">
                {/* Left Arm */}
                <div 
                  style={{ backgroundColor: user.skinColor }}
                  className="w-4 h-16 rounded-md border border-slate-700/20 shadow-sm flex items-end justify-center pb-2 select-none"
                >
                  {equippedAcc === '⚔️' && <span className="text-base origin-bottom -rotate-45">⚔️</span>}
                </div>

                {/* Torso */}
                <div 
                  style={{ backgroundColor: equippedShirt ? '#334155' : user.skinColor }}
                  className="w-16 h-18 rounded-lg border border-slate-700/20 shadow-md flex items-center justify-center text-lg select-none"
                >
                  {equippedShirt ? (
                    <span className="text-xl">{equippedShirt}</span>
                  ) : (
                    <span className="text-slate-400/40 text-[10px] font-bold">LOPEZ</span>
                  )}
                </div>

                {/* Right Arm */}
                <div 
                  style={{ backgroundColor: user.skinColor }}
                  className="w-4 h-16 rounded-md border border-slate-700/20 shadow-sm flex items-end justify-center pb-2 select-none"
                >
                  {equippedAcc === '🚀' && <span className="text-xs">🚀</span>}
                </div>
              </div>

              {/* Legs */}
              <div className="flex gap-2 -mt-1 z-5">
                {/* Left Leg */}
                <div 
                  style={{ backgroundColor: equippedPants ? '#1e293b' : user.skinColor }}
                  className="w-6 h-16 rounded-b-md border border-slate-700/20 shadow-sm flex items-end justify-center pb-1"
                >
                  {equippedPants && <span className="text-xs">👖</span>}
                </div>
                {/* Right Leg */}
                <div 
                  style={{ backgroundColor: equippedPants ? '#1e293b' : user.skinColor }}
                  className="w-6 h-16 rounded-b-md border border-slate-700/20 shadow-sm flex items-end justify-center pb-1"
                >
                  {equippedPants && <span className="text-xs">👖</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Quick scale visual representation info */}
          <div className="mt-4 text-center">
            <span className="text-[10px] font-semibold text-slate-500">
              Escala: Altura {Math.round(user.scale.height * 100)}% | Ancho {Math.round(user.scale.width * 100)}%
            </span>
          </div>
        </div>

        {/* Right Grid Section: Options & Accessories Grid */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          
          {/* 1. Skin Color Picker Section */}
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-3">Color de Piel</span>
            <div className="flex flex-wrap gap-2.5">
              {SKIN_COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => updateSkinColor(color)}
                  style={{ backgroundColor: color }}
                  className="w-7 h-7 rounded-full border-2 border-slate-200 dark:border-slate-700 hover:scale-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-sm"
                >
                  {user.skinColor === color && (
                    <Check className={`w-3.5 h-3.5 ${color === '#F3F4F6' ? 'text-slate-950' : 'text-white drop-shadow-md'}`} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Bodyscale Scaling Sliders */}
          <div className="border-t border-b border-slate-100 dark:border-slate-800 py-5 space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5" /> Proporciones Corporales
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-400">Altura Corporal</span>
                  <span className="text-slate-800 dark:text-slate-200">{Math.round(user.scale.height * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.2"
                  step="0.05"
                  value={user.scale.height}
                  onChange={(e) => updateScale(parseFloat(e.target.value), user.scale.width)}
                  className="w-full accent-emerald-500 h-1 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-400">Ancho Corporal</span>
                  <span className="text-slate-800 dark:text-slate-200">{Math.round(user.scale.width * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.2"
                  step="0.05"
                  value={user.scale.width}
                  onChange={(e) => updateScale(user.scale.height, parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 h-1 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* 3. Inventory Equipping Section */}
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Mis Ropas e Inventario</span>
            
            {/* Nav tabs for category */}
            <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-lg overflow-x-auto gap-1">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`
                    px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-md whitespace-nowrap transition-all cursor-pointer
                    ${activeCategory === cat.id 
                      ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }
                  `}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Catalog Grid belonging to category */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {categoryItems.length === 0 ? (
                <div className="col-span-full py-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  No posees accesorios de la categoría "{categories.find(c => c.id === activeCategory)?.label}" en tu inventario. Compra algunos en el Marketplace.
                </div>
              ) : (
                categoryItems.map(item => {
                  const isEquipped = equippedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleEquipItem(item.id)}
                      className={`
                        border rounded-xl p-3 flex flex-col items-center justify-between transition-all select-none cursor-pointer
                        ${isEquipped 
                          ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-500/5 dark:bg-emerald-400/[0.01] shadow-sm shadow-emerald-500/5' 
                          : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-900/30'
                        }
                      `}
                    >
                      <span className="text-3xl p-1 mb-2 block">{item.imageUrl}</span>
                      <div className="text-center w-full">
                        <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate block">
                          {item.name}
                        </span>
                        <span className={`text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-full inline-block mt-1 ${
                          item.rarity === 'Legendary' ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400' :
                          item.rarity === 'Epic' ? 'bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400' :
                          'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {item.rarity}
                        </span>
                      </div>

                      {/* Equip check overlay status */}
                      <button
                        className={`
                          mt-3 w-full py-1 text-[9px] font-black uppercase tracking-widest rounded-md transition-all cursor-pointer
                          ${isEquipped 
                            ? 'bg-red-500/10 hover:bg-red-500/20 text-red-500' 
                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          }
                        `}
                      >
                        {isEquipped ? 'Quitar' : 'Equipar'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

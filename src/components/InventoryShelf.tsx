/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Check, UserCheck } from 'lucide-react';
import { AvatarCategory } from '../types';

export const InventoryShelf: React.FC = () => {
  const { inventory, equippedIds, toggleEquipItem, setActiveTab, user } = useApp();
  const [activeCategory, setActiveCategory] = useState<AvatarCategory>('hats');

  if (!user) return null;

  const categories: { id: AvatarCategory; label: string }[] = [
    { id: 'hats', label: 'Sombreros' },
    { id: 'hair', label: 'Pelo' },
    { id: 'faces', label: 'Caras' },
    { id: 'shirts', label: 'Camisas' },
    { id: 'pants', label: 'Pantalones' },
    { id: 'accessories', label: 'Accesorios' },
  ];

  const categoryItems = inventory.filter(item => item.category === activeCategory);

  return (
    <div className="p-6 space-y-8 font-sans max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-500" />
            Mi Inventario de Artículos
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Mira todos los accesorios y ropas de Roblox que has adquirido en el marketplace de owner LOPEZ.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('avatar')}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <UserCheck className="w-4 h-4" />
          Probar en el Editor
        </button>
      </div>

      {/* Tabs list */}
      <div className="space-y-6">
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

        {/* Inventory Shelf Shelf-List */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categoryItems.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              No tienes ningún artículo en la categoría "{categories.find(c => c.id === activeCategory)?.label}".
              <button
                onClick={() => setActiveTab('marketplace')}
                className="mt-3 block text-xs text-indigo-500 hover:underline mx-auto font-bold"
              >
                Ir a comprar al Marketplace
              </button>
            </div>
          ) : (
            categoryItems.map(item => {
              const isEquipped = equippedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`
                    bg-white dark:bg-slate-900 border rounded-2xl p-4 flex flex-col justify-between items-center transition-all shadow-sm
                    ${isEquipped 
                      ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-500/5' 
                      : 'border-slate-100 dark:border-slate-800'
                    }
                  `}
                >
                  <span className="text-4xl p-2 bg-slate-50 dark:bg-slate-950 rounded-xl mb-3 border border-slate-100 dark:border-slate-850 select-none">
                    {item.imageUrl}
                  </span>
                  
                  <div className="text-center w-full">
                    <span className="text-xs font-bold text-slate-850 dark:text-slate-100 truncate block">
                      {item.name}
                    </span>
                    <span className="text-[9px] text-slate-400 capitalize block mt-0.5">{item.category}</span>
                  </div>

                  <button
                    onClick={() => toggleEquipItem(item.id)}
                    className={`
                      mt-4 w-full py-1.5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer
                      ${isEquipped 
                        ? 'bg-red-500/10 hover:bg-red-500/20 text-red-500' 
                        : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      }
                    `}
                  >
                    {isEquipped ? 'Desequipar' : 'Equipar'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
};

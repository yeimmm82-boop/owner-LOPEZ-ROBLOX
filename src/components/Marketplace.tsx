/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Coins, Ticket, Search, Check, Globe, RefreshCw } from 'lucide-react';
import { AvatarItem, AvatarCategory } from '../types';

export const Marketplace: React.FC = () => {
  const { catalog, user, inventory, buyItem, searchCatalog, isLoadingRoblox, robloxCatalogSearchActive } = useApp();
  const [activeCategory, setActiveCategory] = useState<AvatarCategory | 'all'>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [isLiveSearch, setIsLiveSearch] = useState(false);
  const [selectedItem, setSelectedItem] = useState<AvatarItem | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!user) return null;

  // Categories config
  const categories: { id: AvatarCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'Todo' },
    { id: 'hats', label: 'Sombreros' },
    { id: 'hair', label: 'Pelo' },
    { id: 'faces', label: 'Caras' },
    { id: 'shirts', label: 'Camisas' },
    { id: 'pants', label: 'Pantalones' },
    { id: 'accessories', label: 'Accesorios' },
  ];

  // Live Roblox catalog trigger on input changes (debounced or on submit)
  useEffect(() => {
    if (isLiveSearch) {
      const delayDebounce = setTimeout(() => {
        searchCatalog(searchFilter);
      }, 600); // 600ms debounce
      return () => clearTimeout(delayDebounce);
    }
  }, [searchFilter, isLiveSearch]);

  // Clean or restore catalog if switching modes
  const handleToggleLiveMode = (enabled: boolean) => {
    setIsLiveSearch(enabled);
    setSearchFilter('');
    if (!enabled) {
      searchCatalog(''); // resets catalog to default
    }
  };

  // Filtering list (local only)
  const filteredCatalog = catalog.filter(item => {
    if (isLiveSearch) return true; // Already filtered by the API searchCatalog function!
    
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleBuy = (item: AvatarItem) => {
    setErrorMsg('');
    setSuccessMsg('');
    
    const result = buyItem(item.id);
    if (result.success) {
      setSuccessMsg(result.message);
      setTimeout(() => {
        setSuccessMsg('');
        setSelectedItem(null);
      }, 2000);
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="p-6 space-y-8 font-sans max-w-6xl mx-auto animate-fade-in">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-indigo-500" />
            Marketplace de Accesorios
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Consigue ropa, sombreros y accesorios exclusivos. Sincronízalos con tu avatar de owner LOPEZ.
          </p>
        </div>

        {/* Dynamic balance readout for context */}
        <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-xl text-xs font-bold select-none self-start">
          <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Tus Fondos:</span>
          <div className="flex items-center gap-1 text-amber-500">
            <Coins className="w-4 h-4" />
            <span>{user.robux.toLocaleString()} R$</span>
          </div>
          <div className="flex items-center gap-1 text-emerald-500">
            <Ticket className="w-4 h-4" />
            <span>{user.tickets.toLocaleString()} T$</span>
          </div>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-xl shadow-sm">
        
        {/* Category Tabs */}
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-lg overflow-x-auto gap-1">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                if (isLiveSearch) {
                  // Prompt user or filter live search (category searches are handled in catalog search)
                }
              }}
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

        {/* Live Search toggles and Input */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          {/* Roblox Live Mode Switcher */}
          <label className="flex items-center gap-2.5 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/20 px-3.5 py-1.5 rounded-lg cursor-pointer text-xs font-bold text-blue-600 dark:text-blue-400">
            <input
              type="checkbox"
              checked={isLiveSearch}
              onChange={(e) => handleToggleLiveMode(e.target.checked)}
              className="accent-blue-500 w-4 h-4 rounded"
            />
            <Globe className="w-3.5 h-3.5" />
            <span>Roblox Catálogo Live</span>
          </label>

          {/* Search Field */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={isLiveSearch ? "Ej. Ninja, Valkyrie, Hood..." : "Buscar accesorios..."}
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Loading overlay for live searches */}
      {isLoadingRoblox ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin text-indigo-500 mb-3" />
          <p className="text-xs font-bold">Consultando la base de datos de Roblox Live...</p>
        </div>
      ) : filteredCatalog.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No se encontraron artículos</p>
          <p className="text-xs text-slate-400 mt-2">Prueba ajustando tus filtros o cambiando de modo.</p>
        </div>
      ) : (
        /* Catalog Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredCatalog.map(item => {
            const isOwned = inventory.some(i => i.id === item.id);
            return (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 shadow-sm transition-all cursor-pointer group"
              >
                <div className="flex flex-col items-center">
                  {/* Rarity & Status tags */}
                  <div className="w-full flex justify-between items-center text-[8px] font-black tracking-widest uppercase">
                    <span className={`${
                      item.rarity === 'Legendary' ? 'text-amber-500 bg-amber-500/10' :
                      item.rarity === 'Epic' ? 'text-purple-500 bg-purple-500/10' :
                      'text-slate-400 bg-slate-100 dark:bg-slate-800'
                    } px-2 py-0.5 rounded-full`}>
                      {item.rarity}
                    </span>
                    {isOwned && (
                      <span className="text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full font-extrabold flex items-center gap-0.5">
                        Adquirido
                      </span>
                    )}
                  </div>

                  {/* Thumbnail Display (supports live proxy image or local emoji) */}
                  <div className="w-20 h-20 bg-slate-50 dark:bg-slate-950 rounded-2xl flex items-center justify-center text-4xl my-4 border border-slate-100 dark:border-slate-800 group-hover:scale-105 transition-transform shadow-inner overflow-hidden">
                    {item.imageUrl.startsWith('/') ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover select-none" 
                      />
                    ) : (
                      <span>{item.imageUrl}</span>
                    )}
                  </div>

                  <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate w-full text-center">
                    {item.name}
                  </h3>
                  <span className="text-[10px] text-slate-400 capitalize mt-0.5">{item.category}</span>
                </div>

                {/* Price Readout */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-850 flex justify-center items-center">
                  <div className="flex items-center gap-1 text-xs font-black">
                    {item.currency === 'robux' ? (
                      <>
                        <Coins className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-amber-500">{item.price.toLocaleString()}</span>
                      </>
                    ) : (
                      <>
                        <Ticket className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-500">{item.price.toLocaleString()}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Item Detail Interactive Modal Overlay */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative overflow-hidden">
            {/* Close button */}
            <button
              onClick={() => { setSelectedItem(null); setErrorMsg(''); setSuccessMsg(''); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-bold cursor-pointer"
            >
              ✕
            </button>

            {/* Modal messages readout */}
            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{successMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-500 rounded-lg text-xs font-semibold flex items-center gap-2">
                <span>⚠️</span>
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 mt-2">
              <div className="sm:col-span-2 flex flex-col items-center">
                <div className="w-32 h-32 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center text-6xl shadow-inner select-none overflow-hidden">
                  {selectedItem.imageUrl.startsWith('/') ? (
                    <img 
                      src={selectedItem.imageUrl} 
                      alt={selectedItem.name} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span>{selectedItem.imageUrl}</span>
                  )}
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-3">Raridad {selectedItem.rarity}</span>
              </div>

              <div className="sm:col-span-3 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="text-base font-black text-slate-800 dark:text-white leading-tight">
                      {selectedItem.name}
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1 block">Categoría: {selectedItem.category}</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed max-h-[120px] overflow-y-auto">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase font-black tracking-wider block">Precio del Catálogo</span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {selectedItem.currency === 'robux' ? (
                        <>
                          <Coins className="w-4 h-4 text-amber-500" />
                          <span className="text-amber-500 font-extrabold text-lg">{selectedItem.price.toLocaleString()} R$</span>
                        </>
                      ) : (
                        <>
                          <Ticket className="w-4 h-4 text-emerald-500" />
                          <span className="text-emerald-500 font-extrabold text-lg">{selectedItem.price.toLocaleString()} T$</span>
                        </>
                      )}
                    </div>
                  </div>

                  {inventory.some(i => i.id === selectedItem.id) ? (
                    <button
                      disabled
                      className="bg-slate-100 dark:bg-slate-850 text-slate-400 dark:text-slate-600 font-bold text-xs py-2 px-5 rounded-xl cursor-not-allowed border border-slate-200/40 dark:border-slate-700/40 flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      Adquirido
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuy(selectedItem)}
                      className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs py-2 px-5 rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
                    >
                      Comprar Accesorio
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

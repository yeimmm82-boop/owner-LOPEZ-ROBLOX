/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  User as UserIcon, Calendar, Edit3, Check, ShieldCheck, 
  Search, Users, Landmark, Award, RefreshCw, Star, Info, Globe
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { 
    user, inventory, equippedIds, updateProfile, setActiveTab,
    robloxUserAccount, robloxFriends, robloxGroups, robloxBadges, 
    robloxPremium, isLoadingRoblox, robloxError, fetchRobloxUserData
  } = useApp();
  
  const [activeProfileTab, setActiveProfileTab] = useState<'local' | 'roblox'>('local');
  const [isEditing, setIsEditing] = useState(false);
  const [editDispName, setEditDispName] = useState(user?.displayName || '');
  const [editDesc, setEditDesc] = useState(user?.description || '');
  const [robloxSearchQuery, setRobloxSearchQuery] = useState('');
  const [searchSuccess, setSearchSuccess] = useState<string | null>(null);

  if (!user) return null;

  // Get current equipped items
  const equippedItems = inventory.filter(item => equippedIds.includes(item.id));

  const handleSave = () => {
    updateProfile(editDispName, editDesc);
    setIsEditing(false);
  };

  const handleRobloxSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!robloxSearchQuery.trim()) return;
    
    setSearchSuccess(null);
    const success = await fetchRobloxUserData(robloxSearchQuery);
    if (success) {
      setSearchSuccess(`¡Perfil de @${robloxSearchQuery} cargado y sincronizado correctamente!`);
      setRobloxSearchQuery('');
    }
  };

  return (
    <div className="p-6 space-y-8 font-sans max-w-6xl mx-auto">
      {/* Tab Switcher for Profile View */}
      <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl max-w-md border border-slate-200/50 dark:border-slate-800">
        <button
          onClick={() => setActiveProfileTab('local')}
          className={`flex-1 py-2.5 text-xs font-black uppercase rounded-lg transition-all ${
            activeProfileTab === 'local' 
              ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm' 
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          Mi Cuenta Local
        </button>
        <button
          onClick={() => setActiveProfileTab('roblox')}
          className={`flex-1 py-2.5 text-xs font-black uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeProfileTab === 'roblox' 
              ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm' 
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Globe className="w-3.5 h-3.5 text-blue-400" />
          Sincronizador Roblox Live
        </button>
      </div>

      {activeProfileTab === 'local' ? (
        // ==========================================
        // LOCAL PROFILE PAGE VIEW
        // ==========================================
        <div className="space-y-8">
          {/* Profile Header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4.5">
                <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-emerald-400 flex items-center justify-center text-4xl select-none shadow-md overflow-hidden">
                  {user.id.startsWith('roblox_') && robloxUserAccount?.headshotUrl ? (
                    <img 
                      src={robloxUserAccount.headshotUrl} 
                      alt="Avatar" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span>{user.avatarUrl}</span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{user.displayName}</h2>
                    <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full">
                      {user.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">@{user.username}</p>
                  
                  <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-semibold mt-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Miembro desde {user.joinDate}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  if (isEditing) {
                    handleSave();
                  } else {
                    setEditDispName(user.displayName);
                    setEditDesc(user.description);
                    setIsEditing(true);
                  }
                }}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs py-2 px-4 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer self-start"
              >
                {isEditing ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    Guardar Cambios
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar Perfil
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Profile Details Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Description & About Me */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Sobre mí</h3>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Nombre Público (Display Name)</label>
                      <input
                        type="text"
                        value={editDispName}
                        onChange={(e) => setEditDispName(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Biografía Personal</label>
                      <textarea
                        rows={4}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none resize-none leading-relaxed"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                    {user.description || 'Este usuario no ha provisto una biografía pública aún.'}
                  </p>
                )}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3.5">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Estado Actual</h3>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    "{user.status || 'Conectado a owner LOPEZ ROBLOX'}"
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Equipped Outfit list */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
              <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" /> Equipamiento Activo
              </h3>

              <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                {equippedItems.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    No tienes ropa ni accesorios equipados actualmente.
                    <button
                      onClick={() => setActiveTab('avatar')}
                      className="mt-3 block text-xs text-indigo-500 hover:underline mx-auto font-bold"
                    >
                      Vestir Avatar
                    </button>
                  </div>
                ) : (
                  equippedItems.map(item => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl p-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 select-none">
                          {item.imageUrl}
                        </span>
                        <div>
                          <p className="font-bold text-slate-850 dark:text-slate-100 truncate">{item.name}</p>
                          <span className="text-[10px] text-slate-400 capitalize">{item.category}</span>
                        </div>
                      </div>

                      <span className={`text-[8px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full ${
                        item.rarity === 'Legendary' ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-500' :
                        item.rarity === 'Epic' ? 'bg-purple-100 dark:bg-purple-950/40 text-purple-500' :
                        'bg-slate-200/50 dark:bg-slate-800 text-slate-400'
                      }`}>
                        {item.rarity}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <button
                onClick={() => setActiveTab('avatar')}
                className="w-full mt-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Modificar mi Ropa
              </button>
            </div>
          </div>
        </div>
      ) : (
        // ==========================================
        // REAL ROBLOX LIVE SYNCRONIZED VIEW
        // ==========================================
        <div className="space-y-8">
          {/* User Search Bar to Query Roblox Live */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-black uppercase text-slate-800 dark:text-slate-100 mb-3 tracking-tight">
              Buscar y Cargar Perfil de Roblox en Tiempo Real
            </h3>
            <p className="text-xs text-slate-400 mb-5 leading-relaxed">
              Consulta cualquier cuenta pública oficial de Roblox (por ejemplo: <strong>Builderman</strong>, <strong>ROBLOX</strong>, o tu propio usuario). Al cargarlo, traeremos su descripción, sus medallas ganadas, sus amigos reales y sus grupos utilizando las APIs oficiales de Roblox Corporation.
            </p>

            <form onSubmit={handleRobloxSearch} className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Escribe el nombre de usuario de Roblox... (ej: Builderman)"
                  value={robloxSearchQuery}
                  onChange={(e) => setRobloxSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={isLoadingRoblox}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs px-6 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {isLoadingRoblox ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  'Buscar y Cargar'
                )}
              </button>
            </form>

            {robloxError && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs font-semibold">
                ⚠️ {robloxError}
              </div>
            )}

            {searchSuccess && (
              <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs font-semibold animate-fade-in">
                ✨ {searchSuccess}
              </div>
            )}
          </div>

          {/* Sincronized Profile Display Card */}
          {robloxUserAccount ? (
            <div className="space-y-8 animate-fade-in">
              {/* Profile Header */}
              <div className="bg-slate-900/60 dark:bg-slate-950 border border-slate-700/40 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
                  <div className="w-24 h-24 rounded-2xl bg-slate-800 border-2 border-blue-500 shadow-lg overflow-hidden shrink-0">
                    <img 
                      src={robloxUserAccount.avatarUrl} 
                      alt="Full Avatar" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover select-none" 
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                      <h2 className="text-2xl font-black text-white tracking-tight">{robloxUserAccount.displayName}</h2>
                      {robloxPremium && (
                        <span className="bg-amber-400/15 border border-amber-400/30 text-amber-400 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400" /> Premium
                        </span>
                      )}
                      <span className="bg-blue-500/10 text-blue-400 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full">
                        ROBLOX SYNC
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">@{robloxUserAccount.username}</p>
                    <p className="text-slate-500 text-[10px] font-semibold mt-2.5 flex items-center justify-center md:justify-start gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Cuenta oficial creada el: {new Date(robloxUserAccount.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="text-center bg-slate-800/60 p-3 px-5 rounded-xl border border-slate-800">
                    <p className="text-lg font-black text-white">{robloxFriends.length}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Amigos Reales</p>
                  </div>
                  <div className="text-center bg-slate-800/60 p-3 px-5 rounded-xl border border-slate-800">
                    <p className="text-lg font-black text-white">{robloxGroups.length}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Grupos</p>
                  </div>
                </div>
              </div>

              {/* Grid with 3 Panels (Friends, Groups, Badges) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                
                {/* Panel 1: Bio & Badges (earned) */}
                <div className="md:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Biografía de Roblox</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                      {robloxUserAccount.description || 'Este usuario no tiene biografía de Roblox disponible.'}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-4">
                    <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-500" /> Insignias / Medallas ({robloxBadges.length})
                    </h3>

                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      {robloxBadges.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-6">Este usuario no ha obtenido medallas públicas en su perfil.</p>
                      ) : (
                        robloxBadges.map((badge: any) => (
                          <div key={badge.id} className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-900 shrink-0 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center text-xl">
                              {badge.iconUrl.startsWith('/') ? (
                                <img src={badge.iconUrl} alt="Badge Icon" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                              ) : (
                                <span>{badge.iconUrl}</span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{badge.name}</p>
                              <p className="text-[10px] text-slate-400 truncate">{badge.description}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Panel 2: Friends list */}
                <div className="md:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-indigo-500" /> Amigos de Roblox ({robloxFriends.length})
                  </h3>

                  <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
                    {robloxFriends.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">No se encontraron amigos en este perfil de Roblox.</p>
                    ) : (
                      robloxFriends.map((friend: any) => (
                        <div key={friend.id} className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0">
                              <img src={friend.avatarUrl} alt="Friend Headshot" referrerPolicy="no-referrer" className="w-full h-full object-cover select-none" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{friend.displayName}</p>
                              <p className="text-[9px] text-slate-400 truncate">@{friend.username}</p>
                            </div>
                          </div>
                          
                          <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700 shrink-0" />
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Panel 3: Groups Joined */}
                <div className="md:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                    <Landmark className="w-4 h-4 text-emerald-500" /> Grupos de Roblox ({robloxGroups.length})
                  </h3>

                  <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
                    {robloxGroups.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">Este usuario no forma parte de ningún grupo público en Roblox.</p>
                    ) : (
                      robloxGroups.map((group: any) => (
                        <div key={group.id} className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850 flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                            <img src={group.logoUrl} alt="Group Logo" referrerPolicy="no-referrer" className="w-full h-full object-cover select-none" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{group.name}</p>
                            <p className="text-[9px] text-slate-400 truncate">Líder: @{group.owner}</p>
                          </div>
                          <span className="text-[9px] text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md shrink-0">
                            {group.membersCount.toLocaleString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm text-slate-400">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8" />
              </div>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Ningún perfil cargado</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                Escribe un nombre de usuario de Roblox arriba para cargar sus datos y ver la integración de la API en acción.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

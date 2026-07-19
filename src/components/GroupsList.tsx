/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Users, Shield, Send, MessageSquare, Megaphone, Plus, LogOut } from 'lucide-react';
import { Group } from '../types';

export const GroupsList: React.FC = () => {
  const { groups, joinGroup, postGroupWall, user } = useApp();
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [wallInput, setWallInput] = useState('');

  const handlePostWall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup || !wallInput.trim()) return;
    
    postGroupWall(selectedGroup.id, wallInput);
    
    // Dynamically refresh local selected group state to show the message immediately
    const updated = groups.find(g => g.id === selectedGroup.id);
    if (updated) {
      setSelectedGroup({
        ...updated,
        wall: [
          {
            id: 'p_temp_' + Date.now(),
            author: user?.displayName || 'Tú',
            avatarUrl: user?.avatarUrl || '👤',
            content: wallInput.trim(),
            timestamp: 'Ahora mismo'
          },
          ...selectedGroup.wall
        ]
      });
    }
    
    setWallInput('');
  };

  const handleGroupToggle = (group: Group) => {
    joinGroup(group.id);
    // Refresh modal
    const nextState = !group.isJoined;
    setSelectedItemState(group.id, nextState);
  };

  const setSelectedItemState = (groupId: string, nextJoined: boolean) => {
    if (selectedGroup && selectedGroup.id === groupId) {
      setSelectedGroup(prev => prev ? {
        ...prev,
        isJoined: nextJoined,
        membersCount: nextJoined ? prev.membersCount + 1 : prev.membersCount - 1
      } : null);
    }
  };

  if (!user) return null;

  return (
    <div className="p-6 space-y-8 font-sans max-w-6xl mx-auto">
      
      {/* Page Header */}
      {!selectedGroup ? (
        <>
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              Clubes y Grupos Sociales
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Únete a gremios, asiste a debates en el foro de opinión y socializa con constructores de owner LOPEZ.
            </p>
          </div>

          {/* Groups Directory List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groups.map(group => (
              <div
                key={group.id}
                onClick={() => setSelectedGroup(group)}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-350 dark:hover:border-slate-700 shadow-sm transition-all cursor-pointer group"
              >
                <div className="flex gap-4">
                  <div className="w-14 h-14 bg-gradient-to-tr from-slate-100 to-indigo-100 dark:from-slate-800 dark:to-slate-950 rounded-2xl flex items-center justify-center text-3xl shrink-0 border border-slate-200 dark:border-slate-800 select-none">
                    {group.logoUrl}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                      {group.name}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-1">👥 {group.membersCount.toLocaleString()} miembros</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3 line-clamp-2 leading-relaxed">
                      {group.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Shout readout preview */}
                {group.shout && (
                  <div className="mt-5 bg-slate-50 dark:bg-slate-950/60 rounded-xl p-3 border border-slate-100 dark:border-slate-800 text-[10px] leading-relaxed">
                    <span className="font-bold text-slate-400 block uppercase tracking-wider text-[8px] mb-1">📢 Comunicado de {group.shout.author}</span>
                    <p className="text-slate-600 dark:text-slate-300 italic truncate">"{group.shout.text}"</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Detailed Single Group Dashboard Tab overlay */
        <div className="space-y-6">
          <button
            onClick={() => setSelectedGroup(null)}
            className="text-xs text-indigo-500 dark:text-indigo-400 font-bold flex items-center gap-1 hover:underline cursor-pointer"
          >
            ← Volver al Directorio
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Col: Core Group Info */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6 self-start">
              
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center text-4xl select-none">
                  {selectedGroup.logoUrl}
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800 dark:text-white leading-tight">{selectedGroup.name}</h3>
                  <span className="text-[10px] text-slate-400 block mt-1">Dueño: <span className="font-semibold text-slate-600 dark:text-slate-300">@{selectedGroup.owner}</span></span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">👥 {selectedGroup.membersCount.toLocaleString()} miembros</span>
                </div>
              </div>

              {/* Join or Leave Button action */}
              <button
                onClick={() => handleGroupToggle(selectedGroup)}
                className={`
                  w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer
                  ${selectedGroup.isJoined
                    ? 'bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md'
                  }
                `}
              >
                {selectedGroup.isJoined ? 'Abandonar Grupo' : 'Unirse al Grupo'}
              </button>

              <div className="border-t border-slate-100 dark:border-slate-850 pt-5 space-y-3">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Información</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {selectedGroup.description}
                </p>
              </div>

            </div>

            {/* Right Col: Shout and Message Wall forum */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Shout Card banner */}
              {selectedGroup.shout && (
                <div className="bg-slate-800 dark:bg-slate-950 text-white rounded-2xl p-5 border border-slate-700/30 relative overflow-hidden shadow-sm">
                  <div className="absolute right-0 top-0 p-4 text-5xl opacity-5 select-none"><Megaphone /></div>
                  <div className="flex items-center gap-2 mb-2">
                    <Megaphone className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] uppercase font-black tracking-widest text-emerald-400">Anuncio Oficial del Fundador</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium italic">
                    "{selectedGroup.shout.text}"
                  </p>
                  <div className="mt-3 text-[10px] text-slate-400 flex items-center justify-between">
                    <span>Publicado por @{selectedGroup.shout.author}</span>
                    <span>{selectedGroup.shout.timestamp}</span>
                  </div>
                </div>
              )}

              {/* Wall Section */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
                <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4" /> Muro de Opinión del Grupo
                </h4>

                {/* Input block if joined */}
                {selectedGroup.isJoined ? (
                  <form onSubmit={handlePostWall} className="flex gap-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Escribe un mensaje en el muro del grupo..."
                      value={wallInput}
                      onChange={(e) => setWallInput(e.target.value)}
                      className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-4 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl cursor-pointer transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/80 rounded-xl border border-slate-100 dark:border-slate-800 text-center text-[11px] text-slate-400">
                    Debes unirte al grupo para poder escribir comentarios en el muro.
                  </div>
                )}

                {/* Wall post listings */}
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  {selectedGroup.wall.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">Nadie ha publicado en el muro del grupo aún. ¡Sé el primero!</p>
                  ) : (
                    selectedGroup.wall.map(post => (
                      <div key={post.id} className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                        <div className="flex justify-between items-center mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs border border-slate-300 dark:border-slate-700">
                              {post.avatarUrl}
                            </span>
                            <span className="font-bold text-slate-700 dark:text-slate-200">@{post.author}</span>
                          </div>
                          <span className="text-[9px] text-slate-400 font-semibold">{post.timestamp}</span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-300 leading-relaxed text-[11px] pl-8">
                          {post.content}
                        </p>
                      </div>
                    ))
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

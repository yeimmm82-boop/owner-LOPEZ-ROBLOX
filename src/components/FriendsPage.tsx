/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Users, UserPlus, Trash2, MessageSquare, Search, Check } from 'lucide-react';

export const FriendsPage: React.FC = () => {
  const { friends, addFriend, removeFriend, setActiveTab } = useApp();
  const [newFriendInput, setNewFriendInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setError('');

    const res = addFriend(newFriendInput);
    if (res.success) {
      setMsg(res.message);
      setNewFriendInput('');
      setTimeout(() => setMsg(''), 3000);
    } else {
      setError(res.message);
      setTimeout(() => setError(''), 3000);
    }
  };

  const filteredFriends = friends.filter(friend => 
    friend.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    friend.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-8 font-sans max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-500" />
          Mi Lista de Amigos
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Administra tus amistades en owner LOPEZ ROBLOX, mira quién está en línea y chatea en privado.
        </p>
      </div>

      {/* Top action grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Friend adding form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-emerald-500" /> Enviar Solicitud de Amistad
          </h3>
          
          {msg && (
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs rounded-lg font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> {msg}
            </div>
          )}
          {error && (
            <div className="p-2.5 bg-red-500/10 border border-red-500/30 text-red-500 text-xs rounded-lg font-semibold flex items-center gap-1">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleAddFriend} className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Introduce nombre de usuario exacto..."
              value={newFriendInput}
              onChange={(e) => setNewFriendInput(e.target.value)}
              className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Agregar
            </button>
          </form>
        </div>

        {/* Searching list filter */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col justify-center space-y-1.5">
          <span className="text-xs font-black uppercase text-slate-400 tracking-widest block">Filtrar Amigos</span>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Filtrar por nombre o alias..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

      </div>

      {/* Friends list grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filteredFriends.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            No se encontraron amigos en tu lista matching "{searchQuery}".
          </div>
        ) : (
          filteredFriends.map(friend => (
            <div
              key={friend.id}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition-all"
            >
              {/* Profile Card Header summary */}
              <div className="flex gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-2xl select-none">
                    {friend.avatarUrl}
                  </div>
                  <span className={`absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${friend.isOnline ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
                </div>
                <div className="min-w-0">
                  <span className="font-extrabold text-xs text-slate-800 dark:text-slate-100 block truncate">{friend.displayName}</span>
                  <span className="text-[10px] text-slate-400 block truncate">@{friend.username}</span>
                  {friend.isOnline ? (
                    <span className="text-[10px] text-emerald-500 font-semibold block mt-1 truncate">
                      {friend.activity || 'Activo en el Lobby'}
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-medium block mt-1">Desconectado</span>
                  )}
                </div>
              </div>

              {/* Actions row */}
              <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-850 flex gap-2">
                <button
                  onClick={() => {
                    setActiveTab('messages');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-[10px] py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                  Chat
                </button>
                <button
                  onClick={() => removeFriend(friend.id)}
                  className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white p-1.5 rounded-lg border border-red-500/20 transition-all cursor-pointer"
                  title="Eliminar amigo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
};

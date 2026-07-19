/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { 
  Coins, Ticket, Award, Play, ChevronRight, 
  Users, Gamepad2, ArrowUpRight 
} from 'lucide-react';

export const HomeDashboard: React.FC = () => {
  const { 
    user, friends, experiences, playExperience, 
    addRobuxTickets, setActiveTab, setSelectedExp 
  } = useApp();

  const onlineFriends = friends.filter(f => f.isOnline);
  
  const handlePlayClick = (exp: any) => {
    playExperience(exp.id);
    setSelectedExp(exp);
    setActiveTab('experiences');
  };

  const handleClaimDaily = () => {
    addRobuxTickets(500, 100);
    alert('¡Has reclamado tu paquete diario de +500 Robux y +100 Tickets LOPEZ con éxito!');
  };

  if (!user) return null;

  return (
    <div className="p-6 space-y-8 font-sans max-w-6xl mx-auto">
      {/* Welcome Hero Panel */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-r from-slate-800 to-indigo-950 dark:from-slate-900 dark:to-slate-950 rounded-2xl p-6 md:p-8 text-white overflow-hidden shadow-lg border border-slate-700/30"
      >
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center text-3xl border-2 border-emerald-400 select-none">
              {user.avatarUrl}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl md:text-2xl font-bold tracking-tight">¡Hola, {user.displayName}!</h2>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  {user.role}
                </span>
              </div>
              <p className="text-slate-300 text-xs mt-1 max-w-md">
                "{user.description || 'Sin descripción personal.'}"
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleClaimDaily}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-2 px-4 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              Reclamar Bono Diario (+500 R$)
            </button>
            <button
              onClick={() => setActiveTab('avatar')}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-2 px-4 rounded-xl border border-slate-700 transition-all cursor-pointer"
            >
              Editar Avatar
            </button>
          </div>
        </div>

        {/* Floating Quick Balance Widgets */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-900/40 rounded-xl p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Mi Cuenta Robux</span>
            <div className="flex items-center gap-1.5 mt-1">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="text-base font-extrabold text-amber-400">{user.robux.toLocaleString()} R$</span>
            </div>
          </div>
          <div className="bg-slate-900/40 rounded-xl p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Tickets de Actividad</span>
            <div className="flex items-center gap-1.5 mt-1">
              <Ticket className="w-4 h-4 text-emerald-400" />
              <span className="text-base font-extrabold text-emerald-400">{user.tickets.toLocaleString()} T$</span>
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-slate-900/40 rounded-xl p-3 border border-slate-800 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Rango en Servidor</span>
              <span className="text-xs font-extrabold text-slate-200 mt-1 block">{user.role}</span>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500" />
          </div>
        </div>
      </motion.div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Recommended Experiences */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-indigo-500" />
              Experiencias Recomendadas
            </h3>
            <button 
              onClick={() => setActiveTab('experiences')}
              className="text-xs text-emerald-500 dark:text-emerald-400 font-semibold flex items-center hover:underline cursor-pointer"
            >
              Ver todas <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {experiences.map(exp => (
              <motion.div
                key={exp.id}
                whileHover={{ y: -3 }}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div className="p-4 flex gap-4">
                  <div className="w-14 h-14 bg-gradient-to-tr from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 rounded-xl flex items-center justify-center text-3xl select-none shrink-0 border border-slate-200 dark:border-slate-600">
                    {exp.thumbnailUrl}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">{exp.name}</h4>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Por {exp.creator}</span>
                    <div className="flex items-center gap-3 mt-2 text-[10px] font-semibold text-slate-500">
                      <span>👍 {exp.rating}%</span>
                      <span>👥 {exp.activePlayers.toLocaleString()} act.</span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 px-4 py-2.5 flex justify-between items-center">
                  <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-bold">
                    {exp.genre}
                  </span>
                  <button
                    onClick={() => handlePlayClick(exp)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] py-1 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Play className="w-3 h-3 fill-white" />
                    Jugar
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Column: Friends Status Feed */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-500" />
              Amigos ({onlineFriends.length} en línea)
            </h3>
            <button 
              onClick={() => setActiveTab('friends')}
              className="text-xs text-emerald-500 dark:text-emerald-400 font-semibold flex items-center hover:underline cursor-pointer"
            >
              Gestionar <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-4">
            {friends.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No tienes amigos agregados aún.</p>
            ) : (
              friends.map(friend => (
                <div key={friend.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative shrink-0">
                      <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-base">
                        {friend.avatarUrl}
                      </div>
                      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 ${friend.isOnline ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{friend.displayName}</p>
                      <p className="text-[10px] text-slate-400 truncate">@{friend.username}</p>
                      {friend.isOnline && friend.activity && (
                        <span className="text-[9px] text-emerald-500 font-medium block mt-0.5 truncate max-w-[150px]">
                          {friend.activity}
                        </span>
                      )}
                    </div>
                  </div>

                  {friend.isOnline ? (
                    <button
                      onClick={() => {
                        const targetGame = experiences[0]; // join default game
                        handlePlayClick(targetGame);
                      }}
                      className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] py-1 px-2.5 rounded-md transition-colors cursor-pointer"
                    >
                      Unirse
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setActiveTab('messages');
                        // Messages page handles opening chats
                      }}
                      className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 font-bold text-[10px] py-1 px-2.5 rounded-md transition-colors cursor-pointer"
                    >
                      Mensaje
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

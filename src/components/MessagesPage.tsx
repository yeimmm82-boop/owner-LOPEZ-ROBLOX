/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MessageSquare, Send, ShieldAlert, Heart } from 'lucide-react';

export const MessagesPage: React.FC = () => {
  const { friends, privateMessages, sendPrivateMessage, user } = useApp();
  const [activeFriendId, setActiveFriendId] = useState<string>(() => {
    return friends.length > 0 ? friends[0].id : '';
  });
  const [chatInput, setChatInput] = useState('');
  
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const activeFriend = friends.find(f => f.id === activeFriendId);
  const activeChatMessages = activeFriendId ? (privateMessages[activeFriendId] || []) : [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFriendId || !chatInput.trim()) return;

    sendPrivateMessage(activeFriendId, chatInput);
    setChatInput('');
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChatMessages]);

  if (!user) return null;

  return (
    <div className="p-6 font-sans max-w-6xl mx-auto h-[calc(100vh-120px)] flex flex-col space-y-4">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-500" />
          Mensajería Privada Segura
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Buzón de chats privado para conversar de forma independiente con tus contactos vinculados.
        </p>
      </div>

      {/* Split Window Layout */}
      <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex">
        
        {/* Left Side: Friends Chat Directory */}
        <div className="w-full md:w-64 border-r border-slate-100 dark:border-slate-800 flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Mis Contactos</span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-850">
            {friends.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No tienes amigos agregados aún.</p>
            ) : (
              friends.map(friend => {
                const isSelected = friend.id === activeFriendId;
                const chats = privateMessages[friend.id] || [];
                const lastMessage = chats.length > 0 ? chats[chats.length - 1].content : 'Sin mensajes';
                return (
                  <div
                    key={friend.id}
                    onClick={() => setActiveFriendId(friend.id)}
                    className={`
                      p-3.5 flex gap-3 items-center cursor-pointer select-none transition-colors
                      ${isSelected 
                        ? 'bg-slate-100/70 dark:bg-slate-850/60' 
                        : 'hover:bg-slate-50 dark:hover:bg-slate-850/20'
                      }
                    `}
                  >
                    <div className="relative shrink-0">
                      <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-lg select-none">
                        {friend.avatarUrl}
                      </div>
                      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 ${friend.isOnline ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <span className="font-extrabold text-xs text-slate-800 dark:text-slate-100 truncate block">{friend.displayName}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate leading-relaxed">{lastMessage}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Active Chat Box */}
        <div className="hidden md:flex flex-1 flex-col justify-between bg-slate-50/20 dark:bg-slate-950/10">
          {activeFriend ? (
            <>
              {/* Active Header bar */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-lg">
                    {activeFriend.avatarUrl}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-800 dark:text-slate-100">{activeFriend.displayName}</h3>
                    <span className="text-[9px] text-slate-400">@{activeFriend.username}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Conexión Protegida
                </div>
              </div>

              {/* Chat messages viewport */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {activeChatMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                    <MessageSquare className="w-8 h-8 mb-2 opacity-30 text-indigo-500 animate-pulse" />
                    <p className="text-xs">Este es el comienzo de tu historial de chat privado con @{activeFriend.username}.</p>
                  </div>
                ) : (
                  activeChatMessages.map((msg, index) => {
                    const isSelf = msg.senderId === user.id;
                    return (
                      <div
                        key={msg.id || index}
                        className={`flex gap-3 max-w-[80%] ${isSelf ? 'ml-auto flex-row-reverse' : ''}`}
                      >
                        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-350 dark:border-slate-700 flex items-center justify-center text-xs shrink-0 select-none">
                          {msg.senderAvatar}
                        </div>
                        <div className="space-y-1">
                          <div 
                            className={`
                              p-3 rounded-2xl text-xs leading-relaxed font-medium shadow-sm
                              ${isSelf 
                                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-none' 
                                : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800 rounded-tl-none'
                              }
                            `}
                          >
                            {msg.content}
                          </div>
                          <span className={`text-[8px] text-slate-400 block ${isSelf ? 'text-right' : ''}`}>{msg.timestamp}</span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Input Form Box footer */}
              <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                <form onSubmit={handleSendMessage} className="flex gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder={`Enviar mensaje seguro a ${activeFriend.displayName}...`}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-4 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl cursor-pointer transition-colors flex items-center justify-center shadow-md shadow-indigo-600/10"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <ShieldAlert className="w-10 h-10 mb-2 opacity-30 text-amber-500" />
              <p className="text-xs font-bold uppercase tracking-wider">No se ha seleccionado chat</p>
              <p className="text-[11px] text-slate-500 mt-1">Elige un contacto de la barra lateral para iniciar la correspondencia.</p>
            </div>
          )}
        </div>

        {/* Mobile View Placeholder Alert */}
        <div className="flex md:hidden flex-col items-center justify-center text-center p-6 text-slate-400 flex-1">
          <p className="text-xs">Para disfrutar de la correspondencia fluida en pantalla completa de owner LOPEZ, utiliza un dispositivo PC u orienta tu móvil en horizontal.</p>
          <button 
            onClick={() => {
              if(friends.length > 0) setActiveFriendId(friends[0].id);
            }}
            className="mt-4 bg-indigo-600 text-white font-bold text-xs py-2 px-4 rounded-xl"
          >
            Sincronizar Mensajes
          </button>
        </div>

      </div>
    </div>
  );
};

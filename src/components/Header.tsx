/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, Bell, Settings, Sun, Moon, LogOut, 
  Coins, Ticket, Menu, X, Check, User as UserIcon 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  onMenuToggle: () => void;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle, isSidebarOpen }) => {
  const { 
    user, searchQuery, setSearchQuery, notifications, 
    markNotificationsRead, logout, toggleTheme, setActiveTab 
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications && unreadCount > 0) {
      markNotificationsRead();
    }
    setShowProfileMenu(false);
  };

  const handleProfileClick = () => {
    setShowProfileMenu(!showProfileMenu);
    setShowNotifications(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors flex items-center justify-between px-4 font-sans">
      {/* Brand Logo and Collapsible Toggle */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onMenuToggle}
          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all focus:outline-none md:hidden cursor-pointer"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div 
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <div className="w-9 h-9 bg-gradient-to-tr from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
            <span className="font-mono text-base font-extrabold text-white tracking-wider">OL</span>
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800 dark:text-white tracking-tight leading-none">
              LOPEZ ROBLOX
            </h1>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              owner platform
            </span>
          </div>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="hidden md:flex flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Buscar experiencias, accesorios o usuarios..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800 border-0 rounded-full py-2 pl-10 pr-4 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>
      </div>

      {/* Dynamic Actions */}
      <div className="flex items-center gap-3">
        {/* Balances */}
        {user && (
          <div className="flex items-center gap-3 bg-slate-100/80 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-full text-xs font-semibold select-none border border-slate-200/50 dark:border-slate-700/50">
            {/* Robux */}
            <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400" title="Robux de owner LOPEZ">
              <Coins className="w-3.5 h-3.5" />
              <span>{user.robux.toLocaleString()} R$</span>
            </div>
            {/* Tickets */}
            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400" title="Tickets de Actividad">
              <Ticket className="w-3.5 h-3.5" />
              <span>{user.tickets.toLocaleString()} T$</span>
            </div>
          </div>
        )}

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="p-1.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
          title="Cambiar Tema"
        >
          {user?.theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5 text-indigo-600" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={handleNotificationClick}
            className="p-1.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer relative"
            title="Notificaciones"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden z-50 text-xs"
              >
                <div className="p-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-800 dark:text-white flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
                  <span>Notificaciones</span>
                  {unreadCount > 0 && (
                    <span className="bg-red-500/10 text-red-500 text-[10px] px-1.5 py-0.5 rounded-full font-semibold">
                      {unreadCount} nuevas
                    </span>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-slate-400">Sin notificaciones nuevas.</div>
                  ) : (
                    notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        className={`p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${!notif.read ? 'bg-emerald-500/5 dark:bg-emerald-400/[0.02]' : ''}`}
                      >
                        <div className="flex justify-between items-start mb-0.5">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">{notif.title}</span>
                          <span className="text-[10px] text-slate-400">{notif.timestamp}</span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">{notif.message}</p>
                      </div>
                    ))
                  )}
                </div>
                <div 
                  onClick={() => setShowNotifications(false)}
                  className="p-2 border-t border-slate-100 dark:border-slate-700 text-center text-emerald-500 dark:text-emerald-400 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700/30 cursor-pointer"
                >
                  Cerrar
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Menu */}
        {user && (
          <div className="relative">
            <button 
              onClick={handleProfileClick}
              className="flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800/80 p-1 rounded-full md:pr-3 transition-all cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-base border border-slate-300 dark:border-slate-600">
                {user.avatarUrl}
              </div>
              <span className="hidden md:inline text-xs font-bold text-slate-700 dark:text-slate-200 truncate max-w-[100px]">
                {user.displayName}
              </span>
            </button>

            {/* Profile Dropdown */}
            <AnimatePresence>
              {showProfileMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden z-50 text-xs"
                >
                  <div className="p-3 border-b border-slate-100 dark:border-slate-700">
                    <p className="font-bold text-slate-800 dark:text-white truncate">{user.displayName}</p>
                    <p className="text-slate-400 dark:text-slate-500 text-[10px] truncate">@{user.username}</p>
                    <span className="inline-block mt-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                      {user.role}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => { setActiveTab('profile'); setShowProfileMenu(false); }}
                      className="w-full text-left px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2 cursor-pointer"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                      Mi Perfil
                    </button>
                    <button
                      onClick={() => { setActiveTab('settings'); setShowProfileMenu(false); }}
                      className="w-full text-left px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2 cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5 text-slate-400" />
                      Configuración
                    </button>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-700 py-1">
                    <button
                      onClick={() => { logout(); setShowProfileMenu(false); }}
                      className="w-full text-left px-3 py-2 text-red-500 hover:bg-red-50/50 dark:hover:bg-red-900/10 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Cerrar Sesión
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </header>
  );
};

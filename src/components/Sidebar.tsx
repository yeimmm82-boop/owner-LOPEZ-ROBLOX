/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Home, User, MessageSquare, Users, UserCheck,
  ShoppingBag, Shield, Gamepad2, Settings, History, LogOut 
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { activeTab, setActiveTab, logout, user } = useApp();

  const navItems = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'messages', label: 'Mensajes', icon: MessageSquare },
    { id: 'friends', label: 'Amigos', icon: Users },
    { id: 'avatar', label: 'Avatar de Roblox', icon: UserCheck },
    { id: 'inventory', label: 'Inventario', icon: Shield },
    { id: 'experiences', label: 'Experiencias', icon: Gamepad2 },
    { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
    { id: 'groups', label: 'Grupos', icon: Users },
    { id: 'logs', label: 'Actividad', icon: History },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    onClose();
  };

  return (
    <>
      {/* Mobile background backdrop overlay */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm md:hidden"
        />
      )}

      <aside className={`
        fixed md:sticky top-16 md:top-16 left-0 z-30
        w-64 h-[calc(100vh-64px)] 
        bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800
        transition-all duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        flex flex-col justify-between font-sans
      `}>
        {/* Navigation Links */}
        <nav className="p-4 space-y-1 overflow-y-auto flex-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer
                  ${isActive 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/10' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200'
                  }
                `}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Small Author Disclaimer Bottom Info */}
        {user && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-900 bg-slate-100/50 dark:bg-slate-900/30">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-300 dark:bg-slate-800 flex items-center justify-center text-sm border border-slate-400 dark:border-slate-700">
                {user.avatarUrl}
              </div>
              <div className="overflow-hidden">
                <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">{user.displayName}</p>
                <p className="text-[9px] text-slate-400 truncate">@{user.username}</p>
              </div>
            </div>
            
            <button
              onClick={() => logout()}
              className="mt-3 w-full border border-red-500/20 hover:bg-red-500/10 text-red-500 text-[10px] font-bold py-1.5 px-3 rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              Cerrar Sesión
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

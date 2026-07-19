/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Check, User, Globe, ShieldAlert, LogOut } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, updateProfile, toggleTheme, logout } = useApp();
  
  // Settings Form States
  const [dispName, setDispName] = useState(user?.displayName || '');
  const [desc, setDesc] = useState(user?.description || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!user) return null;

  const handleFormSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(dispName, desc);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="p-6 space-y-8 font-sans max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-500" />
          Configuración del Portal
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Ajusta tus datos de cuenta de owner LOPEZ, configura tu privacidad y sincroniza credenciales.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-bold flex items-center gap-1.5">
          <Check className="w-4 h-4" /> ¡Configuración guardada e implantada con éxito!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: Form Adjustments */}
        <form onSubmit={handleFormSave} className="md:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
            <User className="w-4 h-4 text-emerald-500" /> Datos de Identidad
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase text-[9px] tracking-wider mb-1.5">Nombre de Usuario Oficial (No Modificable)</label>
              <input
                disabled
                type="text"
                value={`@${user.username}`}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-4 text-slate-400 dark:text-slate-600 font-semibold cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase text-[9px] tracking-wider mb-1.5">Nombre Público de Pantalla (Display Name)</label>
              <input
                type="text"
                required
                value={dispName}
                onChange={(e) => setDispName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-4 text-slate-850 dark:text-slate-100 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase text-[9px] tracking-wider mb-1.5">Descripción de Biografía Pública</label>
              <textarea
                rows={4}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-4 text-slate-850 dark:text-slate-100 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none leading-relaxed"
              />
            </div>
          </div>

          <button
            type="submit"
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl shadow-md cursor-pointer transition-all"
          >
            Guardar Configuración
          </button>
        </form>

        {/* Right Column: Preferences & OAuth Link details */}
        <div className="md:col-span-4 space-y-6">
          
          {/* Theme card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Tema Visual</h3>
            <p className="text-[11px] text-slate-400 leading-normal">Elige la estética visual para navegar en el portal independiente de owner LOPEZ.</p>
            
            <button
              onClick={toggleTheme}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all cursor-pointer shadow"
            >
              Alternar a Modo {user.theme === 'dark' ? 'Claro' : 'Oscuro'}
            </button>
          </div>

          {/* OAuth credentials sync report card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-blue-500" /> Sincronización API
            </h3>
            
            <div className="space-y-3 text-[11px]">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-850">
                <span className="text-slate-400">Roblox OAuth 2.0</span>
                <span className="font-extrabold text-emerald-500">Activo</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-850">
                <span className="text-slate-400">Servidores Cloud</span>
                <span className="font-extrabold text-emerald-500">En línea</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Encriptación SSL</span>
                <span className="font-extrabold text-emerald-500">256-bit AES</span>
              </div>
            </div>

            <p className="text-[9px] text-slate-400 leading-normal bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850">
              Tus datos públicos de Roblox están protegidos y aislados bajo los lineamientos independientes de owner LOPEZ ROBLOX.
            </p>
          </div>

          {/* Destructive zone */}
          <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-black uppercase text-red-500 tracking-widest flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-500" /> Zona de Seguridad
            </h3>
            <p className="text-[10px] text-slate-400 leading-normal">Cierra la sesión actual de forma permanente. Tus datos de avatar locales no se perderán.</p>
            
            <button
              onClick={logout}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar Sesión Activa
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

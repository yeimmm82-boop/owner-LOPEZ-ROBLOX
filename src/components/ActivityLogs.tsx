/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../context/AppContext';
import { History, Shield, Info, Trash2 } from 'lucide-react';

export const ActivityLogs: React.FC = () => {
  const { activityLogs, user, addActivityLog } = useApp();

  if (!user) return null;

  return (
    <div className="p-6 space-y-8 font-sans max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-500" />
          Historial de Actividad
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Registro en tiempo real de las operaciones realizadas en tu cuenta de owner LOPEZ ROBLOX.
        </p>
      </div>

      {/* Warning layout panel */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-slate-500">
        <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-700 dark:text-slate-300 block">Sincronización Local</span>
          <p className="mt-0.5">
            Este log registra de forma segura tus compras en el marketplace, equipamientos de ropa de avatar, ingresos a experiencias y conexiones de OAuth 2.0. Los datos se guardan de forma encriptada en el almacenamiento local de tu navegador.
          </p>
        </div>
      </div>

      {/* Activity Logs Listing */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="relative border-l border-slate-200 dark:border-slate-850 pl-5 ml-4 space-y-6">
          
          {activityLogs.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No hay registros de actividad aún en esta sesión.</p>
          ) : (
            activityLogs.map((log) => (
              <div key={log.id} className="relative text-xs">
                {/* Visual bullet circle */}
                <span className="absolute -left-[26px] top-1.5 w-3 h-3 bg-indigo-500 rounded-full ring-4 ring-white dark:ring-slate-900 border border-indigo-400" />
                
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider block text-[10px]">
                      {log.action}
                    </span>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {log.details}
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold shrink-0 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded-md border border-slate-200/45 dark:border-slate-800">
                    {log.timestamp}
                  </span>
                </div>
              </div>
            ))
          )}

        </div>
      </div>

    </div>
  );
};

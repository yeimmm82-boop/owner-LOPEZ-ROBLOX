/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Lock, User, RefreshCw, Smartphone, Globe, Eye, EyeOff, Clipboard, AlertCircle } from 'lucide-react';

export const OAuthLogin: React.FC = () => {
  const { login, signup, simulateOAuth } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isOAuthFlow, setIsOAuthFlow] = useState(false);
  
  // Form states
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [robloxUser, setRobloxUser] = useState('');
  
  // Loading and Error States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Developer Credentials missing states
  const [copied, setCopied] = useState(false);
  const [credentialsMissingInfo, setCredentialsMissingInfo] = useState<{
    visible: boolean;
    appUrl: string;
  }>({
    visible: false,
    appUrl: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Por favor ingresa un nombre de usuario.');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    setTimeout(() => {
      let success = false;
      if (isSignUp) {
        success = signup(username, displayName);
      } else {
        success = login(username, displayName);
      }
      
      setIsLoading(false);
      if (!success) {
        setError('Error al iniciar sesión. Inténtalo de nuevo.');
      }
    }, 800);
  };

  // Real Roblox OAuth 2.0 Popup Trigger
  const handleRealOAuth = async () => {
    setIsLoading(true);
    setError('');
    try {
      // Calculate active callback URL
      const redirectUri = window.location.origin + '/auth/callback';
      const res = await fetch(`/api/auth/url?redirectUri=${encodeURIComponent(redirectUri)}`);
      
      if (!res.ok) {
        const errData = await res.json();
        if (errData.error === 'CREDENTIALS_MISSING') {
          setCredentialsMissingInfo({
            visible: true,
            appUrl: errData.appUrl || window.location.origin
          });
          return;
        }
        throw new Error(errData.message || 'Error en el servidor de autenticación.');
      }

      const data = await res.json();
      if (data.url) {
        // Open standard, secure popup centered in screen
        const width = 600;
        const height = 750;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        
        const popup = window.open(
          data.url, 
          'RobloxOAuthPopup', 
          `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes,scrollbars=yes`
        );
        
        if (!popup) {
          setError('El navegador bloqueó la ventana emergente de Roblox. Por favor, habilita las ventanas emergentes en este sitio.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Error al conectar con la pasarela de autenticación de Roblox.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!robloxUser.trim()) {
      setError('Ingresa tu usuario de Roblox.');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const success = await simulateOAuth(robloxUser);
      if (!success) {
        setError('No se pudo verificar la cuenta con Roblox.');
      }
    } catch {
      setError('Ocurrió un error en la conexión OAuth.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCallback = () => {
    const callbackUrl = `${credentialsMissingInfo.appUrl || window.location.origin}/auth/callback`;
    navigator.clipboard.writeText(callbackUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Decorative ambient blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-10" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-slate-800/80 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 shadow-2xl relative"
      >
        {/* Brand Logo Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-tr from-emerald-500 to-blue-600 rounded-2xl shadow-lg mb-3"
          >
            <span className="font-mono text-3xl font-extrabold text-white tracking-wider">OL</span>
          </motion.div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-blue-400 bg-clip-text text-transparent">
            owner LOPEZ ROBLOX
          </h1>
          <p className="text-slate-400 text-sm mt-1 font-medium">
            Plataforma Profesional de Roblox
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm flex items-start gap-2">
            <span className="font-bold">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {!isOAuthFlow ? (
          <div>
            {/* Standard Login / Signup Forms */}
            <div className="flex bg-slate-900/60 p-1 rounded-lg mb-6">
              <button
                onClick={() => { setIsSignUp(false); setError(''); }}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isSignUp ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Iniciar Sesión
              </button>
              <button
                onClick={() => { setIsSignUp(true); setError(''); }}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isSignUp ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Registrarse
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Usuario
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Ej. LopezMaster"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {isSignUp && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Nombre a Mostrar (Apodo)
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Ej. Lopez Rey (Opcional)"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-lg text-sm transition-all shadow-md shadow-emerald-900/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : isSignUp ? (
                  'Crear Cuenta'
                ) : (
                  'Ingresar'
                )}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700/50"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-slate-800 px-2 text-slate-400">O ingresa rápido con</span>
              </div>
            </div>

            {/* REAL Roblox OAuth 2.0 login button */}
            <button
              onClick={handleRealOAuth}
              className="w-full bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-slate-600 text-slate-200 font-medium py-2.5 rounded-lg text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Globe className="w-4 h-4 text-blue-400" />
              Ingresar con Roblox OAuth 2.0
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
              <button 
                onClick={() => { setIsOAuthFlow(false); setError(''); }}
                className="hover:text-slate-200 text-emerald-400 font-medium"
              >
                ← Volver al login
              </button>
            </div>

            <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-700/60 mb-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-slate-300">Modo de Prueba Sincronizado</p>
                  <p className="text-slate-500">Conexión de simulación integrada de Roblox</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Este portal simula el flujo oficial de OAuth 2.0 de Roblox para sincronizar tu alias, otorgarte Robux de bienvenida y mantener tu inventario e identidad local. No te pediremos claves de Roblox.
              </p>
            </div>

            <form onSubmit={handleOAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Nombre de Usuario Oficial de Roblox
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Tu usuario público de Roblox"
                    value={robloxUser}
                    onChange={(e) => setRobloxUser(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Bajo las APIs oficiales, conectaremos tus datos públicos para configurar tu avatar de owner LOPEZ.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-2.5 rounded-lg text-sm transition-all shadow-md shadow-blue-900/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  'Conectar y Autorizar (Simulado)'
                )}
              </button>
            </form>
          </motion.div>
        )}

        {/* Footer info showing compliance */}
        <div className="text-center mt-6 pt-4 border-t border-slate-700/40">
          <p className="text-[10px] text-slate-500 leading-normal max-w-xs mx-auto">
            owner LOPEZ ROBLOX es un portal independiente. No estamos afiliados, patrocinados, ni respaldados oficialmente por Roblox Corporation.
          </p>
        </div>

        {/* Dynamic Credentials Instruction Overlay (Step-by-Step Developer Guide) */}
        <AnimatePresence>
          {credentialsMissingInfo.visible && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/95 rounded-2xl p-6 flex flex-col justify-between overflow-y-auto z-50 border border-slate-700/60"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-200 text-base">Configuración de Roblox OAuth 2.0</h3>
                    <p className="text-xs text-amber-400 mt-0.5 font-medium">Credenciales no detectadas en .env</p>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Para habilitar el inicio de sesión real, registra tu aplicación en Roblox y añade las llaves a tu panel de Variables de Entorno (Secrets):
                </p>

                <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside pl-1 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <li>
                    Ingresa a <a href="https://create.roblox.com/dashboard/credentials" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline font-medium">create.roblox.com</a>.
                  </li>
                  <li>
                    Crea una aplicación de tipo <strong>OAuth 2.0</strong>.
                  </li>
                  <li>
                    Añade la siguiente <strong>Redirect URI</strong> oficial:
                    <div className="flex items-center gap-1.5 mt-1.5 bg-slate-950 p-2 rounded border border-slate-800 font-mono text-[10px] text-slate-300">
                      <span className="truncate flex-1 select-all">{credentialsMissingInfo.appUrl}/auth/callback</span>
                      <button 
                        onClick={handleCopyCallback}
                        className="text-slate-400 hover:text-white shrink-0 p-1"
                        title="Copiar Callback URL"
                      >
                        {copied ? <span className="text-emerald-400 font-sans text-[9px] font-bold">Copiado</span> : <Clipboard className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </li>
                  <li>
                    Configura los scopes de usuario: <strong>openid</strong> y <strong>profile</strong>.
                  </li>
                  <li>
                    Copia las claves y asígnalas en AI Studio:
                    <div className="mt-1 bg-slate-950 p-1 px-2 rounded font-mono text-[9px] text-slate-400">
                      ROBLOX_CLIENT_ID = ...<br />
                      ROBLOX_CLIENT_SECRET = ...
                    </div>
                  </li>
                </ol>
              </div>

              <div className="space-y-2 mt-6">
                {/* Fallback to Simulated mode */}
                <button
                  onClick={() => {
                    setCredentialsMissingInfo(prev => ({ ...prev, visible: false }));
                    setIsOAuthFlow(true);
                  }}
                  className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium py-2 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-400" />
                  Probar Modo Simulado (Sin credenciales)
                </button>

                <button
                  onClick={() => setCredentialsMissingInfo(prev => ({ ...prev, visible: false }))}
                  className="w-full bg-slate-900 hover:bg-slate-950 text-slate-400 font-medium py-1.5 rounded-lg text-xs transition-all cursor-pointer"
                >
                  Cerrar Guía
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

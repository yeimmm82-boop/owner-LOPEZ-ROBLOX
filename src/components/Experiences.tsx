/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Gamepad2, Search, Play, Star, Users, Eye, 
  ArrowLeft, RefreshCw, Trophy, Coins, Award 
} from 'lucide-react';
import { Experience } from '../types';

export const Experiences: React.FC = () => {
  const { experiences, playExperience, user, selectedExp, setSelectedExp } = useApp();
  const [searchFilter, setSearchFilter] = useState('');
  
  // Game running states
  const [isPlaying, setIsPlaying] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState('');
  
  // Micro-game logic
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameResult, setGameResult] = useState<'playing' | 'won' | 'lost' | 'idle'>('idle');
  const [tycoonCash, setTycoonCash] = useState(0);
  const [tycoonDroppers, setTycoonDroppers] = useState(1);
  
  // Obby Game Loop Reference for jumping
  const [isJumping, setIsJumping] = useState(false);
  const [obstaclePos, setObstaclePos] = useState(100); // percentage from left
  const gameLoopRef = useRef<number | null>(null);

  // Filter experiences
  const filteredExperiences = experiences.filter(exp => 
    exp.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    exp.genre.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const startLoadingGame = (exp: Experience) => {
    setIsConnecting(true);
    setConnectionMessage('Conectando con el servidor de owner LOPEZ...');
    
    setTimeout(() => {
      setConnectionMessage('Cargando mapa y texturas del mundo...');
    }, 1000);

    setTimeout(() => {
      setConnectionMessage('Sincronizando apariencia del avatar...');
    }, 2000);

    setTimeout(() => {
      setIsConnecting(false);
      setIsPlaying(true);
      setGameResult('playing');
      setScore(0);
      setTycoonCash(0);
      setTycoonDroppers(1);
      setObstaclePos(100);
      playExperience(exp.id); // Awards tickets in AppContext
    }, 3200);
  };

  // Obby obstacle movement game loop
  useEffect(() => {
    if (isPlaying && selectedExp?.genre === 'Obby' && gameResult === 'playing') {
      let speed = 2;
      const tick = () => {
        setObstaclePos(prev => {
          let next = prev - speed;
          
          // Collision check
          // Obstacle is near the avatar (say between 10% and 25%) and avatar is NOT jumping
          if (next > 10 && next < 25 && !isJumping) {
            setGameResult('lost');
            return 100;
          }

          // Reset obstacle
          if (next <= 0) {
            setScore(s => {
              const nextS = s + 1;
              if (nextS >= 10) {
                setGameResult('won');
              }
              return nextS;
            });
            speed = 2 + Math.floor(score / 3); // accelerate
            return 100;
          }
          return next;
        });

        if (gameResult === 'playing') {
          gameLoopRef.current = requestAnimationFrame(tick);
        }
      };

      gameLoopRef.current = requestAnimationFrame(tick);
    }

    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [isPlaying, selectedExp, gameResult, isJumping, score]);

  const handleJump = () => {
    if (isJumping) return;
    setIsJumping(true);
    setTimeout(() => {
      setIsJumping(false);
    }, 600); // jump duration
  };

  // Tycoon Loop
  useEffect(() => {
    let interval: any;
    if (isPlaying && selectedExp?.genre === 'Tycoon' && gameResult === 'playing') {
      interval = setInterval(() => {
        setTycoonCash(prev => {
          const added = tycoonDroppers * 5;
          const next = prev + added;
          if (next >= 1000) {
            setGameResult('won');
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, selectedExp, gameResult, tycoonDroppers]);

  const buyDropper = () => {
    const cost = tycoonDroppers * 80;
    if (tycoonCash >= cost) {
      setTycoonCash(prev => prev - cost);
      setTycoonDroppers(prev => prev + 1);
    } else {
      alert('¡Efectivo de fábrica insuficiente!');
    }
  };

  const handleExitGame = () => {
    setIsPlaying(false);
    setGameResult('idle');
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
  };

  if (!user) return null;

  return (
    <div className="p-6 space-y-8 font-sans max-w-6xl mx-auto">
      
      {/* 1. Connecting Server Overlay Loading Screen */}
      {isConnecting && (
        <div className="fixed inset-0 bg-slate-950/95 z-50 flex flex-col items-center justify-center text-white p-4">
          <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg mb-6 animate-bounce">
            <span className="font-mono text-2xl font-extrabold tracking-wider">OL</span>
          </div>
          <div className="space-y-4 text-center max-w-xs">
            <h3 className="font-bold text-lg">Iniciando Experiencia</h3>
            <p className="text-emerald-400 font-semibold text-xs truncate">{selectedExp?.name}</p>
            <div className="w-48 h-1.5 bg-slate-800 rounded-full mx-auto overflow-hidden">
              <div className="h-full bg-emerald-500 animate-infinite-loading rounded-full" style={{ width: '40%' }} />
            </div>
            <p className="text-slate-400 text-[10px] animate-pulse">{connectionMessage}</p>
          </div>
        </div>
      )}

      {/* 2. Fullscreen Interactive Playable Micro-game Canvas */}
      {isPlaying && selectedExp && (
        <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col text-white p-6 font-sans">
          
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center text-xl select-none">
                {selectedExp.thumbnailUrl}
              </div>
              <div>
                <h4 className="font-black text-sm">{selectedExp.name}</h4>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Modo de juego: {selectedExp.genre}</p>
              </div>
            </div>

            <button
              onClick={handleExitGame}
              className="bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white font-bold text-xs py-2 px-4 rounded-xl border border-red-500/20 transition-all cursor-pointer"
            >
              Salir de la Experiencia
            </button>
          </div>

          {/* Micro Game Stage Canvas */}
          <div className="flex-1 flex flex-col items-center justify-center">
            {gameResult === 'playing' ? (
              <div className="w-full max-w-xl space-y-6 text-center">
                
                {/* OBBY GAME CANVAS */}
                {selectedExp.genre === 'Obby' && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-400">Esquiva el obstáculo láser rojo saltando. ¡Llega a 10 puntos para ganar!</p>
                    <div className="text-lg font-black text-emerald-400">Esquivas: {score} / 10</div>

                    {/* Canvas Area */}
                    <div 
                      onClick={handleJump}
                      className="relative w-full h-48 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden cursor-pointer shadow-inner flex items-end justify-center select-none"
                    >
                      <span className="absolute top-3 left-3 text-[10px] text-slate-500 uppercase font-black tracking-wider">Toca la pantalla para saltar</span>

                      {/* Floor line */}
                      <div className="absolute bottom-0 left-0 right-0 h-4 bg-slate-800 border-t border-slate-700" />

                      {/* Avatar Block Figure */}
                      <div 
                        style={{ 
                          bottom: isJumping ? '80px' : '16px',
                          left: '40px',
                          transition: isJumping ? 'bottom 0.3s cubic-bezier(0.25, 1, 0.5, 1)' : 'bottom 0.3s cubic-bezier(0.55, 0, 1, 0.45)'
                        }}
                        className="absolute w-8 h-12 bg-emerald-500 border border-emerald-400 rounded flex flex-col items-center justify-center font-bold text-base"
                      >
                        {user.avatarUrl}
                      </div>

                      {/* Spiky Obstacle */}
                      <div 
                        style={{ left: `${obstaclePos}%` }}
                        className="absolute bottom-4 w-6 h-6 bg-red-600 rounded-md border border-red-500 animate-pulse flex items-center justify-center"
                      >
                        🔥
                      </div>
                    </div>

                    <button
                      onClick={handleJump}
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs py-2.5 px-6 rounded-xl shadow-lg transition-all cursor-pointer"
                    >
                      Saltar (Espacio / Click)
                    </button>
                  </div>
                )}

                {/* TYCOON GAME CANVAS */}
                {selectedExp.genre === 'Tycoon' && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-400">Tu fábrica produce dinero automáticamente. ¡Alcanza 1,000 $ para completar el Tycoon!</p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-[9px] text-slate-500 uppercase font-bold block">Fábrica Cash</span>
                        <span className="text-xl font-black text-emerald-400">{tycoonCash} $</span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-[9px] text-slate-500 uppercase font-bold block">Generadores (Droppers)</span>
                        <span className="text-xl font-black text-blue-400">{tycoonDroppers}</span>
                      </div>
                    </div>

                    {/* Interactive Clicker area */}
                    <div className="relative w-full h-44 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-4">
                      <div className="flex gap-4">
                        {Array.from({ length: Math.min(tycoonDroppers, 8) }).map((_, i) => (
                          <div key={i} className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-lg animate-bounce select-none" style={{ animationDelay: `${i * 150}ms` }}>
                            🏭
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => setTycoonCash(c => c + 15)}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-2 px-4 rounded-lg cursor-pointer"
                      >
                        Generar Manualmente (+15 $)
                      </button>
                    </div>

                    <div className="flex justify-center">
                      <button
                        onClick={buyDropper}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-5 rounded-xl border border-indigo-500/30 cursor-pointer"
                      >
                        Comprar Generador (+5 $/s) — Costo: {tycoonDroppers * 80} $
                      </button>
                    </div>
                  </div>
                )}

                {/* COMBAT / SOCIAL GENRE CANVAS (SIMULATED CASINO ACTION) */}
                {selectedExp.genre !== 'Obby' && selectedExp.genre !== 'Tycoon' && (
                  <div className="space-y-6">
                    <p className="text-xs text-slate-400">Interacción comunitaria activa en el servidor de owner LOPEZ. ¡Participa en actividades aleatorias para ganar!</p>
                    <div className="text-base font-bold text-indigo-400">Progreso de Actividad: {score} %</div>

                    <div className="w-full h-40 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center shadow-inner relative overflow-hidden">
                      <div className="flex gap-2">
                        <span className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center text-2xl select-none animate-pulse">😀</span>
                        <span className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center text-2xl select-none animate-pulse" style={{ animationDelay: '150ms' }}>👑</span>
                        <span className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center text-2xl select-none animate-pulse" style={{ animationDelay: '300ms' }}>⚔️</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setScore(s => {
                          const nextS = s + 10;
                          if (nextS >= 100) {
                            setGameResult('won');
                          }
                          return nextS;
                        });
                      }}
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs py-2.5 px-6 rounded-xl transition-all cursor-pointer"
                    >
                      Socializar y Explorar (+10% Progreso)
                    </button>
                  </div>
                )}

              </div>
            ) : gameResult === 'won' ? (
              <div className="text-center space-y-4 max-w-sm">
                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-3xl mx-auto shadow-lg border border-emerald-500/30">
                  <Trophy className="w-8 h-8 text-emerald-400" />
                </div>
                <h4 className="text-lg font-black text-white">¡Victoria Absoluta!</h4>
                <p className="text-xs text-slate-300">
                  Completaste con éxito la experiencia de owner LOPEZ ROBLOX. Tus estadísticas de avatar han sido actualizadas.
                </p>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs text-emerald-400 font-bold">
                  +150 Tickets LOPEZ agregados a tus fondos de avatar!
                </div>
                <div className="pt-4 flex gap-3">
                  <button
                    onClick={() => startLoadingGame(selectedExp)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 font-bold text-xs py-2 rounded-xl cursor-pointer"
                  >
                    Jugar de nuevo
                  </button>
                  <button
                    onClick={handleExitGame}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 font-bold text-xs py-2 rounded-xl cursor-pointer"
                  >
                    Salir al Lobby
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4 max-w-sm">
                <div className="w-16 h-16 bg-red-600/20 text-red-500 rounded-full flex items-center justify-center text-3xl mx-auto border border-red-500/30">
                  💀
                </div>
                <h4 className="text-lg font-black text-white">¡Fin del Juego!</h4>
                <p className="text-xs text-slate-400">
                  No pudiste superar los obstáculos del servidor. No te preocupes, el camino del guerrero de owner LOPEZ requiere perseverancia.
                </p>
                <div className="pt-4 flex gap-3">
                  <button
                    onClick={() => startLoadingGame(selectedExp)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 font-bold text-xs py-2.5 rounded-xl cursor-pointer"
                  >
                    Reintentar
                  </button>
                  <button
                    onClick={handleExitGame}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 font-bold text-xs py-2.5 rounded-xl cursor-pointer"
                  >
                    Volver
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* 3. Normal view tabs */}
      {!selectedExp ? (
        <>
          {/* List Page Header */}
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-indigo-500" />
              Directorio de Experiencias
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Explora mundos virtuales 3D creados por owner LOPEZ y la comunidad de desarrolladores de Roblox.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative max-w-md bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2.5 rounded-xl shadow-sm">
            <Search className="absolute left-6 top-5.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, creador o género de juego..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 pl-10 pr-4 text-xs text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Experiences Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
            {filteredExperiences.map(exp => (
              <div
                key={exp.id}
                onClick={() => setSelectedExp(exp)}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-350 dark:hover:border-slate-700 shadow-sm transition-all cursor-pointer group"
              >
                <div className="flex gap-4">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150 dark:border-slate-800 flex items-center justify-center text-4xl shrink-0 group-hover:scale-105 transition-all shadow-inner select-none">
                    {exp.thumbnailUrl}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                      {exp.name}
                    </h3>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Por {exp.creator}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">
                      {exp.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-4 text-slate-500 font-semibold">
                    <span className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {exp.rating}%
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {exp.activePlayers.toLocaleString()} act.
                    </span>
                  </div>

                  <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                    {exp.genre}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Detailed game card representation */
        <div className="space-y-6">
          <button
            onClick={() => setSelectedExp(null)}
            className="text-xs text-indigo-500 dark:text-indigo-400 font-bold flex items-center gap-1 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al Directorio
          </button>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            {/* Ambient Hero Banner */}
            <div className="h-44 bg-gradient-to-r from-indigo-950 via-slate-900 to-emerald-950 p-6 flex items-end relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 text-7xl opacity-15 select-none">{selectedExp.thumbnailUrl}</div>
              <div className="flex items-center gap-4 relative z-10 text-white">
                <div className="w-20 h-20 bg-slate-800/80 rounded-2xl flex items-center justify-center text-5xl border border-slate-700/50 shadow-lg select-none">
                  {selectedExp.thumbnailUrl}
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-black tracking-tight">{selectedExp.name}</h3>
                  <p className="text-xs text-slate-300 mt-1">Creado por <span className="font-semibold text-emerald-400">{selectedExp.creator}</span></p>
                </div>
              </div>
            </div>

            {/* Play controls row */}
            <div className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex gap-6 text-xs text-slate-500 font-bold">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-black tracking-wider">Calificación</span>
                  <span className="text-slate-800 dark:text-slate-200 mt-0.5 block flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {selectedExp.rating}% de agrado
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-black tracking-wider">Jugadores en línea</span>
                  <span className="text-slate-800 dark:text-slate-200 mt-0.5 block flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {selectedExp.activePlayers.toLocaleString()} activos
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-black tracking-wider">Visitas totales</span>
                  <span className="text-slate-800 dark:text-slate-200 mt-0.5 block flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    {selectedExp.visits}
                  </span>
                </div>
              </div>

              <button
                onClick={() => startLoadingGame(selectedExp)}
                className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm py-3 px-8 rounded-xl shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Play className="w-4 h-4 fill-white text-white" />
                Ingresar a la Experiencia
              </button>
            </div>

            {/* General Metadata / Specifications */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest">Descripción General</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedExp.description}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-100 dark:border-slate-850 space-y-3.5 text-xs">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Ficha de Información</h4>
                
                <div className="flex justify-between py-1.5 border-b border-slate-200/50 dark:border-slate-800/50">
                  <span className="text-slate-400">Género</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{selectedExp.genre}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-200/50 dark:border-slate-800/50">
                  <span className="text-slate-400">Máximo de Jugadores</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{selectedExp.maxPlayers} servidores</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-200/50 dark:border-slate-800/50">
                  <span className="text-slate-400">Pases / Tienda</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Disponible</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Desarrollo</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Verificado</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

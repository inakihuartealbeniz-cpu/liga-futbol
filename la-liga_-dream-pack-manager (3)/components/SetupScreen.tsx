
import React, { useState, useEffect } from 'react';

interface SetupScreenProps {
  onComplete: (leagueName: string, teamName: string, userName: string, isJoining: boolean, code?: string) => void;
  isLoading: boolean;
  urlCode?: string | null;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onComplete, isLoading, urlCode }) => {
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [leagueName, setLeagueName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [userName, setUserName] = useState('');
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    if (urlCode) {
      setMode('join');
      setJoinCode(urlCode);
    }
  }, [urlCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'create') {
      if (!leagueName || !teamName || !userName) return;
      onComplete(leagueName, teamName, userName, false);
    } else {
      if (!joinCode || !teamName || !userName) return;
      onComplete(`Liga ${joinCode}`, teamName, userName, true, joinCode);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-yellow-500 via-red-500 to-yellow-500"></div>
        
        <div className="text-center mb-8">
          <div className="inline-block bg-yellow-500 text-slate-900 p-4 rounded-2xl font-black text-4xl italic mb-6 shadow-xl shadow-yellow-500/20">LL</div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none text-white">LA LIGA <span className="text-yellow-500">25/26</span></h1>
          
          {urlCode ? (
            <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl">
              <p className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.2em]">Invitación Detectada</p>
              <p className="text-white text-lg font-black italic uppercase mt-1">¡Te han invitado a una liga!</p>
            </div>
          ) : (
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-3">Gestión Total & Coleccionismo</p>
          )}
        </div>

        {!urlCode && (
          <div className="flex bg-slate-800/50 p-1 rounded-2xl mb-8 border border-slate-700">
            <button 
              type="button"
              onClick={() => setMode('create')}
              className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${mode === 'create' ? 'bg-yellow-500 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Fundar Liga
            </button>
            <button 
              type="button"
              onClick={() => setMode('join')}
              className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${mode === 'join' ? 'bg-yellow-500 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Unirse
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'create' ? (
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Nombre de tu Liga</label>
              <input 
                required
                value={leagueName}
                onChange={e => setLeagueName(e.target.value)}
                placeholder="Ej: Master League España"
                className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-yellow-500 transition-all placeholder:text-slate-600 font-bold"
              />
            </div>
          ) : !urlCode && (
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Código de Invitación</label>
              <input 
                required
                value={joinCode}
                onChange={e => setJoinCode(e.target.value)}
                placeholder="LIGA-XXXXX"
                className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-yellow-500 transition-all placeholder:text-slate-600 font-mono font-bold"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-5">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Tu Nombre de Manager</label>
              <input 
                required
                value={userName}
                onChange={e => setUserName(e.target.value)}
                placeholder="Míster Pro"
                className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-yellow-500 transition-all font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Nombre de tu Equipo</label>
              <input 
                required
                value={teamName}
                onChange={e => setTeamName(e.target.value)}
                placeholder="Escuadrón Galáctico"
                className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-yellow-500 transition-all font-bold"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-black py-5 rounded-[1.5rem] transition-all transform active:scale-95 shadow-xl shadow-yellow-500/20 uppercase italic tracking-widest mt-4"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                UNIDÉNDOSE...
              </div>
            ) : mode === 'create' ? 'CREAR LIGA Y EMPEZAR' : '¡UNIRSE A LA LIGA!'}
          </button>
        </form>

        <div className="mt-10 flex flex-col items-center">
          <p className="text-center text-[9px] text-slate-600 uppercase font-black tracking-[0.2em] leading-relaxed max-w-[280px]">
            {urlCode ? 'Al unirte recibirás tu plantilla inicial de 18 jugadores para competir en esta liga.' : 'Recibirás 18 jugadores reales para empezar tu carrera.'}
          </p>
          <div className="w-full flex justify-end mt-4">
            <span className="text-[8px] font-black text-slate-700 uppercase italic tracking-widest">hecho por: Iñaki Huarte</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupScreen;

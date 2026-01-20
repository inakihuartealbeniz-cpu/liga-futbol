
import React, { useState } from 'react';
import { MatchResult } from '../types';

interface DashboardProps {
  history: MatchResult[];
  username: string;
  squadSize: number;
  onSimulate: () => void;
  isSimulating: boolean;
  leagueCode: string;
}

const Dashboard: React.FC<DashboardProps> = ({ history, username, squadSize, onSimulate, isSimulating, leagueCode }) => {
  const [copied, setCopied] = useState(false);
  
  // Generar enlace completo y limpio
  const getFullInviteLink = () => {
    const baseUrl = window.location.href.split('?')[0];
    return `${baseUrl}?join=${leagueCode}`;
  };

  const magicLink = getFullInviteLink();

  const handleCopyLink = () => {
    navigator.clipboard.writeText(magicLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Banner Principal */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-950 rounded-[2.5rem] p-8 border border-slate-700 relative overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <h2 className="text-4xl font-black mb-1 italic uppercase tracking-tighter">Mánager: <span className="text-yellow-500">{username}</span></h2>
          <p className="text-slate-400 font-medium text-sm">Temporada 2025/2026 • Domina La Liga</p>
          
          <div className="mt-8 flex flex-wrap gap-4">
            <button 
              onClick={onSimulate}
              disabled={isSimulating}
              className={`px-10 py-5 rounded-2xl font-black text-lg shadow-xl transition-all ${isSimulating ? 'bg-slate-700 cursor-not-allowed text-slate-500' : 'bg-yellow-500 hover:bg-yellow-400 text-slate-950 hover:scale-105 active:scale-95 italic uppercase'}`}
            >
              {isSimulating ? 'SIMULANDO PARTIDO...' : 'JUGAR PRÓXIMA JORNADA'}
            </button>
            <div className="px-6 py-4 bg-black/40 rounded-2xl border border-white/5 flex items-center gap-3 backdrop-blur-md">
               <span className="text-slate-500 font-bold uppercase text-[10px]">Titulares:</span>
               <span className={`font-black font-mono text-xl ${squadSize === 11 ? 'text-green-500' : 'text-yellow-500'}`}>{squadSize}/11</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN DE INVITACIÓN DIRECTA - ESTE ES EL ENLACE QUE PIDIERON */}
      <div className="bg-slate-900 border-2 border-yellow-500/40 rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative group">
        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
           <span className="text-9xl font-black italic select-none">JOIN</span>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
          <div className="flex-1 text-center lg:text-left">
            <h3 className="text-3xl font-black uppercase italic tracking-tighter text-white">¿Quieres jugar con amigos?</h3>
            <p className="text-slate-400 text-sm font-medium mt-2">Copia este enlace y pásalo por WhatsApp o pégalo en Google para que otros se unan a tu liga.</p>
            
            {/* El Enlace Visible para Google */}
            <div className="mt-6 bg-black/80 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center gap-4 hover:border-yellow-500/20 transition-all">
               <div className="flex-1 overflow-hidden w-full text-center md:text-left">
                 <p className="text-[9px] font-black text-slate-600 uppercase mb-1 tracking-[0.2em]">Enlace de Invitación (Pégalo en el navegador)</p>
                 <p className="font-mono text-yellow-500 text-xs font-bold truncate select-all bg-black/20 p-2 rounded-lg">{magicLink}</p>
               </div>
            </div>
          </div>

          <button 
            onClick={handleCopyLink}
            className={`w-full lg:w-auto px-12 py-6 rounded-[2rem] font-black uppercase italic tracking-widest transition-all shadow-2xl active:scale-95 ${copied ? 'bg-green-600 text-white' : 'bg-white text-slate-950 hover:bg-yellow-500'}`}
          >
            {copied ? '✓ ¡ENLACE COPIADO!' : 'COPIAR ENLACE'}
          </button>
        </div>
      </div>

      {/* Estadísticas Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Victorias" value={history.filter(h => h.score > 70).length} sub="En liga" icon="🏆" color="text-yellow-500" />
        <StatCard title="Promedio Ptos" value={history.length > 0 ? Math.round(history.reduce((a, b) => a + b.score, 0) / history.length) : 0} sub="Por jornada" icon="📈" color="text-blue-500" />
        <StatCard title="Jornadas" value={history.length} sub="Jugadas" icon="🗓️" color="text-purple-500" />
      </div>

      {/* Historial Reciente */}
      <div>
        <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-6 flex items-center gap-3">
          <span className="w-2 h-8 bg-yellow-500 rounded-full"></span>
          Historial de <span className="text-yellow-500">Liga</span>
        </h3>
        <div className="space-y-4">
          {history.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/50 rounded-[2.5rem] border border-dashed border-slate-800">
               <p className="text-slate-500 font-black uppercase text-xs">Prepara tu táctica y juega tu primer partido.</p>
            </div>
          ) : (
            history.map((match, idx) => (
              <div key={idx} className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-xl">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-black text-yellow-500 uppercase tracking-widest">Jornada {match.matchDay}</span>
                    <h4 className="text-3xl font-black mt-1 uppercase italic tracking-tighter">{match.score} <span className="text-sm text-slate-500">Puntos</span></h4>
                  </div>
                  <div className="bg-green-500/10 text-green-500 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-green-500/20">FINALIZADO</div>
                </div>
                <p className="text-slate-400 text-sm italic">"{match.summary}"</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number | string; sub: string; icon: string; color: string }> = ({ title, value, sub, icon, color }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-6 shadow-xl group">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{title}</p>
        <h3 className={`text-4xl font-black mt-2 font-mono ${color}`}>{value}</h3>
      </div>
      <div className="text-2xl bg-slate-950 w-12 h-12 rounded-2xl flex items-center justify-center border border-slate-800 group-hover:scale-110 transition-transform">
        {icon}
      </div>
    </div>
    <p className="text-slate-600 text-[10px] mt-4 font-black uppercase tracking-tighter">{sub}</p>
  </div>
);

export default Dashboard;

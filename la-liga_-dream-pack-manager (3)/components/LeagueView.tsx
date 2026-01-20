
import React, { useState } from 'react';
import { LeagueParticipant } from '../types';

interface LeagueViewProps {
  participants: LeagueParticipant[];
  currentMatchday: number;
  leagueCode: string;
  onSimulateJoin: () => void;
}

const LeagueView: React.FC<LeagueViewProps> = ({ participants, currentMatchday, leagueCode, onSimulateJoin }) => {
  const [copied, setCopied] = useState(false);

  const sortedParticipants = [...participants].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return b.goalsFor - a.goalsFor;
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(leagueCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-yellow-500 uppercase italic tracking-tighter">Mi Liga Personalizada</h2>
          <p className="text-slate-400">Temporada 2025/26 • Jornada {currentMatchday}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex items-center justify-between gap-4 flex-1">
             <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block leading-none mb-1">Código de Invitación</span>
                <span className="text-lg font-mono font-black text-yellow-500">{leagueCode}</span>
             </div>
             <button 
               onClick={handleCopy}
               className={`p-2 rounded-lg transition-colors ${copied ? 'bg-green-500/20 text-green-500' : 'bg-white/5 hover:bg-white/10 text-slate-300'}`}
               title="Copiar código"
             >
               {copied ? '✓' : '📋'}
             </button>
          </div>
          <button 
            onClick={onSimulateJoin}
            className="bg-yellow-600 hover:bg-yellow-500 text-slate-900 font-black px-4 py-2 rounded-xl transition-all hover:scale-105 active:scale-95 text-sm"
          >
            + SIMULAR UNIÓN
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead className="bg-slate-800/50 text-slate-400 text-xs font-black uppercase tracking-widest border-b border-slate-800">
            <tr>
              <th className="px-6 py-4 w-16 text-center">Pos</th>
              <th className="px-6 py-4">Equipo / Manager</th>
              <th className="px-4 py-4 text-center">PJ</th>
              <th className="px-4 py-4 text-center">G</th>
              <th className="px-4 py-4 text-center">E</th>
              <th className="px-4 py-4 text-center">P</th>
              <th className="px-4 py-4 text-center">PTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {sortedParticipants.map((p, idx) => (
              <tr 
                key={p.id} 
                className={`transition-colors hover:bg-white/5 ${p.isUser ? 'bg-yellow-500/10 border-l-4 border-l-yellow-500' : ''}`}
              >
                <td className="px-6 py-5 text-center font-black text-slate-500 italic">
                  {idx + 1}
                </td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-xl shadow-lg ${p.isUser ? 'bg-yellow-500 text-slate-900' : 'bg-slate-800 text-slate-400'}`}>
                      {p.teamName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-200 flex items-center gap-2">
                        {p.teamName}
                        {p.isUser && <span className="bg-yellow-500 text-[8px] text-slate-950 px-1.5 py-0.5 rounded font-black uppercase">Tú</span>}
                      </div>
                      <div className="text-xs text-slate-500">MGR: {p.managerName} • Rating: {p.overallRating}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-5 text-center font-mono font-medium">{p.played}</td>
                <td className="px-4 py-5 text-center font-mono text-green-500">{p.wins}</td>
                <td className="px-4 py-5 text-center font-mono text-slate-400">{p.draws}</td>
                <td className="px-4 py-5 text-center font-mono text-red-500">{p.losses}</td>
                <td className="px-4 py-5 text-center">
                  <span className={`inline-block w-12 py-1 rounded-lg font-black text-lg ${p.isUser ? 'bg-yellow-500 text-slate-950' : 'text-slate-200'}`}>
                    {p.points}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/20 rounded-3xl p-6">
           <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
             <span className="text-xl">🏆</span> Premios de Temporada 25/26
           </h4>
           <div className="space-y-3">
             <div className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-sm font-medium">Campeón de Liga</span>
                <span className="text-yellow-500 font-black">50,000 COINS</span>
             </div>
             <div className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-sm font-medium">Top 3 Final</span>
                <span className="text-slate-300 font-black">20,000 COINS</span>
             </div>
           </div>
        </div>
        <div className="bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-emerald-500/20 rounded-3xl p-6">
           <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
             <span className="text-xl">📊</span> Tu Posición
           </h4>
           <div className="flex items-center gap-4">
              <div className="flex-1">
                 <div className="flex justify-between text-xs mb-1 font-bold text-slate-400">
                    <span>POSICIÓN ACTUAL</span>
                    <span>{sortedParticipants.findIndex(p => p.isUser) + 1}º / {participants.length}</span>
                 </div>
                 <div className="w-full bg-slate-800 h-2 rounded-full">
                    <div className="bg-yellow-500 h-full rounded-full" style={{ width: `${((participants.length - sortedParticipants.findIndex(p => p.isUser)) / participants.length) * 100}%` }}></div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LeagueView;

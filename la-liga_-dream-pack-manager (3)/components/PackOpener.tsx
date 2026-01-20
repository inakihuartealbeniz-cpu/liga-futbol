
import React, { useState } from 'react';
import { Pack, Player } from '../types';
import { PACK_TYPES } from '../constants';
import { generatePackPlayers } from '../services/geminiService';
import PlayerCard from './PlayerCard';

interface PackOpenerProps {
  coins: number;
  excludedPlayers: string[];
  onOpen: (players: Player[], cost: number) => void;
}

const PackOpener: React.FC<PackOpenerProps> = ({ coins, excludedPlayers, onOpen }) => {
  const [opening, setOpening] = useState(false);
  const [openedPlayers, setOpenedPlayers] = useState<Player[] | null>(null);

  const handleOpenPack = async (pack: Pack) => {
    if (coins < pack.price) {
      alert('¡No tienes suficientes monedas para este sobre!');
      return;
    }

    setOpening(true);
    setOpenedPlayers(null);
    
    try {
      // Pasamos los nombres excluidos para no repetir cromos en la liga
      const players = await generatePackPlayers(pack.rarityWeight, excludedPlayers);
      setOpenedPlayers(players);
      onOpen(players, pack.price);
    } catch (error) {
      console.error(error);
      alert('Error en los servidores de La Liga. Inténtalo de nuevo.');
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="space-y-8 p-4">
      <div className="text-center">
        <h2 className="text-4xl font-black text-yellow-500 uppercase tracking-tighter italic">Mercado de Fichajes</h2>
        <p className="text-slate-500 font-bold uppercase text-xs tracking-widest mt-2">Temporada 2025 / 2026</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PACK_TYPES.map((pack) => (
          <div key={pack.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col items-center hover:border-yellow-500/50 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/40 pointer-events-none"></div>
            
            <div className="w-36 h-52 bg-gradient-to-br from-slate-700 to-slate-950 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] mb-6 flex items-center justify-center border-t-2 border-yellow-500/50 overflow-hidden relative group-hover:scale-105 transition-transform">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_white_0%,_transparent_70%)] opacity-5 animate-pulse"></div>
              <span className="font-black text-3xl text-yellow-500 italic rotate-[-15deg] group-hover:rotate-0 transition-transform duration-500">PACK</span>
              <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">Official Liga Pack</div>
            </div>

            <h3 className="text-xl font-black uppercase italic tracking-tight">{pack.name}</h3>
            <p className="text-slate-400 text-xs text-center mt-2 mb-6 h-8 line-clamp-2 px-4 leading-tight">{pack.description}</p>
            
            <button 
              onClick={() => handleOpenPack(pack)}
              disabled={opening}
              className={`relative z-10 w-full py-3 rounded-2xl font-black flex items-center justify-center gap-3 transition-all ${opening ? 'bg-slate-800 cursor-not-allowed text-slate-600' : 'bg-white text-slate-950 hover:bg-yellow-400 hover:scale-[1.02] active:scale-95 shadow-lg shadow-white/5'}`}
            >
              <span>{pack.price.toLocaleString()}</span>
              <span className="text-sm">COINS</span>
            </button>
          </div>
        ))}
      </div>

      {opening && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 backdrop-blur-xl">
          <div className="relative">
             <div className="w-48 h-64 bg-yellow-500 rounded-2xl animate-[bounce_1s_infinite] flex items-center justify-center gold-glow relative z-10 overflow-hidden">
                <span className="text-5xl font-black text-slate-950 italic -rotate-12">?!</span>
                <div className="absolute inset-0 card-shimmer opacity-50"></div>
             </div>
             <div className="absolute -inset-20 bg-yellow-500/20 blur-[100px] animate-pulse rounded-full"></div>
          </div>
          <h2 className="mt-12 text-3xl font-black italic animate-pulse text-white uppercase tracking-widest">Negociando Fichajes...</h2>
          <p className="text-slate-500 mt-2 font-bold uppercase text-xs">Escaneando el mercado de La Liga 25/26</p>
        </div>
      )}

      {openedPlayers && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950/98 backdrop-blur-2xl p-8 overflow-y-auto">
          <div className="mb-12 text-center animate-in fade-in zoom-in duration-500">
            <h2 className="text-5xl font-black text-yellow-500 italic uppercase tracking-tighter">¡Nuevos Cracks!</h2>
            <p className="text-slate-400 font-bold mt-2 uppercase tracking-widest text-sm">Se han unido a tu colección</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 animate-in slide-in-from-bottom-20 duration-1000">
            {openedPlayers.map((player, idx) => (
              <div key={player.id} className="animate-in fade-in zoom-in duration-500" style={{ animationDelay: `${idx * 150}ms` }}>
                <PlayerCard player={player} size="lg" />
              </div>
            ))}
          </div>
          
          <button 
            onClick={() => setOpenedPlayers(null)}
            className="mt-16 px-16 py-5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-2xl transition-all hover:scale-110 active:scale-95 shadow-2xl shadow-yellow-500/20 uppercase italic tracking-widest"
          >
            AÑADIR AL VESTUARIO
          </button>
        </div>
      )}
    </div>
  );
};

export default PackOpener;


import React from 'react';
import { LeagueParticipant, Player } from '../types';
import PlayerCard from './PlayerCard';

interface MarketplaceProps {
  participants: LeagueParticipant[];
  onBuyPlayer: (player: Player, fromParticipantId: string) => void;
  userCoins: number;
}

const Marketplace: React.FC<MarketplaceProps> = ({ participants, onBuyPlayer, userCoins }) => {
  const rivals = participants.filter(p => !p.isUser);

  if (rivals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 bg-slate-900/40 rounded-2xl border border-white/5">
        <h2 className="text-sm font-black uppercase">Mercado Cerrado</h2>
        <p className="text-slate-500 text-[10px] mt-1">No hay otros mánagers todavía.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center">
        <h2 className="text-xl font-black uppercase tracking-tighter italic">Mercado de <span className="text-amber-500">Fichajes</span></h2>
      </div>

      <div className="space-y-6">
        {rivals.map(rival => (
          <div key={rival.id} className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 overflow-hidden">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center font-black text-amber-500 text-xs">
                  {rival.teamName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-[10px] font-black uppercase italic">{rival.teamName}</h3>
                  <p className="text-[7px] font-black text-slate-500 uppercase">{rival.managerName}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3">
              {rival.squad.map(player => (
                <div key={player.id} className="flex flex-col items-center space-y-1.5">
                  <PlayerCard player={player} size="nano" />
                  <button 
                    onClick={() => onBuyPlayer(player, rival.id)}
                    disabled={userCoins < (player.price || player.rating * 100)}
                    className="w-full bg-slate-800 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-30 text-white font-black py-1 rounded-md text-[6px] uppercase transition-all"
                  >
                    {(player.price || player.rating * 100).toLocaleString()}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marketplace;

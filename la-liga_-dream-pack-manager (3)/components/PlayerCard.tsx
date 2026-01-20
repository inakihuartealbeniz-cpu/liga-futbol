
import React, { useState } from 'react';
import { Player, Rarity } from '../types';

interface PlayerCardProps {
  player: Player;
  onClick?: () => void;
  size?: 'nano' | 'xs' | 'sm' | 'md' | 'lg';
  isDragging?: boolean;
}

const getRarityStyles = (rarity: Rarity) => {
  switch (rarity) {
    case 'Legend':
      return 'bg-gradient-to-b from-amber-200 via-yellow-500 to-amber-700 text-slate-950 border-white/40 shadow-[0_0_10px_rgba(251,191,36,0.3)]';
    case 'Gold':
      return 'bg-gradient-to-b from-yellow-400 to-amber-600 text-slate-950 border-yellow-200/50 shadow-[0_0_8px_rgba(234,179,8,0.2)]';
    case 'Silver':
      return 'bg-gradient-to-b from-slate-300 to-slate-500 text-slate-900 border-slate-200/30';
    default: // Bronze
      return 'bg-gradient-to-b from-orange-800 to-slate-900 text-orange-100 border-orange-500/20';
  }
};

const PlayerCard: React.FC<PlayerCardProps> = ({ player, onClick, size = 'sm', isDragging }) => {
  const [logoError, setLogoError] = useState(false);
  
  // Tamaños ultra reducidos para máxima densidad
  const widthClass = {
    nano: 'w-16',
    xs: 'w-20',
    sm: 'w-28',
    md: 'w-36',
    lg: 'w-48'
  }[size];

  const heightClass = {
    nano: 'h-24',
    xs: 'h-28',
    sm: 'h-40',
    md: 'h-52',
    lg: 'h-64'
  }[size];

  const nationFlag = `https://flagcdn.com/w40/${getNationCode(player.nation)}.png`;
  const isMini = size === 'nano' || size === 'xs';

  return (
    <div 
      onClick={onClick}
      className={`${widthClass} ${heightClass} ${getRarityStyles(player.rarity)} card-compact-shape relative cursor-pointer transition-all hover:scale-105 active:scale-95 flex flex-col overflow-hidden border ${isDragging ? 'opacity-40' : 'opacity-100 shadow-lg'}`}
    >
      <div className="absolute inset-0 card-shimmer pointer-events-none"></div>
      
      {/* Header */}
      <div className={`pt-1 px-1.5 flex justify-between items-start z-10 ${isMini ? 'gap-0.5' : ''}`}>
        <div className="flex flex-col items-center leading-none">
          <span className={`${isMini ? 'text-sm' : 'text-lg'} font-black`}>{player.rating}</span>
          {!isMini && <span className="text-[7px] font-extrabold uppercase opacity-80">{player.position}</span>}
        </div>
        {!isMini && <img src={nationFlag} alt={player.nation} className="w-3 h-2 object-cover rounded-[0.5px] border border-black/10 mt-1" />}
      </div>

      {/* Club Logo */}
      <div className="flex-1 flex items-center justify-center relative px-1 z-10">
        {!logoError && player.clubLogoUrl ? (
          <img 
            src={player.clubLogoUrl} 
            alt={player.team} 
            onError={() => setLogoError(true)}
            className={`${isMini ? 'max-w-[70%] max-h-[70%]' : 'max-w-[80%] max-h-[80%]'} object-contain filter drop-shadow-md`}
          />
        ) : (
          <div className={`${isMini ? 'text-xs' : 'text-xl'} font-black opacity-20 italic`}>{player.team.substring(0, 3)}</div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-black/10 backdrop-blur-sm pb-1 flex flex-col items-center z-10">
        <h3 className={`${isMini ? 'text-[7px]' : 'text-[9px]'} font-black uppercase tracking-tight text-center px-0.5 truncate w-full`}>
          {player.name}
        </h3>
        
        {!isMini && (
          <div className="flex gap-1.5 mt-0.5 opacity-80">
            <div className="flex flex-col items-center">
               <span className="text-[5px] font-bold">PAC</span>
               <span className="text-[7px] font-black">{player.stats.pac}</span>
            </div>
            <div className="flex flex-col items-center">
               <span className="text-[5px] font-bold">SHO</span>
               <span className="text-[7px] font-black">{player.stats.sho}</span>
            </div>
            <div className="flex flex-col items-center">
               <span className="text-[5px] font-bold">DEF</span>
               <span className="text-[7px] font-black">{player.stats.def}</span>
            </div>
          </div>
        )}
        
        {size === 'xs' && (
          <span className="text-[6px] font-black opacity-60">{player.position}</span>
        )}
      </div>
    </div>
  );
};

function getNationCode(nation: string): string {
  const codes: Record<string, string> = {
    'España': 'es', 'Spain': 'es', 'Argentina': 'ar', 'Brasil': 'br', 'Brazil': 'br',
    'Francia': 'fr', 'France': 'fr', 'Alemania': 'de', 'Germany': 'de', 'Portugal': 'pt',
    'Inglaterra': 'gb-eng', 'England': 'gb-eng', 'Bélgica': 'be', 'Croacia': 'hr',
    'Uruguay': 'uy', 'Italia': 'it', 'Holanda': 'nl', 'Países Bajos': 'nl', 'Senegal': 'sn',
    'Marruecos': 'ma', 'Nigeria': 'ng', 'Polonia': 'pl', 'Noruega': 'no', 'Japón': 'jp',
    'México': 'mx', 'Colombia': 'co', 'Chile': 'cl', 'Turquía': 'tr', 'Serbia': 'rs'
  };
  return codes[nation] || 'es';
}

export default PlayerCard;

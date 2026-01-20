
import React, { useState } from 'react';
import { Player, Formation } from '../types';
import { FORMATION_CONFIGS } from '../constants';
import PlayerCard from './PlayerCard';

interface SquadViewProps {
  squad: (Player | null)[];
  bench: Player[];
  formation: Formation;
  collection: Player[];
  onUpdateSquad: (newSquad: (Player | null)[], newBench: Player[]) => void;
  onUpdateFormation: (f: Formation) => void;
}

const SquadView: React.FC<SquadViewProps> = ({ squad, bench, formation, collection, onUpdateSquad, onUpdateFormation }) => {
  const [showPicker, setShowPicker] = useState<number | null>(null);
  const [filterByPosition, setFilterByPosition] = useState(true);

  const handleSetPlayer = (player: Player, slotIdx: number) => {
    const newSquad = [...squad];
    const oldPlayer = newSquad[slotIdx];
    const existingIdx = newSquad.findIndex(p => p?.id === player.id);
    if (existingIdx !== -1) newSquad[existingIdx] = null;
    const newBench = bench.filter(p => p.id !== player.id);
    if (oldPlayer) newBench.push(oldPlayer);
    newSquad[slotIdx] = player;
    onUpdateSquad(newSquad, newBench);
    setShowPicker(null);
  };

  const handleRemoveFromSquad = (slotIdx: number) => {
    const player = squad[slotIdx];
    if (!player) return;
    const newSquad = [...squad];
    newSquad[slotIdx] = null;
    onUpdateSquad(newSquad, [...bench, player]);
  };

  const config = FORMATION_CONFIGS[formation];
  const targetPos = showPicker !== null ? config[showPicker] : null;

  const availablePlayers = collection.filter(p => {
    const isAlreadyInOtherSlot = squad.some((s, idx) => s?.id === p.id && idx !== showPicker);
    if (isAlreadyInOtherSlot) return false;
    return filterByPosition && targetPos ? p.position === targetPos : true;
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-xl border border-white/5">
        <div className="flex gap-1 overflow-x-auto no-scrollbar w-full">
          {(Object.keys(FORMATION_CONFIGS) as Formation[]).map(f => (
            <button 
              key={f}
              onClick={() => onUpdateFormation(f)}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all flex-shrink-0 ${formation === f ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Pitch Area */}
        <div className="lg:col-span-8 bg-[#0a150a] rounded-2xl p-4 border border-slate-800 relative min-h-[480px] flex flex-col justify-between">
          <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          
          <div className="relative z-10 h-full flex flex-col justify-between py-2">
            <div className="flex justify-center gap-2">{config.map((pos, i) => pos === 'FW' ? <PitchSlot key={i} player={squad[i]} pos={pos} onClick={() => setShowPicker(i)} onRemove={() => handleRemoveFromSquad(i)} /> : null)}</div>
            <div className="flex justify-center gap-2">{config.map((pos, i) => pos === 'MD' ? <PitchSlot key={i} player={squad[i]} pos={pos} onClick={() => setShowPicker(i)} onRemove={() => handleRemoveFromSquad(i)} /> : null)}</div>
            <div className="flex justify-center gap-2">{config.map((pos, i) => pos === 'DF' ? <PitchSlot key={i} player={squad[i]} pos={pos} onClick={() => setShowPicker(i)} onRemove={() => handleRemoveFromSquad(i)} /> : null)}</div>
            <div className="flex justify-center">{config.map((pos, i) => pos === 'GK' ? <PitchSlot key={i} player={squad[i]} pos={pos} onClick={() => setShowPicker(i)} onRemove={() => handleRemoveFromSquad(i)} /> : null)}</div>
          </div>
        </div>

        {/* Bench Side */}
        <div className="lg:col-span-4 bg-slate-900/60 rounded-2xl border border-white/5 p-4 max-h-[400px] overflow-hidden flex flex-col">
          <h3 className="text-[10px] font-black uppercase mb-3 text-slate-500 flex justify-between">
            <span>Banquillo</span>
            <span className="text-amber-500">{bench.length}</span>
          </h3>
          <div className="grid grid-cols-4 md:grid-cols-3 lg:grid-cols-4 gap-2 overflow-y-auto no-scrollbar">
            {bench.map(p => <PlayerCard key={p.id} player={p} size="nano" />)}
          </div>
        </div>
      </div>

      {showPicker !== null && (
        <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-2">
          <div className="bg-slate-900 w-full max-w-2xl max-h-[90vh] rounded-2xl border border-white/10 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-sm font-black uppercase">Reforzar <span className="text-amber-500">{targetPos}</span></h3>
              <button onClick={() => setShowPicker(null)} className="text-slate-500">✕</button>
            </div>
            <div className="p-4 overflow-y-auto grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
              {availablePlayers.sort((a,b) => b.rating - a.rating).map(p => (
                <PlayerCard key={p.id} player={p} size="nano" onClick={() => handleSetPlayer(p, showPicker)} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PitchSlot: React.FC<{ player: Player | null, pos: string, onClick: () => void, onRemove: () => void }> = ({ player, pos, onClick, onRemove }) => (
  <div className="relative group">
    {player ? (
      <div className="relative">
        <PlayerCard player={player} size="xs" onClick={onClick} />
        <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="absolute -top-1 -right-1 bg-red-600 text-white w-3 h-3 rounded-full flex items-center justify-center text-[7px] font-black z-20">✕</button>
      </div>
    ) : (
      <div onClick={onClick} className="w-20 h-28 border border-dashed border-white/10 rounded-lg flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
        <span className="text-[8px] font-black text-white/20 uppercase">{pos}</span>
      </div>
    )}
  </div>
);

export default SquadView;


import React, { useState, useEffect } from 'react';
import { UserState, Player, MatchResult, LeagueParticipant, Formation } from './types';
import { INITIAL_COINS } from './constants';
import Dashboard from './components/Dashboard';
import PackOpener from './components/PackOpener';
import SquadView from './components/SquadView';
import LeagueView from './components/LeagueView';
import SetupScreen from './components/SetupScreen';
import Marketplace from './components/Marketplace';
import { simulateMatchday, generateInitialSquad, simulateAILigaResults, simulateNewFriendJoining, generateLeagueParticipants } from './services/geminiService';

const App: React.FC = () => {
  const [user, setUser] = useState<UserState>({
    id: 'user-1',
    username: '',
    teamName: '',
    leagueName: '',
    leagueCode: '',
    coins: INITIAL_COINS,
    points: 0,
    collection: [],
    squad: Array(11).fill(null),
    bench: [],
    formation: '4-3-3',
    history: [],
    leagueParticipants: [],
    isInitialized: false
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'squad' | 'packs' | 'league' | 'market'>('dashboard');
  const [isSimulating, setIsSimulating] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);
  const [initialJoinCode, setInitialJoinCode] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeFromUrl = params.get('join');
    if (codeFromUrl) setInitialJoinCode(codeFromUrl);

    const saved = localStorage.getItem('dream_liga_25_26_vFinal');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const getTakenPlayerNames = (currentUserState: UserState): string[] => {
    const names = new Set<string>();
    currentUserState.collection.forEach(p => names.add(p.name));
    currentUserState.leagueParticipants.forEach(p => {
      p.squad.forEach(pl => names.add(pl.name));
    });
    return Array.from(names);
  };

  const handleSetupComplete = async (leagueName: string, teamName: string, userName: string, isJoining: boolean, code?: string) => {
    setIsInitializing(true);
    try {
      const initialPlayers = await generateInitialSquad();
      const starters = initialPlayers.slice(0, 11);
      const bench = initialPlayers.slice(11);

      const userParticipant: LeagueParticipant = {
        id: 'user-1', managerName: userName, teamName, points: 0, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, isUser: true, overallRating: 80, squad: starters as Player[]
      };

      const finalCode = isJoining ? (code || "INVITE") : ("LIGA-" + Math.random().toString(36).substring(2, 7).toUpperCase());
      const takenSoFar = initialPlayers.map(p => p.name);
      const rivals = await generateLeagueParticipants(takenSoFar, 3);

      const newState = {
        ...user,
        username: userName,
        teamName,
        leagueName: isJoining ? `Liga de ${code}` : leagueName,
        leagueCode: finalCode,
        collection: initialPlayers,
        squad: starters,
        bench: bench,
        leagueParticipants: [userParticipant, ...rivals],
        isInitialized: true
      };

      setUser(newState);
      localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (e) {
      alert("Error inicializando la liga.");
    } finally {
      setIsInitializing(false);
    }
  };

  const handleOpenPackInApp = (newPlayers: Player[], cost: number) => {
    const newState = { 
      ...user, 
      coins: user.coins - cost, 
      collection: [...user.collection, ...newPlayers], 
      bench: [...user.bench, ...newPlayers] 
    };
    setUser(newState);
    localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
  };

  const handleBuyPlayer = (player: Player, fromId: string) => {
    const cost = player.price || player.rating * 100;
    if (user.coins < cost) return alert("No tienes suficientes monedas.");

    setUser(prev => {
      const updatedParticipants = prev.leagueParticipants.map(p => {
        if (p.id === fromId) {
          return { ...p, squad: p.squad.filter(pl => pl.id !== player.id) };
        }
        return p;
      });

      const newState = {
        ...prev,
        coins: prev.coins - cost,
        collection: [...prev.collection, player],
        bench: [...prev.bench, player],
        leagueParticipants: updatedParticipants
      };
      localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
      return newState;
    });
  };

  const simulateNextMatch = async () => {
    const activeStarters = user.squad.filter((p): p is Player => p !== null);
    if (activeStarters.length < 11) return alert('¡Completa los 11 titulares!');

    setIsSimulating(true);
    try {
      const userRes = await simulateMatchday(activeStarters, user.history.length + 1);
      const rivals = user.leagueParticipants.filter(p => !p.isUser);
      const aiRes = rivals.length > 0 ? await simulateAILigaResults(rivals) : [];
      
      const updatedParticipants = user.leagueParticipants.map(p => {
        const score = p.isUser ? userRes.score : (aiRes.find(r => r.id === p.id)?.score || 0);
        const newP = { ...p, played: p.played + 1 };
        if (score > 75) { newP.wins++; newP.points += 3; }
        else if (score > 50) { newP.draws++; newP.points += 1; }
        else newP.losses++;
        newP.goalsFor += Math.max(0, Math.floor(score / 25));
        return newP;
      });

      const newState = {
        ...user,
        points: user.points + userRes.score,
        coins: user.coins + (userRes.score * 25),
        history: [userRes, ...user.history],
        leagueParticipants: updatedParticipants
      };
      setUser(newState);
      localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
      setActiveTab('league');
    } catch (e) {
      alert('Error en simulación.');
    } finally {
      setIsSimulating(false);
    }
  };

  const handleSimulateJoin = async () => {
    setIsSimulating(true);
    try {
      const taken = getTakenPlayerNames(user);
      const newFriend = await simulateNewFriendJoining(taken);
      setUser(prev => {
        const newState = { ...prev, leagueParticipants: [...prev.leagueParticipants, newFriend] };
        localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
        return newState;
      });
    } catch (e) {
      alert('Error añadiendo rival.');
    } finally {
      setIsSimulating(false);
    }
  };

  const copyMagicLink = () => {
    const baseUrl = window.location.href.split('?')[0];
    const link = `${baseUrl}?join=${user.leagueCode}`;
    navigator.clipboard.writeText(link);
    setUrlCopied(true);
    setTimeout(() => setUrlCopied(false), 2000);
  };

  if (!user.isInitialized) {
    return <SetupScreen onComplete={handleSetupComplete} isLoading={isInitializing} urlCode={initialJoinCode} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 pb-20">
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-3 py-2 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
             <div className="bg-yellow-500 text-slate-900 px-1.5 py-0.5 rounded font-black text-xs italic">LL</div>
             <div>
               <h1 className="text-[10px] font-black uppercase tracking-tight truncate max-w-[100px]">{user.leagueName}</h1>
               <p className="text-[8px] text-slate-500 font-bold uppercase">{user.teamName}</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={copyMagicLink}
              className={`p-1.5 rounded-lg transition-all ${urlCopied ? 'bg-green-600' : 'bg-slate-800'}`}
            >
              <span className="text-[9px] font-black uppercase">{urlCopied ? 'OK' : 'LINK'}</span>
            </button>
            <div className="bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">
               <span className="font-black text-yellow-500 text-xs">💰 {user.coins.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-2 md:p-6">
        {activeTab === 'dashboard' && (
          <Dashboard history={user.history} username={user.username} squadSize={user.squad.filter(Boolean).length} onSimulate={simulateNextMatch} isSimulating={isSimulating} leagueCode={user.leagueCode} />
        )}
        {activeTab === 'league' && (
          <LeagueView participants={user.leagueParticipants} currentMatchday={user.history.length} leagueCode={user.leagueCode} onSimulateJoin={handleSimulateJoin} />
        )}
        {activeTab === 'squad' && (
          <SquadView 
            squad={user.squad} bench={user.bench} formation={user.formation} collection={user.collection}
            onUpdateSquad={(s, b) => {
               const newState = { ...user, squad: s, bench: b };
               setUser(newState);
               localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
            }}
            onUpdateFormation={f => {
               const newState = { ...user, formation: f };
               setUser(newState);
               localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
            }}
          />
        )}
        {activeTab === 'packs' && (
          <PackOpener coins={user.coins} excludedPlayers={getTakenPlayerNames(user)} onOpen={handleOpenPackInApp} />
        )}
        {activeTab === 'market' && (
          <Marketplace participants={user.leagueParticipants} userCoins={user.coins} onBuyPlayer={handleBuyPlayer} />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 p-1.5 z-50 flex justify-center">
        <div className="w-full max-w-lg flex justify-between items-center">
          <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon="🏠" label="Muro" />
          <NavButton active={activeTab === 'league'} onClick={() => setActiveTab('league')} icon="📊" label="Liga" />
          <NavButton active={activeTab === 'squad'} onClick={() => setActiveTab('squad')} icon="⚽" label="Tact." />
          <NavButton active={activeTab === 'market'} onClick={() => setActiveTab('market')} icon="🤝" label="Merc." />
          <NavButton active={activeTab === 'packs'} onClick={() => setActiveTab('packs')} icon="✨" label="Pack" />
        </div>
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${active ? 'text-yellow-500' : 'text-slate-500'}`}>
    <span className="text-sm mb-0.5">{icon}</span>
    <span className="text-[7px] font-black uppercase">{label}</span>
  </button>
);

export default App;

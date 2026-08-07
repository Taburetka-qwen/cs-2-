import { create } from 'zustand';

export type GameState = 'MENU' | 'LOADING' | 'BUY_TIME' | 'ROUND_ACTIVE' | 'ROUND_END' | 'MATCH_END' | 'PAUSE';
export type Team = 'DEF' | 'ATK' | 'SPECTATOR';

export interface PlayerStats {
  kills: number;
  deaths: number;
  assists: number;
}

export interface Player {
  id: string;
  name: string;
  team: Team;
  isBot: boolean;
  isAlive: boolean;
  health: number;
  armor: number;
  hasHelmet: boolean;
  money: number;
  stats: PlayerStats;
  currentWeapon: string | null;
  weapons: string[];
  grenades: string[];
  hasDefuseKit: boolean;
}

export interface RoundInfo {
  roundNumber: number;
  timer: number;
  buyTimer: number;
  bombPlanted: boolean;
  bombTimer: number;
  winningTeam: Team | null;
  winReason: string | null;
}

export interface MatchInfo {
  defenderScore: number;
  attackerScore: number;
  maxRounds: number;
}

export interface KillFeedEntry {
  id: string;
  killer: string;
  victim: string;
  weapon: string;
  headshot: boolean;
  timestamp: number;
}

interface GameStore {
  // State
  gameState: GameState;
  players: Map<string, Player>;
  localPlayerId: string | null;
  roundInfo: RoundInfo;
  matchInfo: MatchInfo;
  killFeed: KillFeedEntry[];
  
  // Actions
  setGameState: (state: GameState) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (id: string) => void;
  updatePlayer: (id: string, updates: Partial<Player>) => void;
  setLocalPlayer: (id: string) => void;
  startRound: () => void;
  endRound: (winningTeam: Team, reason: string) => void;
  addKillFeedEntry: (entry: Omit<KillFeedEntry, 'id' | 'timestamp'>) => void;
  resetMatch: () => void;
  tick: (deltaTime: number) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: 'MENU',
  players: new Map(),
  localPlayerId: null,
  roundInfo: {
    roundNumber: 1,
    timer: 0,
    buyTimer: 0,
    bombPlanted: false,
    bombTimer: 0,
    winningTeam: null,
    winReason: null,
  },
  matchInfo: {
    defenderScore: 0,
    attackerScore: 0,
    maxRounds: 24,
  },
  killFeed: [],
  
  setGameState: (state) => set({ gameState: state }),
  
  addPlayer: (player) => {
    const players = new Map(get().players);
    players.set(player.id, player);
    set({ players });
  },
  
  removePlayer: (id) => {
    const players = new Map(get().players);
    players.delete(id);
    set({ players });
  },
  
  updatePlayer: (id, updates) => {
    const players = new Map(get().players);
    const player = players.get(id);
    if (player) {
      players.set(id, { ...player, ...updates });
      set({ players });
    }
  },
  
  setLocalPlayer: (id) => set({ localPlayerId: id }),
  
  startRound: () => {
    import('../utils/config').then(({ GAME_CONFIG }) => {
      set({
        roundInfo: {
          roundNumber: get().roundInfo.roundNumber + 1,
          timer: GAME_CONFIG.roundTime,
          buyTimer: GAME_CONFIG.buyTime,
          bombPlanted: false,
          bombTimer: 0,
          winningTeam: null,
          winReason: null,
        },
        gameState: 'BUY_TIME',
      });
      
      // Reset all players for new round
      const players = get().players;
      const updatedPlayers = new Map();
      players.forEach((player, id) => {
        updatedPlayers.set(id, {
          ...player,
          isAlive: true,
          health: 100,
          weapons: ['knife'],
          grenades: [],
          hasDefuseKit: false,
        });
      });
      set({ players: updatedPlayers });
    });
  },
  
  endRound: (winningTeam, reason) => {
    const state = get();
    import('../utils/config').then(({ GAME_CONFIG }) => {
      let newDefenderScore = state.matchInfo.defenderScore;
      let newAttackerScore = state.matchInfo.attackerScore;
      
      if (winningTeam === 'DEF') {
        newDefenderScore++;
      } else if (winningTeam === 'ATK') {
        newAttackerScore++;
      }
      
      // Distribute rewards
      state.players.forEach((player, id) => {
        let reward = 0;
        if (player.team === winningTeam) {
          reward = GAME_CONFIG.roundWinReward;
        } else {
          reward = GAME_CONFIG.roundLossReward;
        }
        
        const newMoney = Math.min(player.money + reward, GAME_CONFIG.maxMoney);
        get().updatePlayer(id, { money: newMoney });
      });
      
      set({
        roundInfo: {
          ...state.roundInfo,
          winningTeam,
          winReason: reason,
        },
        matchInfo: {
          ...state.matchInfo,
          defenderScore: newDefenderScore,
          attackerScore: newAttackerScore,
        },
        gameState: 'ROUND_END',
      });
      
      // Start next round after delay
      setTimeout(() => {
        if (newDefenderScore >= 13 || newAttackerScore >= 13) {
          set({ gameState: 'MATCH_END' });
        } else {
          get().startRound();
        }
      }, 5000);
    });
  },
  
  addKillFeedEntry: (entry) => {
    const newEntry: KillFeedEntry = {
      ...entry,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };
    
    set((state) => ({
      killFeed: [...state.killFeed.slice(-4), newEntry],
    }));
    
    // Remove after 5 seconds
    setTimeout(() => {
      set((state) => ({
        killFeed: state.killFeed.filter((k) => k.id !== newEntry.id),
      }));
    }, 5000);
  },
  
  resetMatch: () => {
    set({
      matchInfo: {
        defenderScore: 0,
        attackerScore: 0,
        maxRounds: 24,
      },
      roundInfo: {
        roundNumber: 0,
        timer: 0,
        buyTimer: 0,
        bombPlanted: false,
        bombTimer: 0,
        winningTeam: null,
        winReason: null,
      },
      killFeed: [],
    });
  },
  
  tick: (deltaTime) => {
    const state = get();
    if (state.gameState !== 'ROUND_ACTIVE' && state.gameState !== 'BUY_TIME') {
      return;
    }
    
    let newTimer = state.roundInfo.timer - deltaTime;
    let newBuyTimer = state.roundInfo.buyTimer > 0 ? state.roundInfo.buyTimer - deltaTime : 0;
    let newBombTimer = state.roundInfo.bombPlanted ? state.roundInfo.bombTimer - deltaTime : 0;
    
    // Check for round end conditions
    if (newTimer <= 0) {
      // Time ran out - defenders win if bomb not planted
      if (!state.roundInfo.bombPlanted) {
        get().endRound('DEF', 'Time expired');
        return;
      }
    }
    
    if (state.roundInfo.bombPlanted && newBombTimer <= 0) {
      get().endRound('ATK', 'Bomb exploded');
      return;
    }
    
    // Check if all enemies eliminated
    const alivePlayers = Array.from(state.players.values()).filter(p => p.isAlive);
    const defAlive = alivePlayers.filter(p => p.team === 'DEF');
    const atkAlive = alivePlayers.filter(p => p.team === 'ATK');
    
    if (defAlive.length === 0 && atkAlive.length > 0) {
      get().endRound('ATK', 'Elimination');
      return;
    }
    
    if (atkAlive.length === 0 && defAlive.length > 0) {
      get().endRound('DEF', 'Elimination');
      return;
    }
    
    // Transition from buy time to active
    if (state.gameState === 'BUY_TIME' && newBuyTimer <= 0) {
      set({ gameState: 'ROUND_ACTIVE' });
    }
    
    set({
      roundInfo: {
        ...state.roundInfo,
        timer: Math.max(0, newTimer),
        buyTimer: Math.max(0, newBuyTimer),
        bombTimer: Math.max(0, newBombTimer),
      },
    });
  },
}));

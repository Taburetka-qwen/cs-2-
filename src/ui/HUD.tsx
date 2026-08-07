import React from 'react';
import { useGameStore, Player } from '../core/GameStore';

interface HUDProps {
  localPlayer: Player | null;
}

const HUD: React.FC<HUDProps> = ({ localPlayer }) => {
  const roundInfo = useGameStore((state) => state.roundInfo);
  const matchInfo = useGameStore((state) => state.matchInfo);
  const killFeed = useGameStore((state) => state.killFeed);

  if (!localPlayer) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top Bar - Score and Timer */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex items-center gap-8">
        {/* Defender Score */}
        <div className="flex items-center gap-3 px-6 py-2 bg-blue-600/80 rounded-lg backdrop-blur-sm">
          <span className="text-2xl font-bold text-white">{matchInfo.defenderScore}</span>
          <span className="text-xs text-blue-200 uppercase tracking-wide">DEF</span>
        </div>

        {/* Round Timer */}
        <div className="px-8 py-3 bg-black/60 rounded-lg backdrop-blur-sm border border-white/10">
          <span className={`text-3xl font-mono font-bold ${roundInfo.timer <= 10 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
            {formatTime(roundInfo.timer)}
          </span>
        </div>

        {/* Attacker Score */}
        <div className="flex items-center gap-3 px-6 py-2 bg-orange-600/80 rounded-lg backdrop-blur-sm">
          <span className="text-xs text-orange-200 uppercase tracking-wide">ATK</span>
          <span className="text-2xl font-bold text-white">{matchInfo.attackerScore}</span>
        </div>
      </div>

      {/* Bomb Timer (if planted) */}
      {roundInfo.bombPlanted && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 px-6 py-2 bg-red-600/90 rounded-lg backdrop-blur-sm animate-pulse">
          <span className="text-xl font-mono font-bold text-white">
            BOMB: {formatTime(roundInfo.bombTimer)}
          </span>
        </div>
      )}

      {/* Bottom Left - Health, Armor, Money */}
      <div className="absolute bottom-8 left-8 flex flex-col gap-4">
        {/* Health */}
        <div className="flex items-center gap-4">
          <div className="w-32 h-4 bg-gray-800/80 rounded-full overflow-hidden backdrop-blur-sm border border-white/10">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-300"
              style={{ width: `${Math.max(0, Math.min(100, localPlayer.health))}%` }}
            />
          </div>
          <span className="text-2xl font-bold text-white w-12">{localPlayer.health}</span>
        </div>

        {/* Armor */}
        <div className="flex items-center gap-4">
          <div className="w-32 h-3 bg-gray-800/80 rounded-full overflow-hidden backdrop-blur-sm border border-white/10">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-300"
              style={{ width: `${Math.max(0, Math.min(100, localPlayer.armor))}%` }}
            />
          </div>
          <span className="text-lg font-bold text-blue-400 w-12">{localPlayer.armor}</span>
        </div>

        {/* Money */}
        <div className="flex items-center gap-2 mt-2">
          <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5a1 1 0 10-2 0z" clipRule="evenodd" />
          </svg>
          <span className="text-xl font-bold text-yellow-500">${localPlayer.money}</span>
        </div>
      </div>

      {/* Bottom Right - Weapon and Ammo */}
      <div className="absolute bottom-8 right-8 flex flex-col items-end gap-2">
        {localPlayer.currentWeapon && (
          <>
            <div className="text-right">
              <span className="text-lg font-bold text-white uppercase tracking-wide">
                {localPlayer.currentWeapon}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-4xl font-mono font-bold text-white">30</span>
              <span className="text-xl text-gray-400">/</span>
              <span className="text-xl text-gray-400">90</span>
            </div>
          </>
        )}
      </div>

      {/* Kill Feed */}
      <div className="absolute top-4 right-8 flex flex-col gap-2 items-end">
        {killFeed.map((kill) => (
          <div
            key={kill.id}
            className="px-4 py-2 bg-black/60 rounded-lg backdrop-blur-sm border-l-4 border-red-500 flex items-center gap-2 animate-fade-in"
          >
            <span className="text-sm font-bold text-white">{kill.killer}</span>
            <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
            </svg>
            <span className="text-sm font-bold text-white">{kill.victim}</span>
            {kill.headshot && (
              <span className="text-xs text-red-400 font-bold">HEADSHOT</span>
            )}
          </div>
        ))}
      </div>

      {/* Round Status Messages */}
      {roundInfo.winReason && (
        <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
          <h2 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
            {roundInfo.winningTeam === 'DEF' ? 'DEFENDERS WIN' : 'ATTACKERS WIN'}
          </h2>
          <p className="text-lg text-gray-300">{roundInfo.winReason}</p>
        </div>
      )}

      {/* Buy Time Notification */}
      {roundInfo.buyTimer > 0 && (
        <div className="absolute top-32 left-1/2 transform -translate-x-1/2">
          <span className="px-4 py-2 bg-green-600/80 rounded-lg backdrop-blur-sm text-green-100 text-sm uppercase tracking-wide">
            Buy Time: {formatTime(roundInfo.buyTimer)}
          </span>
        </div>
      )}
    </div>
  );
};

export default HUD;

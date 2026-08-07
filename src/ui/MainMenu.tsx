import React from 'react';

interface MainMenuProps {
  onPlay: () => void;
  onSettings: () => void;
  onInventory: () => void;
  onStore: () => void;
  onExit: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ 
  onPlay, 
  onSettings, 
  onInventory, 
  onStore, 
  onExit 
}) => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Top Navigation */}
      <nav className="flex items-center justify-between px-8 py-4 bg-black/30 backdrop-blur-sm">
        <div className="flex items-center gap-8">
          <h1 className="text-2xl font-bold text-white tracking-wider">
            TACTICAL STRIKE
          </h1>
          <div className="flex gap-6">
            <button className="text-gray-300 hover:text-white transition-colors text-sm uppercase tracking-wide">
              Play
            </button>
            <button className="text-gray-300 hover:text-white transition-colors text-sm uppercase tracking-wide">
              Loadout
            </button>
            <button className="text-gray-300 hover:text-white transition-colors text-sm uppercase tracking-wide">
              Store
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold">P</span>
            </div>
            <span className="text-sm text-gray-300">Player</span>
          </div>
          <button 
            onClick={onSettings}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          {/* Large Play Button */}
          <button
            onClick={onPlay}
            className="group relative px-16 py-6 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 transform hover:scale-105"
          >
            <div className="absolute inset-0 bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="text-3xl font-bold text-white tracking-widest uppercase">
              PLAY
            </span>
          </button>

          {/* Secondary Actions */}
          <div className="mt-12 grid grid-cols-3 gap-6 max-w-2xl mx-auto">
            <button
              onClick={onInventory}
              className="px-8 py-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:border-white/20 transition-all group"
            >
              <div className="flex flex-col items-center gap-2">
                <svg className="w-8 h-8 text-gray-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span className="text-sm text-gray-400 group-hover:text-white transition-colors uppercase tracking-wide">Loadout</span>
              </div>
            </button>

            <button
              onClick={onStore}
              className="px-8 py-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:border-white/20 transition-all group"
            >
              <div className="flex flex-col items-center gap-2">
                <svg className="w-8 h-8 text-gray-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span className="text-sm text-gray-400 group-hover:text-white transition-colors uppercase tracking-wide">Store</span>
              </div>
            </button>

            <button
              onClick={onSettings}
              className="px-8 py-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:border-white/20 transition-all group"
            >
              <div className="flex flex-col items-center gap-2">
                <svg className="w-8 h-8 text-gray-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                <span className="text-sm text-gray-400 group-hover:text-white transition-colors uppercase tracking-wide">Settings</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="px-8 py-4 bg-black/30 backdrop-blur-sm flex items-center justify-between">
        <div className="text-xs text-gray-500">
          Version 0.1.0 | Desert Market
        </div>
        <button
          onClick={onExit}
          className="px-6 py-2 bg-red-600/20 border border-red-600/30 rounded text-red-400 hover:bg-red-600/30 hover:text-red-300 transition-all text-sm uppercase tracking-wide"
        >
          Exit
        </button>
      </div>
    </div>
  );
};

export default MainMenu;

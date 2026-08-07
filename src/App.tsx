import React, { useEffect } from 'react';
import * as THREE from 'three';
import InputManager from './core/InputManager';
import PhysicsManager from './core/PhysicsManager';
import PlayerController from './gameplay/PlayerController';
import MapBuilder from './map/MapBuilder';
import MainMenu from './ui/MainMenu';
import HUD from './ui/HUD';
import { useGameStore, Player, Team } from './core/GameStore';
import { GAME_CONFIG } from './utils/config';

const App: React.FC = () => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  
  // Game state
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [gameObjects, setGameObjects] = React.useState<{
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    renderer: THREE.WebGLRenderer | null;
    playerController: PlayerController | null;
    physicsManager: PhysicsManager | null;
    mapBuilder: MapBuilder | null;
    inputManager: InputManager | null;
  }>({
    scene: null,
    camera: null,
    renderer: null,
    playerController: null,
    physicsManager: null,
    mapBuilder: null,
    inputManager: null,
  });

  const gameState = useGameStore((state) => state.gameState);
  const localPlayerId = useGameStore((state) => state.localPlayerId);
  const players = useGameStore((state) => state.players);
  const setGameState = useGameStore((state) => state.setGameState);
  const addPlayer = useGameStore((state) => state.addPlayer);
  const setLocalPlayer = useGameStore((state) => state.setLocalPlayer);
  const startRound = useGameStore((state) => state.startRound);
  const tick = useGameStore((state) => state.tick);

  const localPlayer = localPlayerId ? players.get(localPlayerId) || null : null;

  // Initialize game engine
  useEffect(() => {
    if (!containerRef.current || !isPlaying) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 50, 150);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);

    // Input manager
    const inputManager = new InputManager();

    // Physics manager
    const physicsManager = new PhysicsManager();
    physicsManager.init().then(() => {
      // Map builder
      const mapBuilder = new MapBuilder(scene, physicsManager);
      const mapData = mapBuilder.buildMap();

      // Create player
      const spawnPoints = mapBuilder.getSpawnPoints();
      const playerStart = spawnPoints.ATK[0] || { x: 0, y: 0, z: 60 };

      const playerController = new PlayerController(
        camera,
        scene,
        inputManager,
        physicsManager,
        'player',
        playerStart
      );

      setGameObjects({
        scene,
        camera,
        renderer,
        playerController,
        physicsManager,
        mapBuilder,
        inputManager,
      });

      // Enable pointer lock
      renderer.domElement.addEventListener('click', () => {
        renderer.domElement.requestPointerLock();
      });

      // Handle resize
      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', handleResize);

      // Start game loop
      let lastTime = performance.now();
      let running = true;

      const gameLoop = () => {
        if (!running) return;

        const currentTime = performance.now();
        const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
        lastTime = currentTime;

        // Update physics
        physicsManager.step(deltaTime);

        // Update player
        if (playerController && gameState === 'ROUND_ACTIVE' || gameState === 'BUY_TIME') {
          playerController.update(deltaTime);
        }

        // Update game state timer
        tick(deltaTime);

        // Render
        renderer.render(scene, camera);
        requestAnimationFrame(gameLoop);
      };

      gameLoop();

      return () => {
        running = false;
        window.removeEventListener('resize', handleResize);
      };
    });

    return () => {
      if (renderer.domElement && containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isPlaying]);

  // Handle play button click
  const handlePlay = () => {
    setIsPlaying(true);
    setGameState('LOADING');

    // Create local player
    const localPlayer: Player = {
      id: 'player',
      name: 'Player',
      team: 'ATK',
      isBot: false,
      isAlive: true,
      health: 100,
      armor: 0,
      hasHelmet: false,
      money: GAME_CONFIG.startMoney,
      stats: { kills: 0, deaths: 0, assists: 0 },
      currentWeapon: 'knife',
      weapons: ['knife'],
      grenades: [],
      hasDefuseKit: false,
    };

    addPlayer(localPlayer);
    setLocalPlayer('player');

    // Create bot players
    const botNames = ['Bot Alpha', 'Bot Beta', 'Bot Gamma', 'Bot Delta', 'Bot Echo'];
    
    // Allied bots
    for (let i = 0; i < GAME_CONFIG.botCount.allied; i++) {
      addPlayer({
        id: `bot_ally_${i}`,
        name: botNames[i],
        team: 'ATK',
        isBot: true,
        isAlive: true,
        health: 100,
        armor: 0,
        hasHelmet: false,
        money: GAME_CONFIG.startMoney,
        stats: { kills: 0, deaths: 0, assists: 0 },
        currentWeapon: 'knife',
        weapons: ['knife'],
        grenades: [],
        hasDefuseKit: false,
      });
    }

    // Enemy bots
    for (let i = 0; i < GAME_CONFIG.botCount.enemy; i++) {
      addPlayer({
        id: `bot_enemy_${i}`,
        name: `Enemy ${i + 1}`,
        team: 'DEF',
        isBot: true,
        isAlive: true,
        health: 100,
        armor: 0,
        hasHelmet: false,
        money: GAME_CONFIG.startMoney,
        stats: { kills: 0, deaths: 0, assists: 0 },
        currentWeapon: 'knife',
        weapons: ['knife'],
        grenades: [],
        hasDefuseKit: false,
      });
    }

    // Start first round after short delay
    setTimeout(() => {
      startRound();
    }, 2000);
  };

  const handleExit = () => {
    setIsPlaying(false);
    setGameState('MENU');
  };

  return (
    <div ref={containerRef} className="w-full h-full relative">
      {!isPlaying && (
        <MainMenu
          onPlay={handlePlay}
          onSettings={() => console.log('Settings')}
          onInventory={() => console.log('Inventory')}
          onStore={() => console.log('Store')}
          onExit={handleExit}
        />
      )}

      {isPlaying && localPlayer && (
        <>
          <HUD localPlayer={localPlayer} />
          
          {/* Crosshair */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative">
              <div className="absolute w-6 h-0.5 bg-green-400 left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute w-0.5 h-6 bg-green-400 left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Pause menu hint */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-gray-400 text-xs pointer-events-none">
            Press ESC to pause | Press B to buy
          </div>
        </>
      )}
    </div>
  );
};

export default App;

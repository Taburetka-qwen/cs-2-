// Game Configuration
export const LICENSED_CONTENT = false;

// Game Settings
export const GAME_CONFIG = {
  // Round settings
  roundTime: 115, // seconds
  buyTime: 20, // seconds
  bombTime: 40, // seconds,
  
  // Economy
  startMoney: 800,
  maxMoney: 16000,
  killReward: {
    rifle: 300,
    pistol: 300,
    smg: 300,
    sniper: 100,
    shotgun: 300,
    knife: 1500,
    grenade: 300,
  },
  roundWinReward: 3250,
  roundLossReward: 1400,
  lossBonusIncrement: 500,
  maxLossBonus: 3400,
  
  // Player
  playerHeight: 1.8,
  playerEyeHeight: 1.62,
  playerSpeed: 5.5,
  walkSpeed: 2.5,
  jumpForce: 5,
  gravity: -20,
  
  // Bot settings
  botCount: {
    allied: 4,
    enemy: 5,
  },
  
  // Teams
  teams: {
    defender: 'DEF',
    attacker: 'ATK',
  },
};

// Weapon definitions
export const WEAPONS = {
  // Pistols
  pistol_basic: {
    id: 'pistol_basic',
    name: 'P-220',
    category: 'pistol',
    price: 200,
    damage: 28,
    headshotMultiplier: 4,
    armorPenetration: 0.5,
    fireRate: 400, // rounds per minute
    magazineSize: 12,
    reserveAmmo: 120,
    reloadTime: 2.2,
    spread: 0.03,
    movementSpread: 0.04,
    killReward: 300,
  },
  pistol_upgrade: {
    id: 'pistol_upgrade',
    name: 'P-750',
    category: 'pistol',
    price: 500,
    damage: 35,
    headshotMultiplier: 4,
    armorPenetration: 0.6,
    fireRate: 350,
    magazineSize: 7,
    reserveAmmo: 35,
    reloadTime: 2.5,
    spread: 0.025,
    movementSpread: 0.035,
    killReward: 300,
  },
  
  // SMGs
  smg: {
    id: 'smg',
    name: 'Vector-9',
    category: 'smg',
    price: 1200,
    damage: 26,
    headshotMultiplier: 3.5,
    armorPenetration: 0.5,
    fireRate: 800,
    magazineSize: 30,
    reserveAmmo: 120,
    reloadTime: 2.5,
    spread: 0.04,
    movementSpread: 0.03,
    killReward: 300,
  },
  
  // Rifles
  rifle: {
    id: 'rifle',
    name: 'AR-47',
    category: 'rifle',
    price: 3100,
    damage: 32,
    headshotMultiplier: 4,
    armorPenetration: 0.75,
    fireRate: 600,
    magazineSize: 30,
    reserveAmmo: 90,
    reloadTime: 2.5,
    spread: 0.02,
    movementSpread: 0.035,
    killReward: 300,
  },
  burst_rifle: {
    id: 'burst_rifle',
    name: 'FALCON',
    category: 'rifle',
    price: 2000,
    damage: 30,
    headshotMultiplier: 4,
    armorPenetration: 0.7,
    fireRate: 450,
    magazineSize: 25,
    reserveAmmo: 75,
    reloadTime: 2.7,
    burstSize: 3,
    spread: 0.015,
    movementSpread: 0.03,
    killReward: 300,
  },
  
  // Sniper
  sniper: {
    id: 'sniper',
    name: 'AWP-X',
    category: 'sniper',
    price: 4750,
    damage: 105,
    headshotMultiplier: 4,
    armorPenetration: 0.9,
    fireRate: 50,
    magazineSize: 5,
    reserveAmmo: 30,
    reloadTime: 3.5,
    spread: 0.001,
    movementSpread: 0.15,
    killReward: 100,
  },
  
  // Shotgun
  shotgun: {
    id: 'shotgun',
    name: 'XM-10',
    category: 'shotgun',
    price: 1500,
    damage: 20,
    pellets: 8,
    headshotMultiplier: 3,
    armorPenetration: 0.5,
    fireRate: 100,
    magazineSize: 7,
    reserveAmmo: 32,
    reloadTime: 3,
    spread: 0.15,
    movementSpread: 0.12,
    killReward: 300,
  },
  
  // LMG
  lmg: {
    id: 'lmg',
    name: 'M249-L',
    category: 'lmg',
    price: 2900,
    damage: 30,
    headshotMultiplier: 4,
    armorPenetration: 0.7,
    fireRate: 700,
    magazineSize: 100,
    reserveAmmo: 200,
    reloadTime: 5,
    spread: 0.03,
    movementSpread: 0.05,
    killReward: 300,
  },
  
  // Knife
  knife: {
    id: 'knife',
    name: 'Combat Knife',
    category: 'knife',
    price: 0,
    damage: 100,
    attackTime: 0.8,
    killReward: 1500,
  },
  
  // Grenades
  grenade_he: {
    id: 'grenade_he',
    name: 'HE Grenade',
    category: 'grenade',
    price: 300,
    damage: 80,
    radius: 5,
  },
  grenade_flash: {
    id: 'grenade_flash',
    name: 'Flashbang',
    category: 'grenade',
    price: 200,
    flashDuration: 5,
    flashRadius: 10,
  },
  grenade_smoke: {
    id: 'grenade_smoke',
    name: 'Smoke Grenade',
    category: 'grenade',
    price: 300,
    smokeDuration: 15,
    smokeRadius: 4,
  },
  grenade_molotov: {
    id: 'grenade_molotov',
    name: 'Incendiary',
    category: 'grenade',
    price: 500,
    damage: 10,
    duration: 7,
    radius: 3,
  },
  
  // Gear
  armor: {
    id: 'armor',
    name: 'Kevlar Vest',
    category: 'gear',
    price: 650,
    armorValue: 100,
  },
  armor_helmet: {
    id: 'armor_helmet',
    name: 'Kevlar + Helmet',
    category: 'gear',
    price: 1000,
    armorValue: 100,
    hasHelmet: true,
  },
  defuse_kit: {
    id: 'defuse_kit',
    name: 'Defuse Kit',
    category: 'gear',
    price: 400,
  },
};

// Crosshair defaults
export const DEFAULT_CROSSHAIR = {
  color: '#00ff00',
  size: 3,
  thickness: 1,
  gap: 2,
  outline: true,
  dot: false,
};

// Key bindings
export const DEFAULT_KEYBINDS = {
  moveForward: 'KeyW',
  moveBackward: 'KeyS',
  moveLeft: 'KeyA',
  moveRight: 'KeyD',
  jump: 'Space',
  crouch: 'ControlLeft',
  walk: 'ShiftLeft',
  shoot: 'Mouse0',
  aim: 'Mouse2',
  reload: 'KeyR',
  use: 'KeyE',
  weapon1: 'Digit1',
  weapon2: 'Digit2',
  weapon3: 'Digit3',
  weapon4: 'Digit4',
  buyMenu: 'KeyB',
  scoreboard: 'Tab',
  pause: 'Escape',
  drop: 'KeyG',
};

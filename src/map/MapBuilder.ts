import * as THREE from 'three';
import PhysicsManager from '../core/PhysicsManager';

// Desert Market Map - Mirage-like layout (original design)
// Blockout version with simple geometry

interface MapZone {
  name: string;
  position: { x: number; y: number; z: number };
  size: { x: number; y: number; z: number };
  type: 'spawn' | 'bombSite' | 'buyZone' | 'chokepoint' | 'open';
}

interface MapStructure {
  walls: Array<{ position: { x: number; y: number; z: number }; size: { x: number; y: number; z: number } }>;
  boxes: Array<{ position: { x: number; y: number; z: number }; size: { x: number; y: number; z: number } }>;
  ramps: Array<{ position: { x: number; y: number; z: number }; size: { x: number; y: number; z: number }; angle: number }>;
  spawnPoints: { DEF: { x: number; y: number; z: number }[]; ATK: { x: number; y: number; z: number }[] };
  bombSites: { A: { x: number; y: number; z: number }; B: { x: number; y: number; z: number } };
  buyZones: { DEF: { x: number; y: number; z: number; radius: number }; ATK: { x: number; y: number; z: number; radius: number } };
}

class MapBuilder {
  private scene: THREE.Scene;
  private physicsManager: PhysicsManager;
  private mapObjects: THREE.Mesh[] = [];
  private mapData: MapStructure | null = null;

  constructor(scene: THREE.Scene, physicsManager: PhysicsManager) {
    this.scene = scene;
    this.physicsManager = physicsManager;
  }

  buildMap() {
    // Create ground
    this.createGround();

    // Build map structure
    this.buildDesertMarket();

    // Add lighting
    this.addLighting();

    return this.mapData;
  }

  private createGround() {
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xd2b48c, // Tan/sand color
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    this.scene.add(ground);
    this.mapObjects.push(ground);

    // Add physics to ground
    this.physicsManager.createBoxCollider(
      { x: 0, y: -0.5, z: 0 },
      { x: 200, y: 1, z: 200 },
      true,
      'ground'
    );
  }

  private buildDesertMarket() {
    const wallMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xc2a87c, // Sandstone color
      roughness: 0.8,
    });
    const boxMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x8b6914, // Wood/dark sand color
      roughness: 0.7,
    });

    const walls: MapStructure['walls'] = [];
    const boxes: MapStructure['boxes'] = [];

    // Helper to create wall
    const createWall = (x: number, y: number, z: number, wx: number, wy: number, wz: number) => {
      const geometry = new THREE.BoxGeometry(wx, wy, wz);
      const wall = new THREE.Mesh(geometry, wallMaterial);
      wall.position.set(x, y + wy / 2, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);
      this.mapObjects.push(wall);

      // Add physics
      this.physicsManager.createBoxCollider(
        { x, y: y + wy / 2, z },
        { x: wx, y: wy, z: wz },
        true,
        `wall_${x}_${z}`
      );

      walls.push({ position: { x, y, z }, size: { x: wx, y: wy, z: wz } });
    };

    // Helper to create box
    const createBox = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
      const geometry = new THREE.BoxGeometry(sx, sy, sz);
      const box = new THREE.Mesh(geometry, boxMaterial);
      box.position.set(x, y + sy / 2, z);
      box.castShadow = true;
      box.receiveShadow = true;
      this.scene.add(box);
      this.mapObjects.push(box);

      // Add physics
      this.physicsManager.createBoxCollider(
        { x, y: y + sy / 2, z },
        { x: sx, y: sy, z: sz },
        true,
        `box_${x}_${z}`
      );

      boxes.push({ position: { x, y, z }, size: { x: sx, y: sy, z: sz } });
    };

    // === OUTER WALLS ===
    // North wall
    createWall(0, 0, -100, 200, 6, 2);
    // South wall
    createWall(0, 0, 100, 200, 6, 2);
    // East wall
    createWall(100, 0, 0, 2, 6, 200);
    // West wall
    createWall(-100, 0, 0, 2, 6, 200);

    // === MID AREA ===
    // Mid walls creating central corridor
    createWall(-20, 0, -30, 2, 4, 40);
    createWall(20, 0, -30, 2, 4, 40);

    // === A SITE (East side) ===
    // A site boundaries
    createWall(60, 0, -40, 30, 4, 2);
    createWall(60, 0, -20, 30, 4, 2);
    createWall(80, 0, -30, 2, 4, 22);

    // A site boxes
    createBox(70, 0, -35, 3, 2.5, 3);
    createBox(75, 0, -28, 2.5, 2, 2.5);
    createBox(68, 0, -25, 3, 1.5, 3);

    // A ramp
    createWall(50, 0, -30, 20, 0.5, 15);

    // === B SITE (West side) ===
    // B site boundaries
    createWall(-60, 0, -40, 30, 4, 2);
    createWall(-60, 0, -20, 30, 4, 2);
    createWall(-80, 0, -30, 2, 4, 22);

    // B site boxes
    createBox(-70, 0, -35, 3, 2.5, 3);
    createBox(-65, 0, -28, 2.5, 2, 2.5);
    createBox(-72, 0, -25, 3, 1.5, 3);

    // B apartments structure
    createWall(-70, 0, 20, 25, 4, 2);
    createWall(-70, 0, 40, 25, 4, 2);
    createWall(-82, 0, 30, 2, 4, 22);

    // === T SPAWN (South) ===
    // Spawn area walls
    createWall(-30, 0, 70, 2, 4, 20);
    createWall(30, 0, 70, 2, 4, 20);

    // === CT SPAWN (North) ===
    // Spawn area
    createWall(-20, 0, -80, 40, 4, 2);

    // === CONNECTORS ===
    // Mid to A connector
    createWall(30, 0, -10, 2, 4, 25);
    
    // Mid to B connector  
    createWall(-30, 0, -10, 2, 4, 25);

    // Additional cover boxes around map
    createBox(0, 0, 0, 2, 2, 2); // Mid box
    createBox(-40, 0, 30, 2.5, 2, 2.5); // B approach
    createBox(40, 0, 30, 2.5, 2, 2.5); // A approach
    createBox(-50, 0, 50, 3, 2.5, 3); // B long
    createBox(50, 0, 50, 3, 2.5, 3); // A long

    // Store map data
    this.mapData = {
      walls,
      boxes,
      ramps: [],
      spawnPoints: {
        DEF: [
          { x: 0, y: 0, z: -70 },
          { x: -10, y: 0, z: -75 },
          { x: 10, y: 0, z: -75 },
          { x: -20, y: 0, z: -70 },
          { x: 20, y: 0, z: -70 },
        ],
        ATK: [
          { x: 0, y: 0, z: 80 },
          { x: -10, y: 0, z: 75 },
          { x: 10, y: 0, z: 75 },
          { x: -20, y: 0, z: 70 },
          { x: 20, y: 0, z: 70 },
        ],
      },
      bombSites: {
        A: { x: 70, y: 0, z: -30 },
        B: { x: -70, y: 0, z: -30 },
      },
      buyZones: {
        DEF: { x: 0, y: 0, z: -70, radius: 15 },
        ATK: { x: 0, y: 0, z: 75, radius: 15 },
      },
    };
  }

  private addLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    // Directional light (sun)
    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
    sunLight.position.set(50, 100, 50);
    sunLight.castShadow = true;
    sunLight.shadow.camera.left = -100;
    sunLight.shadow.camera.right = 100;
    sunLight.shadow.camera.top = 100;
    sunLight.shadow.camera.bottom = -100;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    this.scene.add(sunLight);

    // Hemisphere light for sky/ground color variation
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0xd2b48c, 0.4);
    this.scene.add(hemiLight);
  }

  getSpawnPoints() {
    return this.mapData?.spawnPoints || { DEF: [], ATK: [] };
  }

  getBombSites() {
    return this.mapData?.bombSites || { A: { x: 0, y: 0, z: 0 }, B: { x: 0, y: 0, z: 0 } };
  }

  getBuyZones() {
    return this.mapData?.buyZones || { 
      DEF: { x: 0, y: 0, z: 0, radius: 10 }, 
      ATK: { x: 0, y: 0, z: 0, radius: 10 } 
    };
  }

  isInBuyZone(position: { x: number; y: number; z: number }, team: 'DEF' | 'ATK'): boolean {
    const buyZones = this.getBuyZones();
    const zone = team === 'DEF' ? buyZones.DEF : buyZones.ATK;
    const dx = position.x - zone.x;
    const dz = position.z - zone.z;
    return Math.sqrt(dx * dx + dz * dz) <= zone.radius;
  }

  cleanup() {
    this.mapObjects.forEach((obj) => {
      this.scene.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    this.mapObjects = [];
  }
}

export default MapBuilder;

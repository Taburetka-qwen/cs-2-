import * as THREE from 'three';
import { World, ColliderDesc, RigidBodyDesc, RigidBody } from '@dimforge/rapier3d-compat';
import { GAME_CONFIG } from '../utils/config';

export interface PhysicsWorld {
  world: World;
  rigidBodies: Map<string, RigidBody>;
  colliders: Map<string, any>;
}

class PhysicsManager {
  private world: World | null = null;
  private rigidBodies: Map<string, RigidBody> = new Map();
  private colliders: Map<string, any> = new Map();
  private gravity: number = GAME_CONFIG.gravity;

  async init() {
    // Initialize Rapier physics
    const Rapier = await import('@dimforge/rapier3d-compat');
    await Rapier.init();
    this.world = new Rapier.World({ x: 0, y: this.gravity, z: 0 });
  }

  getWorld(): World | null {
    return this.world;
  }

  createBoxCollider(
    position: { x: number; y: number; z: number },
    size: { x: number; y: number; z: number },
    isStatic: boolean = true,
    id?: string
  ) {
    if (!this.world) return null;

    const rigidBodyDesc = isStatic
      ? RigidBodyDesc.fixed()
      : RigidBodyDesc.dynamic();

    const body = this.world.createRigidBody(rigidBodyDesc);
    body.setTranslation({ x: position.x, y: position.y, z: position.z }, true);

    const colliderDesc = ColliderDesc.cuboid(size.x / 2, size.y / 2, size.z / 2);
    this.world.createCollider(colliderDesc, body);

    const colliderId = id || `collider_${Date.now()}_${Math.random()}`;
    this.rigidBodies.set(colliderId, body);
    this.colliders.set(colliderId, colliderDesc);

    return colliderId;
  }

  createPlayerCollider(
    position: { x: number; y: number; z: number },
    id: string
  ): RigidBody | null {
    if (!this.world) return null;

    const rigidBodyDesc = RigidBodyDesc.dynamic()
      .setLinearDamping(0.9)
      .setAngularDamping(1.0);

    const body = this.world.createRigidBody(rigidBodyDesc);
    body.setTranslation({ x: position.x, y: position.y, z: position.z }, true);

    // Capsule collider for player
    const radius = 0.4;
    const height = GAME_CONFIG.playerHeight / 2;
    const colliderDesc = ColliderDesc.capsule(height, radius);
    this.world.createCollider(colliderDesc, body);

    this.rigidBodies.set(id, body);
    return body;
  }

  removeCollider(id: string) {
    if (!this.world) return;

    const body = this.rigidBodies.get(id);
    if (body) {
      this.world.removeRigidBody(body);
      this.rigidBodies.delete(id);
      this.colliders.delete(id);
    }
  }

  step(deltaTime: number) {
    if (!this.world) return;
    this.world.step();
  }

  cleanup() {
    if (this.world) {
      this.rigidBodies.forEach((body) => {
        this.world?.removeRigidBody(body);
      });
      this.rigidBodies.clear();
      this.colliders.clear();
    }
  }
}

export default PhysicsManager;

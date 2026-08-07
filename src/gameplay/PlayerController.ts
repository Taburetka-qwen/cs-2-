import * as THREE from 'three';
import { GAME_CONFIG } from '../utils/config';

class PlayerController {
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private inputManager: any;
  private physicsManager: any;
  private playerBody: any = null;
  private playerId: string;
  
  // Movement state
  private isGrounded: boolean = false;
  private isCrouching: boolean = false;
  private velocity: THREE.Vector3 = new THREE.Vector3();
  private moveDirection: THREE.Vector3 = new THREE.Vector3();
  
  // Camera control
  private yaw: number = 0;
  private pitch: number = 0;
  private sensitivity: number = 0.002;
  
  constructor(
    camera: THREE.PerspectiveCamera,
    scene: THREE.Scene,
    inputManager: any,
    physicsManager: any,
    playerId: string,
    startPosition: { x: number; y: number; z: number }
  ) {
    this.camera = camera;
    this.scene = scene;
    this.inputManager = inputManager;
    this.physicsManager = physicsManager;
    this.playerId = playerId;
    
    // Initialize camera position
    camera.position.set(startPosition.x, startPosition.y + GAME_CONFIG.playerEyeHeight, startPosition.z);
    
    // Create player physics body
    this.createPlayerBody(startPosition);
  }
  
  private createPlayerBody(position: { x: number; y: number; z: number }) {
    this.playerBody = this.physicsManager.createPlayerCollider(position, this.playerId);
  }
  
  public update(deltaTime: number) {
    if (!this.playerBody || !this.physicsManager.getWorld()) return;
    
    const world = this.physicsManager.getWorld()!;
    
    // Get input
    const moveForward = this.inputManager.isKeyBindingDown('moveForward');
    const moveBackward = this.inputManager.isKeyBindingDown('moveBackward');
    const moveLeft = this.inputManager.isKeyBindingDown('moveLeft');
    const moveRight = this.inputManager.isKeyBindingDown('moveRight');
    const jump = this.inputManager.isKeyBindingDown('jump');
    const crouch = this.inputManager.isKeyBindingDown('crouch');
    const walk = this.inputManager.isKeyBindingDown('walk');
    
    // Handle mouse look
    const mouseDelta = this.inputManager.getMouseDelta();
    this.yaw -= mouseDelta.x * this.sensitivity;
    this.pitch -= mouseDelta.y * this.sensitivity;
    
    // Clamp pitch
    this.pitch = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.pitch));
    
    // Apply camera rotation
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    
    // Calculate movement direction
    this.moveDirection.set(0, 0, 0);
    
    if (moveForward) this.moveDirection.z -= 1;
    if (moveBackward) this.moveDirection.z += 1;
    if (moveLeft) this.moveDirection.x -= 1;
    if (moveRight) this.moveDirection.x += 1;
    
    // Normalize and apply yaw rotation
    if (this.moveDirection.length() > 0) {
      this.moveDirection.normalize();
      this.moveDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    }
    
    // Determine speed
    let speed = GAME_CONFIG.playerSpeed;
    if (walk) speed = GAME_CONFIG.walkSpeed;
    if (crouch) speed *= 0.5;
    
    // Apply horizontal velocity
    const currentVelocity = this.playerBody.linvel();
    this.velocity.x = this.moveDirection.x * speed;
    this.velocity.z = this.moveDirection.z * speed;
    
    // Keep vertical velocity (gravity, jumping)
    this.velocity.y = currentVelocity.y;
    
    // Jump
    if (jump && this.isGrounded) {
      this.velocity.y = GAME_CONFIG.jumpForce;
      this.isGrounded = false;
    }
    
    // Apply velocity to rigid body
    this.playerBody.setLinvel({ x: this.velocity.x, y: this.velocity.y, z: this.velocity.z }, true);
    
    // Update camera position from physics body
    const pos = this.playerBody.translation();
    this.camera.position.set(
      pos.x,
      pos.y + (this.isCrouching ? GAME_CONFIG.playerEyeHeight * 0.6 : GAME_CONFIG.playerEyeHeight),
      pos.z
    );
    
    // Check if grounded (simple raycast down)
    this.checkGrounded();
    
    // Update crouch state
    this.isCrouching = crouch;
  }
  
  private checkGrounded() {
    if (!this.playerBody || !this.physicsManager.getWorld()) return;
    
    const pos = this.playerBody.translation();
    const world = this.physicsManager.getWorld()!;
    
    // Simple ground check - cast ray downward
    const rayStart = new THREE.Vector3(pos.x, pos.y, pos.z);
    const rayEnd = new THREE.Vector3(pos.x, pos.y - GAME_CONFIG.playerHeight / 2 - 0.1, pos.z);
    
    // For now, just check if we're above ground level (y = 0)
    this.isGrounded = pos.y <= GAME_CONFIG.playerHeight / 2 + 0.1;
  }
  
  public getPosition(): THREE.Vector3 {
    if (!this.playerBody) return new THREE.Vector3();
    const pos = this.playerBody.translation();
    return new THREE.Vector3(pos.x, pos.y, pos.z);
  }
  
  public getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }
  
  public cleanup() {
    if (this.playerBody) {
      this.physicsManager.removeCollider(this.playerId);
    }
  }
}

export default PlayerController;

import { DEFAULT_KEYBINDS } from '../utils/config';

export interface KeyBindings {
  [key: string]: string;
}

class InputManager {
  private keys: Map<string, boolean> = new Map();
  private mouseButtons: Map<number, boolean> = new Map();
  private mouseDelta: { x: number; y: number } = { x: 0, y: 0 };
  private keyBindings: KeyBindings;

  constructor(keyBindings?: KeyBindings) {
    this.keyBindings = keyBindings || DEFAULT_KEYBINDS;
    this.setupListeners();
  }

  private setupListeners() {
    window.addEventListener('keydown', (e) => {
      this.keys.set(e.code, true);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.set(e.code, false);
    });

    window.addEventListener('mousedown', (e) => {
      this.mouseButtons.set(e.button, true);
    });

    window.addEventListener('mouseup', (e) => {
      this.mouseButtons.set(e.button, false);
    });

    window.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement) {
        this.mouseDelta.x += e.movementX;
        this.mouseDelta.y += e.movementY;
      }
    });

    // Reset mouse delta each frame
    setInterval(() => {
      this.mouseDelta = { x: 0, y: 0 };
    }, 16);
  }

  isKeyDown(code: string): boolean {
    return this.keys.get(code) || false;
  }

  isKeyBindingDown(action: keyof typeof DEFAULT_KEYBINDS): boolean {
    const code = this.keyBindings[action];
    return this.isKeyDown(code);
  }

  isMouseDown(button: number): boolean {
    return this.mouseButtons.get(button) || false;
  }

  getMouseDelta(): { x: number; y: number } {
    return { ...this.mouseDelta };
  }

  getKeyBindings(): KeyBindings {
    return { ...this.keyBindings };
  }

  setKeyBinding(action: string, code: string) {
    this.keyBindings[action] = code;
  }
}

export default InputManager;

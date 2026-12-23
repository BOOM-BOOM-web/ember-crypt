export class InputController {
  constructor() {
    this.queue = [];
    this.held = new Set();

    window.addEventListener("keydown", (e) => {
      const action = this.#mapKey(e.code);
      if (!action) return;
      e.preventDefault();
      if (!this.held.has(e.code) || action.repeatable) {
        this.queue.push(action.type);
      }
      this.held.add(e.code);
    });

    window.addEventListener("keyup", (e) => {
      this.held.delete(e.code);
    });
  }

  #mapKey(code) {
    switch (code) {
      case "ArrowUp":
      case "KeyW":
        return { type: "MOVE_UP", repeatable: true };
      case "ArrowDown":
      case "KeyS":
        return { type: "MOVE_DOWN", repeatable: true };
      case "ArrowLeft":
      case "KeyA":
        return { type: "MOVE_LEFT", repeatable: true };
      case "ArrowRight":
      case "KeyD":
        return { type: "MOVE_RIGHT", repeatable: true };
      case "Space":
      case "Enter":
        return { type: "INTERACT", repeatable: false };
      case "KeyH":
        return { type: "POTION", repeatable: false };
      case "KeyM":
        return { type: "MUTE", repeatable: false };
      case "KeyF":
        return { type: "FULLSCREEN", repeatable: false };
      case "KeyR":
        return { type: "RESTART", repeatable: false };
      default:
        return null;
    }
  }

  poll() {
    return this.queue.shift() || null;
  }

  clear() {
    this.queue.length = 0;
  }
}

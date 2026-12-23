import { SpriteBank } from "./engine/sprites.js";
import { RetroAudio } from "./engine/audio.js";
import { InputController } from "./engine/input.js";
import { Camera } from "./engine/camera.js";
import { DungeonGame } from "./game/world.js";

async function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const sprites = new SpriteBank();
  await sprites.init("./assets/sprites/manifest.json");

  const audio = new RetroAudio();
  const input = new InputController();
  const camera = new Camera(canvas.width, canvas.height, 16);
  const game = new DungeonGame({ sprites, audio, camera });

  const STEP = 1 / 60;
  let accumulator = 0;
  let lastTime = performance.now();

  function frame(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    accumulator += dt;

    let action = input.poll();
    while (action) {
      game.handleAction(action);
      action = input.poll();
    }

    while (accumulator >= STEP) {
      game.update(STEP);
      accumulator -= STEP;
    }

    ctx.imageSmoothingEnabled = false;
    game.render(ctx);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

bootstrap();

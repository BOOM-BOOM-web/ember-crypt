import { SpriteBank } from "./engine/sprites.js";
import { RetroAudio } from "./engine/audio.js";
import { InputController } from "./engine/input.js";
import { Camera } from "./engine/camera.js";
import { DungeonGame } from "./game/world.js";

async function toggleFullscreen(rootEl) {
  try {
    if (!document.fullscreenElement) {
      await rootEl.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    // Fullscreen may be blocked by browser gesture rules
  }
}

async function bootstrap() {
  const rootEl = document.getElementById("viewport-root");
  const canvas = document.getElementById("game-canvas");
  const menuEl = document.getElementById("main-menu");
  const btnEnter = document.getElementById("btn-enter-dungeon");
  const btnMenuMusic = document.getElementById("btn-toggle-music");
  const btnMenuFs = document.getElementById("btn-fullscreen");
  const btnHudMusic = document.getElementById("btn-hud-music");
  const btnHudFs = document.getElementById("btn-hud-fullscreen");

  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const sprites = new SpriteBank();
  await sprites.init("./assets/sprites/manifest.json");

  const audio = new RetroAudio();
  const input = new InputController();
  const camera = new Camera(canvas.width, canvas.height, 16);

  const syncMusicLabels = () => {
    const label = audio.muted ? "AUDIO: MUTED" : audio.musicEnabled ? "MUSIC: ON" : "MUSIC: OFF";
    btnMenuMusic.textContent = label;
    btnHudMusic.textContent = audio.muted || !audio.musicEnabled ? "✕" : "♪";
  };

  const game = new DungeonGame({
    sprites,
    audio,
    camera,
    onModeChange: (mode) => {
      menuEl.classList.toggle("hidden", mode !== "MENU");
    }
  });

  btnEnter.addEventListener("click", () => {
    game.startIntro();
  });

  btnMenuMusic.addEventListener("click", () => {
    audio.unlock();
    audio.toggleMusic();
    syncMusicLabels();
  });

  btnHudMusic.addEventListener("click", () => {
    audio.unlock();
    audio.toggleMusic();
    syncMusicLabels();
  });

  btnMenuFs.addEventListener("click", () => toggleFullscreen(rootEl));
  btnHudFs.addEventListener("click", () => toggleFullscreen(rootEl));

  const STEP = 1 / 60;
  let accumulator = 0;
  let lastTime = performance.now();

  function frame(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    accumulator += dt;

    let action = input.poll();
    while (action) {
      if (action === "FULLSCREEN") {
        toggleFullscreen(rootEl);
      } else {
        game.handleAction(action);
        if (action === "MUTE") syncMusicLabels();
      }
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

  syncMusicLabels();
  requestAnimationFrame(frame);
}

bootstrap();

# Ember Crypt

A multi-file, 16-bit turn-based tactical dungeon crawler built with vanilla ES modules and HTML5 Canvas, ready for direct deployment on **GitHub Pages**.

## Features

- **Procedural 4-Floor Crypt:** Rooms-and-corridors dungeon generator with raycast line-of-sight fog of war, wall torches, reliquaries, and golden stairwells.
- **Hand-Crafted 16x16 Pixel Art:** Indexed warm subterranean palette (`src/engine/palette.js`), two-frame idle animations, hit bumps, and crisp integer canvas scaling (`320x240` native scaled 2x to `640x480`).
- **Tactical Combat & Progression:** Bump-to-attack melee combat, XP leveling, weapon upgrades, crimson healing draughts, and the **Ember Warden** boss on Crypt B4.
- **Zero-Dependency Chiptune Audio:** Procedural WebAudio synthesizer (`src/engine/audio.js`) with mute toggle (`M`).
- **GitHub Pages Ready:** Uses relative `./` paths for subpath safety (`username.github.io/repo-name/`) and includes `.github/workflows/pages.yml`.

## Repository Layout

```text
├── index.html                   # Thin HTML mount point
├── styles/
│   └── retro.css                # Pixelated rendering & cabinet styling
├── src/
│   ├── main.js                  # Fixed-timestep loop & bootstrap
│   ├── engine/
│   │   ├── audio.js             # WebAudio 16-bit SFX synthesizer
│   │   ├── camera.js            # Viewport tracking & screen shake
│   │   ├── input.js             # Keyboard queue & action mapping
│   │   ├── palette.js           # Indexed 16-bit earthy color palette
│   │   └── sprites.js           # 16x16 pixel matrix baker & asset loader
│   └── game/
│       ├── dungeon.js           # Procedural room/corridor generator & FOV
│       ├── entities.js          # Player, enemy archetypes, loot & AI
│       ├── hud.js               # Status bar, combat log & modal frames
│       └── world.js             # Core turn-based state machine & renderer
├── assets/
│   ├── sprites/manifest.json    # Optional external sprite override manifest
│   └── tiles/ATTRIBUTION.md     # Asset licensing & extension guide
└── .github/workflows/pages.yml  # Automated GitHub Pages deployment workflow
```

## Local Development

Because the game uses native ES modules (`<script type="module">`), serve the directory over HTTP rather than opening `index.html` via `file://`:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deploying to GitHub Pages

1. Push this repository to GitHub (`main` branch).
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **GitHub Actions** (or **Deploy from a branch** → `main` / `/ (root)`).
4. Once deployed, play directly at `https://<your-username>.github.io/<repo-name>/`.

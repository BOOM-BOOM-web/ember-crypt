# Sprite & Tile Attribution

All 16x16 pixel art sprites, dungeon tiles, wall torches, items, and UI frames in **Ember Crypt** are original hand-authored pixel matrices baked at runtime in `src/engine/sprites.js` under the MIT License.

## Extending with External Sprite Sheets

To override any built-in 16x16 sprite with a PNG sheet on GitHub Pages:

1. Place your 16x16 PNG file inside `assets/sprites/` or `assets/tiles/`.
2. Add an entry to `assets/sprites/manifest.json` using relative `./` paths:

```json
{
  "tileSize": 16,
  "palette": "Warm Subterranean 16-Bit",
  "sheets": [
    { "key": "hero_0", "src": "./assets/sprites/custom_hero_0.png" }
  ]
}
```

If an external file fails to load, the engine automatically retains its built-in procedural sprite fallback.

import { PALETTE } from "./palette.js";

// Hand-crafted 16x16 pixel matrices with animation frames
const SPRITE_MATRICES = {
  floor_0: [
    "ssssssssssssssss",
    "sllllllsllllllls",
    "slsssssslssssssl",
    "slsssssslssssssl",
    "slsssssslssssssl",
    "slsssssslssssssl",
    "sddddddsddddddds",
    "dddddddddddddddd",
    "ssllllllssllllls",
    "sslsssssslsssssl",
    "sslsssssslsssssl",
    "sslsssssslsssssl",
    "sslsssssslsssssl",
    "sslsssssslsssssl",
    "ssddddddssddddds",
    "dddddddddddddddd"
  ],
  floor_1: [
    "ssssssssssssssss",
    "sllllllsllllllls",
    "slsssssslssssssl",
    "slssmsssslsssssl",
    "slsssssslssssssl",
    "slsssssslssssssl",
    "sddddddsddddddds",
    "dddddddddddddddd",
    "ssllllllssllllls",
    "sslsssssslsssssl",
    "sslsssssslssddsl",
    "sslsssssslsssssl",
    "sslsssssslsssssl",
    "sslsssssslsssssl",
    "ssddddddssddddds",
    "dddddddddddddddd"
  ],
  wall_0: [
    "kkkkkkkkkkkkkkkk",
    "kllllllkkllllllk",
    "klssssskklsssssk",
    "klssssskklsssssk",
    "kddddddkkddddddk",
    "kkkkkkkkkkkkkkkk",
    "kllkkllllllkkllk",
    "klskklssssskklsk",
    "klskklssssskklsk",
    "kddkkddddddkkddk",
    "kkkkkkkkkkkkkkkk",
    "kllllllkkllllllk",
    "klssssskklsssssk",
    "klssssskklsssssk",
    "kddddddkkddddddk",
    "kkkkkkkkkkkkkkkk"
  ],
  wall_moss: [
    "kkkkkkkkkkkkkkkk",
    "kllllllkkllllllk",
    "klssssskklssmmmk",
    "klssssskklstmmtk",
    "kddddddkkddttddk",
    "kkkkkkkkkkkkkkkk",
    "kllkkllllllkkllk",
    "klskklssssskklsk",
    "klskklsmsmskkmsk",
    "kddkkddtttddkttk",
    "kkkkkkkkkkkkkkkk",
    "kllllllkkllllllk",
    "klssssskklsssssk",
    "klssssskklsssssk",
    "kddddddkkddddddk",
    "kkkkkkkkkkkkkkkk"
  ],
  stairs: [
    "kkkkkkkkkkkkkkkk",
    "kggggggggggggggk",
    "kgkkkkkkkkkkkkgk",
    "kgkllllllllllkgk",
    "kgkddddddddddkgk",
    "kgkkllllllllkkgk",
    "kgkkddddddddkkgk",
    "kgkkkllllllkkkgk",
    "kgkkkddddddkkkgk",
    "kgkkkkllllkkkkgk",
    "kgkkkkddddkkkkgk",
    "kgkkkkkllkkkkkgk",
    "kgkkkkkddkkkkkgk",
    "kgkkkkkkkkkkkkgk",
    "kggggggggggggggk",
    "kkkkkkkkkkkkkkkk"
  ],
  brazier_0: [
    "....k......k....",
    "...koyk..koyk...",
    "...koookkoook...",
    "....krrrrrrk....",
    "..kkkkkkkkkkkk..",
    ".kggggggggggggk.",
    ".kgyyyyyyyyyyygk.",
    "..kwwwwwwwwwwk..",
    "...kbbbbbbbbk...",
    "...kwwwwwwwwk...",
    "....kbbbbbbk....",
    "....kwwwwwwk....",
    "...kggggggggk...",
    "..kkkkkkkkkkkk..",
    "................",
    "................"
  ],
  brazier_1: [
    "...k........k...",
    "..kyok....kyok..",
    "...kooookkoook..",
    "....krrrrrrk....",
    "..kkkkkkkkkkkk..",
    ".kggggggggggggk.",
    ".kgyyyyyyyyyyygk.",
    "..kwwwwwwwwwwk..",
    "...kbbbbbbbbk...",
    "...kwwwwwwwwk...",
    "....kbbbbbbk....",
    "....kwwwwwwk....",
    "...kggggggggk...",
    "..kkkkkkkkkkkk..",
    "................",
    "................"
  ],
  torch_0: [
    "................",
    ".......y........",
    "......oyy.......",
    ".....rooyr......",
    ".....roooy......",
    "......ror.......",
    "......kkk.......",
    ".....kgggk......",
    "......kbk.......",
    "......kwk.......",
    "......kwk.......",
    "......kwk.......",
    "......kwk.......",
    "......kkk.......",
    "................",
    "................"
  ],
  torch_1: [
    "................",
    "......y.........",
    ".....yyo........",
    ".....rooyr......",
    "......oooy......",
    "......ror.......",
    "......kkk.......",
    ".....kgggk......",
    "......kbk.......",
    "......kwk.......",
    "......kwk.......",
    "......kwk.......",
    "......kwk.......",
    "......kkk.......",
    "................",
    "................"
  ],
  hero_0: [
    ".....kkkkkk.....",
    "....krrrrrrk....",
    "...krrrrrrrrk...",
    "...kffkffkffk...",
    "...kffffffffk...",
    "....kffffffk....",
    "..kkkaaaaaakkk..",
    ".kiiiiaaaaiiiik.",
    ".kiaaaggggaaaik.",
    ".kfaaaaaaaaaafk.",
    "..kkkaaaaaakkk..",
    "....kbbbbbbk....",
    "....kwwkkwwk....",
    "....kwwkkwwk....",
    "...kbbk..kbbk...",
    "...kkk....kkk..."
  ],
  hero_1: [
    "................",
    ".....kkkkkk.....",
    "....krrrrrrk....",
    "...krrrrrrrrk...",
    "...kffkffkffk...",
    "...kffffffffk...",
    "..kkkaaaaaakkk..",
    ".kiiiiaaaaiiiik.",
    ".kiaaaggggaaaik.",
    ".kfaaaaaaaaaafk.",
    "..kkkaaaaaakkk..",
    "....kbbbbbbk....",
    "....kwwkkwwk....",
    "...kbbk..kbbk...",
    "...kkk....kkk...",
    "................"
  ],
  slime_0: [
    "................",
    "................",
    "................",
    ".....kkkkkk.....",
    "...kkmmmmmmkk...",
    "..kmmttttttmmk..",
    ".kmmtccccccmtmk.",
    ".kmtckkmmkktmtk.",
    ".kmtckkmmkktmtk.",
    "kmmttttttttttmmk",
    "kmttttttttttttmk",
    "kttttttttttttttk",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................",
    "................"
  ],
  slime_1: [
    "................",
    "................",
    "................",
    "................",
    "....kkkkkkkk....",
    "..kkmmmmmmmmkk..",
    ".kmmttttttttmmk.",
    "kmmtccccccmmtmmk",
    "kmtckkmmmmkktmtk",
    "kmtckkmmmmkktmtk",
    "kmttttttttttttmk",
    "kttttttttttttttk",
    "kkkkkkkkkkkkkkkk",
    "................",
    "................",
    "................"
  ],
  skeleton_0: [
    ".....kkkkkk.....",
    "....kcccccck....",
    "...kcccccccck...",
    "...kcckcckcck...",
    "...kcccccccck...",
    "....kcckkcck....",
    ".....kkkkkk.....",
    "...kkcccccckk...",
    "..kcckcccckcck..",
    "..kcckcccckcck..",
    "..kfk.kkkk.kfk..",
    "......kcck......",
    ".....kckkck.....",
    ".....kckkck.....",
    "....kcckkcck....",
    "....kkk..kkk...."
  ],
  skeleton_1: [
    "................",
    ".....kkkkkk.....",
    "....kcccccck....",
    "...kcccccccck...",
    "...kcckcckcck...",
    "...kcccccccck...",
    "....kcckkcck....",
    "...kkcccccckk...",
    "..kcckcccckcck..",
    "..kcckcccckcck..",
    "..kfk.kkkk.kfk..",
    "......kcck......",
    ".....kckkck.....",
    "....kcckkcck....",
    "....kkk..kkk....",
    "................"
  ],
  wraith_0: [
    ".....kkkkkk.....",
    "....kvvvvvvk....",
    "...kvppppppvk...",
    "...kvyyppyyvk...",
    "...kvppppppvk...",
    "..kkvppppppvkk..",
    ".kvvvppppppvvvk.",
    ".kvppppppppppvk.",
    ".kvppppppppppvk.",
    "..kvppppppppvk..",
    "..kvppppppppvk..",
    "...kvppppppvk...",
    "...kvpkkpkkvk...",
    "....kvk..kvk....",
    ".....k....k.....",
    "................"
  ],
  wraith_1: [
    "................",
    ".....kkkkkk.....",
    "....kvvvvvvk....",
    "...kvppppppvk...",
    "...kvyyppyyvk...",
    "...kvppppppvk...",
    "..kkvppppppvkk..",
    ".kvvvppppppvvvk.",
    ".kvppppppppppvk.",
    "..kvppppppppvk..",
    "..kvppppppppvk..",
    "...kvppppppvk...",
    "....kvpkkpvk....",
    ".....kvkkvk.....",
    "......k..k......",
    "................"
  ],
  warden_0: [
    "...kk.kkkk.kk...",
    "..kggkkkkkkggk..",
    "..kggkrrrrkggk..",
    "...krrrrrrrrk...",
    "...krryrryrrk...",
    "..kkrrrrrrrrkk..",
    ".kgggaaaaaagggk.",
    "kggggaaaaaaagggk",
    "kgggaaggggaaaggk",
    "kffgaaaaaaaagffk",
    ".kkkaaaaaaaakkk.",
    "...kbbbbbbbbk...",
    "...kssskksssk...",
    "...kssskksssk...",
    "..kgggk..kgggk..",
    "..kkkk....kkkk.."
  ],
  warden_1: [
    "................",
    "...kk.kkkk.kk...",
    "..kggkkkkkkggk..",
    "..kggkrrrrkggk..",
    "...krrrrrrrrk...",
    "...krryrryrrk...",
    "..kkrrrrrrrrkk..",
    ".kgggaaaaaagggk.",
    "kggggaaaaaaagggk",
    "kgggaaggggaaaggk",
    "kffgaaaaaaaagffk",
    ".kkkaaaaaaaakkk.",
    "...kbbbbbbbbk...",
    "...kssskksssk...",
    "..kgggk..kgggk..",
    "..kkkk....kkkk.."
  ],
  potion: [
    "................",
    "......kkkk......",
    "......kbbk......",
    "......kbbk......",
    ".....kkkkkk.....",
    "....kcccccck....",
    "...kcrrrrrrck...",
    "...kcrrrrrrck...",
    "..kcrrrrrorrck..",
    "..kcrrrrrrrrck..",
    "..kcrrrrrrrrck..",
    "...kcrrrrrrck...",
    "....kcccccck....",
    ".....kkkkkk.....",
    "................",
    "................"
  ],
  chest: [
    "................",
    "................",
    "................",
    "...kkkkkkkkkk...",
    "..kbbbbbbbbbbk..",
    ".kbbbbggggbbbbk.",
    ".kbbbbgyygbbbbk.",
    ".kkkkkkkkkkkkkk.",
    ".kwwwwgyygwwwwk.",
    ".kwwwwggggwwwwk.",
    ".kwwwwwwwwwwwwk.",
    ".kbbbbbbbbbbbbk.",
    "..kkkkkkkkkkkk..",
    "................",
    "................",
    "................"
  ],
  relic_sword: [
    "................",
    "............kk..",
    "...........kiik.",
    "..........kiiik.",
    ".........kiiik..",
    "........kiiik...",
    ".......kiiik....",
    "......kiiik.....",
    "...kk.kiik......",
    "....kgggk.......",
    "....kgygk.......",
    "...kbbk.kk......",
    "..kbbk..........",
    ".kggk...........",
    ".kkk............",
    "................"
  ],
  relic_seal: [
    "................",
    ".....kkkkkk.....",
    "....kggggggk....",
    "...kggyyyyggk...",
    "..kgyykkkkgyyk..",
    "..kgykggggkgyk..",
    "..kgykgyygkgyk..",
    "..kgykggggkgyk..",
    "..kgyykkkkgyyk..",
    "...kggyyyyggk...",
    "....kggggggk....",
    ".....kggggk.....",
    "......kggk......",
    ".......kk.......",
    "................",
    "................"
  ]
};

export class SpriteBank {
  constructor() {
    this.cache = new Map();
    this.loaded = false;
  }

  async init(manifestPath = "./assets/sprites/manifest.json") {
    this.#bakeProceduralSprites();

    try {
      const response = await fetch(manifestPath);
      if (response.ok) {
        const manifest = await response.json();
        if (Array.isArray(manifest.sheets)) {
          await Promise.all(
            manifest.sheets.map((entry) => this.#tryLoadExternalSheet(entry))
          );
        }
      }
    } catch {
      // Offline or local file:// fallback: procedural sprites are already baked
    }

    this.loaded = true;
  }

  #bakeProceduralSprites() {
    for (const [name, rows] of Object.entries(SPRITE_MATRICES)) {
      const canvas = document.createElement("canvas");
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;

      for (let y = 0; y < rows.length; y++) {
        const row = rows[y];
        for (let x = 0; x < row.length; x++) {
          const code = row[x];
          const color = PALETTE[code];
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }

      this.cache.set(name, canvas);
    }
  }

  #tryLoadExternalSheet(entry) {
    return new Promise((resolve) => {
      if (!entry || !entry.key || !entry.src) {
        resolve();
        return;
      }
      const img = new Image();
      img.onload = () => {
        this.cache.set(entry.key, img);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = entry.src;
    });
  }

  get(name) {
    return this.cache.get(name) || null;
  }
}

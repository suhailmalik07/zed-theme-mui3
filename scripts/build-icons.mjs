// Generates a Material Symbols (Rounded) file-icon theme for Zed, tinted
// with M3 tonal palettes so it matches each color theme's seed.
//
//   pnpm build
//
// Icons: Material Symbols by Google (Apache-2.0), via @material-symbols/svg-400.

import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import {
  argbFromHex,
  hexFromArgb,
  Hct,
  SchemeTonalSpot,
  TonalPalette,
  Blend,
  MaterialDynamicColors as C,
} from "@material/material-color-utilities";
import { SEEDS } from "./seeds.mjs";

const require = createRequire(import.meta.url);
const SYMBOLS = join(
  dirname(require.resolve("@material-symbols/svg-400/package.json")),
  "rounded",
);
const ROOT = new URL("..", import.meta.url).pathname;

// Hues for icon roles. "primary"/"secondary"/"tertiary"/"muted" come from the
// M3 scheme itself; hex values are custom colors harmonized toward the seed.
const HUE = {
  red: "#D32F2F",
  orange: "#E65100",
  amber: "#C79100",
  yellow: "#B5A000",
  lime: "#7CB342",
  green: "#2E7D32",
  teal: "#00897B",
  cyan: "#0097A7",
  blue: "#1E88E5",
  indigo: "#3949AB",
  violet: "#7E57C2",
  pink: "#D81B60",
  brown: "#8D6E63",
};

// Zed file-icon key → [Material Symbol, color]
const FILES = {
  default: ["draft", "muted"],
  document: ["description", "muted"],
  code: ["code", "secondary"],
  // Systems languages
  c: ["memory", "blue"],
  cpp: ["memory", "indigo"],
  rust: ["manufacturing", "orange"],
  go: ["speed", "cyan"],
  zig: ["bolt", "amber"],
  odin: ["memory", "teal"],
  v: ["memory", "blue"],
  nim: ["crown", "amber"],
  crystal: ["diamond", "muted"],
  metal: ["view_in_ar", "muted"],
  wgsl: ["view_in_ar", "violet"],
  // Web
  javascript: ["code", "yellow"],
  typescript: ["code", "blue"],
  bun: ["bakery_dining", "amber"],
  react: ["atr", "cyan"],
  vue: ["change_history", "green"],
  svelte: ["web", "orange"],
  astro: ["rocket_launch", "violet"],
  html: ["language", "orange"],
  css: ["palette", "blue"],
  sass: ["palette", "pink"],
  php: ["code", "indigo"],
  template: ["view_quilt", "lime"],
  graphql: ["hub", "pink"],
  phoenix: ["local_fire_department", "orange"],
  // General-purpose
  python: ["code", "amber"],
  ruby: ["diamond", "red"],
  java: ["coffee", "orange"],
  kotlin: ["code", "violet"],
  scala: ["stacks", "red"],
  swift: ["flight", "orange"],
  dart: ["flutter_dash", "cyan"],
  csharp: ["code", "violet"],
  fsharp: ["function", "blue"],
  lua: ["dark_mode", "indigo"],
  luau: ["dark_mode", "blue"],
  r: ["analytics", "blue"],
  julia: ["scatter_plot", "violet"],
  elixir: ["water_drop", "violet"],
  erlang: ["code", "red"],
  haskell: ["functions", "violet"],
  ocaml: ["function", "orange"],
  elm: ["function", "cyan"],
  gleam: ["star", "pink"],
  roc: ["landscape", "violet"],
  tcl: ["code", "teal"],
  coffeescript: ["coffee", "brown"],
  cairo: ["token", "orange"],
  ballerina: ["code", "teal"],
  solidity: ["token", "muted"],
  vyper: ["token", "teal"],
  puppet: ["cloud", "amber"],
  // Data / config
  json: ["data_object", "amber"],
  yaml: ["data_object", "red"],
  toml: ["data_object", "brown"],
  kdl: ["data_object", "violet"],
  cue: ["data_object", "teal"],
  settings: ["settings", "muted"],
  editorconfig: ["tune", "muted"],
  eslint: ["rule", "indigo"],
  prettier: ["format_paint", "pink"],
  stylelint: ["rule", "muted"],
  lock: ["lock", "muted"],
  log: ["receipt_long", "muted"],
  ipynb: ["science", "orange"],
  // Docs & media
  markdown: ["markdown", "primary"],
  image: ["image", "teal"],
  video: ["movie", "pink"],
  audio: ["music_note", "violet"],
  font: ["font_download", "red"],
  // Tooling / infra
  terminal: ["terminal", "green"],
  docker: ["sailing", "blue"],
  helm: ["sailing", "indigo"],
  terraform: ["cloud", "violet"],
  hcl: ["cloud", "violet"],
  bicep: ["cloud", "cyan"],
  heroku: ["cloud", "violet"],
  storage: ["database", "tertiary"],
  surrealql: ["database", "pink"],
  prisma: ["change_history", "indigo"],
  vcs: ["commit", "orange"],
  gitlab: ["commit", "orange"],
  diff: ["difference", "tertiary"],
  backup: ["backup", "muted"],
  vs_sln: ["package_2", "violet"],
  vs_suo: ["package_2", "muted"],
  csproj: ["package_2", "violet"],
  fsproj: ["package_2", "blue"],
  vbproj: ["package_2", "indigo"],
};

// M3 is restrained: icons take scheme roles, not a rainbow. Folders are
// primary; source code is tertiary; config/data/infra is secondary;
// documents, media and housekeeping files are neutral onSurfaceVariant.
// (The per-key hues in FILES are kept for reference / a future colorful variant.)
const CONFIG = new Set(
  "json yaml toml kdl cue settings editorconfig eslint prettier stylelint docker helm terraform hcl bicep heroku puppet storage surrealql prisma vs_sln csproj fsproj vbproj vcs gitlab diff".split(" "),
);
const NEUTRAL = new Set(
  "default document markdown image video audio font lock log backup vs_suo".split(" "),
);
const m3Role = (key) =>
  NEUTRAL.has(key) ? "muted" : CONFIG.has(key) ? "secondary" : "tertiary";

function svg(name, fill) {
  const src = readFileSync(join(SYMBOLS, `${name}.svg`), "utf8");
  // Material Symbols draw in a 960 box (viewBox 0 -960 960 960).
  return src
    .replace(/width="48" height="48"/, 'width="16" height="16"')
    .replace("<path ", `<path fill="${fill}" `);
}

function iconTheme({ name, seed }, isDark) {
  const seedArgb = argbFromHex(seed);
  const s = new SchemeTonalSpot(Hct.fromInt(seedArgb), isDark, 0);
  const tone = isDark ? 80 : 45;
  const roles = {
    primary: hexFromArgb(s.getArgb(C.primary)),
    secondary: hexFromArgb(s.getArgb(C.secondary)),
    tertiary: hexFromArgb(s.getArgb(C.tertiary)),
    muted: hexFromArgb(s.getArgb(C.onSurfaceVariant)),
  };
  for (const [k, v] of Object.entries(HUE)) {
    const h = Hct.fromInt(Blend.harmonize(argbFromHex(v), seedArgb));
    roles[k] = hexFromArgb(
      TonalPalette.fromHueAndChroma(h.hue, Math.max(h.chroma, 40)).tone(tone),
    );
  }

  const variant = name.replace(/^Material 3 ?/, "").toLowerCase() || "baseline";
  const mode = isDark ? "dark" : "light";
  const rel = `icons/${variant}/${mode}`;
  mkdirSync(join(ROOT, rel), { recursive: true });
  const put = (file, symbol, color) => {
    writeFileSync(join(ROOT, rel, file), svg(symbol, color));
    return `./${rel}/${file}`;
  };

  const file_icons = {};
  for (const [key, [symbol, color]] of Object.entries(FILES)) {
    file_icons[key] = { path: put(`${key}.svg`, symbol, roles[m3Role(key)]) };
  }

  return {
    name: `${name} Icons ${isDark ? "Dark" : "Light"}`,
    appearance: mode,
    directory_icons: {
      collapsed: put("folder.svg", "folder-fill", roles.primary),
      expanded: put("folder_open.svg", "folder_open-fill", roles.primary),
    },
    chevron_icons: {
      collapsed: put("chevron_right.svg", "chevron_right", roles.muted),
      expanded: put("chevron_down.svg", "keyboard_arrow_down", roles.muted),
    },
    file_icons,
  };
}

rmSync(join(ROOT, "icons"), { recursive: true, force: true });
const family = {
  $schema: "https://zed.dev/schema/icon_themes/v0.2.0.json",
  name: "Material 3 Icons",
  author: "Material Symbols (Google, Apache-2.0), tinted with material-color-utilities",
  themes: SEEDS.flatMap((s) => [iconTheme(s, true), iconTheme(s, false)]),
};
mkdirSync(join(ROOT, "icon_themes"), { recursive: true });
writeFileSync(
  join(ROOT, "icon_themes/material-3-icons.json"),
  JSON.stringify(family, null, 2) + "\n",
);
console.log(`Wrote ${family.themes.length} icon themes: ${family.themes.map((t) => t.name).join(", ")}`);

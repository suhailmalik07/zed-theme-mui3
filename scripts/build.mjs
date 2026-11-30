// Generates Material 3 (Material You) themes for Zed using Google's
// official material-color-utilities (HCT color space + dynamic schemes).
//
//   pnpm build
//
// Each seed produces a light + dark theme. UI surfaces map onto the M3
// surface-container hierarchy; syntax colors come from the scheme's
// primary/secondary/tertiary roles plus "custom colors" harmonized toward
// the seed, exactly as M3 recommends for extended palettes.

import { writeFileSync, mkdirSync } from "node:fs";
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


// Fixed hues used for syntax roles that M3 has no slot for. They are
// harmonized toward the seed so they still feel part of the scheme.
const CUSTOM = {
  green: "#3F8F3A",
  orange: "#C2671B",
  yellow: "#A68A00",
  cyan: "#00838F",
  blue: "#1F6FD1",
  red: "#C62828",
  magenta: "#A33EA1",
};

const hex = (argb, alpha = 1) =>
  hexFromArgb(argb) + Math.round(alpha * 255).toString(16).padStart(2, "0");

// contrast: 0 = M3 standard, 1 = M3 high contrast (contrastLevel 1.0).
function build({ name, seed }, isDark, contrast = 0) {
  const seedArgb = argbFromHex(seed);
  const hc = contrast >= 1;
  const s = new SchemeTonalSpot(Hct.fromInt(seedArgb), isDark, contrast);
  const c = (role, a) => hex(s.getArgb(C[role]), a);

  // Custom color palettes, harmonized to seed.
  const custom = {};
  for (const [k, v] of Object.entries(CUSTOM)) {
    const harmonized = Blend.harmonize(argbFromHex(v), seedArgb);
    const h = Hct.fromInt(harmonized);
    const pal = TonalPalette.fromHueAndChroma(h.hue, Math.max(h.chroma, 48));
    // High contrast pushes foreground tones (dark: >50, light: <50) further
    // from the surface; background tones (containers) are left alone.
    const fg = (t) => (isDark ? t > 50 : t < 50);
    const adj = (t) =>
      hc && fg(t) ? (isDark ? Math.min(98, t + 10) : Math.max(5, t - 12)) : t;
    custom[k] = (tone, a = 1) => hex(pal.tone(adj(tone)), a);
  }
  // Light themes need darker tones for contrast on near-white surfaces.
  const T = isDark ? 80 : 40; // main accent tone
  const T2 = isDark ? 90 : 30; // container-ish / stronger
  const TC = isDark ? 30 : 90; // container tone (backgrounds)
  const P = (pal, t, a) => hex(s[pal].tone(t), a);

  const syn = (color, extra = {}) => ({ color, ...extra });

  const ui = {
    accents: [
      c("primary"),
      c("tertiary"),
      c("secondary"),
      custom.cyan(T),
      custom.orange(T),
      custom.green(T),
    ],
    "background.appearance": "opaque",
    background: c("surfaceContainer"),
    // M3 separates surfaces by tone, not lines: dividers sit one step above
    // the surface (not outlineVariant), so they read as soft tonal seams.
    border: c("surfaceContainerHighest"),
    "border.variant": c("surfaceContainerHigh"),
    "border.focused": c("secondary"), // M3 focus ring token = secondary
    "border.selected": c("primary"),
    "border.transparent": "#00000000",
    "border.disabled": c("outlineVariant", 0.5),

    "elevated_surface.background": c("surfaceContainerHigh"),
    "surface.background": c("surfaceContainerLow"),

    "element.background": c("surfaceContainerHighest"),
    "element.hover": c("onSurface", 0.08), // M3 hover state layer
    "element.active": c("onSurface", 0.12), // M3 pressed state layer
    "element.selected": c("secondaryContainer"),
    "element.disabled": c("onSurface", 0.12),
    // Filled pill behind toolbar/title-bar icon buttons (Tokyo Night style,
    // M3 "filled tonal" feel). Zed only uses this key for buttons/toggles.
    "ghost_element.background": c("surfaceBright"),
    "ghost_element.hover": c("surfaceContainerHighest"),
    "ghost_element.active": c("onSurface", 0.12),
    "ghost_element.selected": c("secondaryContainer"),
    "ghost_element.disabled": c("onSurface", 0.12),
    "drop_target.background": c("primary", 0.16),

    // Zed paints toolbar/tab-bar icon buttons with `text`, not `icon`, so UI
    // text uses onSurfaceVariant (M3 app-bar trailing icon color) to keep
    // icons soft. Editor code keeps onSurface via editor.foreground.
    // High contrast keeps the stronger onSurface / onSurfaceVariant pair.
    text: hc ? c("onSurface") : c("onSurfaceVariant"),
    "text.muted": hc ? c("onSurfaceVariant") : P("neutralVariantPalette", isDark ? 70 : 45),
    "text.placeholder": c("outline"),
    "text.disabled": c("onSurface", 0.38),
    "text.accent": c("primary"),
    "link_text.hover": c("primary"),

    icon: c("onSurfaceVariant"),
    "icon.muted": c("outline"),
    "icon.disabled": c("onSurface", 0.38),
    "icon.placeholder": c("outline"),
    "icon.accent": c("primary"),

    "status_bar.background": c("surfaceContainer"),
    "title_bar.background": c("surfaceContainer"),
    "title_bar.inactive_background": c("surfaceContainerLow"),
    "toolbar.background": c("surface"),
    "tab_bar.background": c("surfaceContainer"),
    "tab.inactive_background": c("surfaceContainer"),
    "tab.active_background": c("surface"),
    "search.match_background": c("tertiary", 0.3),
    "panel.background": c("surfaceContainer"),
    "panel.focused_border": c("primary"),
    "panel.indent_guide": c("outlineVariant", 0.6),
    "panel.indent_guide_hover": c("outline"),
    "panel.indent_guide_active": c("outline"),
    "pane.focused_border": "#00000000",
    "pane_group.border": c("surfaceContainerHighest"),

    "scrollbar.thumb.background": c("onSurfaceVariant", 0.2),
    "scrollbar.thumb.hover_background": c("onSurfaceVariant", 0.35),
    "scrollbar.thumb.border": "#00000000",
    "scrollbar.track.background": "#00000000",
    "scrollbar.track.border": "#00000000",

    "editor.foreground": c("onSurface"),
    "editor.background": c("surface"),
    "editor.gutter.background": c("surface"),
    "editor.subheader.background": c("surfaceContainerLow"),
    "editor.active_line.background": c("onSurface", 0.05),
    "editor.highlighted_line.background": c("primary", 0.08),
    "editor.line_number": c("onSurfaceVariant", 0.55),
    "editor.active_line_number": c("primary"),
    "editor.hover_line_number": c("onSurfaceVariant"),
    "editor.invisible": c("outlineVariant"),
    "editor.wrap_guide": c("outlineVariant", 0.5),
    "editor.active_wrap_guide": c("outlineVariant"),
    "editor.indent_guide": c("outlineVariant", 0.5),
    "editor.indent_guide_active": c("outline"),
    "editor.document_highlight.read_background": c("primary", 0.12),
    "editor.document_highlight.write_background": c("tertiary", 0.18),
    "editor.document_highlight.bracket_background": c("primary", 0.2),

    "terminal.background": c("surface"),
    "terminal.foreground": c("onSurface"),
    "terminal.bright_foreground": c("onSurface"),
    "terminal.dim_foreground": c("onSurfaceVariant"),
    "terminal.ansi.background": c("surface"),

    "version_control.added": custom.green(T),
    "version_control.modified": custom.blue(T),
    "version_control.deleted": c("error"),
    "version_control.conflict_marker.ours": custom.green(T, 0.25),
    "version_control.conflict_marker.theirs": custom.blue(T, 0.25),
    "version_control.conflict": custom.orange(T),
    "version_control.renamed": c("tertiary"),
    "version_control.ignored": c("outline"),
    "version_control.word_added": custom.green(T, 0.3),
    "version_control.word_deleted": c("error", 0.3),

    // Keys newer than the published v0.2.0 schema (Zed 1.x).
    "drop_target.border": c("primary"),
    "element.selection_background": c("primary", 0.3),
    "panel.overlay_background": c("surfaceContainerHigh"),
    "panel.overlay_hover": c("surfaceContainerHighest"),
    "scrollbar.thumb.active_background": c("primary", 0.5),
    "minimap.thumb.background": c("onSurfaceVariant", 0.15),
    "minimap.thumb.hover_background": c("onSurfaceVariant", 0.25),
    "minimap.thumb.active_background": c("primary", 0.3),
    "minimap.thumb.border": "#00000000",
    "search.active_match_background": c("tertiary", 0.55),
    "editor.code_lens.foreground": c("outline"),
    "editor.debugger_active_line.background": custom.yellow(isDark ? 80 : 40, 0.15),
    "debugger.accent": c("error"),
    "editor.diff_hunk.added.background": custom.green(T, 0.14),
    "editor.diff_hunk.added.hollow_background": custom.green(T, 0.06),
    "editor.diff_hunk.added.hollow_border": custom.green(T, 0.5),
    "editor.diff_hunk.deleted.background": c("error", 0.14),
    "editor.diff_hunk.deleted.hollow_background": c("error", 0.06),
    "editor.diff_hunk.deleted.hollow_border": c("error", 0.5),
    "vim.yank.background": c("tertiaryContainer"),
    "vim.helix_jump_label.foreground": c("tertiary"),
  };

  // Terminal ANSI from harmonized custom palettes.
  const ansi = {
    black: [P("neutralPalette", isDark ? 20 : 10), P("neutralPalette", isDark ? 40 : 30)],
    red: [custom.red(T), custom.red(T2)],
    green: [custom.green(T), custom.green(T2)],
    yellow: [custom.yellow(isDark ? 80 : 45), custom.yellow(isDark ? 90 : 35)],
    blue: [custom.blue(T), custom.blue(T2)],
    magenta: [custom.magenta(T), custom.magenta(T2)],
    cyan: [custom.cyan(T), custom.cyan(T2)],
    white: [P("neutralPalette", isDark ? 85 : 60), P("neutralPalette", isDark ? 99 : 80)],
  };
  for (const [k, [n, b]] of Object.entries(ansi)) {
    ui[`terminal.ansi.${k}`] = n;
    ui[`terminal.ansi.bright_${k}`] = b;
    ui[`terminal.ansi.dim_${k}`] = n.slice(0, 7) + "aa";
  }

  // Status colors (Zed: color / .background / .border).
  const status = {
    error: [c("error"), c("errorContainer")],
    warning: [custom.orange(T), custom.orange(TC)],
    success: [custom.green(T), custom.green(TC)],
    info: [custom.blue(T), custom.blue(TC)],
    hint: [c("onSurfaceVariant"), c("surfaceContainerHigh")],
    created: [custom.green(T), custom.green(TC)],
    modified: [custom.blue(T), custom.blue(TC)],
    deleted: [c("error"), c("errorContainer")],
    renamed: [c("tertiary"), c("tertiaryContainer")],
    conflict: [custom.orange(T), custom.orange(TC)],
    hidden: [c("outline"), c("surfaceContainerHigh")],
    ignored: [c("outline"), c("surfaceContainerHigh")],
    unreachable: [c("outline"), c("surfaceContainerHigh")],
    predictive: [c("outline"), c("surfaceContainerHigh")],
  };
  for (const [k, [fg, bg]] of Object.entries(status)) {
    ui[k] = fg;
    ui[`${k}.background`] = bg;
    ui[`${k}.border`] = fg.slice(0, 7) + "66";
  }

  // Vim mode indicators use M3 filled-container pairs.
  const vim = {
    normal: ["primaryContainer", "onPrimaryContainer"],
    insert: ["tertiaryContainer", "onTertiaryContainer"],
    visual: ["secondaryContainer", "onSecondaryContainer"],
    visual_line: ["secondaryContainer", "onSecondaryContainer"],
    visual_block: ["secondaryContainer", "onSecondaryContainer"],
    replace: ["errorContainer", "onErrorContainer"],
    helix_normal: ["primaryContainer", "onPrimaryContainer"],
    helix_select: ["secondaryContainer", "onSecondaryContainer"],
  };
  for (const [k, [bg, fg]] of Object.entries(vim)) {
    ui[`vim.${k}.background`] = c(bg);
    ui[`vim.${k}.foreground`] = c(fg);
  }

  const players = [
    c("primary"),
    c("tertiary"),
    custom.green(T),
    custom.orange(T),
    custom.cyan(T),
    custom.magenta(T),
    custom.blue(T),
    custom.yellow(T),
  ].map((col) => ({
    cursor: col,
    background: col,
    selection: col.slice(0, 7) + "3d",
  }));

  // Light: one tone darker than outline so comments clear WCAG AA (4.5:1).
  const comment = hc ? c("onSurfaceVariant") : isDark ? c("outline") : P("neutralVariantPalette", 45);
  const syntax = {
    attribute: syn(custom.yellow(isDark ? 80 : 40)),
    boolean: syn(custom.orange(T)),
    comment: syn(comment, { font_style: "italic" }),
    "comment.doc": syn(c("onSurfaceVariant"), { font_style: "italic" }),
    constant: syn(custom.orange(T)),
    constructor: syn(c("tertiary")),
    embedded: syn(c("onSurface")),
    emphasis: syn(c("primary"), { font_style: "italic" }),
    "emphasis.strong": syn(c("primary"), { font_weight: 700 }),
    enum: syn(c("tertiary")),
    function: syn(custom.blue(T)),
    "function.method": syn(custom.blue(T)),
    "function.builtin": syn(custom.cyan(T)),
    "function.special.definition": syn(custom.blue(T)),
    hint: syn(comment, { font_style: "italic" }),
    keyword: syn(c("primary"), { font_weight: 500 }),
    "keyword.operator": syn(c("secondary")),
    label: syn(c("tertiary")),
    link_text: syn(c("primary"), { font_style: "italic" }),
    link_uri: syn(custom.cyan(T)),
    number: syn(custom.orange(T)),
    operator: syn(c("secondary")),
    predictive: syn(comment, { font_style: "italic" }),
    preproc: syn(custom.magenta(T)),
    primary: syn(c("onSurface")),
    property: syn(custom.cyan(T)),
    "property.json_key": syn(c("primary")),
    punctuation: syn(c("onSurfaceVariant")),
    "punctuation.bracket": syn(c("onSurfaceVariant")),
    "punctuation.delimiter": syn(c("onSurfaceVariant")),
    "punctuation.list_marker": syn(c("primary")),
    "punctuation.special": syn(c("tertiary")),
    string: syn(custom.green(T)),
    "string.escape": syn(custom.yellow(isDark ? 80 : 40)),
    "string.regex": syn(custom.orange(T)),
    "string.special": syn(custom.orange(T)),
    "string.special.symbol": syn(c("tertiary")),
    tag: syn(c("primary")),
    "text.literal": syn(custom.green(T)),
    title: syn(c("primary"), { font_weight: 700 }),
    type: syn(c("tertiary")),
    "type.builtin": syn(c("tertiary")),
    variable: syn(c("onSurface")),
    "variable.builtin": syn(custom.red(T)),
    "variable.member": syn(custom.cyan(T)),
    "variable.parameter": syn(custom.magenta(isDark ? 85 : 40)),
    "variable.special": syn(custom.red(T)),
    variant: syn(c("tertiary")),
  };

  return {
    name: `${name} ${isDark ? "Dark" : "Light"}${hc ? " High Contrast" : ""}`,
    appearance: isDark ? "dark" : "light",
    style: { ...ui, players, syntax },
  };
}

const family = {
  $schema: "https://zed.dev/schema/themes/v0.2.0.json",
  name: "Material 3",
  author: "Generated with material-color-utilities",
  themes: SEEDS.flatMap((s) => [build(s, true), build(s, false), build(s, true, 1), build(s, false, 1)]),
};

// Guard: every syntax color must meet WCAG AA (4.5:1) on the editor
// background; high-contrast themes must meet AAA (7:1).
const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort();
  return (y + 0.05) / (x + 0.05);
};
const failures = [];
for (const t of family.themes) {
  const bg = t.style["editor.background"];
  const min = t.name.endsWith("High Contrast") ? 7 : 4.5;
  for (const k of ["text", "text.muted"]) {
    const r = ratio(t.style[k], t.style["panel.background"]);
    if (r < 4.5) failures.push(`${t.name}: ${k} on panel = ${r.toFixed(2)}:1 (< 4.5)`);
  }
  for (const [k, v] of Object.entries(t.style.syntax)) {
    const r = ratio(v.color, bg);
    if (r < min) failures.push(`${t.name}: ${k} ${v.color} = ${r.toFixed(2)}:1 (< ${min})`);
  }
}
if (failures.length) {
  console.error("Contrast check failed:\n  " + failures.join("\n  "));
  process.exit(1);
}

mkdirSync(new URL("../themes/", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../themes/material-3.json", import.meta.url),
  JSON.stringify(family, null, 2) + "\n",
);
console.log(`Wrote ${family.themes.length} themes: ${family.themes.map((t) => t.name).join(", ")}`);

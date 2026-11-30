# Material 3 for Zed

[Material Design 3](https://m3.material.io/) (Material You) themes for the [Zed](https://zed.dev) editor. Every color is generated with Google's [`material-color-utilities`](https://github.com/material-foundation/material-color-utilities), the same HCT color math Android uses for dynamic color. The project also includes a matching [Material Symbols](https://fonts.google.com/icons) file-icon theme.

| Material 3 Light | Material 3 Dark |
| --- | --- |
| ![Zed with Material 3 Light and Material 3 Icons Light](docs/screenshot-light.png) | ![Zed with Material 3 Dark and Material 3 Icons Dark](docs/screenshot-dark.png) |

<sub>Real Zed 1.30 screenshots with default fonts, Material 3 color theme and Material 3 icon theme.</sub>

## What's included

- **16 color themes:** 4 seed colors, each in light and dark, each in standard and high contrast.
- **8 icon themes:** Material Symbols Rounded file, folder and chevron icons, tinted to match each seed.
- **Optional M3 settings** (`settings.m3.jsonc`): Google Sans Flex / Google Sans Code fonts and calmer window chrome.

| Seed | Color themes | Icon themes |
| --- | --- | --- |
| `#6750A4` (M3 baseline) | Material 3 Dark / Light (+ High Contrast) | Material 3 Icons Dark / Light |
| `#1A73E8` | Material 3 Blue Dark / Light (+ High Contrast) | Material 3 Blue Icons Dark / Light |
| `#386A20` | Material 3 Green Dark / Light (+ High Contrast) | Material 3 Green Icons Dark / Light |
| `#B33B5E` | Material 3 Rose Dark / Light (+ High Contrast) | Material 3 Rose Icons Dark / Light |

## Install

1. Clone this repo.
2. In Zed, open the command palette, run `zed: install dev extension`, and pick the cloned folder.
3. Run `theme selector: toggle` and pick a **Material 3** theme. Optionally run `icon theme selector: toggle` to pick the matching icons.

Or set them in `~/.config/zed/settings.json`:

```jsonc
"theme": { "mode": "system", "light": "Material 3 Light", "dark": "Material 3 Dark" },
"icon_theme": { "mode": "system", "light": "Material 3 Icons Light", "dark": "Material 3 Icons Dark" }
```

For the full M3 look, also merge in `settings.m3.jsonc`. To get the fonts, run `./scripts/install-fonts.sh`, which downloads Google Sans Flex and Google Sans Code (SIL OFL) from [google/fonts](https://github.com/google/fonts).

## How M3 maps onto Zed

- **Surfaces** follow M3's surface-container hierarchy: the editor uses `surface`, panels/title bar/tab bar use `surfaceContainer`, popovers use `surfaceContainerHigh`.
- **Lines:** dividers sit one tone above their surface, so areas are separated by tone, not hard lines. Focus rings use `secondary`, M3's focus-ring token.
- **Icon buttons:** Zed paints toolbar icons with the UI `text` color, so UI text uses `onSurfaceVariant` (M3's app-bar icon color). Buttons sit on soft filled pills (`surfaceBright`). Toggled buttons use `primary`, like an M3 selected icon button.
- **State layers:** hover is `onSurface` at 8%, pressed is 12%, disabled is 38%. Selection uses `secondaryContainer`, the M3 active indicator.
- **Syntax:**
  - Keywords use `primary`, types use `tertiary`, operators use `secondary`.
  - Strings, functions, numbers and properties use custom hues harmonized toward the seed (`Blend.harmonize`), the M3 approach for extended palettes.
- **High contrast:** uses M3 `contrastLevel` 1.0.
- **Contrast check:** every build verifies that syntax colors meet WCAG AA (4.5:1) against the editor, and AAA (7:1) in high contrast. It also verifies that UI text meets 4.5:1 on panels. The build fails if anything falls short.
- **Vim mode indicators** use M3 container pairs (`primaryContainer`, `tertiaryContainer`, and so on).
- **Coverage:** every color key in Zed 1.x is set, including diff hunks, minimap, debugger and word-diff keys that aren't in the published v0.2.0 schema.
- **Icons:**
  - Folders are filled and use `primary`. Source files use `tertiary`, config and data files use `secondary`, and documents and media use neutral `onSurfaceVariant`. These are M3 scheme roles, not a rainbow of colors.
  - Each file type gets its own Material Symbol.
  - Material Symbols has no brand logos, so languages use a fitting glyph: `coffee` for Java, `water_drop` for Elixir, `ac_unit` for Nix, `memory` for C.

## Limits

Zed themes control **colors only**. Corner radii, shadows, component shapes, motion and Zed's own UI icons (toolbar, status bar) are built into Zed and can't be themed. Fonts and chrome visibility are user settings, which is why they're in `settings.m3.jsonc` and not in the theme.

## Development

```sh
pnpm install
pnpm build       # themes/, icon_themes/, icons/ (fails if contrast checks fail)
pnpm preview     # preview.html, a quick visual check of every theme
```

- **Seed colors:** `scripts/seeds.mjs`
- **Syntax hues and role mapping:** `scripts/build.mjs`
- **File type to symbol mapping:** `scripts/build-icons.mjs`

After rebuilding, click **Rebuild** on the extension in Zed's Extensions page, then reselect the theme. Zed falls back to its default theme while the extension reloads.

`@material/material-color-utilities` is pinned to 0.3.0 because 0.4.0 publishes broken ESM imports ([#195](https://github.com/material-foundation/material-color-utilities/issues/195)).

## License

MIT. The icons are Material Symbols by Google (Apache 2.0); see [NOTICE](NOTICE).

# Material 3 for Zed

[Material Design 3](https://m3.material.io/) (Material You) color themes for the [Zed](https://zed.dev) editor. Every color is generated with Google's [`material-color-utilities`](https://github.com/material-foundation/material-color-utilities), the same HCT color math Android uses for dynamic color, and mapped onto M3's color roles.

| Material 3 Light | Material 3 Dark |
| --- | --- |
| ![Zed with Material 3 Light](docs/screenshot-light.png) | ![Zed with Material 3 Dark](docs/screenshot-dark.png) |

<sub>Real Zed 1.30 screenshots with Zed's default fonts and icons.</sub>

> [!NOTE]
> This project is fully vibe coded: the generator, theme mappings, docs and screenshots were written with an AI coding assistant (Claude Code), directed and reviewed by me.

## Themes

There are 16 themes: 4 seed colors, each in light and dark, each in standard and high contrast.

| Seed | Themes |
| --- | --- |
| `#6750A4` (M3 baseline) | Material 3 Dark / Light, Material 3 Dark / Light High Contrast |
| `#1A73E8` | Material 3 Blue Dark / Light (+ High Contrast) |
| `#386A20` | Material 3 Green Dark / Light (+ High Contrast) |
| `#B33B5E` | Material 3 Rose Dark / Light (+ High Contrast) |

## Install

From Zed: open **Extensions** (`zed: extensions`), search for **Material 3 Theme**, and install it. Then run `theme selector: toggle` and pick a Material 3 theme.

Or set it in `~/.config/zed/settings.json`:

```jsonc
"theme": { "mode": "system", "light": "Material 3 Light", "dark": "Material 3 Dark" }
```

`settings.m3.jsonc` has optional settings for a fuller M3 look: Google Sans Flex / Google Sans Code fonts and calmer window chrome. To get the fonts, run `./scripts/install-fonts.sh`, which downloads them (SIL OFL) from [google/fonts](https://github.com/google/fonts).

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

## Limits

Zed themes control **colors only**. Corner radii, shadows, component shapes, motion and Zed's own UI icons are built into Zed and can't be themed. See [zed#17257](https://github.com/zed-industries/zed/issues/17257) for the request to make radii themeable.

## Development

```sh
pnpm install
pnpm build    # writes themes/material-3.json; fails if a contrast check fails
```

- **Seed colors:** `scripts/seeds.mjs`
- **Syntax hues and role mapping:** `scripts/build.mjs`

To try local changes, install this folder with `zed: install dev extension`. After rebuilding, click **Rebuild** on the extension in Zed's Extensions page, then reselect the theme. Zed falls back to its default theme while the extension reloads.

`@material/material-color-utilities` is pinned to 0.3.0 because 0.4.0 publishes broken ESM imports ([#195](https://github.com/material-foundation/material-color-utilities/issues/195)).

## License

MIT

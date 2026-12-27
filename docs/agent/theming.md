# Theming

Read this when a task touches which design language a screen should use, or
how Calm and Sparkle relate to each other. **The rulebook for building any
screen is `docs/design/design-system.md`** (tokens, page anatomy,
components, UX patterns, accessibility, PR checklist); the code is in
`src/design/`. This file is the bridge between that and the code.

## How the theme is switched on live pages

Encore uses the same controls and artwork in Calm and Sparkle.
The html element gets data-theme from escparty-theme in local storage
before first paint. DesignThemeProvider keeps both in sync with the
Sparkle mode switch in the app bar and on TV.

- tokens.css defines shared colours and typography. Only the screen
  and text shadow tokens change in Sparkle. contrast.test.ts verifies this.
- surface.css draws the graphite cards, slate controls, lime primary
  and violet selection from semantic component states.
- Stage.tsx uses sequinFabric.ts to draw the iridescent backdrop once
  per size and update reflections on a separate canvas. A pointer or
  finger moves the light. The animation loop pauses in hidden tabs.
- StarFilter.tsx adds a starburst to local highlights in the mirrored
  heart. Use EncoreArt for the headphones, record and star so their
  reflections stay aligned with the sprite. highlights.ts samples each
  crop once and caches normalised coordinates. Keep the crops in sync
  with home.css. Only the decorative app artwork is sampled.
- sparkle.css lights the switch, artwork, chrome and primary actions.
  Reduced motion keeps a static frame and disables the interactive
  flares. Forced colours hide the stage and flares. Calm is the default.
- shell.css, home.css and screens.css handle layout. main.tsx imports
  the ordered styles once via design-system.css. Keep all palette
  values under src/design, as enforced by designGuard.test.ts.

## The /fabric-ui demo

`src/fabric-ui/` is a standalone proof of concept on `/fabric-ui` with two
renderers (a CSS one, `CalmSurface.tsx`, and a WebGL sequin membrane) that
read the same `OverlayItem[]` content model. It keeps the earlier lycra
surface (`lycra-surface.css`, `calm.css`, imported by `CalmSurface.tsx`),
its own palette (`palette.ts`, the colours the app used before the design
system), and the skills that describe it (`.claude/skills/escparty-calm/`,
`.claude/skills/escparty-sparkle/`). Those rules apply to the demo only;
live pages follow `docs/design/design-system.md`, and the app's
`.esc-app`-scoped surface outranks the demo's stylesheets after a visit to
the demo.

## Picking a theme for new work

There's no picking per screen: every screen is built once, on the design
system, and must look right in both themes. Calm is what everyone lands
on; Sparkle is the user's switch.

## Checking a live page

`e2e/theme.spec.ts` renders each scoreboard party screen (home, setup,
join, rate, my ranking, the room, host tools, awards, big screen) and
each screen migrated since (the app's Home screen, the scoreboard break and
the host's view, the single-player entry, the solo scoreboard, the
multiplayer create and join screen) with reduced motion. Verify the graphite
cards, slate controls, selected tiles, visible text hierarchy and markers.
The measurements are attached to the Playwright report. Add a
`judge()` call when you build a new screen. Sparkle's contrast is checked
from its tokens (`src/design/contrast.test.ts`), and `e2e/theme.spec.ts`
checks the switch, touch response, persistence, reduced motion and forced colours.

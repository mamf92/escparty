# Encore 2027 delivery plan

Tracked in #272. The first design pass is preserved in #273. This version
takes the watch party concept into a new interface across all live routes.

## Implementation order

1. Preserve room state, quiz timing, routing, ratings, awards and identity
   contracts. Keep the existing Firestore rules.
2. Build the [Encore design system](../docs/design/design-system.md).
   Introduce responsive navigation, the mirrored heart and equalizer artwork,
   locally served fonts and common controls for phone, desktop and TV.
   Keep the default screen quiet and let the host opt into Sparkle.
3. Put hosting, joining and resuming a night first. Make the solo quiz,
   contest browser and authoring flow directly accessible. Load game,
   database and editor code when needed.
4. Fill the remaining [roadmap](roadmap.md) gaps. Let people search the
   lineup, score acts privately from 1 to 12 and view their ranking.
   Add difficulty, country and contest-scope filters to the library and
   builder. Generate rounds from the curated bank and prevent one question
   giving away another answer.
5. Check every shared state, including failure, retry, selection, scoring
   and confirmation. Exercise the live host and guest paths against the
   emulator, including tab recovery and slow connections. Review the
   production build and open a PR for independent review.

## Acceptance

- Preserve keyboard operation, touch targets, reduced motion and forced colours.
- Keep the wide navigation easy to reach with one hand on phones, and hide
  it during sessions that need a guarded exit. Keep TV codes legible.
- Use published contest documents when available. Clearly label the example
  fallback. Keep personal ratings on the device, separate from party ballots.
- Keep multiplayer progression, host permissions and privacy settings intact.
  The experimental Fabric UI demo stays separate from the live screens.

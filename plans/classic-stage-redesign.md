# Classic stage redesign

Tracked in issue #272.

## Scope and implementation order

1. Preserve all room state, quiz timing, routing, ratings, awards and identity contracts. No Firestore rule changes.
2. Replace Bobby Socks' heavy phone bezel, oversized repeated disco ball and neumorphic surfaces with a responsive midnight broadcast stage. Preserve the mirrored ball as the landing signature, pink accents and opt-in Sparkle. Use the existing component primitives, semantic roles and token scopes across every production route, including TV.
3. Improve the landing hierarchy and add a contest-entry browser with search, show selection, personal 1–12 ratings and ranking. Read existing contest documents, clearly identify the provisional fallback, and keep ratings private on-device (never party ballots).
4. Audit roadmap: quiz engine/host, custom authoring, score sheets, live ratings, awards and party nights already exist. Add quiz library difficulty/search filters; add an explicit curated country index and Eurovision/national-selection filters to the question bank and library. Expand content separately rather than guessing country tags.
5. Update documentation, unit and end-to-end coverage; check contrast, responsive layout and regression suite; open a reviewable PR. Do not merge without independent review.

## Acceptance

- Shared primitives apply to every app screen, including loading, error, disabled, focus, selected and result states. The Fabric UI concept is intentionally isolated.
- No simulated phone chrome on desktop, no oversized stage decoration on task screens, and no loss of keyboard, reduced-motion or forced-colour support.
- Contest browser works without Firebase, updates when published lineups arrive, retains personal ratings per country on this device and ranks unrated entries last. It never writes to the backend.
- Existing routes, multiplayer synchronization and host permissions remain unchanged.

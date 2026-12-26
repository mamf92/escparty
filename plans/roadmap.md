# Long-Term Goals

These goals reflect the current product direction and should stay in sync with the README milestones.

## Milestones
- Summer 2026: single and multiplayer quiz runs reliably with live sync so all players receive questions and answers at the same time.
- Fall 2026: hosts for multiplayer quizzes and single-player quiz selection by country, difficulty, and ESC-only sets, including local content tied to country selection.
- Fall 2026: hosts can create custom quizzes by entering their own questions or selecting from existing question banks, with the same filters (country, difficulty, ESC).
- Winter 2026/2027: participating countries view with songs as they become available, sortable from most liked to least liked.
- Winter 2027: classic score sheets created by host with live group ratings in a shared room; hosts can pick categories (costume, staging, voice, show) or use presets.
- Spring 2027: post-event analysis highlights alignment and differences between participants (e.g., most aligned, biggest differences, opposites).

## Notes
- Link these milestones to GitHub Project items for tracking in the ESCParty board.
- For post-event analysis, define privacy/consent and data minimization (guest users vs accounts) before implementation.

## Redesign delivery (Encore 2027)

- Implemented: responsive navigation, illustrated discovery, consistent forms, game progress and dedicated TV layouts. Calm and Sparkle share controls. See [the design system](../docs/design/design-system.md).
- Implemented: standalone contest entries with search, show order and private 1–12 ratings sorted by preference; real data comes from existing contest documents, with an explicitly provisional fallback.
- Implemented: library search, difficulty, curated country rounds and Eurovision/national selection scope; quiz builder filters the same index. These are deterministic existing-bank round keys (play solo, host or copy), not fabricated country tags.
- Existing: shared score sheets, custom categories, group ratings and post-event awards/comparison.
- Ongoing content work: publish actual contest entries when announced, expand curated country coverage and national-selection questions. More extensive historical data is not invented.
- Privacy: personal ratings stay on the device; shared room ratings and awards retain existing behavior and retention rules.

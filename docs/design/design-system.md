# ESCParty design system — Midnight Stage

A classic, mobile-first app for Eurovision watch parties. Preserve the playful
Bobby Socks pink/disco identity, but let the task take precedence. One system,
two modes: **Calm** (default) and **Sparkle** (opt-in ambient sequins). All live
routes, including the TV view, use the same primitives in `src/design/`.
The experimental `/fabric-ui` route is intentionally independent.

## Visual language

- Midnight indigo stage with a restrained plum spotlight; the original mirrored
  disco ball is a signature on Home, not a header repeated above every task.
- Clear DM Sans typography, bold compact titles, readable leading, no faux
  phone bezel. The content column expands to 42rem on desktop; the full-width
  sticky app bar keeps the brand and Sparkle switch accessible.
- Pink means the next step or selection, with separate primary and selected
  tones. A white action is secondary, a dark tile is a choice or information.
  The selected state has a visible inset edge as well as its semantic state.
- White form surfaces, pale lavender fields and subtle 1px inset outlines;
  small elevation rather than heavy neumorphic shadows.
- Stage texture is decorative and never conveys information. Sparkle uses
  the existing shader, attenuated so that text and surfaces remain dominant.
  Reduced motion and forced-colour preferences take precedence.

## Tokens and materials

All palette values, typography, spacing, radii, focus and elevation are in
`tokens.css`. Every production screen consumes these tokens; designGuard
rejects raw colours outside the design folder. Calm and Sparkle share all
materials. The stage text shadow is absent in Calm and retained in Sparkle.

| Element | Primitive | Meaning |
| --- | --- | --- |
| Section | Ground | Layout only |
| Group | Pane | Stack, split, scale or list; light card if it holds a Field or is-card |
| Secondary action | Control | White outside card, pale lavender within |
| Primary action | Control elevation="high" | Saturated pink; one next step |
| Choice | Control chosen / ChoiceCard | Dark tile, plum when selected |
| Information | Row | Noninteractive dark tile |
| Leading result | Row elevation="high" | White proud row |
| Field | Field | Labelled input/select/textarea |
| Rating | Sheet, SheetRow, Stepper | Numeric keyboard- and touch-operable controls |
| Status | Badge, Marker, Loader | Code/score, explicit verdict, busy state |
| Navigation | CalmLink | Quiet secondary action/back |

## Screen anatomy

Use `CalmPage` with one title, optional useful subtitle, children and
optional actions/footer. It is the main landmark under the app bar.
Primary actions follow content, pushed toward the thumb on short phone pages.
Desktop uses natural content flow. Section headings use `esc-section`.
Use the title and note classes, not page-level font overrides.

Home has a hero ball and primary Host/Join controls, followed by two independent
solo destinations. Host/join, lobby, quiz library, authoring, results, night,
scoreboard setup, rating and awards share the same shell and materials.
Quiz and rating screens use compact hierarchy; TV pages retain a wider content
column and large legible codes and standings.

## Interaction and accessibility

- Use native buttons/links/labelled fields. Choices use ARIA roles and explicit
  selected state; radio groups and tabs use the existing roving keyboard helpers.
- Every touch control has a 52px minimum target (44px for compact +/- and
  text navigation). Stepper supports arrows, PageUp/Down, Home/End and drag.
- Use `Marker` with spoken correct/wrong feedback; never colour alone.
- Keep existing leave guards, confirm dialogs, loading/retry states and focus
  restoration. A form has one job; no nested interactive controls.
- Preserve reduced motion, focus rings, forced colours and increased contrast.
  Text contrast is at least 4.5:1 on the token combinations; focus and markers
  3:1. The test checks even tiles composited over white.
- Keep copy short; do not hide errors or wrap an entire page in a card.
- Codes and share links remain selectable. Do not trap scrolling or clip focus.
- Keep screen layouts flexible at 320px, larger phone, tablet and desktop;
  no horizontal scroll. For very long labels, wrap within the control.

## Verification

Run the design guard, contrast tests, unit/component suite and Playwright
theme suite. In both themes check Home, an input form, a quiz question,
a lobby, rating, rankings, awards and both TV screens. Check keyboard focus,
reduced motion, narrow-phone and desktop layout, and busy/error states.
The existing Firestore rules, room phase, timing, name and score contracts
must not change in a visual PR.

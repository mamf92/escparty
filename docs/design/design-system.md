# ESCParty design system · Encore 2027

Encore is for two very different viewing distances. Give somebody holding a
phone one obvious next step. Give a room watching on a TV one obvious thing
to read. Let the artwork introduce the party, then make the question, scores
or song the main attraction.

## Screen anatomy

- Home leads with Host and Join on a mirrored heart stage. The first screen
  includes the shortcuts to solo play, entries and the quiz builder. Featured
  rounds link directly to the existing catalogue. Keep save and resume links
  visible when people return.
- MobileFrame keeps Home, Quizzes, Entries and Scores in the header on wide
  screens. At 760px and below these links move to the bottom safe area.
  Help opens as a native dialog. An editor or active session owns its exits
  and can ask for confirmation through useLeaveGuard.
- CalmPage supplies a main landmark, title, optional subtitle and actions.
  Use the 42rem reading column for forms and live play. Discovery screens
  use up to 73rem with fluid grids. Keep screens functional down to 320px.
- The library keeps actions for a selected quiz in reach. Clear dismisses
  them. The filter order stays stable when columns change.
- Show a progress bar beside a written question count. Present answer
  letters visually and use the actual answer for the accessible name.
  Keep a numeric timer inside its ring. Correctness requires a written
  or spoken verdict as well as a marker.
- Keep TV pages free of the phone navigation. Fit codes, QR images,
  standings and awards into their own wider layout.

## Tokens and materials

Use the variables in src/design/tokens.css. Bricolage Grotesque supplies
headings and Plus Jakarta Sans supplies text and controls. Both ship with
the app. Use tabular figures for changing numbers. The graphite background,
slate surfaces and lime primary are shared by both modes. Keep violet for
selected choices. Reserve the lilac, pink and gold panels for discovery.

| Element | Primitive | Treatment |
| --- | --- | --- |
| Section | Ground | Layout and spacing |
| Group | Pane | Stack, split, scale or list. A field group uses a graphite card |
| Action | Control | Slate, labelled, visibly responds to press |
| Next step | Control with high elevation | Lime with dark type |
| Choice | Control with chosen state | Dark tile with violet selection and a visible edge |
| Information | Row | Static tile. Use high elevation to highlight a result |
| Field | Field | Labelled input, select or textarea |
| Rating | Sheet, SheetRow, Stepper | Numeric controls for touch and keyboard |
| Feedback | Badge, Marker, Loader | Code, score, verdict or busy state |
| Navigation | CalmLink | Secondary path or return |

## Assets and themes

The stage and objects in public/art are original WebP artwork. The heart
is decorative. The three illustrations share one transparent sprite.
Use EncoreArt to keep the crop and its reflections together.
Use Lucide for functional icons with a text label or accessible name.
Keep layout in shell.css, home.css and screens.css, with shared controls
in surface.css. The design-system.css entry point orders these files.

Calm is the initial graphite canvas. Sparkle adds overlapping pearly
sequins and camera-style starbursts on the brightest parts of the artwork.
Touch or hover over the heart to light up a mirror. Keep text, answer
states and QR codes clear of flares. The switch persists across reloads.
Reduced motion keeps the reflections still. Forced colours hide decorative
layers and preserve a visible switch. The standalone Fabric demo at
`/fabric-ui` remains a separate experiment.

## Interaction and accessibility

- Use native links, buttons and labelled fields. Expose pressed, selected
  and checked states. Use roving focus for radio groups and tabs.
- Use 52px tall primary actions and at least 44px for compact controls.
  Keep focus rings visible above sticky bars. Steppers support arrows,
  PageUp/Down, Home/End and drag.
- Keep codes and share links selectable. Preserve retry, loading, empty and
  lost-room states. Restore focus after cancelling an exit.
- Check normal text at 4.5:1 contrast and markers and focus at 3:1. Keep
  errors visible in words. Never put a status solely in decoration.

## Verification

Run lint, the production build, unit tests including designGuard and contrast,
and Playwright against the local Firestore emulator. Check narrow phones,
tablets and desktop layouts, both themes, keyboard use and motion preferences.
Include the host and guest paths, builder, solo play, scoring and TV handoff.
Preserve existing room timing, privacy, retention and Firestore contracts.

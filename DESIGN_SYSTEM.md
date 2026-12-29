# Design system (Phase 0)

Source of truth: owner's supplied SAN DSA Studio HTML design. It is a prototype, not the runtime application. Reimplement its visible shell and states in Svelte, not the exported design tool runtime. Keep the source as a private reference. Preserve the eight navigation labels and layout rather than adopting generic judge or dashboard UI.

## Tokens extracted from reference

| Token | Dark | Light |
|---|---|---|
| Canvas | #17152b | #eceafa |
| Glass | rgba(255,255,255,.065) | rgba(255,255,255,.7) |
| Border | rgba(255,255,255,.11) | rgba(40,30,100,.12) |
| Text | #f1efff | #211d40 |
| Secondary text | #b3aed6 | #565080 |
| Accent | #a99bff | #5541c9 |
| On accent | #17152b | #ffffff |
| Success | #6fe0b8 | #0b6b4f |
| Warning | #ffc978 | #855100 |

22px glass padding, 26px card corners, 30px nav corners, 16px list corners, 44px minimum button height, pills for controls, 16px row gap, 20px shell padding. Full glass uses restrained 18px blur; balanced reduces blur and shadow; performance removes expensive effects; reduced motion honors OS preferences. 150–250ms transitions; avoid constantly animated surfaces.

Typography: Nunito Variable primary; Plus Jakarta Sans alternative; JetBrains Mono editor with optional Fira Code. Reference sizes: 28px main heading, 17px panel title, 14px code with configurable 1.85 line height. Bundle licensed font files and notices locally; do not rely on the reference's external font URLs. Verify full font coverage and licenses. Tabular figures for results, consistent weights and contrast.

## Views

- Dashboard: resume recent practice, real progress and revision queue; empty state before attempts.
- Problems: topic/category and kind filters; practice entries separate from judgeable problems.
- Code Reference (implemented as standalone reference/index.html): dedicated catalogue sidebar with search, topic/type filters, active entry, selectable variants, scrollable monospaced code display, copy and raw-file links. Uses the reference palette and responsive layout; system font fallbacks until local font bundles are added.
- Workspace: left problem/reference/hints panel, right CodeMirror editor plus results; draggable split; Run with custom input, Submit against approved cases only. Show original on demand, no forced scaffold. Real diagnostics and unknown states. No fake Accepted.
- Visualiser: main canvas/tree/graph with playback controls and timeline; side pseudocode and step explanation.
- Playground: free practice and interactive built-in algorithms, distinct from judged tasks.
- Notebook: revision list and Markdown/code editing, persisted locally.
- Analytics: computed from attempts, no invented streaks or mastery.
- Settings: appearance (dark/light/OLED), font, size, corners, effects, compiler, shortcuts, privacy/storage.

The desktop foundation will recreate the visual shell but label unfinished actions as unavailable; no simulated successful runs. Sign-in/select-profile and account switch are optional future features. Code Reference must remain accessible without signing in.

Keyboard focus ring, meaningful accessible names, screen-reader live results, scrollable split panes, high contrast, no color-only verdicts; test keyboard and 100%/125%/150% scaling. Reference viewport 1440×900; check smaller laptop windows too.

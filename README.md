# SAN DSA Studio

A Windows-first, local-first C++ DSA practice workspace built around the owner's own implementations, templates and revision workflow.

**Current milestone: owner's SAN DSA Command Deck integrated with the repository-backed code collection.** The desktop app and native judge are not implemented yet.

## Open SAN DSA Command Deck

The dedicated reference page contains 88 entries (91 original code/text blocks) organized into topics, practice problems, templates and notes. Source files live in [content/reference](content/reference), indexed by [catalogue.json](content/reference/catalogue.json). No Notion login, API, runtime import, external account or database is required for reference browsing.

Clone this repository, then from its root run:

```sh
python -m http.server 8000
```

Open http://localhost:8000/ (or http://localhost:8000/reference/) in your browser. The owner's Command Deck includes the rotating topic dashboard, progress and complexity panel, search by title/topic/code, selected reference variants, typing practice with local drafts and line comparison, revision tracking, copy, random recall and app/editor theme controls. The reference catalogue is fetched from committed source files; the UI and Latin font subsets are served locally without an external CDN. Use an HTTP server rather than opening HTML as a file. Browser-local progress, drafts and themes are stored on the current origin. Run/Stop are integration hooks for the future Tauri native execution engine; no native C++ execution is currently available, and text comparison is not judging. The reference files are intentionally public at the owner's direction; never put secrets or account-specific progress into this collection. Code is displayed unchanged, not guaranteed to compile as a standalone program.

## Proposed desktop stack

Tauri 2 / Rust, Svelte 5 / TypeScript / Vite, CodeMirror 6, SQLite, GCC or Clang (C++17 default; C++20/23 when supported), clangd, SVG/Canvas. Optional account features can be considered later; they are not required for the code reference page.

Read [ROADMAP.md](ROADMAP.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [SECURITY.md](SECURITY.md), [PERFORMANCE.md](PERFORMANCE.md) and [TESTING.md](TESTING.md).

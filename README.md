# SAN DSA Studio

A Windows-first, local-first C++ DSA practice workspace built around the owner's own implementations, templates and revision workflow.

**Current milestone: Command Deck + Tauri desktop foundation.** The native shell source, asset staging, pinned CLI and desktop handshake are implemented; Windows startup/build validation remains pending. Native judging/execution is not implemented.

## Open SAN DSA Command Deck

The dedicated reference page contains 88 entries (91 original code/text blocks) organized into topics, practice problems, templates and notes. Source files live in [content/reference](content/reference), indexed by [catalogue.json](content/reference/catalogue.json). No Notion login, API, runtime import, external account or database is required for reference browsing.

Clone this repository, then from its root run:

```sh
python -m http.server 8000
```

Open http://localhost:8000/ (or http://localhost:8000/reference/) in your browser. The owner's Command Deck includes the rotating topic dashboard, progress and complexity panel, search by title/topic/code, selected reference variants, typing practice with local drafts and line comparison, revision tracking, copy, random recall and app/editor theme controls. The reference catalogue is fetched from committed source files; the UI and Latin font subsets are served locally without an external CDN. Use an HTTP server rather than opening HTML as a file. Browser-local progress, drafts and themes are stored on the current origin. Run/Stop are integration hooks for the future Tauri native execution engine; no native C++ execution is currently available, and text comparison is not judging. The reference files are intentionally public at the owner's direction; never put secrets or account-specific progress into this collection. Code is displayed unchanged, not guaranteed to compile as a standalone program.

## Run the desktop foundation on Windows

Install Node.js 20+, stable Rust (MSVC toolchain), Microsoft C++ Build Tools with the Desktop development with C++ workload, and Microsoft Edge WebView2. See [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/). From the repo root:

```powershell
git pull origin main
npm ci
npm test
npm run desktop:dev
```

The Tauri development app opens the existing Command Deck. `npm run build:desktop` stages only the reference catalogue, code, local fonts and frontend into `dist/` with integrity verification. `npm run desktop:build` makes the release executable without an installer (once Windows prerequisites are installed). CLI 2.13.1 is locked in package-lock.json, Rust Tauri dependencies use major 2 and Cargo.lock is pending a successful Cargo resolution. No local profile data or secrets are staged. Native window calls the read-only `desktop_status` handshake; the runner is intentionally unavailable until Phase 2. The Run toolbar has been moved above Your code, with the existing keyboard shortcut and standards.

For browser preview without Rust, keep using the HTTP command above. Browser-local drafts/preferences and native WebView-local drafts/preferences reside in separate origins; migration is not implemented.

## Proposed desktop stack

Tauri 2 / Rust, Svelte 5 / TypeScript / Vite, CodeMirror 6, SQLite, GCC or Clang (C++17 default; C++20/23 when supported), clangd, SVG/Canvas. Optional account features can be considered later; they are not required for the code reference page.

Read [ROADMAP.md](ROADMAP.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [SECURITY.md](SECURITY.md), [PERFORMANCE.md](PERFORMANCE.md) and [TESTING.md](TESTING.md).

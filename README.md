# SAN DSA Studio

A Windows-first, local-first C++ DSA practice workspace built around the owner's own implementations, templates and revision workflow.

**Current milestone: Code Reference page and repository-backed code collection.** The desktop app and native judge are not implemented yet.

## Open Code Reference

The dedicated reference page contains 88 entries (91 original code/text blocks) organized into topics, practice problems, templates and notes. Source files live in [content/reference](content/reference), indexed by [catalogue.json](content/reference/catalogue.json). No Notion login, API, runtime import, external account or database is required for reference browsing.

Clone this repository, then from its root run:

```sh
python -m http.server 8000
```

Open http://localhost:8000/reference/ in your browser. Search titles/topics, filter by topic or type, switch between original variants, view raw code or copy the code. Use an HTTP server rather than opening the HTML as a file. No external frontend dependencies. The reference files are intentionally public at the owner's direction; never put secrets or account-specific progress into this collection. Code is displayed unchanged, not guaranteed to compile as a standalone program.

## Proposed desktop stack

Tauri 2 / Rust, Svelte 5 / TypeScript / Vite, CodeMirror 6, SQLite, GCC or Clang (C++17 default; C++20/23 when supported), clangd, SVG/Canvas. Optional account features can be considered later; they are not required for the code reference page.

Read [ROADMAP.md](ROADMAP.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [SECURITY.md](SECURITY.md), [PERFORMANCE.md](PERFORMANCE.md) and [TESTING.md](TESTING.md).

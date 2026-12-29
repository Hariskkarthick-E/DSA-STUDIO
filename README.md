# SAN DSA Studio

A Windows-first, local-first C++ DSA practice workspace built around the owner's own implementations, notes, templates and revision workflow. This is not a clone of an online judge.

**Project status: Phase 0 — architecture review.** No desktop application, cloud account, compiler integration or judging service has been implemented yet.

## Principles

- Keep imported original C++ and notes unchanged. Corrections and practice attempts are separate versions.
- Practice both complete stdin/stdout programs and function-based exercises with custom data structures.
- Work offline after setup; use optional online sign-in/sync for private account data and approved shared problems.
- Preserve the supplied glass-style design, eight views and rounded typography.
- Never publish private source material, account data, keys, or unapproved problems.

## Proposed stack

Tauri 2 / Rust, Svelte 5 / TypeScript / Vite, CodeMirror 6, SQLite, GCC or Clang (C++17 default; C++20/23 when supported), clangd, SVG/Canvas. Sanity stores only approved shared content; Supabase Auth/Postgres handles account-owned sync. Dependency versions will be resolved and locked with an actual build in the desktop foundation phase.

## Development

Use Windows x86-64 with WebView2, Visual Studio C++ build tools/Windows SDK (Rust MSVC target), Rust stable, a supported Node LTS and a separate GCC/Clang C++ toolchain. Verify exact prerequisites when setting up Phase 1. No install commands are needed for this documentation-only phase.

Read [ROADMAP.md](ROADMAP.md) first (phase gates), then [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [SECURITY.md](SECURITY.md), [PERFORMANCE.md](PERFORMANCE.md) and [TESTING.md](TESTING.md).

The public repository deliberately excludes the owner's Notion export, source catalogue, personal solutions and notes. Store these privately outside Git. Phase 1 starts only after Phase 0 approval.

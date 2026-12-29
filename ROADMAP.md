# Incremental roadmap

One phase at a time. Begin each phase with plan and affected files; finish with tests, actual results, limitations and explicit approval gate. No next phase starts automatically.

The original master plan starts with Phase 0; the later content/account brief prioritizes import, native engine, Sanity, accounts and UI wiring. Proposed combined order retains those dependencies:

| Phase | Scope | Exit gate |
|---|---|---|
| 0 (current) | Inspect inputs and environment; architecture, design, security and tests | Owner approves sequencing and architecture |
| 1 | Private import first: ID matching, original bytes, review report, side-by-side corrections, local fixtures/schema. Minimal Tauri/Svelte shell after import review | Import reconciliation and byte hashes verified; shell builds on Windows |
| 2 | C++ IDE: CodeMirror, compiler, process limits, program/function harnesses, local judge, clangd increment | Real compile and run, timeout, cancellation and representative adapter tests; no unapproved judge tests |
| 3 | Approved shared Sanity content; versioned offline SQLite cache | Draft/unapproved content stays unpublished; cache works offline |
| 4 | Supabase Auth and private account databases, RLS, credential handling, outbox/sync | Two-account read/write isolation and offline/reconnect tests |
| 5 | Wire all eight design screens to actual data; deterministic visualisers, notebook, analytics, shortcuts, theming | Smoke and e2e checks; no fixture totals or fake verdicts |
| 6 | Profile performance, Windows installer, accessibility, security review, backup and recovery | Test installer on actual Windows machine; report benchmarks and remaining constraints |

Sequence details can change only after review. Default C++17 because the later brief explicitly specifies it; C++20/23 selectable when verified. Initial problem set is the owner's imported collection—not a new set of generic questions. Missing fields remain missing. Created practice prompts and tests are drafts pending owner approval; shared publishing is explicit and optional.

For Phase 1, confirm private import destination, then validate export mappings and multi-code pages and retain all code variants; do not commit personal files. Phase 1 app shell can use synthetic data labeled development-only, with disabled runner. Stop before implementing Phase 2.

No cloud project provisioning, deployment, account registration, or secrets requested at Phase 0.

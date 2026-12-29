# Architecture (proposed, Phase 0)

## Boundaries and repository layout

```
src/                      Svelte frontend
  lib/design/             tokens, reusable primitives
  lib/editor/             CodeMirror adapters, tabs, drafts
  lib/domain/             typed view models and IPC client
  routes/                 dashboard, problems, workspace, visualiser,
                          playground, notebook, analytics, settings
src-tauri/
  src/commands/           narrow validated IPC endpoints
  src/compiler/           discovery, standards, compile
  src/execution/          bounded process lifecycle, Windows Job Objects
  src/judge/              per-case results and comparison
  src/harness/            typed structure adapters and generation
  src/storage/            account-scoped SQLite, migrations
  src/sync/               auth, outbox, shared-content cache
  src/trace/              versioned deterministic trace events
  capabilities/           least privilege permissions
  migrations/             local schema evolution
content/reference/        repository-backed reference catalogue and original code
reference/                Command Deck dashboard, reference and typing practice (implemented)
scripts/build-desktop.mjs  allowlisted, hash-verified desktop asset staging (implemented)
src-tauri/                Tauri window, capability and native execution commands
src-tauri/runner/         independently testable Rust C++ compiler/process engine
content/problems/         approved public judge fixtures (future)
tests/                    synthetic fixtures, integration/e2e checks
scripts/                  setup and import tooling (no private files)
```

The repository-backed reference collection, Command Deck and initial native Tauri shell source are implemented. Other desktop modules are planned. The first native shell directly hosts the owner's known HTML/CSS/JS to avoid changing the approved design; Svelte/TypeScript migration remains a later incremental step. Svelte owns view state; Rust owns filesystem, compiler/process, persistence and network boundaries. UI goes through typed invoke commands and execution events, not direct shell or DB access. Run jobs outside UI thread; one bounded job queue per active profile initially. Events carry job ID and sequence to ignore stale results.

## Content and practice model

The repository is the source of truth for the public reference collection. No Notion service, integration, account, import wizard or source links are needed. Each entry has a readable stable slug, title, topic, kind (problem/template/note), and ordered code blocks (path, language, SHA-256). Original code bytes live in separate source files; do not overwrite them when adding corrections or practice variants. Missing statements/tests stay missing; fragments and templates are not automatically judgeable.

The Command Deck fetches the repository catalogue and source files over local HTTP with bounded parallelism so title/topic/code search works immediately after loading. The original HTML layout, dashboard, rotation, revision tracking, syntax colours, copy, selected variants and typing practice are integrated; source text is escaped before syntax-coloured rendering. Browser localStorage retains revision flags, theme preferences and per-variant drafts. Native commands: desktop_status reports readiness and PATH compiler candidate; run_code validates requested source/stdin/standard and acquires a single-job lease, then uses Tauri spawn_blocking to invoke the runner; stop_run atomically requests cancellation. The frontend formats structured results, keeps run status across navigation and displays real stdout, stderr, stage, exit status and measured durations. Browser preview has no execution bridge. Text comparison is only recall feedback, not judging. Later port to Svelte and bundle the catalogue/files as read-only desktop resources for offline reference.

Practice flow: select own topic/entry → choose blank recall, starter, original-reference view, or resume own draft → edit full program or function → run custom input → inspect results against approved tests → save attempt → revision notebook. Do not force a Solution class or another platform's signatures. Original reference is reveal-on-demand. Independent educational visualisers do not depend on arbitrary source parsing.

SQLite local database: entries, code_versions, drafts, test_cases, runs, submissions, progress, notes, trace_sessions, preferences, outbox, schema_migrations. Foreign keys, unique source IDs, transactions and explicit schema versions. Reference content is bundled read-only separately from editable user state. Derived analytics from real attempts only.

## Compiler and judging

**Implemented Phase 2A:** standalone program adapter only. Compiler discovery searches for g++/clang++ in absolute PATH directories (toolchain version/standard support is verified by the actual compile attempt, not assumed). Tempfile owns a unique build directory. Compiler and executable use direct argv, separate stages, concurrent capped pipe drains and bounded cleanup. Unix process groups and Windows Job Objects manage descendants; Windows attaches immediately after spawn and fails if assignment is denied. No memory enforcement/sandbox or custom flag editor. Stop works through an atomic token checked during both stages. The function adapter, structured judging and clangd below remain planned.

Detect compiler via known executable paths/PATH, verify version and feature probe. Default C++17, optional 20/23 after capability checks. Pass argv directly, never shell strings; fixed allowlisted flags and application-managed working directories. Write source into isolated temporary job folder with safe filenames. Separate compile/run; bounded compile duration and diagnostics. Run executable with redirected stdin/out/err, drain stdout/stderr concurrently with byte caps, terminate process tree on deadline, cancel or quota. Clean after process handles close. Windows Job Object with kill-on-close and resource limits as supported; report unsupported measurements as unavailable, not zero. Run only user-owned code, not arbitrary remote submissions.

Two problem execution adapters:
- program: user's full main() and documented stdin/stdout; no synthesized scaffold.
- function: approved typed signature, generated harness, explicit fixture decoding and result formatting; avoid rewriting user code and never assume one pointer naming convention.

Typed fixtures support vectors, nested vectors/matrices, singly/doubly/circular lists, binary tree level-order nullable values, BST/N-ary trees, graph vertex/edge lists or matrices, directed/undirected and weighted forms. Use bounded input validation and explicit ownership registry (allocate nodes once and delete once, handle cycles). Serialize reachable outputs with visited set and traversal bounds. A fixture declares adapter/schema version and signature; expected result is separately reviewed. Support exact/token/whitespace-configured, numeric epsilon, unordered multiset, nested comparisons, multiple valid answers and independently reviewed validators. No comparing against the user's own solution as the sole oracle. Generated test cases stay draft until approved.

Judge outcomes: accepted, wrong answer, compile error, runtime error, timeout, output limit, cancelled; memory limit only if enforceable. Separate compiler error, runner infrastructure failure, and user verdict. Runtime measured locally, not asymptotic complexity or universal ranking.

## Visualisation

Versioned trace envelope with algorithm ID, input, initial state and event sequence (compare, visit, swap, edge relax, push/pop, table update, message). Pure reducer + checkpoints enables step forward/back, timeline, replay, speed, pseudocode highlight. Built-in traces are deterministic; user-written programs need explicit instrumentation. Canvas for large graphs, SVG for smaller trees and accessible views.

## Optional future shared content and account sync

Sanity: topic + problem with approval state, slug, statement, difficulty, starter, tests/hints and version. Public reads only approved published records; publishing performed in trusted admin tooling, never via desktop write token. Cache content versions for offline replay. Supabase: Auth email/Google, Postgres ownership tables solutions/submissions/progress/notes with RLS on all operations. Account first sign-in online; per-account storage and Windows credential-store tokens; offline usage after authorization with explicit local profile. Reference files are public by owner approval; do not migrate private drafts or account data to a different account. Sync via idempotent UUIDs and version checks/outbox; show conflicts for user review instead of silently discarding edits. Switching profile closes DB, cancels jobs, clears UI, swaps tokens and opens only matching DB. No service-role key in desktop.

## Proposed IPC contract

`compiler_status`, `configure_compiler`, `list_entries`, `read_entry`, `save_draft`, `start_run`, `cancel_run`, `list_runs`, `activate_profile`, `sync_status`; each authenticates active profile, validates shapes, limits size and uses structured errors. No unrestricted path/command argument. Reference resource paths are validated and confined to bundled content.

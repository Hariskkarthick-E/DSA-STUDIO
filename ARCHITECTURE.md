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
  src/import/             private Notion ingestion
  src/storage/            account-scoped SQLite, migrations
  src/sync/               auth, outbox, shared-content cache
  src/trace/              versioned deterministic trace events
  capabilities/           least privilege permissions
  migrations/             local schema evolution
content/                  approved public problem fixtures only
tests/                    synthetic fixtures, integration/e2e checks
scripts/                  setup and import tooling (no private files)
```

These directories are planned, not implemented. Svelte owns view state; Rust owns filesystem, compiler/process, persistence and network boundaries. UI goes through typed invoke commands and execution events, not direct shell or DB access. Run jobs outside UI thread; one bounded job queue per active profile initially. Events carry job ID and sequence to ignore stale results.

## Content and practice model

The user's catalogue IDs are the identity keys, not filenames or normalized titles. Import Markdown by matching its trailing 32-character ID; retain raw Markdown bytes and raw code blocks with hashes and offsets, notes and metadata, including language, category, read/favorite flags where supplied. Handle multiple sections in one page by stable derived child IDs; keep the parent and source reference private. Parse fences without normalizing line endings, code whitespace or spelling. Store all variants separately. Preserve original `solution_cpp` exactly; never overwrite it with suggested corrections.

Proposed import fields: source_id, record_id, parent_id, raw_markdown, title, topic, kind (problem/template/note), private_source_url, solution_cpp (nullable), code_blocks, notes, statement, difficulty, starter_code, tests, content_status, source_hash. Missing fields remain null (no tests = empty list). Ambiguity remains pending manual review; no automatic claim that a code fence is a runnable problem. Idempotent import by source ID/hash; a changed source creates a reviewed revision. Original, correction (with reason), and practice draft are separate records. Templates and notes never receive verdicts.

Practice flow: select own topic/entry → choose blank recall, starter, original-reference view, or resume own draft → edit full program or function → run custom input → inspect results against approved tests → save attempt → revision notebook. Do not force a Solution class or another platform's signatures. Original reference is reveal-on-demand. Independent educational visualisers do not depend on arbitrary source parsing.

SQLite per-user database: sources, entries, code_versions, drafts, test_cases, runs, submissions, progress, notes, trace_sessions, preferences, outbox, schema_migrations. Foreign keys, unique source IDs, transactions and explicit schema versions. Separate shared content cache; never store private data in it. Derived analytics from real attempts only.

## Compiler and judging

Detect compiler via known executable paths/PATH, verify version and feature probe. Default C++17, optional 20/23 after capability checks. Pass argv directly, never shell strings; fixed allowlisted flags and application-managed working directories. Write source into isolated temporary job folder with safe filenames. Separate compile/run; bounded compile duration and diagnostics. Run executable with redirected stdin/out/err, drain stdout/stderr concurrently with byte caps, terminate process tree on deadline, cancel or quota. Clean after process handles close. Windows Job Object with kill-on-close and resource limits as supported; report unsupported measurements as unavailable, not zero. Run only user-owned code, not arbitrary remote submissions.

Two problem execution adapters:
- program: user's full main() and documented stdin/stdout; no synthesized scaffold.
- function: approved typed signature, generated harness, explicit fixture decoding and result formatting; avoid rewriting user code and never assume one pointer naming convention.

Typed fixtures support vectors, nested vectors/matrices, singly/doubly/circular lists, binary tree level-order nullable values, BST/N-ary trees, graph vertex/edge lists or matrices, directed/undirected and weighted forms. Use bounded input validation and explicit ownership registry (allocate nodes once and delete once, handle cycles). Serialize reachable outputs with visited set and traversal bounds. A fixture declares adapter/schema version and signature; expected result is separately reviewed. Support exact/token/whitespace-configured, numeric epsilon, unordered multiset, nested comparisons, multiple valid answers and independently reviewed validators. No comparing against the user's own solution as the sole oracle. Generated test cases stay draft until approved.

Judge outcomes: accepted, wrong answer, compile error, runtime error, timeout, output limit, cancelled; memory limit only if enforceable. Separate compiler error, runner infrastructure failure, and user verdict. Runtime measured locally, not asymptotic complexity or universal ranking.

## Visualisation

Versioned trace envelope with algorithm ID, input, initial state and event sequence (compare, visit, swap, edge relax, push/pop, table update, message). Pure reducer + checkpoints enables step forward/back, timeline, replay, speed, pseudocode highlight. Built-in traces are deterministic; user-written programs need explicit instrumentation. Canvas for large graphs, SVG for smaller trees and accessible views.

## Optional shared content and account sync

Sanity: topic + problem with approval state, slug, statement, difficulty, starter, tests/hints and version. Public reads only approved published records; publishing performed in trusted admin tooling, never via desktop write token. Cache content versions for offline replay. Supabase: Auth email/Google, Postgres ownership tables solutions/submissions/progress/notes with RLS on all operations. Account first sign-in online; per-account storage and Windows credential-store tokens; offline usage after authorization with explicit local profile. Never migrate personal import to a different account by default. Sync via idempotent UUIDs and version checks/outbox; show conflicts for user review instead of silently discarding edits. Switching profile closes DB, cancels jobs, clears UI, swaps tokens and opens only matching DB. No service-role key in desktop.

## Proposed IPC contract

`compiler_status`, `configure_compiler`, `list_entries`, `read_entry`, `save_draft`, `start_run`, `cancel_run`, `list_runs`, `import_preview`, `confirm_import`, `activate_profile`, `sync_status`; each authenticates active profile, validates shapes, limits size and uses structured errors. No unrestricted path/command argument. Files selected via controlled picker and approved import roots.

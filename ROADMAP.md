# Incremental roadmap

Owner direction: skip Notion integration and import/security workflows for the source collection. Commit the original reference code to this public GitHub repository and provide a separate Code Reference page. No Notion account or API dependency.

| Phase | Scope | Status |
|---|---|---|
| 0 | Architecture, design, environment checks | Complete |
| 1A | Repository-backed original code catalogue and owner's Command Deck redesign (dashboard, reference and typing practice) | Implemented |
| 1B | Tauri desktop shell hosting current Command Deck, asset staging, IPC handshake; validate native Windows startup, then incremental Svelte migration | Foundation implemented; owner confirmed working |
| 2A | Native compiler discovery and local program execution, Run/Stop, timeout, stderr/stdout/input, process-tree management | Implemented; standalone Linux tests and Windows type check pass, desktop runtime validation pending |
| 2B | CodeMirror 6, local completion and per-variant stdin/stdout test cases | Implemented, pending Windows interaction tests |
| 2C | clangd, configurable toolchain and structured function/DSA harnesses | Planned |
| 3 | Optional approved shared problem catalogue and offline cache | Pending owner review |
| 4 | Optional accounts and private progress sync | Pending owner review |
| 5 | Connect all screens, deterministic visualisers, notebook, analytics, shortcuts | Planned |
| 6 | Performance profiling, Windows installer, accessibility, backup/recovery | Planned |

Do not force account registration to access the reference collection. User-created solutions, private progress and secrets are not part of the public reference code. Keep corrections/attempts separate from original code. Default C++17; allow C++20/23 after verification. Generated judging cases need independent validation and approval.

Each phase: explain scope, implement, run available tests, report real results and limitations, stop for owner review.

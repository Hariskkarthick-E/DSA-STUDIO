# Test strategy

## Phase 0 observations

Repository access confirmed writable; existing main branch contained an initial README. Supplied catalogue/export reconciliation was performed read-only by exact page ID; all catalogue IDs had a matching Markdown page. No private data is being committed. A synthetic two-integer-addition program compiled and ran via available GCC under -std=c++17, -std=c++20 and -std=c++23. All three produced expected output 7. No Rust, Tauri, account, application or Windows tests ran. No app exists yet.

## Phase gates

1. Import: synthetic ZIP fixture with unicode filenames, duplicate ID, invalid path, multiple C++ fences, missing page, CRLF, empty notes and code, multi-problem collection. Reject unsafe paths/oversize; verify hashes and exact original bytes; repeat import without duplicating data. Compare all user entries privately; list unresolved fields. Originals vs corrections immutable and distinct.
2. Compiler/process: compiler absent and invalid version, success, syntax errors, nonzero exit, timeout, cancellation including child processes, concurrent stdout/stderr flood, stdin EOF, cleanup, Unicode paths and spaces; Windows-specific Job Object test. Judge fixtures: empty input, duplicates, boundary values, matrix, cyclic/circular lists, nullable/deep trees, disconnected/directed/weighted graphs, comparator edge cases. Run original code only with authorization and reviewed tests.
3. Shared content: approved-only publishing, version change, offline cache, stale cache and reconnect. Never publish private records.
4. Accounts: RLS tests as A and B with cross-user select/insert/update/delete, FK ownership, sign-out/profile switch while a job runs, offline save/reconnect, conflict, backup and restore. Use test accounts and no real credentials in fixtures.
5. UI: component tests for theme, empty/loaded/error states, navigation, editor and keyboard; smoke tests for traces step/reverse/replay; resume drafts and verify displayed run results derive from actual data. Accessibility and layout at laptop sizes.
6. Windows release: installer, clean-machine first-run, compiler setup, offline practice, update/rollback/storage recovery, performance measurements documented in PERFORMANCE.md.

Generated problem tests are labeled generated and unapproved until user review; do not establish correctness merely by matching private solution output. Use independently calculated expected values and/or reviewed reference implementations. Test commands and real results added as code lands; do not mark future gates passed.

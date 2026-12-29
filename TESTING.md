# Testing strategy

## Code Reference milestone

- Source collection: 88 entries, 91 non-empty fenced blocks (89 classified C++, 2 text). One empty placeholder excluded. The original code block bytes were preserved; titles/topics/types were retained but external source links and raw exports were not included.
- `python tests/reference_integrity.py`: verified each listed file exists, is non-empty UTF-8, matches its recorded SHA-256 digest, and has a unique identity and path; all source files are catalogued. Passed for 88 entries and 91 files.
- `node --check reference/app.js`: passed.
- Chromium end-to-end test could not launch because the installed wrapper has no browser binary. No browser-rendering pass is claimed.
- These are references, not 88 validated judging problems; source snippets may require setup or completion.

## Earlier Phase 0 observations

Standalone GCC smoke program passed under C++17, C++20 and C++23 in Linux. No desktop application or Windows testing performed.

## Future gates

- Desktop shell: build on supported target; integrate reference content offline, test navigation, theme, search, variant selection, clipboard, raw view and small-window layouts.
- Compiler/process: missing compiler, syntax errors, success, nonzero exit, timeout, cancellation and child-process termination, bounded output, stdin EOF, cleanup, Unicode paths; Windows Job Object tests.
- Judge: empty inputs, duplicate/boundary cases, matrix, circular linked list, nullable/deep tree and graph fixtures; independent expected results and comparator checks. Mark generated tests unapproved until reviewed.
- Optional cloud: versioning and offline caching, two-account RLS tests for select/insert/update/delete, profile isolation, sync conflicts, sign-out and backup/recovery.
- Release: real Windows installer, accessibility, offline practice, measured startup/memory/CPU, recovery. Never fabricate measurements.

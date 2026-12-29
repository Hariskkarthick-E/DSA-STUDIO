# Testing strategy

## Desktop foundation milestone

- `npm ci` uses the pinned Tauri CLI 2.13.1 lockfile. The CLI was installed and its version verified in the available Linux environment.
- `npm test`: 6 tests passed, including 3 previous catalogue checks and 3 desktop foundation checks (toolbar placement, configuration/handshake source contract, asset staging and all 91 SHA-256 hashes).
- `npm run build:desktop`: passed; packaged 88 entries and 91 sources, no repository metadata or private profile data. JavaScript syntax checks passed.
- Tauri configuration was validated against the installed CLI 2.13.1 JSON schema.
- Actual `tauri build --no-bundle` stopped at Cargo metadata because Cargo is missing. `tauri info` reported missing Rust/Cargo and Linux WebKitGTK 4.1/rsvg2. Therefore the native executable, Rust unit test, webview startup and IPC roundtrip have not been validated. Windows user should run `npm run desktop:dev`, verify the native Command Deck, the toolbar and browser-vs-native output. No real compiler/judge is available yet.
- Browser rendering remains unverified; the tests are source, data, packaging and HTTP smoke checks rather than end-to-end UI interaction tests.

## Command Deck and Code Reference milestone

- Source collection: 88 entries, 91 non-empty fenced blocks (89 classified C++, 2 text). One empty placeholder excluded. The original code block bytes were preserved; titles/topics/types were retained but external source links and raw exports were not included.
- `python tests/reference_integrity.py`: verified each listed file exists, is non-empty UTF-8, matches its recorded SHA-256 digest, and has a unique identity and path; all source files are catalogued. Passed for 88 entries and 91 files.
- `node --check reference/app.js` and `node --check reference/catalogue.js`: passed.
- `node --test tests/command_deck.test.mjs`: 3 passed (88 entries, all 91 SHA-256 hashes, path traversal rejection, missing-source errors).
- Local HTTP smoke: root reference page, full catalogue, stylesheet, modules and both local font resources fetched successfully. The uploaded redesign's embedded code hashes exactly match the 91 committed source files; no reference files were changed.
- Chromium binary is missing in the execution environment. No visual/browser interaction pass is claimed for the redesign; native C++ engine is not connected.
- These are references, not 88 validated judging problems; source snippets may require setup or completion.

## Earlier Phase 0 observations

Standalone GCC smoke program passed under C++17, C++20 and C++23 in Linux. No desktop application or Windows testing performed.

## Future gates

- Desktop shell: build on supported target; integrate reference content offline, test navigation, theme, search, variant selection, clipboard, raw view and small-window layouts.
- Compiler/process: missing compiler, syntax errors, success, nonzero exit, timeout, cancellation and child-process termination, bounded output, stdin EOF, cleanup, Unicode paths; Windows Job Object tests.
- Judge: empty inputs, duplicate/boundary cases, matrix, circular linked list, nullable/deep tree and graph fixtures; independent expected results and comparator checks. Mark generated tests unapproved until reviewed.
- Optional cloud: versioning and offline caching, two-account RLS tests for select/insert/update/delete, profile isolation, sync conflicts, sign-out and backup/recovery.
- Release: real Windows installer, accessibility, offline practice, measured startup/memory/CPU, recovery. Never fabricate measurements.

# SAN DSA Studio

A Windows-first, local-first C++ DSA practice workspace built around the owner's own implementations, templates and revision workflow.

**Phase 2C.** CodeMirror 6, personal stdout test cases, compiler-backed syntax diagnostics and workspace preferences are integrated. Windows validation of the new Phase 2C controls is pending.

In Practise typing, use Ctrl+Space for suggestions, Ctrl+F for search and Ctrl+Enter to run. Open My test cases and add a case from Input. Edit its input and expected stdout, then use Run tests. Cases persist in local storage per reference variant. Each case recompiles the same draft using the selected standard. Comparison preserves spaces and blank lines except one final newline, normalizing CRLF. Stop ends the batch. Check my code remains a separate reference comparison. Only run trusted code.


## Open SAN DSA Command Deck

The dedicated reference page contains 88 entries (91 original code/text blocks) organized into topics, practice problems, templates and notes. Source files live in [content/reference](content/reference), indexed by [catalogue.json](content/reference/catalogue.json). No Notion login, API, runtime import, external account or database is required for reference browsing.

Clone this repository, then from its root run:

```sh
npm ci
npm run build:desktop
python -m http.server 8000 --directory dist
```

Open http://localhost:8000/ (or http://localhost:8000/reference/) in your browser. The owner's Command Deck includes the rotating topic dashboard, progress and complexity panel, search by title/topic/code, selected reference variants, typing practice with local drafts and line comparison, revision tracking, copy, random recall and app/editor theme controls. The reference catalogue is fetched from committed source files; the UI and Latin font subsets are served locally without an external CDN. Use an HTTP server rather than opening HTML as a file. Browser-local progress, drafts and themes are stored on the current origin. Run/Stop use the native engine in the desktop app; browser preview still cannot execute C++. Text comparison is recall feedback, not judging. The reference files are intentionally public at the owner's direction; never put secrets or account-specific progress into this collection. Code is displayed unchanged, not guaranteed to compile as a standalone program.

## Run the desktop foundation on Windows

Install Node.js 20+, stable Rust (MSVC toolchain), Microsoft C++ Build Tools with the Desktop development with C++ workload, and Microsoft Edge WebView2. See [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/). From the repo root:

```powershell
git pull origin main
npm ci
npm test
npm run desktop:dev
```

The Tauri development app opens the existing Command Deck. `npm run build:desktop` stages only the reference catalogue, code, local fonts and frontend into `dist/` with integrity verification. `npm run desktop:build` makes the release executable without an installer (once Windows prerequisites are installed). CLI 2.13.1 is locked in package-lock.json, Rust Tauri dependencies use major 2 and Cargo.lock is pending a successful Cargo resolution. No local profile data or secrets are staged. Native window calls `desktop_status`, `run_code`, `stop_run` `check_syntax` and `editor_assist`. The standalone runner has its own committed Cargo.lock; the desktop lock is resolved by Cargo during native build. The Run toolbar has been moved above Your code, with the existing keyboard shortcut and standards.

For browser preview without Rust, keep using the HTTP command above. Browser-local drafts/preferences and native WebView-local drafts/preferences reside in separate origins; migration is not implemented.

## Run your own C++ programs

Check in a fresh PowerShell terminal: `g++ --version` or `clang++ --version`. The runner discovers these compiler executables in absolute PATH directories. If unavailable, install the [MSYS2 UCRT64 GCC package](https://packages.msys2.org/packages/mingw-w64-ucrt-x86_64-gcc?repo=ucrt64) using `pacman -S mingw-w64-ucrt-x86_64-gcc` in the MSYS2 UCRT64 terminal, and add the installed UCRT64 bin directory (default `C:\msys64\ucrt64\bin`) to Windows PATH; reopen PowerShell and restart the desktop app.

Select a reference, enter **Practise typing**, type a complete C++ program with main(), choose C++17/20/23 and click Run (Ctrl+Enter). Supply stdin in Input. Output displays compiler diagnostics, stdout/stderr, exit code and compile/run durations. Stop cancels the active job. Successful execution is **Completed**, not Accepted. The compiler may reject a standard it does not support.

Current limits: 256 KiB source, 128 KiB stdin, 256 KiB combined stdout/stderr per stage, 30-second compile timeout and configurable 1–15-second execution timeout (default 5 seconds). One execution job at a time, plus at most one separate syntax-check job. Trusted, user-owned code only: this is **not a security sandbox**, has no memory or filesystem/network isolation, and Windows job assignment has a short post-spawn race. No code is executed on import or selection.

Run tests: `npm test` (UI/data packaging) and `npm run test:runner` (requires Rust and g++ or clang++). For a first Windows smoke check, type a program that reads two integers and prints their sum, enter `3 4`, and Run. Expected stdout is `7`. Then try a small malformed program and a simple nonterminating loop to verify diagnostics, Stop and timeout. No personal reference file is modified.

## Workspace settings and syntax checking

In Practise typing, **Check syntax** invokes the selected local GCC or Clang compiler with `-fsyntax-only`. It does not link or execute the draft, and allows snippets without a main function. Compiler warnings and errors appear in the diagnostics panel and on the relevant editor lines; errors in included headers may appear only in the panel. Enable **Check syntax while typing** to check after a 1.2-second pause. Checks have an eight-second time limit and the same bounded output as the runner. Live diagnostics default to off so recall practice remains distraction-free. This is compiler-based diagnostics, not a clangd language server.

**Workspace settings** remember the compiler preference (Auto, GCC or Clang), C++ standard, execution limit, font size, line spacing and reference/editor split on this device. Focus editor expands the typing panel, with output visible there too; exit via its button or Escape. Compiler selection applies to syntax checks, single runs and test cases. An unavailable selected compiler produces an explicit diagnostic; it is never silently replaced. Browser preview supports editor preferences but not compiler checks.  
## Optional clangd editor assistance

Install clangd on your PATH and check `clangd --version` in a new terminal. Restart the desktop app. In Practise typing, enable the **clangd** checkbox for semantic completion and signature hints. This preference starts off for recall practice. Ctrl+Space requests completion and Ctrl+Shift+Space shows the signature inside a call. Hints also appear while typing arguments.

**Format** or Shift+Alt+F formats the current draft using clangd. Undo with Ctrl+Z. The original reference stays unchanged. Formatting is independent of the suggestions checkbox. Without clangd, basic suggestions and the existing compiler commands remain available.

The local clangd session uses the selected C++ standard and its own header search paths. GCC-specific headers may need additional local setup. The compiler selector still controls Run and Check syntax. To run the real clangd integration test, use `cargo test --manifest-path src-tauri/runner/Cargo.toml --locked -- --include-ignored` with clangd and a C++ compiler on PATH.

## Proposed desktop stack

Tauri 2 / Rust, Svelte 5 / TypeScript / Vite, CodeMirror 6, SQLite, GCC or Clang (C++17 default; C++20/23 when supported), clangd, SVG/Canvas. Optional account features can be considered later; they are not required for the code reference page.

Read [ROADMAP.md](ROADMAP.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [SECURITY.md](SECURITY.md), [PERFORMANCE.md](PERFORMANCE.md) and [TESTING.md](TESTING.md).


## Personal judge

In the desktop app open **All problems → Judge ready**, select an entry and choose **Practise typing**. All 78 problems and 7 templates have built-in cases, 295 in total. The three notes are outside the judge. Expand the case panel above the editor to see each input and expected output. Quoted examples show trailing spaces and escaped line breaks.

- **Judge method** covers 56 entries. Type the saved function or class and helpers without the demo main or local project headers. A temporary wrapper supplies input and prints the result. Diagnostics identify draft.cpp and judge.cpp separately. Alternate versions use the same case format as version 1.
- **Judge program** covers 29 entries. Type the complete program including main and headers. The judge sends the draft unchanged to the compiler. Some original programs use bits/stdc++.h and require a compatible toolchain.
- **Run** continues to execute standalone programs with your input.

[Browse every test case](TEST_CASES.md) or run `node scripts/test-catalogue.mjs` to regenerate the guide. **Edit a copy** saves an editable case under **My test cases** for this draft and version. Choose **Judge my cases** to run just your personal cases with the method wrapper. **Run as full program** expects a standalone draft. For a full-program exercise use **Run tests**. The toolbar judge includes your custom cases only when you select **Include My test cases**.

Some saved snippets are incomplete or contain mistakes. **Copy reference draft** preserves those examples, and the panel describes the expected interface or a known issue. Some exercises require adding input or output, choosing one of two implementations, or completing a helper. The two menu templates exercise numberdigits. Tree Terminologies exercises totalnodes and validbst. All cases are examples, not a proof of correctness.

[Open the Phase 3C testing guide](JUDGE_EXAMPLES.md) for 13 linked-list, tree and graph entries with 46 cases and paste-ready code. Regenerate it with `node scripts/judge-examples.mjs`. In the case panel, **Copy test code** copies your saved implementation with demo mains and local sort headers omitted for method exercises. Paste into an empty draft. **Judge case** tests just that example. **Copy input** and **Copy expected** preserve whitespace. The toolbar judge runs all cases. Your draft stays untouched until you paste.

Use zero-based graph vertices. The wrapper supplies Graph for graph method exercises. Both topological sort exercises accept any valid vertex order on a DAG. Boundary traversal uses level-order values and N for missing children. The two linked-list input entries have distinct formats, so check the method or program label.

Phase 3B added selection, insertion and merge sort, obstacle grids, subsets with and without duplicates, permutations, maze paths, and full programs for prefix sums, deque windows, palindrome checks, numbers and strings. The backtracking wrappers sort result rows or paths before comparison. Duplicate rows remain visible. Use the displayed order for custom expected outputs.

Add extra cases under **My test cases**, then select **Include My test cases** in the judge panel. Spaces matter. The comparison normalizes Windows line endings and ignores one final newline. Each case recompiles. Stop ends the batch. Accepted means all selected cases passed. Use only trusted drafts.

To exercise the stored sources with g++ in PowerShell, run `$env:TEST_JUDGE = "1"` then `npm test`. The suite uses temporary method copies, test-only fixtures and small adaptations where stored snippets are incomplete or incorrect. No fixture is bundled with the app. Three known mismatches are checked explicitly. Tribonacci returns 3 and 17 for inputs 3 and 5 instead of 2 and 7. Decimal-to-binary prints nothing for zero. The app leaves the original references untouched.

## Practice history and revision

Open **History** for submissions, topic progress and upcoming reviews. Select a title to reopen its current draft and version. **View submitted code** shows a read-only snapshot when available. Runs, individual cases and custom tests are recorded separately. Only a full toolbar judge updates the review queue. A failed solution is due immediately. Consecutive passes schedule reviews 1, 3, 7, 14 and then 30 days from the attempt. Cancellations, compiler setup failures and runner infrastructure errors do not update the schedule. The topic counts cover problems with a passing latest full judge on at least one version. Manual Revised marks remain independent.

Tracking starts with this update. History is local to the current browser or desktop profile and keeps the newest 500 attempts, including up to 400,000 UTF-16 code units of submitted source, prioritizing recent snapshots. Progress and review dates are computed from those retained attempts. Test input and output are not stored in history. **Clear history** removes these records after confirmation without removing drafts, personal test cases or manual Revised marks. Avoid putting secrets in your practice code.

## Daily practice and topic recommendations

Open **History** to set a daily goal of 1–20 distinct problems (default 2). The goal is stored on this device. Practice counts once per problem per local calendar day across all its versions. Runs, individual cases, personal tests and full judges count, including wrong answers and code errors. Cancellations, unavailable compilers, infrastructure failures, templates and notes are excluded. A streak requires one active problem each day regardless of goal size. Yesterday's streak stays current while today is still open.

Choose a date in the 91-day heatmap to reopen the problems practised that day. Topics to revisit uses the latest full judge per problem across versions in the last 30 local calendar days, sorted by the fraction of attempted problems still failing, then the number failing. Expand a topic to retry those drafts. These figures use the newest 500 saved attempts, so older activity may disappear as that limit is reached. Clearing history resets these statistics and retains your daily goal.

## Phase 5A · Reference dry runs

In the desktop app choose **Problems → Dry runs**. Select Kadane, GCD, Insertion Sort, Selection Sort, Quick Sort or Next greatest Temperature, then **Dry run → Trace C++**. You can also open Dry run from the practice editor. A supported compiler on PATH is required. The browser preview cannot compile traces.

Use 1–20 integers in the range −1,000,000 to 1,000,000 separated by spaces or commas. Do not prefix the size. For GCD use two nonnegative integers. For Kadane try `-2 -3 4 -1 -2 1 5 -3` (7) or `2 3 4 5 2 5 7 3 4` (35). The reference allows an empty subarray, so all-negative inputs yield zero.

Trace C++ compiles a temporary copy of your saved reference with input handling and selected state snapshots. It uses the existing local runner and workspace compiler settings. This is a reference walkthrough, not a debugger for arbitrary drafts. The recorded steps highlight selected source lines. Play, pause, step backward or forward, drag the timeline, or change playback speed without recompiling. Trace sessions do not affect drafts, judging, history or streaks.

The probes are pinned to the corresponding reference hashes. Update line mappings and hashes together when changing these references. With g++ available, set `$env:TEST_TRACE = "1"` in PowerShell and run `npm test` to exercise all C++ trace methods.

### Phase 5B — Linked lists, binary trees and graphs

Open **Problems → Dry runs**, select a reference and choose **Dry run → Trace C++**. The filled node marks the current step. A green outline marks a node visited in the current traversal. Use **Back** to inspect the state before a pointer assignment or visit.

| Reference | Example input | What to check |
| --- | --- | --- |
| Linked list input 2 | `10 20 30 40` | Watch the old tail link to the new node before tail advances. Head stays at index 0. |
| DFS in/post/pre order traversal | `4 2 6 1 3 5 7` | Inorder gives 1 2 3 4 5 6 7, sum 28 and count 7. Try `4 N 6 5` for a missing left child. |
| Graph traversal DFS & BFS | `6 5 0 1 0 2 1 3 2 4 3 4` | DFS gives 0 1 3 4 2 5 and BFS gives 0 1 2 3 4 5. Vertex 5 is isolated. Dots mark queued vertices. |

Lists accept 1–12 values. Trees accept 1–15 nodes in level order with N for missing children. List and tree values range from −9999 to 9999. For graphs enter the vertex count, edge count and undirected endpoint pairs in insertion order. Use 1–12 vertices numbered from zero and up to 24 edges without loops or repeated pairs. The reference runs DFS then BFS for each component.

### Phase 5C — Recursion and backtracking

Choose **Problems → Dry runs**, select one of the examples below and click **Dry run → Trace C++**. The newest call appears at the top. A return removes that frame and highlights the returning line. Use **Back** to reopen the frame and **Next** to see what the caller receives.

| Reference | Try | Watch for |
| --- | --- | --- |
| Stair Case Problem Intro | `5` | The basic recursive function returns 5 + 3 = 8 ways. |
| Print All Subsets | `1 2 3` | Each pop removes the last choice before exploring the exclusion branch. The eighth subset is empty. |
| Permutations of Elements | `1 2 3` | Each swap is undone after the child returns. Six answers are saved and the input order is restored. |

Staircase accepts 1–9 steps. Subsets accept 1–6 integers and permutations accept 1–4, each between −9999 and 9999, without a size prefix. These limits keep playback manageable. Both backtracking functions return void and save answers by reference. Equal inputs can produce repeated answers. The saved files and editor drafts stay unchanged.

### Phase 5D — Dynamic programming

Open **Problems → Dry runs → Dry run** for either reference. Select a **Method**, enter input and press **Trace C++**. Changing methods clears the recording and keeps your input so you can compare the same example.

- **Staircase → Memoization** accepts 1–9 steps. Try `5` and watch `stairmemo(3)` return a cached 3. The final answer is 8 with one cache hit. Base cases return directly. Switch to **Basic recursion** to see which calls repeat.
- **Pattern II - Unique Path** accepts rows and columns from 1 to 8. Try `3 4`. The **2D table** ends with 10 paths and outlines the two cells used for each addition. The **Rolling array** overwrites one row. The action line shows the old value from above before adding the left neighbor. Both methods finish with the row `1 3 6 10`.

The two Unique Path methods share a signature, so each temporary trace compiles only the selected definition. Staircase tabulation is excluded because the saved code reads `ways[n]` after resizing to n. Saved references remain unchanged.

### Phase 6 — Practice from memory

Open **Practice** in the header, choose **Untimed** or 10, 20, 30 or 45 minutes, then select a judge-ready problem. Selecting a problem starts a new clock and restores its separate practice draft. **Choose another problem** ends the session. Your ordinary typing draft stays separate.

1. Read the required program or method and its input format. Expand **Test cases** to inspect examples. For methods, omit main(). Use **Run** for standalone programs.
2. Request up to three hints. They draw on a small test case, tools or control flow in your saved code, and a short reference clue.
3. In the desktop app, use **Verify solution** to run the full judge. A successful submission freezes the clock at submission time, excluding compilation and judging. Passing one case or a custom test does not finish the challenge. You can keep working after time expires.
4. **End & show reference** stops the clock and opens the reference next to your code. The judge remains available for review. History records submissions using the existing judge rules.

Verification checks the available cases. It does not require matching the reference text or prove correctness on every possible input.

### Phase 7 — Mock interview

Choose **Mock interview** in the desktop app. Pick Mixed, Easy, Medium or Hard, then choose 1–5 rounds and 10, 20, 30 or 45 minutes per round. Difficulty is an estimate based on implementation complexity. The app samples distinct judge-ready entries from your collection.

- Each round opens a separate blank draft without the reference or hints. **Verify solution** runs the built-in suite. Passing it before the deadline earns one point. Submission time determines eligibility, even when judging finishes later. Runs, single cases and custom tests do not score.
- Retry until the deadline, skip a round or end early. Leaving the editor does not pause time. Reopen **Mock interview** to resume. The next round starts when you advance.
- The report shows solved count, time used, full submissions, best case counts and topics to revisit. Expand a row for the accepted submission or latest draft. The latest interview is stored locally. Starting another replaces it after confirmation and leaves judge history intact.

### Phase 8 — Analytics

Open **Analytics** in the header. Select 7, 30 or 90 local calendar days to change the submission totals and trend. Rows cover 1, 5 or 10 days respectively. Each bar shows full-suite accuracy. The final column shows median solve time in minutes and seconds. A dash means no qualifying times.

- **Accuracy** includes retries and failed compilations. Single cases, custom runs, cancellations and setup failures are excluded.
- **Solve time** runs from opening a fresh Practice draft or starting a mock round to submitting the passing solution. It includes breaks and earlier retries. Existing history, resumed Practice drafts and submissions after revealing a reference have no time estimate.
- **Topic mastery** uses the latest graded full suite for each problem across saved history. Expand a topic to open a retry or an untried problem in untimed Practice.
- **Today’s targets** prioritize retries, then due reviews, then new work from topics with more misses. Analytics counts distinct problems passed today. History shares the goal size and counts problems attempted.

All metrics use the local history of up to 500 attempts. Clearing History clears the dashboard data.

### Phase 9 — My problems

Open **My problems → New problem**. Enter a title, topic, difficulty and statement. Save your own C++ approaches with separate names, time and space complexity, and notes. Switch approaches on the reading page. Each saved approach keeps its position so existing typing drafts keep pointing to the same version.

- Without cases, a reference can be a snippet. It appears in the catalogue, search and typing editor.
- Add one or more input and expected stdout pairs to enable judging, Practice, Analytics and Mock Interview. The judge runs a complete C++ program with main() against these cases. All approaches use the same tests. A final newline is optional. Other spaces matter. Use **Verify solution** to check your draft.
- Select **Edit problem** to make changes. Archive removes a problem from active lists. Restore brings it back with its saved drafts and retained history. Existing results describe the tests at submission time. Finish an active interview before changing a problem in it.
- The personal collection lives in local storage on this device. It is separate from the GitHub references. Under **Backup and restore**, choose **Export JSON**, copy the selected text and save it to a file. To restore, paste it and choose **Import JSON**. Existing IDs are skipped. Backups contain personal problems, approaches and cases, including archived entries. Drafts and history stay separate. Only run code you trust.

### Phase 10 — Notes and mistakes

Open **Problems → Notes & mistakes** above the problem list to search the notebook. The button beside **Practise typing** opens only the selected problem’s entries. Notes record the current approach or version. Filter by category and status, edit an entry, mark it resolved or reopen it. **Open problem** returns to the saved version.

- Record a logic mistake, failed approach, edge case, lesson learned or general note. Attach input, expected stdout and actual stdout when useful.
- After a failed test run, **Log failed case** pre-fills the first wrong answer, runtime error, timeout or output-limit case. Review it and save explicitly. Compiler and setup errors do not create case suggestions.
- In the editor, **Add to my tests** copies a saved example’s input and expected stdout to the current custom tests. This leaves the built-in judge unchanged.
- During hidden-reference Practice, **Add note** lets you write without viewing earlier entries. End the attempt and show the reference to review them. The mock interview editor has no notebook controls.

Notes stay in local storage on this device, separately from submissions and personal problem backups. Clearing History keeps them. Archived personal problems hide their notes until restored.

### Phase 11 — Complete backup and restore

Go to **Control center → Backup & restore → Save backup file**. Keep the dated JSON file private. It contains plain-text code and notes. No account or network upload is required.

The file covers personal and archived problems, approaches, saved typing and Practice drafts, custom test cases, notes, mistake status, retained submission history, revision marks, daily goal, the latest mock interview, themes, workspace settings and clangd preference. Analytics and the revision queue are recalculated from up to 500 saved attempts. The file excludes unsaved forms, temporary runner output, installed compilers and built-in references. Use a compatible DSA Studio catalogue. Restoring an active interview preserves its original clock.

To restore, first export the current workspace if you want to keep it. Choose a trusted complete backup file, review the counts and changes, acknowledge replacement and select **Replace data and reload**. Missing records are removed. One storage record can contain multiple items, such as the entire notebook. The separate **My problems** import still adds only missing personal problems.

The app checks the file version, SHA-256 checksum, record formats and problem references before restore. A checksum detects accidental changes and cannot establish who created a file. Changes since preview cancel the restore. On a write failure the app attempts to roll back to the previous data. Keep the file until you verify the restored workspace.

### Phase 12 — Debug a C++ draft

Use the desktop editor in **Practise typing** or **Practice**. Install GDB from the same MinGW toolchain as g++, put its bin directory on PATH and restart Studio. In PowerShell, verify the setup with:

```powershell
g++ --version
gdb --version
.\scripts\test-debugger.ps1
```

The script compiles an isolated factorial example and checks the initial stop, line breakpoints, stepping, recursive arguments, call stack, final output and release of the runner. You can run the test directly with `cargo test --locked --manifest-path src-tauri/runner/Cargo.toml live_recursive_debug -- --ignored --nocapture`.

1. Enter a complete C++ program with main() in the editor. Put `4` in **Input** for the sample below. Debug uses your current draft and input, independently of the reference and judge wrappers.
2. Select **Debug** beside Stop. Click line 3 in the gutter, then **Start**. GDB stops at main. Choose **Continue** to reach the first recursive call with n = 4.
3. Use **Step over** to execute the current line, **Step into** to enter a call, **Step out** to finish the current function, or **Continue** to reach another breakpoint or exit. If you enter library code, use Step out. A highlighted line has yet to execute. Variables can contain uninitialized values before assignment.
4. Clear breakpoints and continue to see `24`. Output can remain buffered until program exit. Closing the dialog or pressing Stop ends the session. Reopen Debug to load edits.

```cpp
#include <iostream>
int rec(int n) {
    if (n <= 1) return 1;
    return n * rec(n - 1);
}
int main() {
    int n = 0;
    std::cin >> n;
    int answer = rec(n);
    std::cout << answer;
}
```

GDB can move a requested breakpoint to the nearest executable line. Inspect **Debugger messages and resolved breakpoints** for the actual stops. Changes apply on the next action. Up to 64 breakpoints and 32 stack frames are supported. Locals and arguments refresh at stops. Type formatting depends on GDB and the compiler. The debugger uses a temporary C++ header to redirect standard streams, debug symbols, no optimization, the selected language standard and compiler, a 30-second build limit and the workspace execution limit per action. Pauses expire after 20 minutes. Increase the execution limit if GDB startup takes too long.

Only debug trusted code. Debugging runs programs with local user permissions. The debugger shares the runner with normal execution and is unavailable in mock interviews and browser-only previews. It does not grade submissions or add them to practice history.

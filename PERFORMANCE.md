# Performance plan

Target device: Windows x86-64 laptop, Intel Core i7-1355U, 16 GB RAM, Intel Iris Xe. Targets, not measurements: under 150 MB combined idle private memory where practical, under 2 s warm startup, 60 FPS supported animations, minimal idle CPU.

Use Tauri WebView rather than bundled browser; lazy-load editor and graph/canvas features. Keep task execution off the UI thread. Avoid perpetual polling; event-driven job progress. Bound concurrent execution, trace lengths and editor buffers. Reuse prepared SQL, add indexes from query measurements, cache content by version, release editor and canvas subscriptions on unmount. Profile full/balanced/performance and reduced-motion modes.

Measure on the target Windows machine: cold and warm startup to interactive shell (at least 5 runs, report median/range), combined private bytes of app and associated WebView processes after 60 seconds idle, idle CPU sampling, frame timing during resize/navigation, representative compile/run timings and peak memory if supported. Record OS, compiler, build type, versions, dataset and machine. Compare release builds. No fabricated verdicts/metrics.

Actual Phase 0 observations: Linux x86-64 development environment; Node 24.24.0, npm 11.21.3, GCC 14.2.0; rustc, cargo, clang++, clangd and WebKitGTK/GTK pkg-config entries absent. Standalone C++17, C++20 and C++23 GCC compilation and stdin/stdout smoke checks passed. This is not an app benchmark, Windows validation, or verification of dependency compatibility. Desktop build will need a suitable Windows or supported Linux environment.

Desktop foundation: CLI 2.13.1 installed, all six Node tests passed and offline asset staging succeeded. No native startup or memory benchmark: the current developer environment lacks Rust, Cargo and WebKitGTK. Benchmark on the target Windows machine after native startup is validated.

Phase 2A: execution is off the UI thread, single active job, compile timeout 30 s, runtime timeout 5 s, capped 256 KiB combined output per stage. Stage wall-clock elapsed time is returned, not peak memory or asymptotic complexity. Ten synthetic Rust/GCC tests passed on Linux; Windows runner code type checked; no Windows runtime benchmark claimed.

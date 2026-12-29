# Project contributor instructions

Read README, architecture, roadmap, design, security, performance and testing documents first. Applies equally to coding assistants and human contributors.

- Respect the current phase and stop for owner review at its gate. Explain plan, affected files, tests, actual results and limitations.
- Owner's HTML design and personal C++ implementations take precedence over generic examples. Preserve code/notes exactly; separate proposed corrections and practice versions. Do not force external online-judge conventions.
- The owner approved publishing the reference code collection under content/reference. No Notion integration is required. Preserve original reference code bytes and separate variants. Do not commit raw exports, external source links, private progress, secrets or DBs. Use synthetic fixtures for execution tests.
- No fake Accepted, invented benchmark results or unimplemented actions presented as working.
- Tauri/Rust/Svelte/TypeScript architecture, C++17 default with optional verified newer standards, direct process arguments, bounded execution.
- Treat native code as trusted local-user code only; resource limits are not isolation.
- Pin dependencies and verify on target OS when implementation begins. Maintain the seven project docs as decisions change.

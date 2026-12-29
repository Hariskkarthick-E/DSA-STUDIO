# Project contributor instructions

Read README, architecture, roadmap, design, security, performance and testing documents first. Applies equally to coding assistants and human contributors.

- Respect the current phase and stop for owner review at its gate. Explain plan, affected files, tests, actual results and limitations.
- Owner's HTML design and personal C++ implementations take precedence over generic examples. Preserve code/notes exactly; separate proposed corrections and practice versions. Do not force external online-judge conventions.
- Private input data must never leave private import storage unless explicitly approved for the exact destination. Do not commit exports, original solutions, source links, secrets or DBs. Use synthetic tests.
- No fake Accepted, invented benchmark results or unimplemented actions presented as working.
- Tauri/Rust/Svelte/TypeScript architecture, C++17 default with optional verified newer standards, direct process arguments, bounded execution.
- Treat native code as trusted local-user code only; resource limits are not isolation.
- Pin dependencies and verify on target OS when implementation begins. Maintain the seven project docs as decisions change.

# Security and data ownership

The Git repository is public. The owner explicitly approved publishing their supplied reference code, titles and categories here. The reference collection is ordinary repository content, not private account material. No Notion links, raw exports, accounts or import infrastructure are needed. Do not commit credentials, environment secrets, personal account data, runtime drafts, local databases or backups. Reference code renders as plain text; never execute it automatically.

## Native execution threat model

Local C++ runs with the user's privileges unless a separately validated sandbox is added. Job Objects, timeouts, output caps and temporary folders limit resources; they do not prevent file/network access or all attacks. Never describe this as a secure sandbox. Run only the user's own trusted code; do not auto-run reference code or downloaded code.

Use direct process APIs, controlled argv and verified compiler path; no shell interpolation. Reject arbitrary executable paths supplied through IPC except explicit compiler configuration with validation. Enforce bounded source/input/output and concurrent process drains; cancel process tree and clean job folders even on error. Validate reference paths, reject traversal and avoid symlinks in generated paths. Render source code as literal text. Restrict Tauri capabilities to needed commands and dialogs; local content CSP; secrets outside frontend and logs.

## Cloud data

Sanity only approved public problem content. No write token in client. Supabase client uses public anon/publishable credential only; server/service-role credential never shipped. Every private table has NOT NULL user_id and RLS for SELECT/INSERT/UPDATE/DELETE with auth.uid() ownership; UPDATE needs both USING and WITH CHECK. Require foreign key ownership for relationships. Use server-controlled ownership (do not trust user_id alone), test unauthorized IDs, cross-account modifications and sign-out. Windows credentials storage for sessions; logout clears active session and memory. Database per account, closed before switching; explicit offline authorization policy. Do not assume separate files prevent another Windows administrator from reading them; local encryption decision pending. No automatic upload of private drafts; sync consent and destination review first. Public reference browsing never requires sign-in.

Use parameterized SQL, migration backups, structured errors without secrets, and repository secret scanning. Dependency and native process threat review is a release gate. No security controls have been implemented yet.

## Desktop foundation

The initial Tauri main window is restricted to local bundled assets; explicit capability main grants core defaults, no shell/filesystem/http plugins. Asset staging validates source paths and SHA-256 values, uses an explicit allowlist, and excludes the rest of the repo. Native commands are desktop_status, run_code and stop_run. Source and stdin size caps, allowlisted standards, fixed argv, absolute PATH compiler discovery, unique temp folders, one active job, independent compile/run timeouts and capped concurrent pipe drainage are implemented. No code runs automatically; only explicit user action runs the current typing draft. Windows Job Objects configured kill-on-close before spawn and assigned immediately afterward, with a short race (no hostile-code isolation); Unix processes are grouped and terminated as a group. No memory or network/filesystem sandbox, no custom executable or shell command from IPC. Cross-target Windows checking passed, job runtime remains to be tested on Windows.

# Security and data ownership

The Git repository is public. Never commit original private Notion exports, catalogue, source IDs/URLs, personal solutions, notes, imports, local databases, backups, session files or environment secrets. Keep private inputs outside the repository; ignore local staging outputs as defense in depth, not as an access boundary. Use synthetic fixtures only. Audit staged changes before every commit.

## Native execution threat model

Local C++ runs with the user's privileges unless a separately validated sandbox is added. Job Objects, timeouts, output caps and temporary folders limit resources; they do not prevent file/network access or all attacks. Never describe this as a secure sandbox. Run only the user's own trusted code; ask before executing imported code; do not auto-run on import or download.

Use direct process APIs, controlled argv and verified compiler path; no shell interpolation. Reject arbitrary executable paths supplied through IPC except explicit compiler configuration with validation. Enforce bounded source/input/output and concurrent process drains; cancel process tree and clean job folders even on error. Avoid symlink/path-traversal issues in imports and generated paths. Validate ZIP entry paths and decompressed size; do not extract blindly. Render imported Markdown without executing HTML/scripts. Restrict Tauri capabilities to needed commands and dialogs; local content CSP; secrets outside frontend and logs.

## Cloud data

Sanity only approved public problem content. No write token in client. Supabase client uses public anon/publishable credential only; server/service-role credential never shipped. Every private table has NOT NULL user_id and RLS for SELECT/INSERT/UPDATE/DELETE with auth.uid() ownership; UPDATE needs both USING and WITH CHECK. Require foreign key ownership for relationships. Use server-controlled ownership (do not trust user_id alone), test unauthorized IDs, cross-account modifications and sign-out. Windows credentials storage for sessions; logout clears active session and memory. Database per account, closed before switching; explicit offline authorization policy. Do not assume separate files prevent another Windows administrator from reading them; local encryption decision pending. No automatic upload of imports; sync/publishing consent and destination review first.

Use parameterized SQL, migration backups, structured errors without secrets, and repository secret scanning. Dependency and native process threat review is a release gate. No security controls have been implemented yet.

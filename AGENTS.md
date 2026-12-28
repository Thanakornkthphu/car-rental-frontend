## Project progress and session continuity

- At the start of every session, read [docs/project-progress.md](docs/project-progress.md) and the README before planning work. Verify the current branch, working tree, and relevant source; the document is a dated snapshot.
- Keep `docs/project-progress.md` as the current source of truth for feature status, open work, verification, decisions, and the next action. Historical plans and test reports remain evidence for their recorded dates.
- **Before every commit, including documentation-only commits, update and stage `docs/project-progress.md` in the same commit.** Record the date, a short description of the changes, affected backlog IDs/statuses, checks actually run and their results, checks not run, and the next step or blocker. A small change needs only a short work-log entry.
- Update the current status and backlog when behavior or scope changes. Preserve unfinished work and distinguish implemented code from verified deployment behavior. Do not mark a task complete based only on an old report.
- Review the staged file list before committing and confirm `docs/project-progress.md` is included. Reference the inspected/base commit when useful; do not try to embed the hash of the commit being created. Git history identifies the commit containing each progress update.
- Use repository-relative paths and repeatable commands. Do not rely on a previous chat, machine-specific paths, or temporary files as the only handoff material. Never put private credentials, tokens, or `.env` contents in the progress document.
- This workflow does not authorize additional implementation, commits, pushes, merges, deployments, or changes in the separate backend repository. Follow the user's requested scope and use the existing Git identity.

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- CODEGRAPH_START -->
## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search.
- **Shell** (always works): `codegraph explore "<symbol names or question>"` prints the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.
<!-- CODEGRAPH_END -->

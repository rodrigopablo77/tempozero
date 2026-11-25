---
name: backlog-fix
description: Work open product-board items, implement fixes in this repo, and ship them as one pull request per backlog run (all eligible open issues together), not one PR per issue. Use when the user asks to fix the backlog, clear board items, or run /backlog-fix.
---

# Backlog Fix

Work the open items on the product board, implement the fixes in this repository, and ship **all eligible items together in a single pull request per backlog run**.

## Board

- URL: https://github.com/users/pacocamarillo/projects/4
- Owner: `pacocamarillo` (user project, `owner_type: user`)
- Project number: `4`

## Hard rules

1. **One PR per backlog run.** Never open one PR per issue. Every eligible issue handled in this run goes into the same branch and the same PR.
2. **Never hardcode a PAT** anywhere (files, commits, PR bodies, logs, chat output). Only reference it as `GITHUB_PERSONAL_ACCESS_TOKEN` / `${env:GITHUB_PERSONAL_ACCESS_TOKEN}`.
3. **Prefer the MCP `projects_*` tools** over `gh`, raw GraphQL or the browser for all board reads and writes.
4. **Do not touch items** whose Status is `In progress`, `In review` or `Done`.
5. **Do not commit to the default branch directly.** Work on a dedicated branch and open a PR.
6. Do not merge the PR; leave it for review.

## Prerequisites

### Authentication

The GitHub MCP server authenticates with a Personal Access Token read from the environment variable `GITHUB_PERSONAL_ACCESS_TOKEN`.

- The PAT must be able to read/write Projects (classic scope `project`, or fine-grained "Projects: read and write" on the user), plus repo access (contents, issues, pull requests) for this repository.
- Set it in the environment that launches Cursor (e.g. user environment variable on Windows). Restart Cursor after changing it.
- If the variable is missing or the MCP calls return 401/403, stop and tell the user what is missing. Do not ask the user to paste the token in chat.

### MCP configuration

`.cursor/mcp.json` must define the GitHub MCP server with the `projects` toolset enabled:

```json
{
  "mcpServers": {
    "github-with-projects": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer ${env:GITHUB_PERSONAL_ACCESS_TOKEN}",
        "X-MCP-Toolsets": "default,projects"
      }
    }
  }
}
```

- `X-MCP-Toolsets` must include `default,projects`.
- `Authorization` must use the `${env:GITHUB_PERSONAL_ACCESS_TOKEN}` interpolation, never a literal token.
- If the file is missing or incorrect, fix it (without a literal token) and ask the user to reload MCP servers.

### Tool discovery

Before calling any MCP tool, inspect its schema with `GetDynamicTools` for the namespace (for example `project-0-tempozero-github-with-projects`) and then call it with `CallDynamicTool`. Tools used by this skill:

- `projects_list` (list fields, list items)
- `projects_get` (get a field or item)
- `projects_write` (update an item's Status)
- `issue_read`, `issue_write`, `add_issue_comment`
- `create_branch`, `create_pull_request`, `list_pull_requests`, `update_pull_request`

If the `projects_*` tools are unavailable, fall back (in this order) to `gh project ...` using the same env PAT, then report the limitation in the final report.

## Workflow

### 1. Load the board

1. Call `projects_list` for fields on owner `pacocamarillo`, project `4`, `owner_type: user`. Record the field id of `Status` and the option ids for each status (`Backlog`, `Ready`, `In progress`, `In review`, `Done`).
2. Call `projects_list` for items (paginate until there is no next page; keep the query and fields identical across pages). Request fields so Status, title, number and repository are returned.
3. Use exact field names returned by the API; never invent ids.

### 2. Select eligible items

An item is **eligible** only if all are true:

- Status is `Backlog` or `Ready`.
- It is an Issue (not a draft item, not a PR) and its state is `open`.
- It belongs to this repository (or can be fixed with changes in this repo).
- It is not already covered by an open PR from a previous run.

**Skip** items with Status `In progress`, `In review` or `Done`, closed issues, and drafts. List the skipped ones in the final report with the reason.

Ordering: `Ready` before `Backlog`; within the same status keep the board order (top first). If the user named specific items or a limit, honour that and ignore the rest.

Read every eligible issue fully with `issue_read` (body, labels, comments). If an issue is ambiguous, blocked, or needs a product decision, do **not** guess: leave its Status unchanged, comment with the open question via `add_issue_comment`, and list it as Remaining.

If nothing is eligible, stop and report that with the Status format below (no branch, no PR).

### 3. Prepare the branch

1. Make sure the working tree is clean enough to work (do not discard user changes; stash or ask if unrelated changes exist).
2. Branch from the up-to-date default branch: `backlog-fix/<YYYY-MM-DD>` (append `-2`, `-3`, ... if it already exists).
3. Do not commit unrelated files such as local secrets or editor settings.

### 4. Mark items In progress

For every selected item, before touching code, use `projects_write` to set Status to `In progress` (using the field id and option id from step 1). Re-read one item afterwards to confirm the change took effect. If an update fails, report it and continue only if the failure is not systematic.

### 5. Implement

For each selected item, in order:

1. Locate the relevant code and tests; follow the repository conventions and any project rules (for Java: the user rules in this workspace).
2. Implement the smallest change that satisfies the issue's acceptance criteria.
3. Add or update tests when the repo has a test setup for that area.
4. Run the relevant build/test/lint commands; fix what you broke. Do not mask failures.
5. Commit with a message referencing the issue, e.g. `fix: <summary> (#<number>)`. One commit per item is preferred so the PR history stays reviewable.

If an item turns out not to be fixable in this run, revert its partial changes, set its Status back to its original value, comment the reason on the issue, and move on.

### 6. Open one pull request

1. Push the branch.
2. Check for a pull request template (`pull_request_template.md` or `.github/PULL_REQUEST_TEMPLATE/`) and use it to structure the body.
3. Create exactly **one** PR (`create_pull_request`) that:
   - Title: `Backlog fix: <short summary>` (or `Backlog fix: <N> items` when many).
   - Body: a list of the fixed issues, each with `Closes #<number>`, a one-line description of the change, and the test evidence.
   - Is ready for review (not draft) unless checks fail or the user asks for a draft.
4. If an open PR from this skill already exists for the same branch, update it instead of creating another.

### 7. Mark items In review

After the PR exists, use `projects_write` to set Status to `In review` for every item that is included in the PR. Items that were skipped, blocked or reverted keep (or return to) their original Status. Never set `Done`; that happens when the PR is merged.

### 8. Verify

- Re-list the board items and confirm each fixed item shows `In review`.
- Confirm the PR lists all fixed issues and that no PAT or secret appears in the diff (`git diff` review).

## Report format

End the run with exactly this structure:

```
Batch: <issue numbers and titles handled in this run, or "none">
Status: <overall outcome: Completed | Partial | Blocked | Nothing eligible> - <one-line reason>
PR: <PR URL, or "none">
Done: <items moved to In review, each with a one-line summary of the fix>
Remaining: <skipped / blocked / reverted items with reason, or "none">
```

Guidelines for the report:

- `Batch` lists only items that were actually started (moved to `In progress`).
- `Done` lists only items that are in the PR and now `In review`.
- `Remaining` includes eligible items not handled, skipped items by status (`In progress`, `In review`, `Done`), and anything that needs user input.
- Mention any tool limitation (for example, `projects_*` unavailable or missing PAT) under `Status`.
- Keep it short; no secrets, no tool output dumps.

## Failure handling

| Situation | Action |
| --- | --- |
| `GITHUB_PERSONAL_ACCESS_TOKEN` missing / 401 / 403 | Stop; report `Blocked` and what is needed. Never request the token in chat. |
| `projects_*` tools not listed | Check `.cursor/mcp.json` toolsets (`default,projects`), ask the user to reload MCP, else fall back to `gh project`. |
| Status option not found | Re-list fields; use the exact option name; if still missing, report and do not guess ids. |
| Tests fail and cannot be fixed | Revert that item, restore its Status, comment on the issue, list under Remaining. |
| Branch / PR already exists | Reuse the branch and update the existing PR; never create a second PR for the same run. |
| No eligible items | Report `Nothing eligible`; make no changes. |

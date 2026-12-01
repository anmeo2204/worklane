# Backlog → Todo spec preparation

Paseo Desktop CLI and isolated daemon 0.18.1. Installed the local Worklane checkout as `worklane` with telemetry and relay off. Live calls used the same `tasks.create`, `tasks.place` and retry RPCs as the UI. Each case used a disposable directory project and `codex/gpt-6.2-sol`, low thinking, full access.

## Passed

- `NODE_ENV=test FLOWLY_TELEMETRY=0 npm run typecheck` exit 0. `NODE_ENV=test FLOWLY_TELEMETRY=0 npm test` exit 0, 1,652 passed, 6 skipped, 175 test files passed and 1 skipped. Focused assertions include stored configuration and conflicting create retries, launch failure followed by concurrent retry, no duplicate prompt, and the agent status guard.
- Live two-card probe exit 0. Both Backlog cards had zero sessions. Each Todo move created one session in the card's workspace. Calling retry after launch returned `started: false`. Both stayed in Todo and left source files unchanged.
  - New spec card `ecaec50a-5607-4b41-97b1-bfc63cb36836`, session `367c4faa-7c98-436e-8ecd-f48dd308203b`. Session wrote one `docs/LABEL-SPEC.md`, registered it and reported progress.
  - Existing spec card `4060c8e3-4584-40db-9824-e692b62ccfc7`, session `9d150df0-6e34-4165-93dd-24a6bc03102b`. Existing spec stayed byte-for-byte intact and no extra spec appeared.
- Kiro-format reuse probe exit 0. Card `2e2147e3-c1c6-4aff-b68c-1c2f1f28b1e7`, session `4d031465-adac-4eed-93ca-605c008a62b4`. A pre-existing fixture with `.kiro/specs/label-validation/{requirements,design,tasks}.md` was used. The session reported its result, left all three files and source unchanged, and created no additional spec in `docs/`.
- Both probes removed all owned test resources. Board and native registry each returned zero fixture projects, cards, workspaces and agents. Isolated daemon stopped and temporary directory removed.

## Failed and unrun

- Initial typecheck exited 2 because adding an object to the fingerprint array exceeded its inferred element type. Serialized the saved config as ordered strings and reran typecheck and the full suite.
- Desktop and compact UI interaction was not exercised. Actual Kiro agent launch and native Kiro Specs activation were not exercised. The Kiro-format case covered artifact reuse by Codex.
- Automatic continuation in Development and a structured readiness gate are outside this phase. Independent exact-commit milestone verification has not run.

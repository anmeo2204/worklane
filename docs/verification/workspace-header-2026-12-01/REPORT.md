# Worklane workspace header

Local Paseo 0.18.1 and the Worklane checkout. The installed renderer places the SDK's PluginHeaderButtons component in the workspace header's right-hand actions. Worklane uses the host's workspace inventory and opens the existing workspace panel for the selected workspace.

## Passed

- `NODE_ENV=test FLOWLY_TELEMETRY=0 npm run typecheck` and `npm test` exited 0. Full suite: 1,656 passed, 6 skipped, 177 test files passed and 1 skipped. Routing tests cover two native projects with the same name, no linked project, an active bound card with foreign native ownership, and an archived card falling back to its native project.
- Updated only the Worklane plugin registration from the retired checkout path to this checkout through the running daemon config API. Other plugin entries were checked for equality. Worklane reload exited 0, the registry reports running from this checkout, and `board.read` succeeded. No daemon restart or removal of plugin settings.
- `git diff --check` exited 0.

## Failed

- Direct install with the existing plugin ID was rejected. A persisted config change alone did not update the runtime source, and plugin reload then reported the old manifest path missing. Applied the live configuration API and reloaded successfully.

## Unrun

- Visual confirmation and clicks in the desktop/compact UI. The available Mac computer-use target cannot identify and bind the required non-fullscreen Paseo window by window ID/title/geometry. The renderer placement check and live plugin registration are not visual proof.
- Independent exact-commit verification has not run.

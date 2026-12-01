# Todo → Development verification

Paseo 0.18.1, local Worklane checkout, separate daemon and disposable directory project. Telemetry, relay and fixture Auto review were off. Codex GPT-6.2 Sol ran with low thinking and full access. The probe used the board RPCs and checked the native session timeline.

## Passed

- `NODE_ENV=test FLOWLY_TELEMETRY=0 npm run typecheck` and `npm test` exited 0 on the final tree (1,654 passed, 6 skipped, 176 test files passed and 1 skipped).
- Live probe and repeat after reload each exited 0. Backlog → Development was refused. Moving through Todo opened a session, which selected the existing artifact and marked the spec ready while leaving source untouched. A human RPC move to Development sent exactly one implementation message to that same session. The session implemented the fixture and delivered to In review. The existing spec and test were unchanged.
- Repeat evidence: card `6fd330fe-b33b-4177-ad52-ea33db1d3ef0`, workspace `wks_aabb409c6cef0536`, canonical artifact `de37cb53-0008-4a36-a40b-cc8d1569b966`, session `6eb24eac-65cc-4238-bbbf-89ab7bd10f2c`, implementation message ID `b38ba9c4-f66d-435d-8cd7-26d2c675900e`. Independent fixture command `node --test normalize.test.cjs` exited 0 with 2 passed.
- Automated coverage checks readiness ownership, rejection of missing/foreign artifacts and open questions, refusal while the session is running, edits combined with a move, and retry with identical body and message ID after a simulated send error. Concurrent retries share one send and a recorded acknowledgement prevents another send.
- Both live runs removed their fixture agents, workspaces, native projects and board cards. Registries each returned zero fixture resources. Isolated daemon stopped and temporary directory deleted.

## Failed

- No failures on the completed live workflow. The simulated send failure was intentional and exercised persisted retry.

## Unrun

- Desktop pointer drag and compact UI. The computer-use API on this Mac did not identify and bind the non-fullscreen Paseo window by ID/title/geometry, so no UI actions were taken.
- Live loss of the native send acknowledgement. Automated tests verify stable retry IDs and in-process serialization. The live probe verified the ordinary send produced a single message.
- Native Kiro workflow and independent verification on an exact commit. The last local concurrency guards for same-save edits, pending native permissions and same-lane reorder landed after the live reload and were included in the final automated run.

# Lane-triggered spec preparation

A user may opt in on a new Backlog card by selecting **Prepare spec in Todo** and choosing its provider, model, permissions and optional reasoning level. Saving persists that selection alongside the card and provisions its usual one workspace. It starts no session and needs no first instruction. Existing cards and the ordinary Create and start flow keep their existing behavior.

A human transition from Backlog to Todo on an opted-in card starts one Kanban-managed preparation session using the saved settings. Drag, Move to and Edit task use the same behavior. Revision-checked moves commit before launch. Launch failure leaves the card in Todo, reports the failure, and leaves **Retry spec preparation** available on the Todo card. Repeated and concurrent launches reuse the prepared session identity. Retry is allowed only on a live opted-in Todo card. If a session already exists, opening it is the way to continue spec work.

The preparation session reads the project instructions, card, images, relevant inputs and applicable skills. An attached or applicable existing spec is the source. Otherwise the selected agent writes a single spec according to the repository workflow. It registers the spec reference as a card artifact and reports readiness or asks the user to resolve material open decisions. Worklane does not generate another spec. Preparation stays in Todo and does not implement the change. Worklane rejects agent-driven status transitions while an opted-in card is in Backlog or Todo. A human may move it once ready.

## Spec ready and Development

The same prepared session marks a single registered card artifact as canonical using a result report with `specArtifactId` (CLI `note --kind result --spec-artifact-id`). Worklane records the artifact, session ID and the card revision. The card can show **Spec ready** while that revision and artifact still match. A question awaiting a reply or changes to the card invalidate authorization to start. Reordering within Todo keeps readiness. Readiness does not move the card.

A human move from Todo to Development on an opted-in card requires a current readiness report, its artifact, no open card question and the exact preparation session idle and available in the card workspace. Failure leaves the card in Todo with a clear error. The same guard applies to drag, menu and edit status. A direct jump from Backlog to Development is refused for opted-in cards. The server persists a stable message ID with the move, sends one implementation instruction referring to the canonical spec, and marks the send complete on acknowledgement. A failed or uncertain send leaves the card in Development and the pending record available for **Retry implementation start**. Retry reuses the same session, instruction and message ID, and checks for idle again. The SDK has no atomic idle-and-send operation; if a user message races the final check, the SDK may steer the selected session without interrupting its turn. Moving away from Development cancels further retry for that placement. Ordinary cards retain manual moves. Native provider-specific Specs modes are outside the launch contract.

## Acceptance

- Opted-in card saves in Backlog without a first prompt or session. Saving an ordinary card and placement of existing cards preserve existing behavior.
- Entering Todo provisions one scoped session with the selected provider, model and permissions. Reordering in Todo, an agent move, and unrelated human moves do not launch preparation.
- If launch fails before a session exists, the card remains in Todo and retry can start the same prepared session. A repeated invocation after creation does not redeliver first instructions.
- The preparation instructions require reuse and registration of one spec source and prevent the agent from moving the card out of Todo. Report launch behavior and actual spec use separately.

- In Todo, a different session or an artifact from another card cannot mark spec ready. A question, non-idle session, stale spec or missing spec prevents the human move.
- A valid move sends an instruction referencing the exact spec to the same session. A failure can be retried with the same message ID, including after reload, and one successful delivery clears pending.

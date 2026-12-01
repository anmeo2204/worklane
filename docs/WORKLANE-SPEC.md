# Worklane fork

Worklane is a local fork of [Flowly](https://github.com/JasprW/flowly) by Bofan Wang. It retains upstream history and the MIT copyright notice. The upstream repository is tracked as the Git remote `upstream`. Worklane has no publication destination until the owner adds one.

## Contract

- Paseo identifies the plugin as `worklane` and displays **Worklane**. The local npm package name is `paseo-worklane`. The existing checkout remains the native project root.
- Worklane opens a fresh board under `<PASEO_HOME>/plugin-data/worklane` with settings under `<PASEO_HOME>/plugin-settings/worklane`. It imports neither Flowly nor Ultra Kanban data or settings. Only `WORKLANE_DATA_DIR` and `WORKLANE_LINKED_DIR` override its directories. Project snapshots use `<root>/.worklane/project.json`; reaching an upstream `.flowly/` snapshot cannot restore or overwrite it. Standard errors for unreadable or invalid Worklane data still apply.
- Retiring the old local install disables its plugin registration. Flowly's data, native projects, workspaces and sessions are preserved. Worklane uses the existing SQLite schema and can use the existing native project root when it is added to the new board.
- Agent tool names, CLI entry points and wire contracts retain their upstream names for compatibility. Worklane supplies no analytics destination and sends no telemetry to upstream.
- The sidebar, command palette and onboarding use Worklane.

## Acceptance

- Manifest and packaged name identify Worklane. All locale catalogs continue to cover their English keys.
- A daemon with legacy data and legacy override variables starts Worklane with an empty board. Default paths use the Worklane ID.
- Typecheck and test suite pass. Local installation starts Worklane and a board read confirms zero projects and zero cards before registration.

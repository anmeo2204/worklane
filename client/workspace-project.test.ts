import { expect, test } from "vitest";
import type { Project, Task } from "../shared/model";
import { workspaceBoardTarget } from "./workspace-project";

const project = (id: string, paseoProjectId: string) => ({
  id, paseoProjectId, title: "Same name", primaryPath: "/" + id, archivedAt: null,
}) as Project;
const a = project("a", "native-a");
const b = project("b", "native-b");
const card = { id: "card", projectId: "a", workspaceId: "workspace", archivedAt: null } as Task;

test("workspace board follows native project identity and leaves an unlinked project unresolved", () => {
  expect(workspaceBoardTarget("workspace", "native-b", [a, b], [])?.project.id).toBe("b");
  expect(workspaceBoardTarget("workspace", "native-a", [a, b], [])?.project.id).toBe("a");
  expect(workspaceBoardTarget("workspace", "unknown", [a, b], [])).toBeUndefined();
});

test("an active linked card takes precedence over its preserved foreign owner", () => {
  expect(workspaceBoardTarget("workspace", "native-b", [a, b], [card])).toEqual({ project: a, task: card });
  expect(workspaceBoardTarget("workspace", "native-b", [a, b], [{ ...card, archivedAt: "2026-12-01" }]))
    .toEqual({ project: b });
});

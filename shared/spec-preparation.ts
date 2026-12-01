import type { Artifact, Task } from "./model";

export function waitingForManualStage(task: Pick<Task, "status" | "specAgent">) {
  return !!task.specAgent && (task.status === "backlog" || task.status === "todo");
}

export function readySpec(task: Pick<Task, "id" | "revision" | "specReady">, artifacts: readonly Artifact[]) {
  const ready = task.specReady;
  if (!ready || ready.revision !== task.revision) return undefined;
  return artifacts.some(a => a.id === ready.artifactId && a.taskId === task.id && a.updatedAt === ready.artifactUpdatedAt && a.target === ready.target)
    ? ready
    : undefined;
}

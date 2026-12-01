import type { Project, Task } from "../shared/model";

export type NativeProjectSeed = { id: string; path: string; name: string };

export function workspaceBoardTarget(
  workspaceId: string | undefined,
  nativeId: string | undefined,
  projects: readonly Project[],
  tasks: readonly Task[],
) {
  if (!workspaceId) return undefined;
  const linked = tasks.find(task => task.workspaceId === workspaceId && !task.archivedAt);
  const cardProject = linked && projects.find(project => project.id === linked.projectId && !project.archivedAt);
  if (cardProject) return { project: cardProject, task: linked };
  const nativeProject = nativeId && projects.find(project => project.paseoProjectId === nativeId && !project.archivedAt);
  return nativeProject ? { project: nativeProject } : undefined;
}

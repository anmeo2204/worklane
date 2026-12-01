import { randomUUID } from "node:crypto";
import type { PaseoApi } from "@getpaseo/client";
import type { Board, Status, Task } from "../shared/model";
import { readySpec } from "../shared/spec-preparation";
import { cardQuestions } from "../shared/progress";
import type { BoardStore } from "./store";

export function currentSpec(board: Pick<Board, "artifacts" | "events">, task: Task) {
  if (cardQuestions(task, board.events).length)
    throw new Error("Answer the open question before starting implementation.");
  const ready = readySpec(task, board.artifacts);
  if (!ready)
    throw new Error("The preparation session must mark the current spec ready first.");
  return ready;
}

export function stageImplementation(board: Board, task: Task, status: Status, preparedAgent?: string) {
  if (!task.specAgent || task.status === status) return;
  if (task.status === "backlog" && status === "development")
    throw new Error("Move this card to Todo to prepare its spec first.");
  if (task.status === "todo" && status === "development") {
    if (task.archivedAt || !board.projects.some(p => p.id === task.projectId && !p.archivedAt))
      throw new Error("Archived cards cannot start implementation.");
    const ready = currentSpec(board, task);
    if (ready.agentId !== preparedAgent)
      throw new Error("The preparation session must be available and idle.");
    task.implementationStart = { agentId: ready.agentId, target: ready.target, messageId: randomUUID(), sent: false };
  } else if (task.status === "development") {
    delete task.implementationStart;
  }
}

export class ImplementationStart {
  private readonly sends = new Map<string, Promise<boolean>>();

  constructor(private readonly store: BoardStore) {}

  async preflight(id: string, status: Status | undefined, paseo: PaseoApi) {
    if (status !== "development") return undefined;
    const board = await this.store.read();
    const task = board.tasks.find(t => t.id === id);
    if (!task?.specAgent || task.status !== "todo") return undefined;
    const ready = currentSpec(board, task);
    await this.idle(task, ready.agentId, paseo);
    return ready.agentId;
  }

  start(id: string, paseo: PaseoApi) {
    const pending = this.sends.get(id);
    if (pending) return pending;
    const job = this.send(id, paseo).finally(() => this.sends.delete(id));
    this.sends.set(id, job);
    return job;
  }

  private async idle(task: Task, id: string, paseo: PaseoApi) {
    const ref = paseo.agents.ref(id);
    const agent = (await ref.refresh())?.agent;
    if (!agent || agent.workspaceId !== task.workspaceId || agent.archivedAt || agent.providerUnavailable || agent.status !== "idle" || agent.pendingPermissions?.length || agent.attentionReason === "permission")
      throw new Error("The preparation session must be available and idle.");
    return ref;
  }

  private async send(id: string, paseo: PaseoApi) {
    const board = await this.store.read();
    const task = board.tasks.find(t => t.id === id);
    const project = task && board.projects.find(p => p.id === task.projectId);
    const start = task?.implementationStart;
    if (!task || task.archivedAt || !project || project.archivedAt || task.status !== "development" || !start)
      throw new Error("This card has no implementation start to retry.");
    if (start.sent) return false;
    const ref = await this.idle(task, start.agentId, paseo);
    const fresh = await this.store.read();
    if (!fresh.tasks.some(t => t.id === id && t.status === "development" && !t.archivedAt && t.implementationStart?.messageId === start.messageId) ||
        !fresh.projects.some(p => p.id === project.id && !p.archivedAt))
      throw new Error("The card changed before implementation started.");
    await ref.send(
      `The user moved this card to Development. Implement according to the canonical spec at ${JSON.stringify(start.target)}. Read the current card and follow repository rules and relevant skills. Verify against the agreed criteria and deliver when ready.`,
      { messageId: start.messageId, activeTurnBehavior: "steer" },
    );
    await this.store.transaction(current => {
      const pending = current.tasks.find(t => t.id === id)?.implementationStart;
      if (pending?.messageId !== start.messageId || pending.sent) return { value: undefined, changed: false };
      pending.sent = true;
      return { value: undefined, changed: true };
    });
    return true;
  }
}

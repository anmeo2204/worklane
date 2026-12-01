import type { PaseoApi } from "@getpaseo/client";
import type { Task } from "../shared/model";
import type { BoardStore } from "./store";
import type { ToolServer } from "./tool-server";

const firstInstruction = [
  "Prepare the spec for this card only. Stay in Todo and stop before implementation.",
  "Read the card, its images and input artifacts, and follow the project's instructions and applicable skills.",
  "Reuse the applicable existing spec, including one attached to the card. If none exists, write a single spec using the repository's conventions.",
  "Register the canonical spec as a card artifact if not already attached. Reuse the existing artifact ID when available. If agent artifacts are disabled, ask the user to attach the spec.",
  "Record the acceptance criteria in the Workpad when enabled. Ask the user about material open decisions, or use flowly_report_progress with kind=result and specArtifactId set to the canonical artifact ID, then stop. With CLI use note --kind result --spec-artifact-id <artifact ID> and include the usual note, snapshot, outputs and moves flags. The user moves the card to Development.",
].join("\n");

export class SpecPreparation {
  private readonly starts = new Map<string, Promise<boolean>>();

  constructor(private readonly store: BoardStore, private readonly tools: Pick<ToolServer, "prepareSession">) {}

  start(taskId: string, paseo: PaseoApi): Promise<boolean> {
    const pending = this.starts.get(taskId);
    if (pending) return pending;
    const job = this.launch(taskId, paseo).finally(() => this.starts.delete(taskId));
    this.starts.set(taskId, job);
    return job;
  }

  private async todo(taskId: string): Promise<Task & { specAgent: NonNullable<Task["specAgent"]> }> {
    const board = await this.store.read();
    const task = board.tasks.find((t) => t.id === taskId);
    const project = task && board.projects.find((p) => p.id === task.projectId);
    if (!task?.specAgent || task.status !== "todo" || task.archivedAt || !project || project.archivedAt)
      throw new Error("Spec preparation requires an active Todo card with a saved agent.");
    return { ...task, specAgent: task.specAgent };
  }

  private async launch(taskId: string, paseo: PaseoApi) {
    await this.todo(taskId);
    const prep = await this.tools.prepareSession(taskId, `todo-spec-preparation:${taskId}`, paseo);
    const ref = paseo.agents.ref(prep.agentId);
    const existing = await ref.refresh();
    const { workspaceId, title, specAgent } = await this.todo(taskId);
    if (existing?.agent) {
      if (existing.agent.workspaceId !== workspaceId || existing.agent.archivedAt)
        throw new Error("The prepared session is unavailable.");
      return false;
    }
    try {
      await paseo.workspaces.ref(workspaceId).agents.create({
        agentId: prep.agentId,
        idempotencyKey: `worklane-todo-spec:${prep.agentId}`,
        title,
        labels: { "flowly-task": taskId },
        config: {
          provider: `${specAgent.provider}/${specAgent.model}`,
          systemPrompt: prep.instructions,
          ...(specAgent.mode ? { modeId: specAgent.mode } : {}),
          ...(specAgent.thinking ? { thinkingOptionId: specAgent.thinking } : {}),
        },
        env: {
          FLOWLY_CONTEXT_FILE: prep.contextFile,
          FLOWLY_CLI: prep.cliPath,
          FLOWLY_SKILL: prep.skillPath,
        },
        prompt: firstInstruction,
      });
    } catch (error) {
      const recovered = (await ref.refresh())?.agent;
      if (!recovered || recovered.workspaceId !== workspaceId || recovered.archivedAt) throw error;
    }
    return true;
  }
}

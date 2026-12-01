import { rm } from "node:fs/promises";
import type { PaseoApi } from "@getpaseo/client";
import { test, expect, vi } from "vitest";
import { agentFixture } from "./agent-fixture";
import { SpecPreparation } from "./spec-preparation";

test("an opted-in Todo card retries the same scoped launch and never resends its spec instructions", async () => {
  const x = await agentFixture();
  try {
    const specAgent = { provider: "codex", model: "selected", mode: "full-access", thinking: "low" };
    await x.store.mutate(board => { Object.assign(board.tasks[0], { status: "backlog", specAgent }); });
    const prepareSession = vi.fn(async () => ({
      agentId: "spec-agent", instructions: "Card context", contextFile: "context", cliPath: "cli", skillPath: "skill", mcp: { url: "", token: "" },
    }));
    let launched = false;
    const create = vi.fn(async () => { launched = true; return { id: "spec-agent" }; })
      .mockRejectedValueOnce(new Error("Offline"));
    const refresh = vi.fn(async () => launched ? { agent: { workspaceId: "w" } } : null);
    const paseo = { agents: { ref: () => ({ refresh }) }, workspaces: { ref: () => ({ agents: { create } }) } } as unknown as PaseoApi;
    const launch = new SpecPreparation(x.store, { prepareSession });

    await expect(launch.start("t", paseo)).rejects.toThrow("requires an active Todo card");
    expect(prepareSession).not.toHaveBeenCalled();
    await x.store.editTask({ id: "t", revision: 1, status: "todo", actor: "human" });
    await expect(launch.start("t", paseo)).rejects.toThrow("Offline");
    expect((await x.store.read()).tasks[0].status).toBe("todo");
    await expect(Promise.all([launch.start("t", paseo), launch.start("t", paseo)])).resolves.toEqual([true, true]);
    await expect(launch.start("t", paseo)).resolves.toBe(false);
    expect(prepareSession).toHaveBeenCalledWith("t", "todo-spec-preparation:t", paseo);
    expect(create).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenLastCalledWith(expect.objectContaining({
      agentId: "spec-agent",
      idempotencyKey: "worklane-todo-spec:spec-agent",
      config: { provider: "codex/selected", modeId: "full-access", thinkingOptionId: "low", systemPrompt: "Card context" },
      prompt: expect.stringContaining("Reuse the applicable existing spec"),
    }));
  } finally {
    await rm(x.root, { recursive: true, force: true });
  }
});

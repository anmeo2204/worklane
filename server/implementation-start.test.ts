import { rm } from "node:fs/promises";
import type { PaseoApi } from "@getpaseo/client";
import { expect, test, vi } from "vitest";
import { agentFixture } from "./agent-fixture";
import { ImplementationStart } from "./implementation-start";
import { putArtifact } from "./artifacts";

test("only preparation can mark a current spec ready and open questions block Development", async () => {
  const x = await agentFixture();
  try {
    const at = "2026-12-01T00:00:00.000Z";
    const artifact = await x.store.mutate(board => {
      board.tasks[0].specAgent = { provider: "codex", model: "selected", mode: "full-access" };
      return putArtifact(x.store, board, {
        taskId: "t", role: "input", kind: "url", target: "https://example.test/spec", createdBy: "human",
      }, at).artifact;
    });
    const get = () => x.service.get(x.identity);
    const write = async (specArtifactId: string) => {
      const { revision, request } = await get();
      return x.service.write(x.identity, "progress", { kind: "result", specArtifactId, expectedRevision: revision, request, note: "Spec ready", outputs: [], nextMoves: [] });
    };
    await expect(write(artifact.id)).rejects.toMatchObject({ code: "SESSION_MISMATCH" });
    vi.spyOn(x.secrets, "prepared").mockResolvedValue(x.identity);
    await expect(write("another-card-artifact")).rejects.toMatchObject({ code: "ARTIFACT_INVALID" });
    await expect(write(artifact.id)).resolves.toMatchObject({ receipt: { status: "todo" } });
    expect((await x.store.read()).tasks[0].specReady).toMatchObject({ artifactId: artifact.id, agentId: x.identity.agentId });
    await x.store.mutate(board => {
      x.store.event(board, { action: "progress_reported", taskId: "t", agentId: x.identity.agentId, actor: "agent", reportKind: "question", note: "Which error is expected?" });
    });
    await expect(write(artifact.id)).rejects.toMatchObject({ code: "INVALID_INPUT" });
    await expect(new ImplementationStart(x.store).preflight("t", "development", x.paseo))
      .rejects.toThrow("Answer the open question");
    expect((await x.store.read()).tasks[0].status).toBe("todo");
  } finally {
    await rm(x.root, { recursive: true, force: true });
  }
});

test("Development retries the same message after failure and never sends twice after acknowledgement", async () => {
  const x = await agentFixture();
  try {
    const at = "2026-12-01T00:00:00.000Z";
    await x.store.mutate(board => {
      const artifact = putArtifact(x.store, board, {
        taskId: "t", role: "input", kind: "url", target: "https://example.test/spec", createdBy: "human",
      }, at).artifact;
      board.tasks[0].specAgent = { provider: "codex", model: "selected", mode: "full-access" };
      board.tasks[0].specReady = { artifactId: artifact.id, agentId: "actor", revision: 1, artifactUpdatedAt: at, target: artifact.target };
    });
    let status = "running";
    const send = vi.fn(async (_message: string, _options: { messageId: string }) => undefined)
      .mockRejectedValueOnce(new Error("Connection lost"));
    const paseo = { agents: { ref: () => ({
      refresh: async () => ({ agent: { status, workspaceId: "w" } }),
      send,
    }) } } as unknown as PaseoApi;
    const start = new ImplementationStart(x.store);
    await expect(start.preflight("t", "development", paseo)).rejects.toThrow("available and idle");
    status = "idle";
    const agent = await start.preflight("t", "development", paseo);
    await expect(x.store.editTask({
      id: "t", revision: 1, status: "development", actor: "human", description: "New requirement",
    }, agent)).rejects.toThrow("changed requirements");
    const task = await x.store.placeTask({ id: "t", revision: 1, status: "development", beforeId: null, afterId: null }, agent);
    await expect(start.start(task.id, paseo)).rejects.toThrow("Connection lost");
    expect((await x.store.read()).tasks[0].implementationStart).toEqual(task.implementationStart);
    const reloaded = new ImplementationStart(x.store);
    await expect(Promise.all([reloaded.start(task.id, paseo), reloaded.start(task.id, paseo)])).resolves.toEqual([true, true]);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1]).toEqual(send.mock.calls[0]);
    expect(send.mock.calls[1][0]).toContain("https://example.test/spec");
    expect(send.mock.calls[1][1]).toEqual({ messageId: task.implementationStart?.messageId, activeTurnBehavior: "steer" });
    await expect(reloaded.start(task.id, paseo)).resolves.toBe(false);
    expect(send).toHaveBeenCalledTimes(2);
  } finally {
    await rm(x.root, { recursive: true, force: true });
  }
});

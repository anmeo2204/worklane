import { useEffect, useMemo, useRef } from "react";
import { useWorkspaces, type PluginClientContext } from "@getpaseo/plugin/client";

export function useWorkspaceHeader(client: PluginClientContext, hostId: string) {
  const query = useMemo(() => ({
    hosts: [hostId],
    where: (workspace: { background: boolean; archivingAt: string | null }) => !workspace.background && !workspace.archivingAt,
  }), [hostId]);
  const workspaces = useWorkspaces(query);
  const registrations = useRef(new Map<string, () => void>());

  useEffect(() => {
    const registry = registrations.current;
    return () => {
      registry.forEach(remove => remove());
      registry.clear();
    };
  }, [client]);

  useEffect(() => {
    if (typeof client.addHeaderButton !== "function") return;
    const registry = registrations.current;
    const activeIds = new Set(workspaces.map(workspace => workspace.id));
    registry.forEach((remove, id) => {
      if (!activeIds.has(id)) {
        remove();
        registry.delete(id);
      }
    });
    workspaces.forEach(({ id }) => {
      if (registry.has(id)) return;
      const registration = client.addHeaderButton({
        id: "worklane-board",
        workspaceId: id,
        button: {
          icon: "PanelsTopLeft",
          title: "Worklane",
          label: "Worklane",
          behavior: { kind: "action", onPress: () => client.openPanel("board", { workspaceId: id }) },
        },
      });
      registry.set(id, () => registration.remove());
    });
  }, [client, workspaces]);
}

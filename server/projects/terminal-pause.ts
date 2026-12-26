import { randomUUID } from "node:crypto";
import { withRoster } from "../store/proposal-roster.ts";
import { read } from "../store/read.ts";
import { reconcileGroup } from "./retention-group.ts";
import { destination, encodeRoster, roster } from "./proposal-registry.ts";
import { qualified, supportedSender } from "./proposal-routes.ts";
import { inspect, selection } from "./proposal-status.ts";

type Decision = {
  home: string;
  checkout: string;
  builds: Record<string, string>;
  expected: string;
  agent: string;
  paused: boolean;
};

// Internal operator decision against a fresh enrollment preview. Keep the
// writer stamp (and its pending drafts) intact. Only intake sessions rotate.
export function setTerminalPause(
  directory: string,
  decision: Decision,
  current: () => boolean,
) {
  const { home, checkout, expected, agent, paused } = decision;
  const builds = qualified(decision.builds);
  if (!supportedSender(agent) || typeof paused !== "boolean" || !current())
    throw Error("Invalid selection");
  const request = {
    home,
    checkout,
    builds,
    action: "status" as const,
    agents: [],
  };
  withRoster(directory, true, (lock) => {
    const { registrations: list, retention } = roster(lock.body);
    const selected = selection(directory, list, request);
    const { project } = selected;
    const target = destination(directory, home, project);
    // A read transaction pins learning and membership without running
    // expiry, withdrawal or any other project maintenance.
    read(home, project, (s) => {
      const snapshot = inspect(s, request, selected, target.physical);
      const writer = snapshot.known?.writers.find((w) => w.route === agent);
      if (
        snapshot.view.token !== expected ||
        !snapshot.live ||
        !snapshot.epoch ||
        snapshot.installationOnly ||
        snapshot.db.incomplete ||
        !writer ||
        (!paused && writer.build !== builds[agent]) ||
        (writer.intake?.paused ?? false) === paused
      )
        throw Error("Intake change unavailable");
      writer.intake = { ...writer.intake, generation: randomUUID(), paused };
      if (!current()) throw Error("Selection changed");
      selected.verify();
      target.verify();
      lock.publish(encodeRoster(list, reconcileGroup(list, retention)));
    });
  });
}

import { unresolvedDesktopSelection } from "../../projects/recipient.ts";
import { digest } from "../../projects/identity.ts";
import type { Connection } from "../../sessions/connection.ts";

// The launcher must authenticate this exact callback and its return pipe.
// The event itself supplies no proof. Keep this on the exclusive peer.
export type Invocation = Readonly<{
  event: Record<string, unknown>;
  command: string;
  model: string;
  generation: string;
  call: string;
}>;

function present(value: unknown): value is string {
  return typeof value === "string" && !!value.trim() && value.length <= 512;
}

function matches(scope: Connection, proof: Invocation, phase: string) {
  const e = proof.event;
  if (
    !["cursor", "grok-build"].includes(scope.agent) ||
    ![proof.model, proof.generation, proof.call, proof.command].every(
      present,
    ) ||
    unresolvedDesktopSelection(scope.agent, proof.model) ||
    unresolvedDesktopSelection(scope.agent, scope.provider) ||
    !present(e.conversation_id) ||
    digest(e.conversation_id) !== scope.native ||
    !Array.isArray(e.workspace_roots) ||
    e.workspace_roots.length !== 1 ||
    e.workspace_roots[0] !== scope.root ||
    (e.cwd !== undefined && e.cwd !== scope.root) ||
    e.model_id !== proof.model ||
    e.hook_event_name !== phase ||
    e.generation_id !== proof.generation ||
    e.tool_use_id !== proof.call ||
    (e.command !== undefined && e.command !== proof.command) ||
    (e.mcp_server_name !== undefined &&
      e.mcp_server_name !== "project_memory") ||
    e.is_background_agent ||
    e.is_subagent ||
    e.worker_id ||
    e.is_automated ||
    e.parent_conversation_id ||
    e.subagent_id ||
    e.agent_id ||
    e.parent_id ||
    e.is_reviewer ||
    (e.mode !== undefined && e.mode !== "interactive") ||
    (e.source !== undefined &&
      (typeof e.source !== "string" ||
        !["interactive", "startup", "resume"].includes(e.source))) ||
    e.agent_type ||
    e.parent_session_id ||
    e.non_interactive ||
    e.automation ||
    e.is_background ||
    e.automation_id ||
    e.is_headless ||
    e.is_automation ||
    e.is_non_interactive ||
    e.is_interactive === false ||
    e.interactive === false ||
    e.subagent_type ||
    e.reviewer_id ||
    (e.session_source !== undefined &&
      !["cli", "vscode", "interactive", "desktop"].includes(
        String(e.session_source),
      ))
  )
    return false;
  if (phase === "postToolUse")
    return (
      e.tool_name === "MCP:list_tasks" &&
      !!e.tool_input &&
      typeof e.tool_input === "object" &&
      !Array.isArray(e.tool_input) &&
      !Object.keys(e.tool_input).length
    );
  return (
    e.mcp_server_name === "project_memory" &&
    e.tool_name === "list_tasks" &&
    e.tool_input === "{}" &&
    (phase !== "beforeMCPExecution" || e.command === proof.command)
  );
}

function keyOf({ generation, call, command, model }: Invocation) {
  return JSON.stringify([generation, call, command, model]);
}

const phases = ["beforeMCPExecution", "afterMCPExecution", "postToolUse"];

// One discovery per connection. A duplicate or mismatch consumes the
// attempt. Keep only the comparison key, never the hook payload or reply.
export function desktopTitles(
  scope: Connection,
  list: (approved: (proof: Invocation | undefined) => boolean) => unknown,
  clock = () => performance.now(),
) {
  let phase = 0;
  let key: string;
  let started: number;
  return (
    event: Record<string, unknown>,
    current: () => Invocation | undefined,
  ) => {
    const step = phase;
    phase = phases.length;
    if (step >= phases.length) return;
    const proof = current();
    if (!proof || proof.event !== event || !matches(scope, proof, phases[step]))
      return;
    const fingerprint = keyOf(proof);
    if (step === 0) {
      started = clock();
      key = fingerprint;
    }
    function timely() {
      const elapsed = clock() - started;
      return elapsed >= 0 && elapsed < 30000;
    }
    if (key !== fingerprint || !timely()) return;
    if (step < phases.length - 1) {
      phase = step + 1;
      return;
    }
    function approved(candidate: Invocation | undefined) {
      return (
        !!candidate &&
        candidate.event === event &&
        matches(scope, candidate, phases[step]) &&
        key === keyOf(candidate) &&
        timely()
      );
    }
    const text = JSON.stringify(list(approved));
    if (!approved(current())) return;
    return { updated_mcp_tool_output: { content: [{ type: "text", text }] } };
  };
}

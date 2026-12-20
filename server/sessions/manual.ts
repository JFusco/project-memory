import { details } from "../decisions/checkpoint.ts";
import { operateManual } from "./operate.ts";
import { fields } from "../privacy/filter.ts";
import { identity } from "../projects/identity.ts";
import { access } from "../store/access.ts";
import { session } from "./bind.ts";

// Each caller owns exactly one conversation. Approval comes from the
// operator channel, never the tool arguments. Don't hold a lock while asking.
export function manualSession(
  home: string,
  cwd: string,
  key: string,
  approve: (task: string, action: string, content: string) => boolean,
) {
  const repo = identity(cwd);
  const owner = access(home, repo.project, (s) => session(s, repo, key));
  if (owner.agent !== "manual") throw Error("Manual session required");
  let observed: number | undefined;
  return (action: string, input: Record<string, unknown>) => {
    const prior = observed;
    observed = undefined;
    if (action !== "resume" && action !== "save") throw Error();
    if (action === "resume") fields(input, []);
    else if (prior === undefined) throw Error("Resume before saving");
    if (
      !approve(
        owner.task,
        action,
        action === "save"
          ? details(input).content + (input.interrupted ? " (interrupted)" : "")
          : "",
      )
    )
      throw Error();
    const current = identity(cwd);
    if (
      repo.project !== current.project ||
      repo.tree !== current.tree ||
      repo.root !== current.root
    )
      throw Error();
    const result = access(home, repo.project, (s) =>
      operateManual(s, current, owner, action, input, prior),
    );
    // Consume the observation on every attempt, including a lost reply.
    if ("handoff" in result) observed = result.version;
    return result;
  };
}

import { launcher } from "./launcher.ts";
import { baselineContext } from "../../baseline/context.ts";
import { identity } from "../../projects/identity.ts";
import { access, policy } from "../../store/access.ts";
import { interactive } from "../interactive.ts";

// Project-scoped stdio launches do not always receive the hook run-kind signal.
// Require a terminal parent and exclude noninteractive modes without reading arguments.
export function terminal() {
  if (
    !interactive("grok", {
      ...process.env,
      GROK_AGENT_HOST_RUN_KIND:
        process.env.GROK_AGENT_HOST_RUN_KIND ?? "interactive",
    })
  )
    return false;
  return launcher();
}

export function terminalBaseline(
  home: string,
  cwd: string,
  tree: string,
  eligible: () => boolean,
) {
  return () => {
    const repo = identity(cwd);
    if (!tree || repo.tree !== tree || !eligible()) throw Error();
    return access(home, repo.project, (s) => {
      if (!policy(s).events) throw Error();
      return baselineContext(s, repo);
    });
  };
}

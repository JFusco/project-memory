import { decideLesson } from "../lessons/inbox/decide.ts";
import { reviewDraft } from "../lessons/draft.ts";
import { measureSaved } from "../lessons/inbox/measurement.ts";
import { lessonInspection } from "./lesson-inspection.ts";
import { decisionTime, sample } from "../lessons/inbox/scope.ts";
import { access } from "../store/access.ts";
import { lessonSelection } from "./lesson-selection.ts";
import { panelChoice, type PanelItem } from "./lesson-panel.ts";

const failures = new Map([
  ["Unsupported", "unsupported"],
  ["Wrong project", "wrong-project"],
  ["Not initialized", "no-inbox"],
  ["Checkout changed", "checkout-changed"],
  ["Store changed", "checkout-changed"],
  ["Incompatible store", "incompatible"],
  ["Learning off", "learning-off"],
  ["Stale", "stale"],
  ["Blocked", "blocked"],
  ["Cancelled", "cancelled"],
  ["Disabled project", "disabled"],
]);

// Separate from dashboard, hooks and MCP. A request can list or open, never decide.
export async function reviewOnMac(
  raw: unknown,
  present: (item: PanelItem, live: () => boolean) => unknown = () => {
    throw Error("No host");
  },
  clock: () => number = Date.now,
  live: () => boolean = () => true,
  accept: () => boolean = () => true,
  installation?: () => string,
) {
  let writing = false;
  try {
    const selection = lessonSelection(raw);
    const { kind, page, ref, confirm, expected, home, repo } = selection;
    const parent = process.ppid;
    const active = () => parent === process.ppid && parent > 1 && live();
    let lastTime = 0;
    const readTime = () => {
      const now = sample(clock);
      if (now < lastTime) throw Error("Clock moved backward");
      lastTime = now;
      return now;
    };
    const { inspect, projectPage } = lessonInspection(
      selection,
      readTime,
      installation,
    );
    const { epoch, proof, reportReceipt, ...snapshot } = inspect();
    if (!ref) return { data: snapshot };
    const found = snapshot.value.items.find((item) => item.ref === ref);
    if (!found) return { state: "stale" };
    if (found.blocked) return { state: "blocked" };
    const { operation, symptom, problem, fix, check, agents, sameRevision } =
      found;
    let item: PanelItem = {
      project: repo.name,
      checkout: repo.root,
      folder: home,
      kind,
      operation,
      symptom,
      problem,
      fix,
      check,
      agents,
      sameRevision,
    };
    if (kind === "saved") {
      if (reportReceipt) item.reportReceipt = reportReceipt;
      // A later commit can show consent without replaying a historical
      // check. If a comparison runs, keep only a revalidated permission.
      let confirmed = proof?.binding === null;
      item.measurement = measureSaved(
        repo.root,
        repo.revision,
        proof?.binding,
        active,
        () => {
          const fresh = inspect().proof;
          confirmed =
            fresh?.hintOptIn === true && fresh.binding === proof?.binding;
          return fresh?.binding;
        },
      );
      if (!reportReceipt && proof?.hintOptIn && confirmed)
        item.hintOptIn = true;
    }
    let choice;
    for (;;) {
      if (!active()) return { state: "cancelled" };
      choice = panelChoice(await present(item, active), kind);
      if (choice?.action !== "save") break;
      const { operation, symptom, problem, fix, check } = choice;
      const edit = { operation, symptom, problem, fix, check };
      const result = reviewDraft(
        {
          project: repo.project,
          tree: repo.tree,
          revision: repo.revision,
          epoch,
        },
        { version: 1, ...edit },
      );
      if (!result || !operation || !symptom) return { state: "invalid-edit" };
      if (typeof result !== "string") break;
      if (!active()) return { state: "cancelled" };
      const latest = inspect().value.items.find((card) => card.ref === ref);
      if (!latest) return { state: "stale" };
      if (latest.blocked) return { state: "blocked" };
      item = { ...item, ...edit, operation, symptom, correction: result };
    }
    if (!choice) return { state: "cancelled" };
    if (!active()) return { state: "cancelled" };
    const state = access(
      home,
      repo.project,
      (s) => {
        const { scope } = confirm(s);
        const now = decisionTime(s, readTime);
        const status = decideLesson(
          { ...s, now },
          scope,
          repo.revision,
          kind,
          page,
          ref,
          choice,
        );
        confirm(s);
        if (status !== "done") return status;
        writing = true;
        return { save: "saved", dismiss: "dismissed", forget: "forgotten" }[
          choice.action
        ];
      },
      false,
      readTime(),
      expected,
      (s) => {
        const current = projectPage(s).value.items.find(
          (item) => item.ref === ref,
        );
        if (!current) throw Error("Stale");
        if (current.blocked) throw Error("Blocked");
        // Only this point arbitrates cancellation against the reviewed choice.
        // Later verification still checks identity, never controller liveness.
        if (!active() || !accept()) throw Error("Cancelled");
      },
    );
    return { state };
  } catch (error) {
    const code = (error as { errcode?: number } | null)?.errcode;
    if (code === 776) return { state: "needs-recovery" };
    if (typeof code === "number" && [11, 26].includes(code & 255))
      return { state: "incompatible" };
    if (typeof code === "number" && [5, 6].includes(code & 255))
      return { state: "busy" };
    return {
      state:
        (error instanceof Error && failures.get(error.message)) ||
        (writing ? "uncertain" : "unavailable"),
    };
  }
}

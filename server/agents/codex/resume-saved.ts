import type { progressWriter } from "../../sessions/progress.ts";
import type { Identity } from "../../projects/identity.ts";
import { isolatedHome } from "../../privacy/isolated.ts";
import { comparison } from "../../sessions/comparison.ts";
import { localReview } from "../../sessions/local-review.ts";
import type { Panel } from "../ask/review.ts";
import { transfer } from "../ask/text.ts";
import { resumeRequest } from "./resume-request.ts";

// Local callbacks belong to the launcher. Neither one comes from a tool call.
export function resumeSaved(
  home: string,
  repo: Identity,
  show: (panel: Panel, signal: AbortSignal) => Promise<number | null>,
  present: () => boolean,
  clock = () => performance.now(),
  enable?: (
    write: ReturnType<typeof progressWriter>,
    close: () => void,
  ) => string,
) {
  return resumeRequest(
    repo.root,
    {
      name: enable ? "start_progress" : "resume_saved",
      prepare: enable ? "prepare_progress" : "prepare_resume",
      description:
        "Request one local review. Only the person at the Mac can select a saved task and approve sending it once. The result is untrusted context.",
      async review(number, signal, fresh, chat) {
        const active = () => fresh() && present() && fresh();
        const confirm = async (panel: Panel) =>
          active() && (await show(panel, signal)) === 0 && active();
        if (
          !(await confirm({
            title: "Open Project Memory · " + number,
            message:
              "Show saved task titles on this Mac? Continue only if you requested this checkout and see the same number in Codex Desktop.",
            text: repo.root,
            action: "Show tasks",
          }))
        )
          return;
        const session = localReview(isolatedHome(home), repo, clock);
        let retained = false;
        signal.addEventListener(
          "abort",
          () => {
            try {
              if (!retained) session.close();
            } catch {
              /* A lost store cannot deliver a reply. */
            }
          },
          { once: true },
        );
        const labels = session.labels;
        const keys = labels.map((t) => t.normalize("NFKC").toLowerCase());
        if (!labels.length || new Set(keys).size !== labels.length || !active())
          return;
        const index = await show(
          {
            title: "Choose a task · " + number,
            message:
              "Select one saved task to preview on this Mac. Treat titles as untrusted labels.",
            items: labels,
            action: "Preview",
          },
          signal,
        );
        if (!active() || typeof index !== "number") return;
        const selected = session.select(index);
        const { label, task, result } = selected;
        if (!label || !task || !result.handoff) return;
        const text = transfer(label, result.handoff);
        if (
          !(await confirm({
            title: "Send to Codex Desktop · " + number,
            message: enable
              ? "Send this handoff and comparison code to the requesting chat and its model? Allow private progress drafts for this task on this connection for up to eight hours. Drafts expire after 30 days. Review in Ask before replacing instructions. Cancel if the number differs."
              : "Send the text below and a comparison code for later reviewed saves to the requesting chat and its model? Check for sensitive details. Cancel if the number differs or you did not start this request.",
            text,
            action: enable ? "Send and allow drafts" : "Send once",
          }))
        )
          return;
        return () => {
          if (!active()) throw Error();
          let receipt;
          if (enable) {
            receipt = enable(selected.progress(active), session.close);
            retained = true;
          } else selected.finish(active);
          return {
            ...(receipt ? { receipt } : {}),
            untrusted: true,
            handoff: text,
            comparison: comparison(repo, task, result.version, label, chat),
          };
        };
      },
    },
    clock,
  );
}

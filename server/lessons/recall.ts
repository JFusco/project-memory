import type { Notice } from "./evaluation/attempt.ts";
import { ancestor } from "../projects/ancestor.ts";
import type { LessonHost } from "../sessions/learning.ts";
import type { Store } from "../store/access.ts";
import { compare } from "./comparison.ts";
import { matches } from "./matches.ts";
import { readShare } from "./sharing/read.ts";
import type { Source } from "./source.ts";
import { guidance, signal } from "./validate.ts";

type Selection = NonNullable<ReturnType<typeof matches>>;

function retained(first: Selection, now: Selection, remedy: string) {
  const a = first.earlier.get(remedy),
    b = now.earlier.get(remedy);
  if (
    a &&
    b &&
    a.source === b.source &&
    a.checked === b.checked &&
    a.revision === b.revision &&
    a.measure === b.measure
  )
    return b;
}

function localHints(first: Selection, current: Selection, passed: Set<string>) {
  const hints = new Set(current.direct);
  for (const remedy of passed) {
    const match = retained(first, current, remedy);
    if (match) hints.add(match.rule.hint);
  }
  return hints;
}

// The caller owns the live connection checks around every transaction.
// No replay or cross-project read runs while holding the local store lock.
export function recall(
  run: <T>(operation: (s: Store) => T) => T,
  binding: Source,
  raw: unknown,
  host: LessonHost,
  home: string,
  active: () => void,
  notice?: Notice,
) {
  const query = signal(raw);
  if (!query) return guidance(null);
  const read = (rules = host.rules()) =>
    run((s) => matches(s, binding, query, rules, !!notice));
  const first = read();
  if (!first) return guidance(null);
  const invalid = () => {
    const reply = guidance(null);
    notice?.(query, first, undefined, reply);
    return reply;
  };
  const { project, tree, root, revision, checkpoint } = first.here;
  const refresh = (rules = host.rules()) => {
    const next = read(rules);
    if (next?.here.revision === revision && next.here.checkpoint === checkpoint)
      return next;
  };
  let current = first;
  const passed = new Set<string>();
  for (const remedy of first.earlier.keys()) {
    const prior = retained(first, current, remedy);
    if (!prior) continue;
    if (ancestor(first.here, prior.revision)) {
      const target = Object.freeze({
        project,
        tree,
        root,
        revision,
        checkpoint,
        task: binding.task,
      });
      try {
        if (compare(prior.rule, remedy, target)) passed.add(remedy);
      } catch {
        // An unavailable measurement withholds this hint without rewriting history.
      }
    }
    const next = refresh();
    if (!next) return invalid();
    current = next;
  }
  let hints = localHints(first, current, passed);
  const shared = hints.size < 3 && host.share;
  if (shared) {
    const proposal = shared.call(host);
    const rules = host.rules();
    let external: readonly string[] = [];
    if (
      proposal?.to.project === project &&
      proposal.to.root === root &&
      proposal.to.home === home
    ) {
      active();
      external = readShare(proposal, binding, query).hints;
    }
    const next = refresh(rules);
    if (!next) return invalid();
    hints = localHints(first, next, passed);
    for (const hint of external) if (hints.size < 3) hints.add(hint);
  }
  const reply = guidance({ version: 1, trust: "untrusted", hints: [...hints] });
  notice?.(query, first, shared ? undefined : current, reply);
  return reply;
}

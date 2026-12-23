import { types } from "node:util";
import { digest } from "../projects/identity.ts";
import { draftSchema } from "./contract.ts";
import {
  canonicalText,
  displayText,
  placeholder,
  substantive,
} from "./narrative.ts";
import { draftProposal } from "./validate.ts";

// Supplied by the trusted local caller, never by the proposal. A primary
// checkout may have equal project and tree identifiers.
export type DraftScope = Readonly<{
  project: string;
  tree: string;
  revision: string;
  epoch: string;
}>;

const prose = ["problem", "fix", "check"] as const;
const limit = draftSchema.properties.problem.maxLength;
const hex64 = /^[0-9a-f]{64}$/;
const formats: Record<keyof DraftScope, RegExp> = {
  project: hex64,
  tree: hex64,
  revision: /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/,
  epoch:
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
};

// Proxies are refused before any trap can run.
const plain = (value: unknown): value is object =>
  !!value && typeof value === "object" && !types.isProxy(value);

// Read own data descriptors only, so no getter executes.
function scoped(value: object): DraftScope | null {
  if (Object.getPrototypeOf(value) !== Object.prototype) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== Object.keys(formats).length) return null;
  const copy: Record<string, string> = {};
  for (const key of keys) {
    const field = Object.getOwnPropertyDescriptor(value, key);
    if (
      typeof key !== "string" ||
      !Object.hasOwn(formats, key) ||
      !field?.enumerable ||
      !("value" in field) ||
      typeof field.value !== "string" ||
      !formats[key as keyof DraftScope].test(field.value)
    )
      return null;
    copy[key] = field.value;
  }
  return copy as DraftScope;
}

// In memory only. Returns a private, unverified draft for the local review
// inbox, or null without echoing any part of the input.
export function lessonDraft(scope: unknown, raw: unknown) {
  const result = reviewDraft(scope, raw);
  return typeof result === "string" ? null : result;
}

export type Correction = (typeof prose)[number] | "distinct" | "substantive";

// Fixed operator-only guidance. Public intake still gives no rejection detail.
export function reviewDraft(scope: unknown, raw: unknown) {
  try {
    if (!plain(scope) || !plain(raw)) return null;
    const host = scoped(scope);
    const data = host && draftProposal(raw);
    if (!host || !data) return null;
    const text: string[] = [];
    for (const field of prose) {
      let shown;
      try {
        shown = displayText(data[field], limit);
      } catch {
        // Privacy rejection is correctable. Never include the value or error.
        return field;
      }
      if (!shown || placeholder(shown, field)) return field;
      text.push(shown);
    }
    const [problem, fix, check] = text;
    if (!substantive(check)) return "substantive" as const;
    const forms = text.map(canonicalText);
    if (new Set(forms).size !== prose.length) return "distinct" as const;
    const key = digest(
      JSON.stringify([
        "lesson-draft",
        1,
        host.project,
        host.tree,
        host.revision,
        host.epoch,
        data.operation,
        data.symptom,
        ...forms,
      ]),
    );
    // The key binds private identifiers. Keep it beside the card, not in it.
    const card = Object.freeze({
      version: 1,
      trust: "untrusted",
      status: "unverified",
      operation: data.operation,
      symptom: data.symptom,
      problem,
      fix,
      check,
    } as const);
    return Object.freeze({ key, card });
  } catch {
    return null;
  }
}
export type LessonDraft = NonNullable<ReturnType<typeof lessonDraft>>;

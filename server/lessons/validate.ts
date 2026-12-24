import { compile } from "./compile.ts";
import { lessonText } from "../privacy/lesson.ts";
import * as contracts from "./contract.ts";
import {
  type DraftProposal,
  type Signal,
  type Guidance,
  type Observation,
  type Receipt,
} from "./contract.ts";

// Copy the contracts before discovery exposes references to their fields.
const schemas = structuredClone({ ...contracts });
const {
  draftSchema,
  signalSchema,
  guidanceSchema,
  observationSchema,
  receiptSchema,
} = schemas;

let checks: ReturnType<typeof compile> | undefined;
function validators() {
  return (checks ??= compile(schemas));
}
export const skipped: Receipt = Object.freeze({
  version: 1,
  status: "skipped",
});

// Accept plain objects from decoded JSON. Snapshot before validation so no
// inherited value or serializer can change the returned representation.
function snapshot(value: unknown, count: number) {
  if (
    !value ||
    typeof value !== "object" ||
    Object.getPrototypeOf(value) !== Object.prototype
  )
    return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== count) return null;
  const pairs = [];
  for (const key of keys) {
    const field = Object.getOwnPropertyDescriptor(value, key);
    if (typeof key !== "string" || !field?.enumerable || !("value" in field))
      return null;
    pairs.push([key, field.value]);
  }
  return Object.freeze(Object.fromEntries(pairs));
}

export function observation(value: unknown): Observation | null {
  const { input } = validators();
  try {
    const data: unknown = snapshot(value, observationSchema.required.length);
    if (!input(data)) return null;
    for (const field of ["failed", "resolution", "reportedCheck"] as const)
      if (
        !lessonText(data[field], observationSchema.properties[field].maxLength)
      )
        return null;
    return data;
  } catch {
    return null;
  }
}

export function receipt(value: unknown): Receipt {
  const { output } = validators();
  try {
    const data: unknown = snapshot(value, receiptSchema.required.length);
    return output(data) ? data : skipped;
  } catch {
    return skipped;
  }
}

const empty: Guidance = Object.freeze({
  version: 1,
  trust: "untrusted",
  hints: Object.freeze([]),
});

export function signal(value: unknown): Signal | null {
  const { query } = validators();
  try {
    const data: unknown = snapshot(value, signalSchema.required.length);
    return query(data) ? data : null;
  } catch {
    return null;
  }
}

export function guidance(value: unknown): Guidance {
  const { answer } = validators();
  try {
    const data = snapshot(value, guidanceSchema.required.length);
    const hints: unknown = data?.hints;
    if (
      !Array.isArray(hints) ||
      Object.getPrototypeOf(hints) !== Array.prototype ||
      hints.length > 3 ||
      Reflect.ownKeys(hints).length !== hints.length + 1
    )
      return empty;
    const copy: string[] = [];
    for (let i = 0; i < hints.length; i++) {
      const field = Object.getOwnPropertyDescriptor(hints, i);
      if (
        !field?.enumerable ||
        !("value" in field) ||
        !lessonText(field.value, 160)
      )
        return empty;
      copy.push(field.value);
    }
    const reply: unknown = Object.freeze({
      ...data,
      hints: Object.freeze(copy),
    });
    return answer(reply) ? reply : empty;
  } catch {
    return empty;
  }
}

// Shape only. The draft operation applies privacy and equivalence checks.
export function draftProposal(value: unknown): DraftProposal | null {
  const { proposal } = validators();
  try {
    const data: unknown = snapshot(value, draftSchema.required.length);
    return proposal(data) ? data : null;
  } catch {
    return null;
  }
}

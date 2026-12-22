// All v1 fields are required. No separate wire types.
type Field =
  | {
      type: "array";
      items: { type: "string"; minLength: number; maxLength: number };
      maxItems: number;
      uniqueItems: true;
    }
  | { type: "integer"; const: number }
  | { type: "string"; const: string }
  | { type: "string"; enum: readonly string[] }
  | { type: "string"; minLength: number; maxLength: number; pattern?: string };

function closed<const T extends Record<string, Field>>(properties: T) {
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  } as const;
}
type Value<F extends Field> = F extends { const: infer V }
  ? V
  : F extends { enum: readonly (infer V)[] }
    ? V
    : F extends { type: "array" }
      ? readonly string[]
      : string;
type Shape<S extends { properties: Record<string, Field> }> = {
  readonly [K in keyof S["properties"]]: Value<S["properties"][K]>;
};

const version = { type: "integer", const: 1 } as const;
const narrative = { type: "string", minLength: 1, maxLength: 240 } as const;

export const observationSchema = closed({
  version,
  trigger: { type: "string", const: "failure_resolved" },
  attemptId: {
    type: "string",
    minLength: 36,
    maxLength: 36,
    pattern:
      "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$",
  },
  operation: {
    type: "string",
    description:
      "Classify the affected workflow. Use test for test discovery, inventory or execution, even when investigating with a search. Use query when search or retrieval itself is failing.",
    enum: [
      "import",
      "export",
      "query",
      "build",
      "test",
      "render",
      "configure",
      "deploy",
    ],
  },
  symptom: {
    type: "string",
    description:
      "Classify the observed failure. Missing items or a partial count mean incomplete-result. Use unexpected-value for an incorrect value with no evidence of missing or duplicate items.",
    enum: [
      "incomplete-result",
      "duplicate-result",
      "unexpected-value",
      "invalid-format",
      "missing-dependency",
      "timeout",
    ],
  },
  failed: narrative,
  resolution: narrative,
  reportedCheck: narrative,
});
export type Observation = Shape<typeof observationSchema>;

export const receiptSchema = closed({
  version,
  status: { type: "string", enum: ["candidate", "duplicate", "skipped"] },
});
export type Receipt = Shape<typeof receiptSchema>;

const { operation, symptom } = observationSchema.properties;
export const signalSchema = closed({ version, operation, symptom });
export type Signal = Shape<typeof signalSchema>;
export const guidanceSchema = closed({
  version,
  trust: { type: "string", const: "untrusted" },
  hints: {
    type: "array",
    maxItems: 3,
    uniqueItems: true,
    items: { type: "string", minLength: 1, maxLength: 160 },
  },
});
export type Guidance = Shape<typeof guidanceSchema>;

// Untrusted review proposal. It never carries a checkout, revision, task,
// status or permission; the trusted caller supplies scope separately.
export const draftSchema = closed({
  version,
  operation,
  symptom,
  problem: narrative,
  fix: narrative,
  check: narrative,
});
export type DraftProposal = Shape<typeof draftSchema>;

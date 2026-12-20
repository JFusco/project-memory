import { Ajv2020 } from "ajv/dist/2020.js";
import { lessonText } from "../privacy/lesson.ts";
import {
  observationSchema,
  receiptSchema,
  type Observation,
  type Receipt,
} from "./contract.ts";

const ajv = new Ajv2020({
  strict: true,
  coerceTypes: false,
  useDefaults: false,
  removeAdditional: false,
  ownProperties: true,
  messages: false,
});
const input = ajv.compile<Observation>(observationSchema);
const output = ajv.compile<Receipt>(receiptSchema);
const skipped: Receipt = Object.freeze({ version: 1, status: "skipped" });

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
  try {
    const data: unknown = snapshot(value, receiptSchema.required.length);
    return output(data) ? data : skipped;
  } catch {
    return skipped;
  }
}

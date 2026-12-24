import { createRequire } from "node:module";
import type { Ajv2020 } from "ajv/dist/2020.js";
import type {
  Observation,
  Receipt,
  Signal,
  Guidance,
  DraftProposal,
} from "./contract.ts";

// The Mac build asks the same compiler for source code. The ordinary
// engine still loads Ajv only when it first needs to check an input.
export function compiler(source = false) {
  const require = createRequire(import.meta.url);
  const ajvModule: typeof import("ajv/dist/2020.js") = require("ajv/dist/2020.js");
  const ajv: Ajv2020 = new ajvModule.Ajv2020({
    strict: true,
    coerceTypes: false,
    useDefaults: false,
    removeAdditional: false,
    ownProperties: true,
    messages: false,
    code: { source },
  });
  return ajv;
}

export function compile(schemas: typeof import("./contract.ts")) {
  const ajv = compiler();
  return {
    input: ajv.compile<Observation>(schemas.observationSchema),
    output: ajv.compile<Receipt>(schemas.receiptSchema),
    query: ajv.compile<Signal>(schemas.signalSchema),
    answer: ajv.compile<Guidance>(schemas.guidanceSchema),
    proposal: ajv.compile<DraftProposal>(schemas.draftSchema),
  };
}

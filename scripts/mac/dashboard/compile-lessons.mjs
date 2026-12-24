import { createRequire } from "node:module";
import standalone from "ajv/dist/standalone/index.js";
import * as contracts from "../../../server/lessons/contract.ts";
import { compile, compiler } from "../../../server/lessons/compile.ts";

const require = createRequire(import.meta.url);
if (require("ajv/package.json").version !== "8.20.0") {
  throw Error("Unexpected lesson compiler");
}

// Use the real mapping rather than maintaining another list of schemas.
const engine = compiler(true);
const names = {};
for (const [name, check] of Object.entries(compile(contracts))) {
  engine.addSchema(check.schema, name);
  names[name] = name;
}
const source = standalone(engine, names);
// The pinned generator emits one CommonJS dependency for Unicode lengths.
// Bind it to a local file. No module search beyond the signed package.
const helper = 'require("ajv/dist/runtime/ucs2length").default';
const parts = source.split(helper);
if (
  parts.length !== 2 ||
  parts.some((part) => /\b(?:require|import)\s*\(/.test(part))
) {
  throw Error("Unexpected validator dependency");
}

process.stdout.write(parts.join('require("./ucs2length.cjs").default'));

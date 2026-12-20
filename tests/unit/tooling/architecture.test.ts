import test from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Build script uses native JavaScript.
import { verify } from "../../../scripts/architecture.mjs";
test("rejects cycles and core to viewer imports", () => {
  assert.throws(
    () =>
      verify(
        new Map([
          ["server/store/a.ts", 'import "./b.ts"'],
          ["server/store/b.ts", 'import "./a.ts"'],
        ]),
      ),
    /cycle/,
  );
  assert.throws(
    () => verify(new Map([["server/store/a.ts", 'import "../viewer/ui.ts"']])),
    /adapters/,
  );
  assert.throws(
    () => verify(new Map([["server/store/utils.ts", "export {}"]])),
    /domain/,
  );
});
test("entry point and adapters may share a store", () => {
  assert.doesNotThrow(() =>
    verify(
      new Map([
        ["server/cli.ts", 'import "./store/read.ts";import "./mcp/tool.ts"'],
        ["server/mcp/tool.ts", 'import "../store/read.ts"'],
        ["server/store/read.ts", 'import "node:sqlite"'],
      ]),
    ),
  );
});

test("restrict the validator import to the lesson boundary", () => {
  const check = (file: string, dep: string) =>
    verify(new Map([[file, `import "${dep}"`]]));
  assert.doesNotThrow(() =>
    check("server/lessons/validate.ts", "ajv/dist/2020.js"),
  );
  assert.throws(
    () => check("server/lessons/validate.ts", "ajv"),
    /Unsupported/,
  );
  assert.throws(
    () => check("server/lessons/contract.ts", "ajv/dist/2020.js"),
    /Unsupported/,
  );
  assert.throws(
    () => check("server/lessons/validate.ts", "../mcp/serve.ts"),
    /adapters/,
  );
});

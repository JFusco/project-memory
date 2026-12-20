import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import ts from "typescript";
export function verify(files) {
  const seen = new Set(),
    pending = new Set();
  function visit(file) {
    if (pending.has(file)) throw Error("Import cycle at " + file);
    if (seen.has(file)) return;
    if (
      /\/(?:utils|helpers|services|types)(?:\/|\.)/.test(file) ||
      (/^server\/[^/]+\.ts$/.test(file) && file !== "server/cli.ts")
    )
      throw Error("Use a domain and operation name: " + file);
    const code = files.get(file);
    if (!code) throw Error("Outside source: " + file);
    if (code.split("\n").length > 180) throw Error("Split operation: " + file);
    pending.add(file);
    for (const { fileName } of ts.preProcessFile(code, true, true)
      .importedFiles) {
      if (fileName.startsWith("node:")) continue;
      if (
        file === "server/lessons/validate.ts" &&
        fileName === "ajv/dist/2020.js"
      )
        continue;
      const dep = join(dirname(file), fileName);
      if (!fileName.startsWith(".") || !dep.startsWith("server/"))
        throw Error("Unsupported import: " + fileName);
      if (
        /^server\/(?:store|projects|privacy|retention|sessions|retrieval|lessons|decisions|handoffs|capture)\//.test(
          file,
        ) &&
        /^server\/(?:agents|viewer|mcp|brain)\//.test(dep)
      )
        throw Error("Core cannot depend on adapters");
      visit(dep);
    }
    pending.delete(file);
    seen.add(file);
  }
  for (const file of files.keys()) visit(file);
}
if (import.meta.main)
  verify(
    new Map(
      globSync("server/**/*.ts").map((file) => [
        file,
        readFileSync(file, "utf8"),
      ]),
    ),
  );

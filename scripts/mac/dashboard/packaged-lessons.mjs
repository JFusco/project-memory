// Installed as server/lessons/compile.ts in the Mac bundle. Discovery
// never loads the generated checks or their Unicode dependency.
import { createRequire } from "node:module";

export function compile() {
  const require = createRequire(import.meta.url);
  return require("./checks.cjs");
}

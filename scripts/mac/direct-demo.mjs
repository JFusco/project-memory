import { serveDemo } from "../../server/agents/codex/demo-stdio.ts";
import { pickExample } from "../../server/agents/ask/mac.ts";
import { resumeDemo } from "../../server/agents/codex/resume-demo.ts";

// Separate opt-in demo, never part of the normal task or lesson tool catalog.
if (process.argv.length !== 3 || process.argv[2] !== "--synthetic")
  throw Error("Only --synthetic is supported");
const demo = resumeDemo(process.cwd(), pickExample);
serveDemo(process.stdin, process.stdout, demo);

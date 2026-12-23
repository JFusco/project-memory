import { automaticRecipient, recipients } from "./recipient.ts";

export type EnrollmentRequest = {
  home: string;
  checkout: string;
  setup?: string;
  setupId?: string;
  action:
    | "status"
    | "enable"
    | "withdraw"
    | "apply"
    | "revoke"
    | "reconcile"
    | "requalify";
  agents: string[];
  builds: Record<string, string>;
  expected?: string;
};

export function localProvider(agent: string) {
  if (!automaticRecipient(agent)) throw Error("Unsupported route");
  return "pm.local." + agent;
}

export function hash(s: unknown): s is string {
  return typeof s === "string" && /^[a-f0-9]{64}$/.test(s);
}

export function selectedAgents(input: string[]) {
  if (
    !Array.isArray(input) ||
    !input.every(automaticRecipient) ||
    new Set(input).size !== input.length
  )
    throw Error("Invalid clients");
  return recipients.filter((agent) => input.includes(agent));
}

// The native and engine lists both have to permit a new sender before use.
// Existing grants can still be listed and removed if support is suspended.
export function supportedSender(agent: string) {
  return ["claude", "codex", "grok"].includes(agent);
}

export function qualified(builds: Record<string, string>) {
  if (!builds || typeof builds !== "object" || Array.isArray(builds))
    throw Error("Invalid builds");
  const entries = Object.entries(builds).sort(([a], [b]) =>
    a < b ? -1 : a > b ? 1 : 0,
  );
  for (const [route, build] of entries) {
    if (!supportedSender(route)) throw Error("Unsupported route");
    if (!hash(build)) throw Error("Invalid build");
  }
  return Object.fromEntries(entries);
}

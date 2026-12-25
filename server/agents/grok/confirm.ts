import { randomUUID } from "node:crypto";
import type { SubmissionPreview } from "../../lessons/inbox/confirm-submission.ts";

// Only the private authenticated control channel carries the preview.
// A denial ends preview eligibility for this connection.
export function confirmGrok(
  preview: SubmissionPreview,
  control: (
    message: object,
    limit: number,
    until: number,
  ) => Record<string, unknown>,
) {
  const nonce = randomUUID();
  // Allow the native 90-second window plus bounded transit and rendering.
  const until = performance.now() + 95_000;
  const reply = control({ phase: "confirm", nonce, ...preview }, 512, until);
  if (reply?.nonce !== nonce || Object.keys(reply).length !== 2)
    throw Error("Invalid confirmation");
  if (reply.denied === "true") return false;
  if (reply.confirmed !== "yes" || performance.now() >= until)
    throw Error("Confirmation unavailable");
  return true;
}

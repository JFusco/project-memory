import { connect } from "node:net";
import { lstatSync, unlinkSync } from "node:fs";
import { owned } from "../privacy/storage.ts";
// Recover only the same owner-only socket that refused our connection.
export async function recover(path: string) {
  const prior = lstatSync(path, { throwIfNoEntry: false });
  if (!prior) return;
  owned(path, "socket");
  await new Promise<void>((resolve, reject) => {
    const probe = connect(path);
    probe.setTimeout(1000);
    probe.once("connect", () => {
      probe.destroy();
      reject(Error("Already listening"));
    });
    probe.once("timeout", () => probe.destroy(Error("Busy")));
    probe.once("error", (error: NodeJS.ErrnoException) => {
      try {
        if (error.code !== "ECONNREFUSED") throw error;
        const current = lstatSync(path);
        if (
          prior.dev !== current.dev ||
          prior.ino !== current.ino ||
          prior.birthtimeMs !== current.birthtimeMs
        )
          throw Error("Socket changed");
        owned(path, "socket");
        unlinkSync(path);
        resolve();
      } catch (e) {
        reject(e);
      }
    });
  });
}

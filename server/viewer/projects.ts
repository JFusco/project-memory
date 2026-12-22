import { readdirSync, existsSync } from "node:fs";
import { policy } from "../store/access.ts";
import { read } from "../store/read.ts";
import { storage } from "../privacy/storage.ts";
import { learningEpoch } from "../projects/learning.ts";

export function projects(home: string) {
  if (!existsSync(home)) return [];
  return readdirSync(storage(home))
    .filter((file) => /^[0-9a-f]{64}\.sqlite$/.test(file))
    .flatMap((file) => {
      const key = file.split(".")[0];
      try {
        return read(home, key, (s) => {
          const p = policy(s);
          return [
            {
              key,
              name: p.name,
              events: Boolean(p.events),
              baselineAvailable: true,
              explorerAvailable: true,
              ...(learningEpoch(s, key) ? { lessonsVersion: 1 } : {}),
            },
          ];
        });
      } catch (error) {
        if (
          error instanceof Error &&
          (error.message === "Disabled project" ||
            ("errcode" in error && error.errcode === 776))
        )
          return [];
        throw error;
      }
    });
}

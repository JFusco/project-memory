import { statSync } from "node:fs";
import { defaultHome, storage } from "./storage.ts";
export function isolatedHome(home: string) {
  const isolated = storage(home);
  try {
    const original = statSync(defaultHome(), { bigint: true });
    const candidate = statSync(isolated, { bigint: true });
    if (original.dev === candidate.dev && original.ino === candidate.ino)
      throw Error("Default home");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return isolated;
}

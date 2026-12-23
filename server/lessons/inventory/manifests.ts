import { uniqueJson } from "../../privacy/json-members.ts";
import { testDescriptor } from "./descriptor.ts";

export const manifestLimit = 64 * 1024;

// Batch records count bytes, not characters. A missing record may mean an
// absent package or a missing object. The pinned tree must agree either way.
export function manifests(data: Buffer, commits: string[]) {
  const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  let at = 0;
  const records = commits.map((id, index) => {
    const end = data.indexOf(10, at);
    if (end < 0) throw Error();
    const header = decoder.decode(data.subarray(at, end));
    at = end + 1;
    if (header === id + ":package.json missing") return;
    const match = /^([a-f0-9]+) blob (0|[1-9][0-9]*)$/.exec(header);
    if (!match || match[1].length !== id.length) throw Error();
    const size = Number(match[2]);
    if (size > manifestLimit || data[at + size] !== 10) throw Error();
    const body = decoder.decode(data.subarray(at, at + size));
    at += size + 1;
    try {
      return {
        blob: match[1],
        descriptor: testDescriptor(uniqueJson(body, 128)),
      };
    } catch (error) {
      // A present but malformed parent has no comparable selector. Retain
      // its blob identity for the tree check. A malformed current file fails.
      if (index !== 1 || !(error instanceof SyntaxError)) throw error;
      return { blob: match[1], descriptor: undefined };
    }
  });
  if (at !== data.length) throw Error();
  return records;
}

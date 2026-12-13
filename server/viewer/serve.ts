import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { chmodSync } from "node:fs";
import { join } from "node:path";
import { storage } from "../privacy/storage.ts";
import { request } from "./request.ts";
import { recover } from "./socket.ts";
export async function serveViewer(
  home: string,
  report: (key: string) => void = (key) =>
    console.log("Pair this tab using the temporary key " + key),
) {
  const key = randomBytes(12).toString("base64url");
  const path = join(storage(home, true), "viewer.sock");
  if (Buffer.byteLength(path) > 100) throw Error("Socket path too long");
  await recover(path);
  const server = createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (
      req.method !== "POST" ||
      req.url !== "/" ||
      req.headers["x-memory-key"] !== key
    ) {
      res.writeHead(403).end("{}");
      return;
    }
    try {
      let data = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        data += chunk;
        if (Buffer.byteLength(data) > 8192) throw Error();
      }
      res.end(JSON.stringify(request(home, JSON.parse(data))));
    } catch {
      res.writeHead(409).end("{}");
    }
  });
  server.requestTimeout = 5000;
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(path, () => {
      chmodSync(path, 0o600);
      report(key);
      resolve();
    });
  });
  const stop = () => {
    server.close();
    server.closeAllConnections();
  };
  for (const signal of ["SIGTERM", "SIGINT", "SIGHUP"] as const) {
    process.once(signal, stop);
    server.once("close", () => process.removeListener(signal, stop));
  }
  return server;
}

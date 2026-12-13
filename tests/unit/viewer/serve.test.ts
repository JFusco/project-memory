import { test } from "node:test";
import { request } from "node:http";
import { join } from "node:path";
import { statSync, rmSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { serveViewer } from "../../../server/viewer/serve.ts";
test("owner socket recovers a dead endpoint, refuses takeover and requires pairing", async (t) => {
  const home = mkdtempSync("/tmp/pm-view-");
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const socketPath = join(home, "viewer.sock");
  execFileSync(process.execPath, [
    "-e",
    'process.umask(0o077);require("net").createServer().listen(process.argv[1],()=>process.exit())',
    socketPath,
  ]);
  let key = "";
  const server = await serveViewer(home, (k) => {
    key = k;
  });
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  assert.equal(statSync(socketPath).mode & 0o777, 0o600);
  await assert.rejects(serveViewer(home), /listening/);
  const send = (secret?: string, body = '{"action":"projects"}') =>
    new Promise((resolve, reject) => {
      const req = request(
        {
          method: "POST",
          socketPath,
          agent: false,
          headers: secret ? { "x-memory-key": secret } : {},
        },
        (res) => {
          res.resume();
          resolve(res.statusCode);
        },
      );
      req.on("error", reject);
      req.end(body);
    });
  assert.equal(await send(), 403);
  assert.equal(await send("wrong"), 403);
  assert.equal(await send(key), 200);
  assert.equal(await send(key, "x".repeat(8500)), 409);
});

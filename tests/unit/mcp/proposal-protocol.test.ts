import assert from "node:assert/strict";
import { test } from "node:test";
import { draftSchema } from "../../../server/lessons/contract.ts";
import { call, draft, meta, pipe, request, wire } from "./proposal-pipe.ts";

const clientInfo = { name: "arbitrary client", version: "1" };
const init = {
  protocolVersion: "2025-11-25",
  capabilities: { roots: { listChanged: true } },
  clientInfo,
};
const info = { name: "project_memory_proposals", version: "0.1.0" };
const versions = ["2026-07-28", "2025-11-25"];

test("legacy initialization negotiates, waits for initialized, allows ping and never recycles IDs", async (t) => {
  const { ask, input, submitted } = pipe(t);
  const legacy = { name: "suggest_lesson", arguments: draft };
  const first = await ask(request(1, "initialize", init));
  assert.equal(first.result.protocolVersion, versions[1]);
  assert.deepEqual(first.result.capabilities, { tools: {} });
  assert.deepEqual(first.result.serverInfo, info);
  assert.deepEqual((await ask(request(2, "ping", {}))).result, {});
  assert.equal(
    (await ask(request(3, "tools/call", legacy))).error.code,
    -32602,
  );
  assert.deepEqual(submitted, []);
  input.write(wire(request(undefined, "notifications/initialized", {})));
  const list = await ask(request(4, "tools/list", {}));
  assert.equal(list.result.tools.length, 1);
  assert.equal(list.result.ttlMs, undefined);
  assert.equal(list.result.cacheScope, undefined);
  assert.equal(
    (await ask(request(8, "tools/call", { ...legacy, arguments: {} }))).result
      .isError,
    true,
  );
  assert.equal(list.result.tools[0].description, first.result.instructions);
  assert.equal(
    (await ask(request(5, "tools/call", legacy))).result.content[0].type,
    "text",
  );
  for (const id of [1, 2, 3, 4, 5])
    assert.equal(
      (await ask(request(id, "tools/call", legacy))).error.code,
      -32600,
    );
  assert.equal((await ask(call(6))).error.code, -32602);
  assert.equal((await ask(request(7, "initialize", init))).error.code, -32601);
  assert.deepEqual(submitted, [{ ...draft, version: 1 }]);
});

test("malformed legacy negotiation has no effect and an unknown revision negotiates the supported legacy version", async (t) => {
  const { ask } = pipe(t);
  for (const patch of [
    { protocolVersion: 1 },
    { clientInfo: [] },
    { capabilities: null },
    { capabilities: { roots: { listChanged: 0 } } },
  ])
    assert.equal(
      (await ask(request(1, "initialize", { ...init, ...patch }))).error.code,
      -32602,
    );
  assert.equal(
    (
      await ask(
        request(2, "initialize", { ...init, protocolVersion: "2024-11-05" }),
      )
    ).result.protocolVersion,
    "2025-11-25",
  );
});

test("modern discovery advertises only the closed suggestion contract and caller guidance", async (t) => {
  const { ask, submitted } = pipe(t);
  const { result } = await ask(request("info", "server/discover"));
  assert.equal(result.resultType, "complete");
  assert.deepEqual(result.supportedVersions, versions);
  assert.deepEqual(result.capabilities, { tools: {} });
  assert.deepEqual(result._meta, {
    "io.modelcontextprotocol/serverInfo": info,
  });
  const { result: list } = await ask(request("list", "tools/list"));
  for (const response of [result, list]) {
    assert.equal(response.ttlMs, 0);
    assert.equal(response.cacheScope, "private");
  }
  assert.equal(list.resultType, "complete");
  assert.equal(list.tools.length, 1);
  const tool = list.tools[0];
  assert.equal(tool.name, "suggest_lesson");
  const { operation, symptom, problem, fix, check } = draftSchema.properties;
  assert.deepEqual(tool.inputSchema, {
    ...draftSchema,
    properties: { operation, symptom, problem, fix, check },
    required: ["operation", "symptom", "problem", "fix", "check"],
  });
  assert.equal(tool.description, result.instructions);
  for (const part of [
    "primary session",
    "once per correction",
    "successful check",
    "withhold the ordinary call",
    "matching commit",
    "independent outcome",
    "eligible result",
    "eligible:true",
    "findings:[{id,evidence:[check or source]}]",
    "control characters",
    "240 UTF-16 code units",
    "finding ID",
    "evidence kind",
    "checkout and revision",
    "Never redirect",
    "Omit review IDs",
  ])
    assert.ok(tool.description.includes(part));
  assert.deepEqual(submitted, []);
});

test("modern direct calls validate both metadata fields every time, with explicit version errors", async (t) => {
  const { ask, submitted } = pipe(t);
  const params = { name: "suggest_lesson", arguments: draft };
  const send = (_meta: unknown) =>
    ask(request("same", "tools/call", { ...params, _meta }));
  const direct = (await send(meta)).result;
  assert.equal(direct.resultType, "complete");
  assert.equal(direct.ttlMs, undefined);
  assert.equal(direct.cacheScope, undefined);
  const unsafe = await send({
    ...meta,
    "io.modelcontextprotocol/protocolVersion": "DO_NOT_REFLECT",
  });
  assert.equal(unsafe.error.code, -32602);
  assert.doesNotMatch(JSON.stringify(unsafe), /DO_NOT_REFLECT/);
  const version = "io.modelcontextprotocol/protocolVersion";
  const caps = "io.modelcontextprotocol/clientCapabilities";
  for (const invalid of [
    undefined,
    null,
    [],
    {},
    { [version]: versions[0] },
    { [caps]: {} },
    { ...meta, [version]: 42 },
    { ...meta, [caps]: null },
    { ...meta, [caps]: [] },
    { ...meta, [caps]: { extensions: { invalid: true } } },
  ])
    assert.equal((await send(invalid)).error.code, -32602);
  assert.deepEqual((await send({ ...meta, [version]: "1900-01-01" })).error, {
    code: -32022,
    message: "Unsupported protocol version",
    data: { supported: versions, requested: "1900-01-01" },
  });
  assert.equal((await ask(request(1, "initialize", init))).error.code, -32602);
  assert.deepEqual(submitted, [{ ...draft, version: 1 }]);
  await send({ ...meta, "io.modelcontextprotocol/clientInfo": clientInfo });
  assert.equal(submitted.length, 2);
});

test("protocol errors stay fixed and never expose input or other tool catalogs", async (t) => {
  const { ask, input, submitted, replies } = pipe(t);
  for (const bad of [
    null,
    1.2,
    false,
    [],
    {},
    Number.MAX_SAFE_INTEGER + 1,
    "x".repeat(129),
  ]) {
    const reply = await ask(call(bad));
    assert.equal(reply.id, null);
    assert.equal(reply.error.code, -32600);
  }
  for (const frame of [
    [],
    null,
    { ...call(1), jsonrpc: "1.0" },
    { ...call(1), extra: "DO_NOT_REFLECT" },
  ])
    assert.equal((await ask(frame)).error.code, -32600);
  const hidden = "DO_NOT_REFLECT";
  input.write(wire(call(undefined)));
  input.write(wire(request(undefined, "notifications/initialized", {})));
  assert.equal((await ask(request(2, hidden))).error.code, -32601);
  for (const params of [
    { name: hidden },
    { name: "list_tasks" },
    { name: "report_lesson" },
    { name: "retain_lesson", arguments: draft },
    { name: "suggest_lesson", origin: hidden, arguments: draft },
  ])
    assert.equal(
      (await ask(request(3, "tools/call", { ...params, _meta: meta }))).error
        .code,
      -32602,
    );
  assert.doesNotMatch(
    replies.join(""),
    /DO_NOT_REFLECT|list_tasks|report_lesson|nested tests/,
  );
  assert.deepEqual(submitted, []);
});

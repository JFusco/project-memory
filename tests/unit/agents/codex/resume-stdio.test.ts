import assert from "node:assert/strict";
import { PassThrough, Writable } from "node:stream";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { serveResume } from "../../../../server/agents/codex/resume-stdio.ts";
import { resumeDemo } from "../../../../server/agents/codex/resume-demo.ts";
import { call, root } from "./demo-call.ts";

test("a tool call without an ID silently closes the offer", async (t) => {
  const input = new PassThrough(),
    output = new PassThrough();
  t.after(() => {
    input.end();
    output.end();
  });
  const replies: string[] = [];
  let opened = 0;
  output.setEncoding("utf8").on("data", (line: string) => replies.push(line));
  serveResume(
    input,
    output,
    resumeDemo(root, async () => {
      opened++;
      return 0;
    }),
  );
  const send = (frame: unknown) => input.write(JSON.stringify(frame) + "\n");
  send(call("prepare_resume"));
  await setImmediate();
  assert.match(replies.shift()!, /number/);
  send({ ...call("resume_example", 2), id: undefined });
  await setImmediate();
  assert.deepEqual(replies, []);
  assert.equal(opened, 0);
  send(call("resume_example", 2));
  await setImmediate();
  assert.equal(replies.length, 1);
  assert.deepEqual(JSON.parse(replies[0]), {
    jsonrpc: "2.0",
    id: 2,
    result: { content: [{ type: "text", text: '{"status":"closed"}' }] },
  });
  assert.equal(opened, 0);
});

test("selection requires a completed preparation write", async () => {
  for (const timing of ["same chunk", "write pending", "written"]) {
    const input = new PassThrough();
    let opened = 0;
    const replies: string[] = [];
    let release: (() => void) | undefined;
    const output = new Writable({
      write(data, _encoding, done) {
        replies.push(data.toString());
        if (replies.length === 1) release = done;
        else done();
      },
    });
    serveResume(
      input,
      output,
      resumeDemo(root, async () => {
        opened++;
        return 1;
      }),
    );
    const prepare = JSON.stringify(call("prepare_resume")) + "\n";
    const select = JSON.stringify(call("resume_example", 2)) + "\n";
    input.write(timing === "same chunk" ? prepare + select : prepare);
    await setImmediate();
    assert.ok(release);
    if (timing === "written") release();
    if (timing !== "same chunk") input.write(select);
    await setImmediate();
    if (timing !== "written") release();
    await setImmediate();
    input.end();
    output.end();
    assert.equal(opened, timing === "written" ? 1 : 0, timing);
    assert.equal(replies.length, 2);
    assert.equal(
      replies[1].includes("Release checklist"),
      timing === "written",
      timing,
    );
  }
});

for (const order of ["discovery first", "selection first"]) {
  test("one input chunk with overlapping reply IDs, " + order, async () => {
    for (const discoveryId of [2, 3]) {
      const input = new PassThrough(),
        output = new PassThrough();
      const replies: string[] = [];
      output
        .setEncoding("utf8")
        .on("data", (line: string) => replies.push(line));
      const demo = resumeDemo(root, async () => 0);
      serveResume(input, output, demo);
      input.write(JSON.stringify(call("prepare_resume")) + "\n");
      await setImmediate();
      assert.match(replies.shift()!, /number/);
      const frames = [
        { method: "tools/list", id: discoveryId },
        call("resume_example", 2),
      ];
      if (order === "selection first") frames.reverse();
      input.write(
        frames.map((frame) => JSON.stringify(frame)).join("\n") + "\n",
      );
      await setImmediate();
      const ids = replies.map((line) => JSON.parse(line).id);
      const selected = replies.filter((line) =>
        line.includes("Inventory totals"),
      );
      input.end();
      output.end();
      if (discoveryId === 2) {
        assert.equal(selected.length, 0);
        assert.deepEqual(ids, [2]);
      } else {
        assert.equal(selected.length, 1);
        assert.equal(JSON.parse(selected[0]).id, 2);
        assert.deepEqual(ids.sort(), [2, 3]);
      }
    }
  });
}

test("a selection waiting behind discovery must still be valid at write time", async () => {
  for (const event of [
    "collision",
    "cancel",
    "expiry",
    "disconnect",
    "distinct",
  ]) {
    const input = new PassThrough();
    const selected: number[] = [];
    let release: (() => void) | undefined;
    let now = 0,
      picks = 0;
    const output = new Writable({
      write(data, _encoding, done) {
        const { id } = JSON.parse(data.toString());
        if (data.toString().includes("Inventory totals")) selected.push(id);
        if (id === 3) release = done;
        else done();
      },
    });
    serveResume(
      input,
      output,
      resumeDemo(
        root,
        async () => {
          picks++;
          return 0;
        },
        () => now,
      ),
    );
    const send = (frame: unknown) => input.write(JSON.stringify(frame) + "\n");
    send(call("prepare_resume"));
    await setImmediate();
    send({ method: "tools/list", id: 3 });
    await setImmediate();
    assert.ok(release);
    send(call("resume_example", 2));
    await setImmediate();
    assert.equal(picks, 1);
    assert.deepEqual(selected, []);
    if (event === "collision") send({ method: "tools/list", id: 2 });
    if (event === "distinct") send({ method: "tools/list", id: 4 });
    if (event === "cancel")
      send({ method: "notifications/cancelled", params: { requestId: 2 } });
    if (event === "expiry") now = 120000;
    if (event === "disconnect") input.end();
    await setImmediate();
    release();
    await setImmediate();
    input.end();
    output.end();
    assert.deepEqual(selected, event === "distinct" ? [2] : [], event);
  }
});

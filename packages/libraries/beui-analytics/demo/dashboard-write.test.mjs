import Anthropic from "@anthropic-ai/sdk";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { after, test } from "node:test";
import { createServer } from "vite";

// This test process replaces both remote services. No credentials or network required.
process.env.ANTHROPIC_API_KEY = "unused-in-mocked-turn";
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
});
after(() => server.close());
const { chatApi } = await server.ssrLoadModule("/demo/chat-api.ts");
const { suppliedDashboards } = await server.ssrLoadModule("/demo/dashboard.ts");
const id = "art_test";
const question = "Update the same dashboard with my selected site.";
const composed = {
  type: "tool_use",
  name: "compose_reply",
  id: "answer",
  input: {
    program: 'root = Conversation([item])\nitem = Metric("Birch", 0.75, "percent")',
    saveAfterDisplay: true,
  },
};
const direct = {
  type: "tool_use",
  name: "save_data_dashboard",
  id: "save",
  input: { title: "Sites" },
};
async function run(t, calls, mode, params = {}) {
  const edits = [],
    events = [];
  t.mock.method(globalThis, "fetch", () => {
    throw Error("Unexpected network call");
  });
  t.mock.method(Anthropic.Messages.prototype, "stream", () => {
    const call = calls.shift();
    assert(call, "The agent should not need another turn to execute a requested save");
    return {
      on() {},
      finalMessage: async () => ({
        stop_reason: call.type === "text" ? "end_turn" : "tool_use",
        content: [call],
      }),
    };
  });
  t.mock.method(Anthropic.Messages.prototype, "create", async () => ({
    stop_reason: "end_turn",
    content: [{ type: "text", text: JSON.stringify({ mode }) }],
  }));
  t.mock.method(suppliedDashboards, "edit", async (args) => {
    edits.push(args);
    return "]]>openui:content?artifact_id=art_test&version=2\nroot = Dashboard()";
  });
  const req = Readable.from([
    JSON.stringify({
      question,
      history: [],
      artifactId: id,
      selections: [{ field: "Site", value: "Birch" }],
      filters: { category: "All channels", range: { from: "2026-12-01", to: "2026-12-08" } },
      ...params,
    }),
  ]);
  req.method = "POST";
  req.headers = { "content-type": "application/json" };
  await chatApi(req, {
    on() {},
    writeHead() {},
    flushHeaders() {},
    write(line) {
      events.push(JSON.parse(line));
    },
    end() {},
  });
  assert.equal(events.at(-1)?.type, "run.completed", JSON.stringify(events));
  assert.equal(calls.length, 0);
  assert.equal(events.filter((e) => e.artifact?.id === id).length, edits.length);
  return edits;
}
test("a deferred edit is executed before completion without another model decision", async (t) => {
  const edits = await run(t, [composed], "edit");
  assert.equal(edits.length, 1);
  assert.equal(edits[0].id, id);
  assert.match(edits[0].prompt, /Birch/);
});
test("a chat-only request cannot authorize a deferred save", async (t) => {
  assert.deepEqual(await run(t, [composed], "none", { question: "Show options only." }), []);
});
test("a direct edit followed by a display cannot write twice", async (t) => {
  assert.equal((await run(t, [direct, composed], "edit")).length, 1);
});
test("a submitted dashboard action survives a text-only answer", async (t) => {
  const edits = await run(t, [{ type: "text", text: "Birch selected." }], "none", {
    applySelection: true,
  });
  assert.equal(edits.length, 1);
  assert.equal(edits[0].id, id);
});

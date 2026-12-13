import { describe, expect, it, vi } from "vitest";
import { fetchLLM } from "../../adapters/fetchLLM";
import { agUIAdapter } from "../../stream/adapters/ag-ui";
import { processStreamedMessage } from "../../stream/processStreamedMessage";
import { EventType } from "../../types";
import { makeStore } from "./__helpers/makeStore";

const response = (...events: object[]) =>
  new Response(events.map((event) => "data:" + JSON.stringify(event) + "\n\n").join(""));
const text = (messageId: string, delta: string, role = "assistant") => ({
  type: "TEXT_MESSAGE_CHUNK",
  messageId,
  delta,
  role,
});
const user = { role: "user", content: "start" } as const;
const finished = { type: "RUN_FINISHED", threadId: "t", runId: "r" };
const pause = {
  ...finished,
  outcome: {
    type: "interrupt",
    interrupts: [
      { id: "a", reason: "approval" },
      { id: "b", reason: "input" },
    ],
  },
};
const answers = [
  { interruptId: "a", status: "resolved" as const, payload: { approved: false } },
  { interruptId: "b", status: "cancelled" as const },
];

function setup(...runs: Response[]) {
  const request = vi.fn<typeof fetch>(async () => {
    const next = runs.shift();
    if (!next) throw new Error("Unexpected request");
    return next;
  });
  const llm = fetchLLM({ streamAdapter: agUIAdapter(), url: "/agent", fetch: request });
  const store = makeStore({ send: llm.send, streamProtocol: llm.streamProtocol });
  store.setState({ selectedThreadId: "t" });
  const body = (index: number) => JSON.parse(String(request.mock.calls[index]?.[1]?.body));
  return { store, get: store.getState, request, body };
}

describe("AG-UI through fetchLLM and the chat store", () => {
  it("preserves message boundaries, explicit roles and omitted continuation ids", async () => {
    const { get } = setup(
      response(
        text("a", "Hello"),
        { type: "TEXT_MESSAGE_CHUNK", delta: "!" },
        text("b", "World"),
        text("u", "user", "user"),
        { type: "TEXT_MESSAGE_CHUNK", delta: " input" },
        { type: "TEXT_MESSAGE_START", messageId: "s", role: "system" },
        { type: "TEXT_MESSAGE_CONTENT", messageId: "s", delta: "system" },
        text("d", "developer", "developer"),
        finished,
      ),
    );
    await get().processMessage(user);
    expect(get().threadError).toBeNull();
    expect(get().messages.slice(1)).toMatchObject([
      { id: "a", role: "assistant", content: "Hello!" },
      { id: "b", role: "assistant", content: "World" },
      { id: "u", role: "user", content: "user input" },
      { id: "s", role: "system", content: "system" },
      { id: "d", role: "developer", content: "developer" },
    ]);
  });

  it("closes chunk calls when the id changes and at EOF", async () => {
    const marked: string[] = [];
    const result = await processStreamedMessage({
      response: response(
        { type: "TOOL_CALL_CHUNK", toolCallId: "c", toolCallName: "find", delta: '{"city":' },
        { type: "TOOL_CALL_CHUNK", delta: '"Pune"}' },
        { type: "TOOL_CALL_CHUNK", toolCallId: "d", toolCallName: "next", delta: "{}" },
      ),
      createMessage: vi.fn(),
      updateMessage: vi.fn(),
      markToolExecuting: (id) => marked.push(id),
    });
    expect(marked).toEqual(["c", "d"]);
    expect(result?.toolCalls?.map((tc) => tc.function.arguments)).toEqual([
      '{"city":"Pune"}',
      "{}",
    ]);
  });

  it("applies patches and replaces history while retaining omitted display roles", async () => {
    const activity = { messageId: "p", activityType: "progress" };
    const { get, body } = setup(
      response(
        { type: "STATE_SNAPSHOT", snapshot: { list: [] } },
        { type: "STATE_DELTA", delta: [{ op: "add", path: "/list/-", value: 2 }] },
        { type: "ACTIVITY_SNAPSHOT", ...activity, content: { step: 1, title: "first" } },
        { type: "ACTIVITY_SNAPSHOT", ...activity, replace: false, content: {} },
        {
          type: "ACTIVITY_DELTA",
          ...activity,
          patch: [{ op: "replace", path: "/step", value: 2 }],
        },
        { type: "REASONING_MESSAGE_START", messageId: "why", role: "reasoning" },
        { type: "REASONING_MESSAGE_CONTENT", messageId: "why", delta: "Checking" },
        { type: "REASONING_MESSAGE_CHUNK", delta: " sources" },
        { type: "REASONING_MESSAGE_END", messageId: "why" },
        {
          type: "REASONING_ENCRYPTED_VALUE",
          subtype: "message",
          entityId: "why",
          encryptedValue: "opaque",
        },
        text("old", "replaced"),
        { type: "MESSAGES_SNAPSHOT", messages: [{ id: "a", role: "assistant", content: "saved" }] },
        text("a", " answer"),
        finished,
      ),
      response(finished),
    );
    await get().processMessage(user);
    expect(get().threadError).toBeNull();
    expect(get().agentState).toEqual({ list: [2] });
    expect(get().messages).toMatchObject([
      { id: "a", role: "assistant", content: "saved answer" },
      { id: "p", role: "activity", content: { step: 2, title: "first" } },
      { id: "why", role: "reasoning", content: "Checking sources", encryptedValue: "opaque" },
    ]);
    await get().processMessage(user);
    expect(body(1).state).toEqual({ list: [2] });
    expect(body(1).messages.map((m: { role: string }) => m.role)).toEqual(["assistant", "user"]);
  });

  it("does not partially apply an invalid JSON patch", async () => {
    const { get } = setup(
      response(
        { type: "STATE_SNAPSHOT", snapshot: { x: 1 } },
        {
          type: "STATE_DELTA",
          delta: [
            { op: "replace", path: "/x", value: 2 },
            { op: "remove", path: "/missing" },
          ],
        },
      ),
    );
    await get().processMessage(user);
    expect(get().threadError).toBeInstanceOf(Error);
    expect(get().agentState).toEqual({ x: 1 });
  });

  it("requires exactly one response per interrupt and resumes without another user turn", async () => {
    const { get, request, body } = setup(
      response(pause),
      response(text("a", "continued"), finished),
    );
    await get().processMessage(user);
    expect(get().interrupts).toEqual(pause.outcome.interrupts);
    await get().processMessage(user);
    await get().resumeRun(answers.slice(0, 1));
    await get().resumeRun([answers[0]!, answers[0]!]);
    await get().resumeRun([...answers.slice(0, 1), { interruptId: "wrong", status: "cancelled" }]);
    expect(request).toHaveBeenCalledOnce();
    expect(get().threadError).toBeInstanceOf(Error);
    await get().resumeRun(answers);
    expect(body(1)).toMatchObject({ threadId: "t", messages: body(0).messages, resume: answers });
    expect(body(1).runId).not.toBe(body(0).runId);
    expect(get().interrupts).toEqual([]);
    expect(get().threadError).toBeNull();
    expect(get().messages.map((m) => m.content)).toEqual(["start", "continued"]);
  });

  it("keeps failed resumes retryable and isolates pending state per thread", async () => {
    const { get } = setup(
      response({ type: "STATE_SNAPSHOT", snapshot: { x: 1 } }, pause),
      response({ type: "RUN_ERROR", message: "retry" }),
      response(finished),
    );
    await get().processMessage(user);
    await get().resumeRun(answers);
    expect(get().threadError?.message).toBe("retry");
    expect(get().interrupts).toHaveLength(2);
    get().selectThread("other");
    expect(get().interrupts).toEqual([]);
    expect(get().agentState).toBeUndefined();
    get().selectThread("t");
    await Promise.resolve();
    expect(get().interrupts).toHaveLength(2);
    expect(get().agentState).toEqual({ x: 1 });
    await get().resumeRun(answers);
    expect(get().interrupts).toEqual([]);
  });

  it("ignores stale chunks after cancellation even when the transport ignores abort", async () => {
    let release!: () => void;
    const waiting = new Promise<void>((resolve) => {
      release = resolve;
    });
    const store = makeStore({
      streamProtocol: {
        async *parse() {
          await waiting;
          yield { type: EventType.STATE_SNAPSHOT, snapshot: { stale: true } };
        },
      },
    });
    store.setState({ selectedThreadId: "t" });
    const run = store.getState().processMessage(user);
    await new Promise((resolve) => setTimeout(resolve, 0));
    store.getState().switchToNewThread();
    release();
    await run;
    expect(store.getState().agentState).toBeUndefined();
  });
});

it("keeps reused provider step IDs local to each request", async () => {
  const { get } = setup(response(text("step-1", "first")), response(text("step-1", "second")));
  await get().processMessage(user);
  await get().processMessage(user);
  expect(get().messages.map((m) => m.content)).toEqual(["start", "first", "start", "second"]);
  expect(new Set(get().messages.map((m) => m.id)).size).toBe(4);
});

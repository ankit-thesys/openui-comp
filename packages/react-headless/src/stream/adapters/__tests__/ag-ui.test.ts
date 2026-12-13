import { describe, expect, it, vi } from "vitest";
import { agUIAdapter } from "../ag-ui";

async function parse(response: Response, onEvent = vi.fn()) {
  const events = [];
  for await (const event of agUIAdapter({ onEvent }).parse(response)) events.push(event);
  return events;
}

describe("AG-UI SSE", () => {
  it("handles multiline data, comments, split CRLF and split UTF-8", async () => {
    const bytes = new TextEncoder().encode(
      ': keepalive\r\nevent: message\r\ndata:{"type":"CUSTOM",\r\ndata: "value":{"text":"🍃"}\r\ndata: ,"name":"test"}\r\n\r\n',
    );
    const response = new Response(
      new ReadableStream({
        start(controller) {
          for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
          controller.close();
        },
      }),
    );
    const onEvent = vi.fn();
    const events = await parse(response, onEvent);
    expect(events).toEqual([{ type: "CUSTOM", name: "test", value: { text: "🍃" } }]);
    expect(onEvent).toHaveBeenCalledExactlyOnceWith(events[0]);
    expect(response.body?.locked).toBe(false);
  });

  it("keeps single-line routes and flushes a final unterminated record", async () => {
    const events = [
      { type: "STEP_STARTED", stepName: "read" },
      { type: "STEP_FINISHED", stepName: "read" },
    ];
    const onEvent = vi.fn();
    expect(
      await parse(new Response(events.map((e) => "data:" + JSON.stringify(e)).join("\r")), onEvent),
    ).toEqual(events);
    expect(onEvent.mock.calls).toEqual(events.map((event) => [event]));
  });

  it("closes at the sentinel and releases the reader", async () => {
    const cancel = vi.fn();
    const response = new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
        },
        cancel,
      }),
    );
    expect(await parse(response)).toEqual([]);
    expect(cancel).toHaveBeenCalledOnce();
    expect(response.body?.locked).toBe(false);
  });

  it("reports an incomplete event instead of silently losing the turn", async () => {
    await expect(parse(new Response('data: {"type":\n\n'))).rejects.toThrow(
      "Incomplete AG-UI event",
    );
  });
});

it("forwards tools and context while protecting generated request fields", async () => {
  const { fetchLLM } = await import("../../../adapters/fetchLLM");
  const tools = [{ name: "lookup", parameters: {}, description: "Find a city" }];
  const context = [{ description: "City", value: "Pune" }];
  const request = vi.fn<typeof fetch>().mockResolvedValue(new Response());
  const llm = fetchLLM({
    url: "/agent",
    streamAdapter: agUIAdapter(),
    fetch: request,
    body: { tools, context, messages: ["wrong"], threadId: "wrong", runId: "wrong" },
  });
  await llm.send({ threadId: "t", messages: [], signal: new AbortController().signal });
  const body = JSON.parse(String(request.mock.calls[0]?.[1]?.body));
  expect(body).toMatchObject({ tools, context, threadId: "t", messages: [] });
  expect(body.runId).not.toBe("wrong");
});

import Anthropic from "@anthropic-ai/sdk";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod/v4";
import { channels, report, views } from "./data";

const input = z.object({
  history: z
    .array(z.object({ question: z.string().max(1200), answer: z.string().max(4500) }))
    .max(5),
  question: z.string().trim().min(1).max(1200),
  filters: z.object({
    range: z.object({ from: z.iso.date(), to: z.iso.date() }).refine((r) => r.from <= r.to),
    category: z.enum(["All channels", ...channels]),
  }),
});
const result = z.object({ views: z.array(z.enum(views)).max(7), insight: z.string().min(1) });
const answerTool: Anthropic.Tool = {
  name: "present_analysis",
  description: "Select the relevant dashboard views and explain the measured result to the reader.",
  input_schema: {
    type: "object",
    properties: {
      views: {
        type: "array",
        items: { type: "string", enum: [...views] },
        description:
          "Use funnel for stage dropoffs, channels for rates, trend for daily rates, details for counts, share for a signup donut, volume for a traffic treemap, flow for a Sankey showing activation outcomes. Return [] for prose alone.",
      },
      insight: {
        type: "string",
        description: "Brief plain-text answer grounded in the supplied data.",
      },
    },
    required: ["views", "insight"],
    additionalProperties: false,
  },
};
export async function chatApi(req: IncomingMessage, res: ServerResponse) {
  const reject = (status: number, error: string) =>
    res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify({ error }));
  if (req.method !== "POST") {
    reject(405, "Use POST.");
    return;
  }
  if (req.headers.origin && req.headers.origin !== "http://" + req.headers.host) {
    reject(403, "Same-origin requests only.");
    return;
  }
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") {
    reject(415, "Send JSON.");
    return;
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    reject(503, "Configure ANTHROPIC_API_KEY on the demo server.");
    return;
  }
  const abort = new AbortController();
  res.on("close", () => abort.abort());
  const send = (packet: unknown) => {
    if (!res.destroyed && !res.writableEnded) res.write(JSON.stringify(packet) + "\n");
  };
  try {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 36000) {
        reject(413, "Chat request is too large.");
        return;
      }
    }
    let request: unknown;
    try {
      request = JSON.parse(body);
    } catch {
      reject(400, "Invalid JSON.");
      return;
    }
    const parsed = input.safeParse(request);
    if (!parsed.success) {
      reject(400, "Invalid chat request.");
      return;
    }
    const { filters, history, question } = parsed.data;
    const { facts, evidence } = report(filters);
    const client = new Anthropic({ maxRetries: 0, timeout: 90000 });
    res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" });
    res.flushHeaders();
    const messages: Anthropic.MessageParam[] = history.flatMap(({ question, answer }) => [
      { role: "user" as const, content: question },
      { role: "assistant" as const, content: answer },
    ]);
    messages.push({ role: "user", content: question });
    const stream = client.messages.stream(
      {
        model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
        max_tokens: 900,
        system:
          "You are an analytics assistant for a beUI component demo. Use present_analysis to answer the latest question. Select one or more views that answer it. Honor explicit chart choices. Only use supplied observations. Distinguish a rate from percentage-point change. Do not infer causes. For unrelated requests explain available data. Synthetic observations for the active filters follow:\n" +
          JSON.stringify({ facts, evidence }),
        messages,
        tools: [answerTool],
        tool_choice: { type: "tool", name: answerTool.name },
      },
      { signal: abort.signal },
    );
    stream.on("inputJson", (_, partial) => {
      const p = result.partial().safeParse(partial);
      if (p.success && p.data.insight) send({ views: p.data.views ?? [], insight: p.data.insight });
    });
    const message = await stream.finalMessage();
    const tool = message.content.find((b) => b.type === "tool_use" && b.name === answerTool.name);
    const final = result.safeParse(tool?.type === "tool_use" ? tool.input : undefined);
    if (!final.success || message.stop_reason === "max_tokens")
      throw new Error("Incomplete response");
    send({ ...final.data, views: [...new Set(final.data.views)], done: true });
  } catch (e) {
    if (!abort.signal.aborted) {
      const message =
        e instanceof Anthropic.APIError
          ? "Anthropic returned HTTP " +
            e.status +
            ". Check the server key, model access, or account limits."
          : "The chat response could not be completed. Please retry.";
      if (res.headersSent) send({ error: message });
      else reject(500, message);
    }
  } finally {
    if (!res.destroyed && !res.writableEnded) res.end();
  }
}

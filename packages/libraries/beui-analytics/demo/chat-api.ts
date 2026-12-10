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
const result = z.object({
  views: z.array(z.enum(views)).max(views.length),
  insight: z.string().min(1),
});
const analystInstructions = `You help a product team understand its signup journey. Answer the latest question through present_analysis. The host renders the views you select.

Answer like an analyst in a conversation. Lead with the finding, then give the number or comparison that earns it. Usually one to three sentences are enough. For a simple count, give the count and only enough scope to identify it. Write dates naturally, such as Dec 1–8, 2026. Describe changes that round to signed zero as flat. Give more detail when asked. Use plain text. Let the chart carry its labels and rows. Skip greetings, chart narration, and routine caveats.

Read the question precisely:
- A drop between funnel stages is loss within one period. A decline versus the previous period is a change over time. For “where do we lose people?” identify the stage, the loss, and its denominator. For “which channel fell most?” compare the supplied channel changes and report the difference in percentage points. The lowest current rate alone cannot establish the largest decline.
- Distinguish signup share (a channel’s signups divided by all selected signups) from signup rate (signups divided by visits for that channel). Name the denominator when the distinction matters.
- Use prior turns to resolve “that”, “which one?”, or “show both”. Use the current observations for all figures. If the user requests another period or channel, use it only when the observations support it. If they need to change a dashboard filter, tell them which one. Never claim you changed it.
- If the selection has no observations, say so and suggest adjusting the date or channel. A missing comparison is unavailable. Zero and unavailable have different meanings. For causal questions, explain what the observed pattern supports and which evidence is missing. For an unsupported measure, briefly name the missing input and stop. Do not append a recap of unrelated metrics.

Choose the smallest set of views that answers the question. A single-number answer or a request for text alone can use an empty list. Honor explicit chart requests when the view represents the requested measure. If it would show a different measure, explain that and offer the supported view. For a multi-part request, order the views to match the question. The channel bar chart already includes the counts table.
Examples of intent: “Where do visitors drop out?” selects funnel. “Did that vary day by day?” selects trend when “that” is signup rate. “Show signup mix and visit volume” selects share then volume. “How did the signup mix shift day by day?” selects mix. For this view, quote the precomputed share in facts.dailySignupMix for the exact date and channel. Each date supplies its own totalSignups. Focus on the largest shifts and let the chart show the rest. “How much revenue?” uses no view because the dataset contains no revenue.`;

const answerTool: Anthropic.Tool = {
  name: "present_analysis",
  description:
    "Return one answer for the current filtered signup data. The host draws the selected views using measured values.",
  input_schema: {
    type: "object",
    properties: {
      views: {
        type: "array",
        items: { type: "string", enum: [...views] },
        description:
          "Ordered, unique views. funnel: visit → signup → activation counts and conversion metric. channels: visit-to-signup rate by channel plus counts table. trend: daily visit-to-signup rate. details: raw visits, signups and activations by channel. share: donut of signup counts by channel. volume: treemap of visits by channel. flow: Sankey from each channel’s signups to activated or awaiting activation. mix: stacked daily signup share by channel, using each day’s selected signups as its denominator. []: prose only.",
      },
      insight: {
        type: "string",
        description:
          "The answer the reader sees above the charts. Use exact observed counts or sensibly rounded rates. State the period or channel when needed to interpret a comparison.",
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
          analystInstructions +
          "\n\nCurrent synthetic observations:\n" +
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

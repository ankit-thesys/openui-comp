import Anthropic from "@anthropic-ai/sdk";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod/v4";
import { promptOptions } from "../src/prompt-options";
import { channels, program, views } from "./data";

import type { AgentEvent, ToolName } from "./agent-events";
import { category, range, runSignupQuery, scope } from "./dashboard";
const chartViews = z.array(z.enum(views)).max(views.length);
const input = z.object({
  history: z
    .array(
      z.object({
        question: z.string().max(1200),
        answer: z.string().max(6000),
        filters: scope.optional(),
      }),
    )
    .max(5),
  question: z.string().trim().min(1).max(1200),
  filters: scope,
  board: z.object({ title: z.string().max(100), views: chartViews }),
});
const queryArgs = z.object({
  views: chartViews,
  range: range.optional(),
  category: category.optional(),
});
const editArgs = queryArgs.extend({
  views: chartViews.min(1),
  mode: z.enum(["replace", "add"]),
  title: z.string().trim().min(1).max(100),
});
const analystInstructions = `You help a product team understand its signup journey. Use the appropriate tool to retrieve evidence for the latest question. For an explicit request to build, change, or add to the dashboard, call update_dashboard. For an analytical question, call query_signups. After its result, answer in plain text based on that result alone.

Answer like an analyst in a conversation. Lead with the finding, then give the number or comparison that earns it. Usually one to three sentences are enough. For a simple count, give the count and only enough scope to identify it. Write dates naturally, such as Dec 1–8, 2026. Describe changes that round to signed zero as flat. Give more detail when asked. Use plain text. Let the chart carry its labels and rows. Skip greetings, chart narration, and routine caveats.

Read the question precisely:
- A drop between funnel stages is loss within one period. A decline versus the previous period is a change over time. For “where do we lose people?” identify the stage, the loss, and its denominator. For “which channel fell most?” compare the supplied channel changes and report the difference in percentage points. The lowest current rate alone cannot establish the largest decline.
- Distinguish signup share (a channel’s signups divided by all selected signups) from signup rate (signups divided by visits for that channel). Name the denominator when the distinction matters.
- Use prior turns to resolve “that”, “which one?”, or “show both”. Use the current observations for all figures. If the user requests another period or channel, use it only when the observations support it. Pass requested dates or channel to the tool. For follow-ups, inherit the relevant scope. The dashboard changes only through update_dashboard.
- If the selection has no observations, say so and suggest adjusting the date or channel. A missing comparison is unavailable. Zero and unavailable have different meanings. For causal questions, explain what the observed pattern supports and which evidence is missing. For an unsupported measure, briefly name the missing input and stop. Do not append a recap of unrelated metrics.

Choose the smallest set of views that answers the question. A single-number answer or a request for text alone can use an empty list. Honor explicit chart requests when the view represents the requested measure. If it would show a different measure, explain that and offer the supported view. For a multi-part request, order the views to match the question. The channel bar chart already includes the counts table.
Examples of intent: “Where do visitors drop out?” selects funnel. “Did that vary day by day?” selects trend when “that” is signup rate. “Show signup mix and visit volume” selects share then volume. “How did the signup mix shift day by day?” selects mix. For this view, quote the precomputed share in facts.dailySignupMix for the exact date and channel. Each date supplies its own totalSignups. Focus on the largest shifts and let the chart show the rest. “How much revenue?” uses no view because the dataset contains no revenue.`;

const viewHelp =
  "funnel: conversion KPI and funnel; channels: channel signup rates and table; details: counts table; trend: daily conversion rate; mix: daily signup shares; share: period signup share donut; volume: traffic treemap; flow: activation Sankey. Use [] for prose only.";
const properties = {
  views: { type: "array", items: { type: "string", enum: [...views] }, description: viewHelp },
  range: {
    type: "object",
    properties: { from: { type: "string" }, to: { type: "string" } },
    required: ["from", "to"],
    description: "Inclusive ISO dates; omit to keep current dates.",
  },
  category: {
    type: "string",
    enum: ["All channels", ...channels],
    description: "Omit to keep the current channel.",
  },
};
const tools: Anthropic.Tool[] = [
  {
    name: "query_signups",
    description: "Query the synthetic event dataset for an answer and optional inline views.",
    input_schema: { type: "object", properties, required: ["views"], additionalProperties: false },
  },
  {
    name: "update_dashboard",
    description:
      "Prepare a named dashboard from a filtered event query. Use replace for a new board or add to retain existing views. The host saves it when the run completes.",
    input_schema: {
      type: "object",
      properties: {
        ...properties,
        title: { type: "string" },
        mode: { type: "string", enum: ["replace", "add"] },
      },
      required: ["title", "mode", "views"],
      additionalProperties: false,
    },
  },
];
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
  const send = (packet: AgentEvent) => {
    if (!res.destroyed && !res.writableEnded) res.write(JSON.stringify(packet) + "\n");
  };
  try {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 50000) {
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
    const { filters, history, question, board } = parsed.data;
    const client = new Anthropic({ maxRetries: 0, timeout: 90000 });
    const model = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";
    res.writeHead(200, {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();
    send({ type: "run.started" });
    const messages: Anthropic.MessageParam[] = history.flatMap((turn) => [
      { role: "user" as const, content: turn.question },
      {
        role: "assistant" as const,
        content:
          turn.answer + (turn.filters ? "\nQuery scope: " + JSON.stringify(turn.filters) : ""),
      },
    ]);
    messages.push({ role: "user", content: question });
    const system =
      analystInstructions +
      "\n" +
      promptOptions.additionalRules.join("\n") +
      "\nDataset dates: 2026-10-01 through 2026-12-08. Current dashboard: " +
      JSON.stringify({ ...board, filters });
    const plan = client.messages.stream(
      {
        model,
        system,
        messages,
        tools,
        tool_choice: { type: "any", disable_parallel_tool_use: true },
        max_tokens: 500,
      },
      { signal: abort.signal },
    );
    plan.on("streamEvent", (event) => {
      if (event.type === "content_block_start" && event.content_block.type === "tool_use") {
        const { id, name } = event.content_block;
        if (name === "query_signups" || name === "update_dashboard")
          send({ type: "tool.started", id, name });
      }
    });
    const action = await plan.finalMessage();
    const call = action.content.find((block) => block.type === "tool_use");
    if (
      action.stop_reason !== "tool_use" ||
      !call ||
      !tools.some((tool) => tool.name === call.name)
    )
      throw Error("Invalid tool call");
    const name = call.name as ToolName;
    const edit = name === "update_dashboard" ? editArgs.parse(call.input) : undefined;
    const args = edit ?? queryArgs.parse(call.input);
    const selection = {
      range: args.range ?? filters.range,
      category: args.category ?? filters.category,
    };
    const selected = [...new Set(args.views)];
    const nextBoard = edit
      ? {
          title: edit.title,
          filters: selection,
          views: edit.mode === "add" ? [...new Set([...board.views, ...selected])] : selected,
        }
      : undefined;
    const { facts, evidence } = await runSignupQuery(selection, abort.signal);
    const summary =
      facts.visits.toLocaleString("en-US") +
      " visits · " +
      facts.signups.toLocaleString("en-US") +
      " signups · " +
      selection.category +
      " · " +
      selection.range.from +
      " to " +
      selection.range.to;
    send({
      type: "tool.result",
      id: call.id,
      name,
      views: selected,
      filters: selection,
      summary,
      program: selected.length ? program(selected, selection) : "",
      board: nextBoard,
    });
    messages.push(
      { role: "assistant", content: action.content },
      {
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: call.id,
            content: JSON.stringify({
              facts,
              evidence,
              views: selected,
              preparedDashboard: nextBoard,
            }),
          },
        ],
      },
    );
    const response = client.messages.stream(
      { model, system, messages, tools, tool_choice: { type: "none" }, max_tokens: 900 },
      { signal: abort.signal },
    );
    response.on("text", (text) => {
      if (text) send({ type: "text.delta", text });
    });
    const final = await response.finalMessage();
    if (
      final.stop_reason !== "end_turn" ||
      !final.content.some((b) => b.type === "text" && b.text.trim())
    )
      throw Error("Incomplete answer");
    send({ type: "run.completed" });
  } catch (e) {
    if (!abort.signal.aborted) {
      const message =
        e instanceof Anthropic.APIError
          ? "Anthropic returned HTTP " +
            e.status +
            ". Check the server key, model access, or account limits."
          : "The chat response could not be completed. Please retry.";
      if (res.headersSent) send({ type: "run.error", error: message });
      else reject(500, message);
    }
  } finally {
    if (!res.destroyed && !res.writableEnded) res.end();
  }
}

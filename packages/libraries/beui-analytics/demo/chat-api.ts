import Anthropic from "@anthropic-ai/sdk";
import { randomInt } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod/v4";
import {
  actionSchema,
  advance,
  experienceSchema,
  flights,
  issues,
  itinerary,
  type Experience,
} from "../src/experience-state";
import { findComponents, uses } from "./component-guide";
import { collections, selectExamples } from "./component-names";
import { channels, program, views } from "./data";

import type { AgentEvent, ToolName } from "./agent-events";
import { category, range, runSignupQuery, scope } from "./dashboard";
const chartViews = z.array(z.enum(views)).max(views.length);
const input = z.object({
  experience: experienceSchema.optional(),
  choice: actionSchema.optional(),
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
const instructions =
  "Talk with the person using this demo. When a choice is easier to make on screen, bring up the right block and let them choose. Carry their selections into the next turn. Use the signup tools for measured analytics. Flights, passes, magazine issues and games are local examples. Describe what actually happened and leave room for the next move.";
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
    name: "find_components",
    description:
      "Look up beUI components or discover blocks for a use case. Search all upstream entries by a short keyword, such as reading, game, rating or calendar. Use show_components if the person asks to play with an installed preview.",
    input_schema: {
      type: "object",
      properties: { query: { type: "string" } },
      required: ["query"],
    },
  },

  {
    name: "open_experience",
    description:
      "Start an interactive activity: pick a demo flight and seat, browse and rate magazine issues, or play five rounds of higher or lower. Use for a request to do the activity.",
    input_schema: {
      type: "object",
      properties: { activity: { type: "string", enum: ["flight", "reading", "game"] } },
      required: ["activity"],
    },
  },
  {
    name: "continue_experience",
    description:
      "Apply an explicit choice to the current activity. For save/confirm, wait for the person to ask. Use only choices valid at the current step.",
    input_schema: z.toJSONSchema(z.object({ choice: actionSchema })) as Anthropic.Tool.InputSchema,
  },
  {
    name: "show_components",
    description:
      "Show working previews inline. Pass component names, such as Bookshelf or Star Rating, or choose a collection to browse. Use all when the person asks for the entire library.",
    input_schema: {
      type: "object",
      properties: {
        names: { type: "array", items: { type: "string" } },
        collection: { type: "string", enum: [...collections] },
      },
    },
  },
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
    const { filters, history, question, board, experience, choice } = parsed.data;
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
      instructions +
      "\nCurrent workspace: " +
      JSON.stringify({
        dashboard: { ...board, filters },
        signupDataThrough: "2026-12-08",
        activity: experience,
      });
    let name: ToolName, id: string, argsInput: unknown;
    let assistantBlocks: Anthropic.ContentBlock[] | undefined;
    if (choice && experience) {
      name = "continue_experience";
      id = "choice-" + crypto.randomUUID();
      argsInput = { choice };
      send({ type: "tool.started", id, name });
    } else {
      const plan = client.messages.stream(
        {
          model,
          system,
          messages,
          tools,
          tool_choice: { type: "auto", disable_parallel_tool_use: true },
          max_tokens: 1100,
        },
        { signal: abort.signal },
      );
      plan.on("text", (text) => send({ type: "text.delta", text }));
      plan.on("streamEvent", (event) => {
        if (event.type === "content_block_start" && event.content_block.type === "tool_use") {
          const { id, name } = event.content_block;
          if (tools.some((t) => t.name === name))
            send({ type: "tool.started", id, name: name as ToolName });
        }
      });
      const action = await plan.finalMessage();
      if (action.stop_reason === "end_turn") {
        send({ type: "run.completed" });
        return;
      }
      const call = action.content.find((b) => b.type === "tool_use");
      if (action.stop_reason !== "tool_use" || !call || !tools.some((t) => t.name === call.name))
        throw Error("Incomplete tool call");
      id = call.id;
      name = call.name as ToolName;
      argsInput = call.input;
      assistantBlocks = action.content;
      if (action.content.some((b) => b.type === "text" && b.text.trim()))
        send({ type: "text.delta", text: "\n\n" });
    }
    let evidenceForReply: unknown;
    if (name === "open_experience" || name === "continue_experience") {
      const draw = () => randomInt(1, 14);
      let next: Experience;
      if (name === "open_experience") {
        const { activity } = z
          .object({ activity: z.enum(["flight", "reading", "game"]) })
          .parse(argsInput);
        next =
          activity === "flight"
            ? { step: "flights" }
            : activity === "reading"
              ? { step: "shelf" }
              : { step: "game", cards: [draw()], score: 0, last: "" };
      } else {
        if (!experience) throw Error("Open an activity first.");
        const { choice } = z.object({ choice: actionSchema }).parse(argsInput);
        try {
          next = advance(experience, choice, draw);
        } catch {
          send({
            type: "run.error",
            error: "That choice is unavailable. Pick an available option in the latest card.",
          });
          return;
        }
      }
      const summary = {
        flights: "Found two sample flights from Bengaluru to Goa",
        cabin: "Loaded the cabin for the selected departure",
        review: "Calculated the seat fee and trip total",
        pass: "Saved the demo pass in this conversation",
        shelf: "Opened three magazine issues",
        issue: "Opened the selected excerpt",
        rated: "Added the rating to this conversation",
        game: "Dealt the next card",
      }[next.step];
      send({
        type: "tool.result",
        id,
        name,
        experience: next,
        summary,
        filters,
        views: [],
        program: "",
      });
      evidenceForReply = {
        summary,
        state: next,
        details:
          next.step === "review" || next.step === "pass"
            ? itinerary(next)
            : next.step === "flights"
              ? flights
              : next.step === "shelf"
                ? issues.map((i) => i.title)
                : "issue" in next
                  ? issues.find((i) => i.id === next.issue)
                  : undefined,
      };
    } else if (name === "find_components") {
      const { query } = z.object({ query: z.string().max(160) }).parse(argsInput);
      const matches = findComponents(query);
      const results = matches.slice(0, 6).map((e) => ({
        name: e.title,
        slug: e.slug,
        description: e.description,
        use: uses[e.slug],
        url: e.url,
      }));
      send({
        type: "tool.result",
        id,
        name,
        summary: matches.length + " dictionary matches",
        references: results,
        filters,
        views: [],
        program: "",
      });
      evidenceForReply = { matches: results, total: matches.length };
    } else if (name === "show_components") {
      const { names, collection } = z
        .object({
          names: z.array(z.string().max(100)).max(206).default([]),
          collection: z.enum(collections).optional(),
        })
        .parse(argsInput);
      const components = selectExamples(names, collection);
      send({
        type: "tool.result",
        id,
        name,
        components,
        summary:
          components.length > 4
            ? components.length + " interactive previews"
            : components.join(", ") || "No matching preview",
        filters,
        views: [],
        program: "",
      });
      evidenceForReply = {
        shown: components.length,
        interactiveExamples: components.slice(0, 8),
        collection,
      };
    } else {
      const edit = name === "update_dashboard" ? editArgs.parse(argsInput) : undefined;
      const args = edit ?? queryArgs.parse(argsInput);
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
        id,
        name,
        views: selected,
        filters: selection,
        summary,
        program: selected.length ? program(selected, selection) : "",
        board: nextBoard,
      });
      evidenceForReply = { facts, evidence, views: selected, preparedDashboard: nextBoard };
    }
    // A button already carries the user's exact choice. Commit the tool result
    // directly; free-form messages go back to Claude with the current state.
    if (choice && experience) {
      send({ type: "run.completed" });
      return;
    }
    if (!assistantBlocks) throw Error("Missing tool call.");
    messages.push(
      { role: "assistant", content: assistantBlocks },
      {
        role: "user",
        content: [
          { type: "tool_result", tool_use_id: id, content: JSON.stringify(evidenceForReply) },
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

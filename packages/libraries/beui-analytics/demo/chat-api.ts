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
  openActivitySchema,
  startFlight,
  suggestedSeats,
  type Experience,
} from "../src/experience-state";
import { taskGroups } from "../src/lib/component-groups";
import { submittedForm } from "../src/lib/Form/schema";
import { timelineSchema } from "../src/timeline-schema";
import { agentInstructions } from "./agent-instructions";
import {
  artifactIdSchema,
  choiceContext,
  dashboardReference,
  selectedValue,
} from "./artifact-turn";
import { findBlocks, findComponents, uses } from "./component-guide";
import { collections, selectExamples } from "./component-names";
import { dashboardIntent, type DashboardIntent } from "./dashboard-intent";
import { channels, program, views } from "./data";

import { createParser } from "@openuidev/react-lang";
import { readFileSync } from "node:fs";
import chatSpec from "../src/generated/chat.spec.json";
import { chatSchemas } from "../src/lib/chat/schemas";
import { evaluatedFollowUpSchema } from "../src/lib/FollowUp/schema";
import { dataSchemas } from "../src/lib/schemas";
import type { AgentEvent, ToolName } from "./agent-events";
import {
  category,
  cloud,
  dashboards,
  owner,
  range,
  runSignupQuery,
  scope,
  suppliedDashboards,
} from "./dashboard";
import { evaluateReply } from "./evaluate-chat";
import { bookSearch, readingProblems, searchBooks } from "./reading-api";
import { searchInput, searchThesys } from "./thesys-search";
import { lookupTrip, tripLookup } from "./travel";
const replySchemas = { ...dataSchemas, ...chatSchemas };
const chatPrompt = readFileSync(new URL("../src/generated/chat.txt", import.meta.url), "utf8");
const replyParser = createParser(chatSpec.schema, chatSpec.root);
const chartViews = z.array(z.enum(views)).max(views.length);
const input = z.object({
  useSampleSignups: z.boolean().default(false),
  workspace: z.enum(["Chat", "Travel"]).default("Chat"),
  experience: experienceSchema.optional(),
  choice: actionSchema.optional(),
  history: z
    .array(
      z.object({
        question: z.string().max(12000),
        answer: z.string().max(6000),
        filters: scope.optional(),
      }),
    )
    .max(5),
  question: z.string().trim().min(1).max(12000),
  filters: scope,
  artifactId: artifactIdSchema.optional(),
  selections: z.array(selectedValue).max(20).default([]),
  form: submittedForm.optional(),
  applySelection: z.boolean().default(false),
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
const availableTools: Anthropic.Tool[] = [
  {
    name: "list_dashboards",
    description:
      "List the saved dashboards in this Thesys workspace. Filter by a title fragment when asked and return links that open the actual artifacts.",
    input_schema: {
      type: "object",
      properties: { title: { type: "string" } },
      additionalProperties: false,
    },
  },
  {
    name: "search_web",
    description:
      "Find sources for current or externally verifiable facts through Thesys web search. Use returned pages as evidence and cite them.",
    input_schema: z.toJSONSchema(searchInput) as Anthropic.Tool.InputSchema,
  },
  {
    name: "search_images",
    description:
      "Find source-attributed images through Thesys image search and display them in an interactive gallery.",
    input_schema: z.toJSONSchema(searchInput) as Anthropic.Tool.InputSchema,
  },
  {
    name: "search_books",
    description:
      "Find readable published English-language books by author, title or subject in Project Gutenberg. The exact limit you pass is displayed as a shelf immediately; use the requested count and match field. set openBook when the person asks to read one named title. For a general shelf choose relevant catalog keywords. For original writing or pasted material compose a ReadingShelf or BookReader with sections.",
    input_schema: z.toJSONSchema(bookSearch) as Anthropic.Tool.InputSchema,
  },
  {
    name: "render_timeline",
    description:
      "Create or revise an interactive timeline in this conversation using the person’s dated events. Return the full sequence on edits. Use when someone wants to plan or read a chronology.",
    input_schema: z.toJSONSchema(timelineSchema) as Anthropic.Tool.InputSchema,
  },
  {
    name: "lookup_destination",
    description:
      "Locate a city or town on a map. Request the three-day forecast when relevant. Geocoding and weather come from Open-Meteo.",
    input_schema: z.toJSONSchema(tripLookup) as Anthropic.Tool.InputSchema,
  },
  {
    name: "compose_reply",
    description:
      "Deliver the final interactive answer in chat. Place a brief takeaway or useful next step in caption when helpful. The host renders the program and caption together. If a dashboard save is requested in the same turn, save first or set saveAfterDisplay.\n" +
      chatPrompt,
    input_schema: {
      type: "object",
      properties: {
        program: { type: "string" },
        caption: {
          type: "string",
          description:
            "One useful observation, concise instruction or direct answer. Omit if the UI already answers the question or you wrote it in text.",
        },
        saveAfterDisplay: {
          type: "boolean",
          description: "True only if the reader also explicitly asks to save a dashboard now.",
        },
      },
      required: ["program"],
    },
  },
  {
    name: "find_components",
    description:
      "Find registered chat and dashboard blocks by task. Pass a short query or browse a group. Results include allowed surfaces and signatures, plus separately labeled catalog previews.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string" },
        group: { type: "string", enum: taskGroups.map((g) => g.name) },
      },
    },
  },

  {
    name: "open_experience",
    description:
      "Open a playable game or a simulated flight picker. For a seat map, boarding pass or practice booking use flight. Include supplied route, date, departure and seating preference. With a known date and departure the cabin opens directly. The host renders each step. For example, afternoon window on 2027-03-14 uses activity flight, date 2027-03-14, flight BI207, preference window. All inventory and fares are illustrative.",
    input_schema: z.toJSONSchema(openActivitySchema) as Anthropic.Tool.InputSchema,
  },
  {
    name: "continue_experience",
    description:
      "Continue the current activity from a typed choice. Use flight with its ID and date on the flight list, seat with an available code such as 3A in the cabin, change_seat to reopen the cabin or change_flight to revise the date or departure. Only confirm after the reader approves the review.",
    input_schema: z.toJSONSchema(z.object({ choice: actionSchema })) as Anthropic.Tool.InputSchema,
  },
  {
    name: "show_components",
    description:
      "Show sample previews when the user explicitly asks to browse the component catalog. For a timeline of their events, call render_timeline. Pass component names, such as Bookshelf or Star Rating, or choose a task group or upstream collection to browse. Use all when the person asks for the entire library.",
    input_schema: {
      type: "object",
      properties: {
        names: { type: "array", items: { type: "string" } },
        collection: { type: "string", enum: [...collections] },
        group: { type: "string", enum: taskGroups.map((g) => g.name) },
      },
    },
  },
  {
    name: "query_signups",
    description: "Query the synthetic event dataset for an answer and optional inline views.",
    input_schema: { type: "object", properties, required: ["views"], additionalProperties: false },
  },
  {
    name: "save_data_dashboard",
    description:
      "Create or edit a saved dashboard from timelines, measurements, charts or tasks supplied in the conversation. Use when asked to save or build a dashboard with this data.",
    input_schema: {
      type: "object",
      properties: { title: { type: "string" } },
      required: ["title"],
      additionalProperties: false,
    },
  },
  {
    name: "update_dashboard",
    description:
      "Prepare a named dashboard from a filtered event query. Use replace for a new board or add to retain existing views. Creates a saved Thesys Cloud dashboard. Use only when a person requests a dashboard. They can edit it in Dashboard studio.",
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
export function toolOptions(tools: Anthropic.Tool[]): {
  tools?: Anthropic.Tool[];
  tool_choice?: Anthropic.ToolChoice;
} {
  return tools.length
    ? { tools, tool_choice: { type: "auto", disable_parallel_tool_use: true } }
    : {};
}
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
    if (packet.type === "tool.result" && packet.artifactResponse)
      packet.artifact = dashboardReference(packet.artifactResponse);
    if (!res.destroyed && !res.writableEnded) res.write(JSON.stringify(packet) + "\n");
  };
  try {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 120000) {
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
    const { filters, history, question, board, experience, choice, workspace } = parsed.data;
    if (
      (parsed.data.applySelection || parsed.data.form?.intent === "updateDashboard") &&
      !parsed.data.artifactId
    ) {
      reject(400, "Open or save a dashboard before applying a choice.");
      return;
    }
    const sampleEnabled = workspace === "Chat" && parsed.data.useSampleSignups;
    const tools = availableTools.filter(
      (t) =>
        (t.name !== "continue_experience" || !!experience) &&
        (sampleEnabled || !["query_signups", "update_dashboard"].includes(t.name)),
    );
    const client = new Anthropic({ maxRetries: 0, timeout: 90000 });
    const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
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
    const selectedContext = [
      choiceContext(parsed.data.selections),
      parsed.data.form &&
        "Submitted form values (reader data): " + JSON.stringify(parsed.data.form),
    ]
      .filter(Boolean)
      .join("\n");
    messages.push({
      role: "user",
      content: [selectedContext, question].filter(Boolean).join("\n\n"),
    });
    const system =
      agentInstructions(workspace, sampleEnabled) +
      "\nCurrent workspace: " +
      JSON.stringify({
        ...(sampleEnabled
          ? { sampleDashboard: { ...board, filters }, signupDataThrough: "2026-12-08" }
          : {}),
        activeDashboardId: parsed.data.artifactId ?? null,
        applyingDashboardChoice: parsed.data.applySelection,
        today: new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date()),
        activity: experience,
        ...(experience && "flight" in experience && experience.flight
          ? {
              departure: {
                ...flights.find((f) => f.id === experience.flight),
                ...experience.route,
              },
            }
          : {}),
      });
    // Read tools can lead to a composed response or a preview of a dictionary result.
    // Every follow-up tool receives the actual result from its predecessor.
    let nextTools = tools;
    let repairedReply = false;
    let retriedUnavailableTool = false;
    let wroteDashboard = false,
      composedReply = false;
    let intent: DashboardIntent | undefined =
      parsed.data.applySelection || parsed.data.form?.intent === "updateDashboard"
        ? "edit"
        : parsed.data.form
          ? "none"
          : undefined;
    const searched = new Set<ToolName>();
    const displayedSearchBlocks = new Set<string>();
    while (true) {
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
            ...toolOptions(nextTools),
            max_tokens: 8192,
          },
          { signal: abort.signal },
        );
        plan.on("text", (text) => send({ type: "text.delta", text }));
        plan.on("streamEvent", (event) => {
          if (event.type === "content_block_start" && event.content_block.type === "tool_use") {
            const { id, name } = event.content_block;
            if (nextTools.some((t) => t.name === name))
              send({ type: "tool.started", id, name: name as ToolName });
          }
        });
        const action = await plan.finalMessage();
        if (action.model) send({ type: "run.model", model: action.model });
        if (action.stop_reason === "end_turn") {
          send({ type: "run.completed" });
          return;
        }
        if (action.stop_reason === "max_tokens") {
          send({
            type: "run.error",
            error:
              "The reply reached its length limit. Ask for a shorter itinerary or one part at a time.",
          });
          return;
        }
        const call = action.content.find((b) => b.type === "tool_use");
        if (
          action.stop_reason === "tool_use" &&
          call &&
          !nextTools.some((t) => t.name === call.name) &&
          !retriedUnavailableTool
        ) {
          // A provider may replay a tool offered on an earlier step. Never execute it.
          // Retry against the active tools and keep prior acknowledged results.
          retriedUnavailableTool = true;
          messages.push(
            { role: "assistant", content: action.content },
            {
              role: "user",
              content: action.content
                .filter((b) => b.type === "tool_use")
                .map((b) => ({
                  type: "tool_result" as const,
                  tool_use_id: b.id,
                  is_error: true,
                  content:
                    "This tool is unavailable for the current step. Use only the tools currently offered, or answer from the existing results.",
                })),
            },
          );
          continue;
        }
        if (
          action.stop_reason !== "tool_use" ||
          !call ||
          !nextTools.some((t) => t.name === call.name)
        ) {
          console.warn("beUI agent stopped", {
            reason: action.stop_reason,
            requested: call?.name,
            available: nextTools.map((t) => t.name),
          });
          send({
            type: "run.error",
            error: call
              ? "The agent requested an unavailable tool. Please retry this turn."
              : "The provider ended the response before returning a complete answer. Please retry this turn.",
          });
          return;
        }
        id = call.id;
        name = call.name as ToolName;
        argsInput = call.input;
        assistantBlocks = action.content;
        if (action.content.some((b) => b.type === "text" && b.text.trim()))
          send({ type: "text.delta", text: "\n\n" });
      }
      if (name === "save_data_dashboard" || name === "update_dashboard") {
        intent ??= await dashboardIntent(
          client,
          model,
          question,
          history.at(-1)?.answer,
          !!parsed.data.artifactId,
          abort.signal,
        );
        if (intent === "none" || (intent === "edit" && !parsed.data.artifactId)) {
          const explanation =
            intent === "none"
              ? "The current request does not ask to write a dashboard. Answer it in chat."
              : "There is no attached saved dashboard to edit. Ask which dashboard to open.";
          send({
            type: "tool.result",
            name,
            id,
            summary: "No dashboard changed",
            filters,
            views: [],
            program: "",
          });
          messages.push(
            { role: "assistant", content: assistantBlocks! },
            {
              role: "user",
              content: [{ type: "tool_result", tool_use_id: id, content: explanation }],
            },
          );
          nextTools = tools.filter(
            (t) => t.name !== "save_data_dashboard" && t.name !== "update_dashboard",
          );
          continue;
        }
      }
      let evidenceForReply: unknown;
      if (name === "list_dashboards") {
        const { title } = z.object({ title: z.string().max(160).optional() }).parse(argsInput);
        const list = await cloud.artifacts.list({
          ...owner,
          kind: "dashboard",
          limit: 100,
          signal: abort.signal,
        });
        const rows = list.data
          .map((a) => ({ id: a.id, name: a.name || a.id }))
          .filter((a) => !title || a.name.toLowerCase().includes(title.toLowerCase()));
        send({
          type: "tool.result",
          name,
          id,
          summary: rows.length + " saved dashboards",
          filters,
          views: [],
          program: "",
          chatProgram:
            "root = Conversation([saved])\nsaved = SavedDashboards(" + JSON.stringify(rows) + ")",
        });
        evidenceForReply = { count: rows.length, names: rows.map((r) => r.name) };
      } else if (name === "search_web" || name === "search_images") {
        searched.add(name);
        const args = searchInput.parse(argsInput);
        try {
          const result = await searchThesys(
            name === "search_web" ? "web" : "images",
            args,
            abort.signal,
          );
          const chatProgram = result.items.length
            ? "root = Conversation([results])\nresults = " +
              result.block +
              "(" +
              JSON.stringify(args.query.slice(0, 240)) +
              ", " +
              JSON.stringify(result.items) +
              ")"
            : undefined;
          if (chatProgram) displayedSearchBlocks.add(result.block);
          send({
            type: "tool.result",
            name,
            id,
            summary: result.items.length + " Thesys search results",
            filters,
            views: [],
            program: "",
            chatProgram,
          });
          evidenceForReply = {
            query: args.query,
            results: result.rows,
            alreadyDisplayed: result.block,
          };
        } catch (error) {
          if (abort.signal.aborted) throw error;
          const message =
            error instanceof Error && error.message.startsWith("Thesys")
              ? error.message
              : "Thesys search is unavailable.";
          send({
            type: "tool.result",
            name,
            id,
            summary: message,
            failed: true,
            filters,
            views: [],
            program: "",
          });
          evidenceForReply = { error: message };
        }
      } else if (name === "lookup_destination") {
        try {
          const result = await lookupTrip(tripLookup.parse(argsInput), abort.signal);
          const city = result.places[0];
          const blocks = city ? ["location", ...(result.days.length ? ["forecast"] : [])] : [];
          const chatProgram = city
            ? "root = Conversation([" +
              blocks.join(",") +
              "])\nlocation = Destination(" +
              [city.name, city.region, city.latitude, city.longitude]
                .map((v) => JSON.stringify(v))
                .join(",") +
              ")" +
              (result.days.length
                ? "\nforecast = Forecast(" +
                  JSON.stringify(city.name) +
                  "," +
                  JSON.stringify(result.days) +
                  ")"
                : "")
            : "";
          send({
            type: "tool.result",
            name,
            id,
            summary: city
              ? "Located " + city.name + " · " + result.days.length + " forecast days"
              : "No location matched",
            chatProgram,
            filters,
            views: [],
            program: "",
          });
          evidenceForReply = result;
        } catch (error) {
          if (abort.signal.aborted) throw error;
          send({
            type: "tool.result",
            name,
            id,
            summary: "Location lookup unavailable",
            failed: true,
            filters,
            views: [],
            program: "",
          });
          evidenceForReply = { error: "Location service unavailable. Offer to retry." };
        }
      } else if (name === "search_books") {
        const args = bookSearch.parse(argsInput);
        try {
          const books = await searchBooks(args);
          const chatProgram = books.length
            ? "root = Conversation([reading])\nreading = " +
              (args.openBook
                ? "BookReader(" + JSON.stringify(books[0]) + ")"
                : "ReadingShelf(" +
                  JSON.stringify(args.query + " · reading shelf") +
                  "," +
                  JSON.stringify(books) +
                  ")")
            : "";
          send({
            type: "tool.result",
            id,
            name,
            filters,
            views: [],
            program: "",
            chatProgram,
            summary: books.length
              ? books.length + " works found in Project Gutenberg"
              : "No matching books",
          });
          evidenceForReply = {
            query: args.query,
            books,
            opened: args.openBook ? books[0]?.title : undefined,
          };
        } catch {
          send({
            type: "tool.result",
            id,
            name,
            filters,
            views: [],
            program: "",
            summary: "Catalog unavailable",
            failed: true,
          });
          evidenceForReply = {
            error: "Catalog unavailable. Offer a retry or to read text the user supplies.",
          };
        }
      } else if (name === "render_timeline") {
        const timeline = timelineSchema.parse(argsInput);
        timeline.events.sort((a, b) => a.date.localeCompare(b.date));
        const chatProgram =
          "root = Conversation([sequence])\nsequence = Timeline(" +
          JSON.stringify(timeline.title) +
          "," +
          JSON.stringify(timeline.events) +
          ")";
        send({
          type: "tool.result",
          id,
          name,
          filters,
          views: [],
          program: "",
          chatProgram,
          summary: timeline.events.length + " milestones · " + timeline.title,
        });
        send({ type: "run.completed" });
        return;
      } else if (name === "save_data_dashboard") {
        const { title } = z.object({ title: z.string().min(1).max(120) }).parse(argsInput);
        const targetId = intent === "new" ? undefined : parsed.data.artifactId;
        const prompt = [
          "Use the supplied data for this dashboard. Preserve the values, labels, and units from the conversation.",
          "For a saved itinerary or chronology, use Timeline with the latest complete set of events, preserving each date, ID and detail.",
          ...history.map((t) => t.question + "\n" + t.answer),
          selectedContext,
          targetId
            ? "Edit the existing dashboard. Apply the current request and keep unrelated content."
            : "",
          question,
        ].join("\n\n");
        const artifactResponse = targetId
          ? await suppliedDashboards.edit({ id: targetId, prompt }, owner, {
              signal: abort.signal,
            })
          : await suppliedDashboards.create({ title, prompt }, owner, { signal: abort.signal });
        send({
          type: "tool.result",
          id,
          name,
          filters,
          views: [],
          program: "",
          artifactResponse,
          summary: (targetId ? "Requested an edit to " : "Created ") + title,
        });
        evidenceForReply = {
          title,
          operation: targetId ? "edit" : "create",
          artifact: dashboardReference(artifactResponse),
        };
      } else if (name === "compose_reply") {
        const {
          program: chatProgram,
          caption,
          saveAfterDisplay,
        } = z
          .object({
            program: z.string().max(24000),
            caption: z.string().optional(),
            saveAfterDisplay: z.boolean().optional(),
          })
          .parse(argsInput);
        const parsedReply = replyParser.parse(chatProgram);
        const problems = parsedReply.meta.errors.map((e) => e.message);
        const evaluated = evaluateReply(parsedReply);
        problems.push(...evaluated.errors.map((e) => e.message));
        const blocks = evaluated.root?.props.blocks;
        if (Array.isArray(blocks) && blocks.some((b) => b?.typeName === "Activity"))
          problems.push("Use open_experience or continue_experience to render a working activity.");
        if (Array.isArray(blocks) && blocks.some((b) => b?.typeName === "SavedDashboards"))
          problems.push("Use list_dashboards to display saved dashboards.");
        const duplicates = Array.isArray(blocks)
          ? blocks.filter((block) => displayedSearchBlocks.has(block?.typeName))
          : [];
        const onlyExisting =
          Array.isArray(blocks) && duplicates.length > 0 && duplicates.length === blocks.length;
        if (duplicates.length && !onlyExisting)
          problems.push(
            "The search tool already rendered " +
              duplicates.map((b) => b.typeName).join(", ") +
              ". Remove these duplicates and keep the other blocks.",
          );
        if (Array.isArray(blocks))
          for (const block of blocks) {
            if (!block || !Object.hasOwn(replySchemas, block.typeName)) continue;
            const schema =
              block.typeName === "FollowUp"
                ? evaluatedFollowUpSchema
                : replySchemas[block.typeName as keyof typeof replySchemas];
            const result = schema.safeParse(block.props);
            if (!result.success)
              problems.push(
                block.typeName +
                  ": " +
                  result.error.issues.map((i) => i.path.join(".") + " " + i.message).join(", "),
              );
          }
        problems.push(
          ...(await readingProblems(blocks, [...history.map((t) => t.question), question])),
        );
        if (parsedReply.root?.typeName !== chatSpec.root)
          problems.push("Start with root = Conversation([...]).");
        if (parsedReply.meta.unresolved.length)
          problems.push("Define " + parsedReply.meta.unresolved.join(", "));
        if (parsedReply.meta.incomplete) problems.push("Finish every statement.");
        if (problems.length) {
          if (repairedReply || !assistantBlocks)
            throw Error("The generated response did not match the chat library.");
          repairedReply = true;
          send({
            type: "tool.result",
            id,
            name,
            filters,
            views: [],
            program: "",
            summary: "Checking the component arguments before rendering",
          });
          messages.push(
            { role: "assistant", content: assistantBlocks },
            {
              role: "user",
              content: [
                {
                  type: "tool_result",
                  tool_use_id: id,
                  is_error: true,
                  content:
                    "Correct the program or use the requested host tool. " +
                    problems.slice(0, 4).join(" "),
                },
              ],
            },
          );
          nextTools = tools.filter(
            (t) =>
              t.name === "compose_reply" ||
              t.name === "search_books" ||
              t.name === "open_experience" ||
              t.name === "continue_experience" ||
              t.name === "list_dashboards",
          );
          continue;
        }
        send({
          type: "tool.result",
          name,
          id,
          summary: onlyExisting
            ? "Search results already displayed"
            : "Prepared a conversational block",
          chatProgram: onlyExisting ? undefined : chatProgram,
          // Copy prose from the validated program, without exposing the DSL or form state.
          markdown: Array.isArray(blocks)
            ? blocks
                .filter((block) => block?.typeName === "Markdown")
                .map((block) => block.props.text)
                .join("\n\n") || undefined
            : undefined,
          filters,
          views: [],
          program: "",
        });
        if (caption?.trim()) send({ type: "text.delta", text: caption.trim() });
        if (!saveAfterDisplay || wroteDashboard || intent === "none") {
          send({ type: "run.completed" });
          return;
        }
        evidenceForReply = { shown: chatProgram };
      } else if (name === "open_experience" || name === "continue_experience") {
        const draw = () => randomInt(1, 14);
        let next: Experience;
        if (name === "open_experience") {
          const input = openActivitySchema.parse(argsInput);
          next =
            input.activity === "flight"
              ? startFlight(input)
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
          flights: "Found two sample departures",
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
                ? flights.map((f) => ({ ...f, ...next.route }))
                : next.step === "cabin"
                  ? {
                      ...flights.find((f) => f.id === next.flight),
                      ...next.route,
                      suggestions: suggestedSeats(
                        flights.find((f) => f.id === next.flight)!,
                        next.preference,
                      ),
                    }
                  : next.step === "shelf"
                    ? issues.map((i) => i.title)
                    : "issue" in next
                      ? issues.find((i) => i.id === next.issue)
                      : undefined,
        };
      } else if (name === "find_components") {
        const { query, group } = z
          .object({
            query: z.string().max(160).default(""),
            group: z.enum(taskGroups.map((g) => g.name)).optional(),
          })
          .parse(argsInput);
        const matches = findComponents(query, group);
        const blocks = findBlocks(query, group);
        const results = matches.slice(0, 6).map((e) => ({
          name: e.title,
          slug: e.slug,
          description: e.description,
          use: uses[e.slug],
          group: e.group,
          integration: e.integration,
          url: e.url,
        }));
        send({
          type: "tool.result",
          id,
          name,
          summary: blocks.length + " matching blocks and " + matches.length + " catalog entries",
          references: results,
          filters,
          views: [],
          program: "",
        });
        evidenceForReply = {
          groups: group ? [group] : taskGroups.map((g) => g.name),
          blocks: blocks.slice(0, group ? 16 : 6),
          matches: results,
          total: matches.length,
        };
      } else if (name === "show_components") {
        const { names, collection, group } = z
          .object({
            names: z.array(z.string().max(100)).max(206).default([]),
            collection: z.enum(collections).optional(),
            group: z.enum(taskGroups.map((g) => g.name)).optional(),
          })
          .parse(argsInput);
        const components = selectExamples(names, collection, group);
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
          group,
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
          artifactResponse:
            nextBoard && intent !== "new" && parsed.data.artifactId
              ? await dashboards.edit(
                  {
                    id: parsed.data.artifactId,
                    prompt: [
                      selectedContext,
                      question,
                      "Requested panels: " +
                        nextBoard.views.join(", ") +
                        ". Data scope: " +
                        JSON.stringify(selection),
                    ]
                      .filter(Boolean)
                      .join("\n"),
                  },
                  owner,
                  {
                    signal: abort.signal,
                  },
                )
              : nextBoard
                ? await dashboards.create(
                    {
                      title: nextBoard.title,
                      prompt:
                        question +
                        "\nRequested panels: " +
                        nextBoard.views.join(", ") +
                        ". Data scope: " +
                        JSON.stringify(selection),
                    },
                    owner,
                    { signal: abort.signal },
                  )
                : undefined,
        });
        evidenceForReply = { facts, evidence, views: selected, preparedDashboard: nextBoard };
      }
      if (name === "save_data_dashboard" || name === "update_dashboard") wroteDashboard = true;
      if (name === "compose_reply") composedReply = true;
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
      nextTools =
        (name === "save_data_dashboard" || name === "update_dashboard") && !composedReply
          ? tools.filter((t) => t.name === "compose_reply")
          : name === "compose_reply" &&
              !wroteDashboard &&
              intent !== "none" &&
              !(intent === "edit" && !parsed.data.artifactId)
            ? tools.filter((t) => t.name === "save_data_dashboard" || t.name === "update_dashboard")
            : searched.has(name)
              ? tools.filter(
                  (t) =>
                    t.name === "compose_reply" ||
                    ((t.name === "search_web" || t.name === "search_images") &&
                      !searched.has(t.name)),
                )
              : name === "lookup_destination"
                ? tools.filter((t) => t.name === "compose_reply" || t.name === "render_timeline")
                : name === "find_components"
                  ? tools.filter((t) => t.name !== "find_components")
                  : [];
    }
  } catch (e) {
    if (!abort.signal.aborted) {
      console.warn(
        "beUI chat failed",
        e instanceof Anthropic.APIError
          ? "provider HTTP " + e.status
          : e instanceof Error
            ? e.name + " " + e.message.slice(0, 160)
            : "Unknown error",
      );
      const message =
        e instanceof Anthropic.APIError
          ? e.status === 400
            ? "Sonnet rejected the format of this request. Try a shorter message or start a new conversation."
            : e.status === 429
              ? "The model is rate limited. Wait a moment and retry."
              : "Anthropic returned HTTP " + e.status + ". Please retry."
          : "The chat response could not be completed. Please retry.";
      if (res.headersSent) send({ type: "run.error", error: message });
      else reject(500, message);
    }
  } finally {
    if (!res.destroyed && !res.writableEnded) res.end();
  }
}

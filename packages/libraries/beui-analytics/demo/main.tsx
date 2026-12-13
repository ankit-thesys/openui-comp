import { BuiltinActionType, Renderer } from "@openuidev/react-lang";
import { ArrowUpRight, Bot, MessageSquare, PanelLeft } from "lucide-react";
import { ThemeProvider } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { library, type AnalyticsFilters } from "../src";
import {
  AgentActivity,
  ChatApp,
  Message,
  MessageBubble,
  MessageBubbleContent,
  MessageContent,
  MessageScroller,
  PromptInput,
  StreamingResponse,
  type AgentActivityItem,
} from "../src/chat";
import { InlineMarkdownRenderer } from "../src/components/InlineMarkdownRenderer";
import { MarkDownRenderer } from "../src/components/MarkDownRenderer";
import type { SubmittedForm } from "../src/lib/Form/schema";
import "../src/styles.css";
import { ThinkingShimmer } from "../src/vendor/components/agents/loading-states";
import { ToolResult } from "../src/vendor/components/agents/tool-result";
import { AnimatedSidebarTrigger } from "../src/vendor/components/motion/animated-sidebar";
import { BackToTop } from "../src/vendor/components/motion/back-to-top";
import { Button } from "../src/vendor/components/motion/button";
import { ThemeToggle } from "../src/vendor/components/motion/theme-toggle";
import { toolLabels, type AgentEvent, type Board, type ToolName } from "./agent-events";
import {
  artifactIdSchema,
  rememberChoice,
  selectedValue,
  type DashboardReference,
  type SelectedValue,
} from "./artifact-turn";
import { ArtifactWorkspace } from "./ArtifactWorkspace";
import { loadBoard, saveBoard } from "./board";
import { type View } from "./data";
import { chapters, guide, photoTour, photoWalk } from "./examples";
import { readForm } from "./form-submission";
import { Gallery } from "./Gallery";
import { Nav, type Page } from "./Nav";
import { PromptOptions } from "./PromptOptions";
import "./screen.css";

import {
  ConversationHost,
  conversationLibrary,
  TimelineSelectionProvider,
} from "../src/conversation";
import type { Choice, Experience } from "../src/experience-state";
import { ChecklistHost, type ChecklistSelection } from "../src/lib/TaskChecklist";
import { ReadingHost } from "../src/reading";
import type { PageData, ReadingPosition } from "../src/reading-schema";
import { SelectionContext } from "../src/shared/selection";
import type { TimelineSelection } from "../src/timeline-schema";
import { ComponentSamples } from "./Dictionary";
async function loadBookPage(id: number, page: number, signal: AbortSignal): Promise<PageData> {
  const r = await fetch("/api/books/" + id + "?page=" + page, { signal });
  if (!r.ok) throw Error("Page unavailable");
  return r.json();
}
type Turn = {
  id: number;
  question: string;
  views: View[];
  insight: string;
  filters: AnalyticsFilters;
  status: "running" | "complete" | "stopped" | "error";
  error?: string;
  experience?: Experience;
  choice?: Choice;
  components?: string[];
  activity: AgentActivityItem[];
  toolResults?: { id: string; name: ToolName; summary: string; failed?: boolean }[];
  phase: string;
  program?: string;
  usedSignupTool?: boolean;
  chatProgram?: string;
  markdown?: string;
  readingPosition?: ReadingPosition;
  selections?: Record<string, string>;
  checklists?: Record<string, ChecklistSelection>;
  selectedMilestone?: TimelineSelection;
  artifactResponse?: string;
  form?: SubmittedForm;
  submittedTo?: DashboardReference;
  artifact?: DashboardReference;
  board?: Board;
};
function App() {
  const [page, setPage] = useState<Page>(() => {
    const name = new URLSearchParams(location.search).get("page");
    return name === "Travel" || name === "Chat" || name === "Components" || name === "Dashboard"
      ? name
      : new URLSearchParams(location.search).has("artifact")
        ? "Dashboard"
        : "Chat";
  });
  const [studio, setStudio] = useState<{
    seed?: string;
    response?: string;
    origin?: "Chat" | "Travel";
  }>({});
  const [travelTurns, setTravelTurns] = useState<Turn[]>([]);
  const [chatTurns, setChatTurns] = useState<Turn[]>([]);
  const workspace =
    page === "Dashboard" ? (studio.origin ?? "Chat") : page === "Travel" ? "Travel" : "Chat";
  const [turns, setTurns] =
    workspace === "Travel" ? [travelTurns, setTravelTurns] : [chatTurns, setChatTurns];
  const [targets, setTargets] = useState<Partial<Record<"Chat" | "Travel", DashboardReference>>>(
    () => {
      const candidate = artifactIdSchema.safeParse(
        new URLSearchParams(location.search).get("artifact"),
      );
      return (page === "Chat" || page === "Travel") && candidate.success
        ? { [page]: { id: candidate.data } }
        : {};
    },
  );
  const selections = useRef<{ Chat: SelectedValue[]; Travel: SelectedValue[] }>({
    Chat: [],
    Travel: [],
  });
  function bindDashboard(target: DashboardReference | undefined) {
    setTargets((current) => ({ ...current, [workspace]: target }));
  }
  const target = targets[workspace];
  useEffect(() => {
    const url = new URL(location.href);
    if (page === "Chat" || page === "Travel") {
      if (target) url.searchParams.set("artifact", target.id);
      else url.searchParams.delete("artifact");
    }
    url.searchParams.delete("example");
    url.searchParams.set("page", page);
    history.replaceState(null, "", url);
  }, [page, target]);
  const [useSampleSignups, setUseSampleSignups] = useState(false);
  const composer = useRef<HTMLDivElement>(null);
  function draftAction(text: string) {
    setDraft(text);
    requestAnimationFrame(() => {
      const field = composer.current?.querySelector("textarea");
      field?.focus();
      field?.setSelectionRange(text.length, text.length);
    });
  }
  const [model, setModel] = useState("");
  const chatViewport = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState(() =>
    new URLSearchParams(location.search).get("example") === "carousel" ? photoTour : "",
  );
  const [choiceNotice, setChoiceNotice] = useState("");
  const [board, setBoard] = useState(loadBoard);
  const filters = board.filters;
  useEffect(() => saveBoard(board), [board]);
  const active = useRef<AbortController | null>(null);
  const serial = useRef(0);
  const busy = turns.some((t) => t.status === "running");
  useEffect(() => () => active.current?.abort(), []);
  const update = (id: number, patch: Partial<Turn>) =>
    setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  function newChat() {
    active.current?.abort();
    active.current = null;
    setTurns([]);
    setChoiceNotice("");
    selections.current[workspace] = [];
    bindDashboard(undefined);
    if (workspace === "Chat") setUseSampleSignups(false);
    setDraft("");
    setPage(workspace);
  }
  const lastFlow = turns.filter((t) => t.status === "complete" && t.experience).at(-1);
  async function ask(
    question: string,
    choice?: Choice,
    apply?: SelectedValue,
    explicitTarget?: DashboardReference,
    form?: SubmittedForm,
  ) {
    if (active.current || !question.trim()) return;
    const attached = explicitTarget ?? target;
    if (apply) selections.current[workspace] = rememberChoice(selections.current[workspace], apply);
    if (form?.intent === "updateDashboard" && !attached) {
      setChoiceNotice("Open or save a dashboard before applying this form.");
      return;
    }
    if (apply && !attached) {
      setChoiceNotice(
        "Selected " + apply.value + ". Open or save a dashboard to apply this choice.",
      );
      return;
    }
    setChoiceNotice("");
    const selected = selections.current[workspace];
    const controller = new AbortController();
    active.current = controller;
    const id = ++serial.current;
    const history = (explicitTarget && explicitTarget.id !== target?.id ? [] : turns)
      .filter((t) => t.status === "complete")
      .slice(-5)
      .map((t) => ({
        question: t.question,
        answer:
          [
            t.experience && "Activity: " + JSON.stringify(t.experience),
            t.form && "Submitted form: " + JSON.stringify(t.form),
            t.artifact && "Already saved dashboard: " + JSON.stringify(t.artifact),
            t.selections && "Selected choices: " + JSON.stringify(t.selections),
            t.checklists && "Current checklists: " + JSON.stringify(t.checklists),
            t.readingPosition && "Currently reading: " + JSON.stringify(t.readingPosition),
            t.selectedMilestone &&
              "Selected timeline milestone: " + JSON.stringify(t.selectedMilestone),
            t.chatProgram,
            t.insight,
          ]
            .filter(Boolean)
            .join("\n")
            .slice(0, 6000) ||
          (t.experience ? "Activity: " + JSON.stringify(t.experience) : "Choice applied."),
        filters: t.usedSignupTool ? t.filters : undefined,
      }));
    setDraft("");
    if (page === "Components" || page === "Dashboard") setPage(workspace);
    setTurns((prev) => [
      ...prev,
      {
        id,
        question,
        form,
        submittedTo: form ? attached : undefined,
        choice,
        views: [],
        insight: "",
        status: "running",
        filters,
        activity: [],
        phase: "Connecting to Claude",
      },
    ]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          question,
          useSampleSignups: page === "Chat" && useSampleSignups,
          workspace: page === "Travel" ? "Travel" : "Chat",
          history,
          choice,
          experience: lastFlow?.experience,
          filters,
          artifactId: attached?.id,
          form,
          selections: selected,
          applySelection: !!apply,
          board: { title: board.title, views: board.views },
        }),
      });
      if (!res.ok || !res.body)
        throw new Error((await res.json().catch(() => ({}))).error || "Could not start chat.");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "",
        complete = false;
      let insight = "";
      let pendingBoard: Board | undefined;
      const activity: AgentActivityItem[] = [];
      const toolResults: NonNullable<Turn["toolResults"]> = [];
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        buffer += part.value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          if (controller.signal.aborted) throw new DOMException("Stopped", "AbortError");
          const packet: AgentEvent = JSON.parse(line);
          switch (packet.type) {
            case "run.error":
              throw Error(packet.error);
            case "run.model":
              setModel(packet.model);
              break;
            case "run.started":
              activity.push({
                id: "start",
                type: "trace",
                kind: "message",
                label: "Request received",
                detail: "Your message was received.",
              });
              update(id, {
                activity: [...activity],
                phase: choice ? "Applying your choice" : "Working on your request",
              });
              break;
            case "tool.started":
              activity.push({
                id: packet.id,
                type: "tool",
                action: "run",
                target: toolLabels[packet.name],
              });
              update(id, {
                activity: [...activity],
                phase: toolLabels[packet.name],
              });
              break;
            case "tool.result":
              toolResults.push({
                id: packet.id,
                name: packet.name,
                summary: packet.summary,
                failed: packet.failed,
              });
              if (packet.board) pendingBoard = packet.board;
              if (packet.artifact) bindDashboard(packet.artifact);
              activity.push({
                id: packet.id + "-result",
                type: "trace",
                kind: packet.artifactResponse ? "write" : "read",
                label: toolLabels[packet.name],
                detail: <InlineMarkdownRenderer content={packet.summary} links={false} />,
              });
              update(id, {
                activity: [...activity],
                toolResults: [...toolResults],
                ...(packet.name === "query_signups" || packet.name === "update_dashboard"
                  ? { usedSignupTool: true, views: packet.views, filters: packet.filters }
                  : {}),
                ...(packet.name === "compose_reply" && packet.program
                  ? { program: packet.program }
                  : {}),
                ...(packet.chatProgram &&
                (packet.name === "compose_reply" || packet.name === "render_timeline")
                  ? { chatProgram: packet.chatProgram, markdown: packet.markdown }
                  : {}),
                ...(packet.artifactResponse
                  ? { artifactResponse: packet.artifactResponse, artifact: packet.artifact }
                  : {}),
                ...(packet.experience ? { experience: packet.experience } : {}),
                ...(packet.components ? { components: packet.components } : {}),
                phase: "Waiting for Claude’s answer",
              });
              break;
            case "text.delta":
              insight += packet.text;
              update(id, { insight, phase: "Writing the answer" });
              break;
            case "run.completed":
              complete = true;
              if (pendingBoard) setBoard(pendingBoard);
              update(id, { status: "complete", board: pendingBoard });
              break;
          }
        }
      }
      if (!complete) throw new Error("The response ended early. Please retry.");
    } catch (error) {
      update(
        id,
        controller.signal.aborted
          ? { status: "stopped" }
          : { status: "error", error: error instanceof Error ? error.message : "Chat failed." },
      );
    } finally {
      if (active.current === controller) active.current = null;
    }
  }
  function openSaved(id: string) {
    const url = new URL(location.href);
    url.searchParams.set("artifact", id);
    history.replaceState(null, "", url);
    setStudio({ origin: workspace });
    setPage("Dashboard");
  }
  function applyDashboardChoice(value: SelectedValue, attached = target) {
    void ask(
      "Apply my choice of " +
        value.value +
        " for " +
        value.field +
        " to the same dashboard. Keep the other panels.",
      undefined,
      value,
      attached,
    );
  }
  function submitForm(form: SubmittedForm, attached = target) {
    if (active.current) {
      setChoiceNotice("The agent is finishing a reply. Submit the form when it finishes.");
      return;
    }
    void ask(
      (form.intent === "updateDashboard"
        ? "Update the same dashboard using "
        : "Use my answers from ") +
        form.title +
        ".",
      undefined,
      undefined,
      attached,
      form,
    );
  }
  function openTurn(t: Turn) {
    if (t.artifact) {
      openSaved(t.artifact.id);
      return;
    }
    setStudio(
      t.artifactResponse
        ? { response: t.artifactResponse }
        : { seed: t.question + " Use the current data scope " + JSON.stringify(t.filters) },
    );
    const url = new URL(location.href);
    url.searchParams.delete("artifact");
    history.replaceState(null, "", url);
    setPage("Dashboard");
  }
  return (
    <ChatApp sidebarWidth="15rem" className="demo-shell">
      <Nav
        page={page}
        onNew={newChat}
        onPage={(next) => {
          setDraft("");
          if (next === "Dashboard") setStudio({});
          setPage(next);
        }}
      />
      <main className="demo-main">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
          <AnimatedSidebarTrigger aria-label="Toggle sidebar">
            <PanelLeft size={16} />
          </AnimatedSidebarTrigger>
          <p className="text-sm font-medium">{page}</p>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle aria-label="Toggle theme" />
            {page === "Components" && (
              <Button size="sm" variant="secondary" onClick={() => setPage("Chat")}>
                <MessageSquare size={14} />
                Ask Claude
              </Button>
            )}
          </div>
        </header>
        {page === "Components" ? (
          <div className="demo-scroll">
            <div className="demo-page">
              <Gallery
                onAsk={ask}
                onDraft={(q) => {
                  setPage("Chat");
                  setDraft(q);
                }}
              />
            </div>
          </div>
        ) : page === "Dashboard" ? (
          <ArtifactWorkspace
            seed={studio.seed}
            response={studio.response}
            onContinue={(id, choice, form) => {
              const attached = { id };
              if (target?.id !== id) {
                selections.current[workspace] = [];
                setTurns([]);
                setChoiceNotice("");
              }
              bindDashboard(attached);
              if (form) submitForm(form, attached);
              else if (choice) applyDashboardChoice(choice, attached);
              else setPage(workspace);
            }}
          />
        ) : (
          <div className="chat-column">
            {target && (
              <button
                type="button"
                className="self-start px-4 py-2 text-sm underline"
                onClick={() => openSaved(target.id)}
              >
                Active dashboard ·{" "}
                <InlineMarkdownRenderer
                  content={target.title || "Open saved dashboard"}
                  links={false}
                />
              </button>
            )}
            {turns.length === 0 ? (
              <div className="flex flex-1 flex-col items-start justify-center gap-4 overflow-auto p-6">
                <Bot className="size-7" />
                <div>
                  <h1 className="text-2xl font-semibold">
                    {page === "Travel"
                      ? "Where would you like to go?"
                      : "What would you like to try?"}
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {page === "Travel"
                      ? "Find a place, check the forecast, or try the flight and seat picker."
                      : "Pick a seat, find something to read, play a round, or explore your data."}
                  </p>
                </div>
                {page === "Travel" ? (
                  <div className="flex flex-wrap gap-2">
                    {[
                      ["Try photo carousel", photoTour],
                      ["Explore the ghats", photoWalk],
                      ["Three-day guide", guide],
                      ["Field trip chapters", chapters],
                      [
                        "Kolkata city guide",
                        "Show Kolkata on a map, check local time and the three-day forecast, then suggest a relaxed walk and a photo tour of its first stop.",
                      ],
                      [
                        "Split a trip budget",
                        "For two travelers sharing ₹36,000 over three nights, deduct ₹6,000 for trains. Show the nightly budget per person and for both of us.",
                      ],
                      ["Map Porto and check its forecast", "Map Porto and check its forecast"],
                      [
                        "Compare places to stay",
                        "Compare quiet and central places to stay in Porto",
                      ],
                      [
                        "Plan a Japan timeline",
                        "Put my Japan trip on a timeline. Tokyo on March 12, Kyoto on March 15 and Osaka on March 18, 2027.",
                      ],
                      [
                        "Pick a window seat",
                        "Pick a window seat on tomorrow’s afternoon demo flight from Bengaluru to Goa.",
                      ],
                    ].map(([label, prompt]) => (
                      <Button key={label} variant="outline" onClick={() => draftAction(prompt)}>
                        {label}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <PromptOptions
                    onAsk={draftAction}
                    onSample={(q) => {
                      setUseSampleSignups(true);
                      setDraft(q);
                    }}
                  />
                )}
              </div>
            ) : (
              <div className="relative flex min-h-0 flex-1 flex-col">
                <MessageScroller
                  viewportRef={chatViewport}
                  className="min-h-0 flex-1"
                  contentClassName="space-y-7 px-4 py-6"
                  busy={busy}
                >
                  {turns.map((t) => (
                    <div key={t.id} className="space-y-4">
                      <Message from="user">
                        <MessageContent>
                          <MessageBubble>
                            <MessageBubbleContent>
                              <MarkDownRenderer textMarkdown={t.question} />
                              {t.form && (
                                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 text-sm">
                                  {Object.entries(t.form.values).map(([key, value]) => (
                                    <div className="contents" key={key}>
                                      <dt>{key}</dt>
                                      <dd>
                                        {value === null || value === "" ? (
                                          "Unanswered"
                                        ) : (
                                          <InlineMarkdownRenderer
                                            content={String(value)}
                                            links={false}
                                          />
                                        )}
                                      </dd>
                                    </div>
                                  ))}
                                </dl>
                              )}
                            </MessageBubbleContent>
                          </MessageBubble>
                        </MessageContent>
                      </Message>
                      <Message from="assistant">
                        <MessageContent className="answer-content">
                          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                            <Bot size={14} />
                            Claude
                          </p>
                          <AgentActivity
                            items={t.activity}
                            status={t.status === "running" ? "working" : "complete"}
                            activeLabel={
                              t.status === "running" ? (
                                <ThinkingShimmer>{t.phase}</ThinkingShimmer>
                              ) : (
                                t.phase
                              )
                            }
                            summary={
                              t.status === "error"
                                ? "Run failed"
                                : t.status === "stopped"
                                  ? "Run stopped"
                                  : t.board
                                    ? "Dashboard updated · View activity"
                                    : "View agent activity"
                            }
                            collapseOnComplete
                          />
                          {t.toolResults?.length ? (
                            <details>
                              <summary>Tool results</summary>
                              {t.toolResults.map((item) => (
                                <ToolResult
                                  key={item.id}
                                  tool={item.name}
                                  title={toolLabels[item.name]}
                                  status={item.failed ? "error" : "success"}
                                >
                                  <MarkDownRenderer textMarkdown={item.summary} />
                                </ToolResult>
                              ))}
                            </details>
                          ) : null}
                          {(t.insight || t.error || t.status === "stopped") && (
                            <StreamingResponse
                              showActions={false}
                              contentClassName="text-[0.9375rem]"
                              status={
                                t.status === "running"
                                  ? "streaming"
                                  : t.status === "error"
                                    ? "error"
                                    : "complete"
                              }
                            >
                              {t.error ||
                                (t.insight ? (
                                  <MarkDownRenderer textMarkdown={t.insight} listLeadIn="spaced" />
                                ) : (
                                  "Response stopped."
                                ))}
                            </StreamingResponse>
                          )}
                          {(t.experience || t.components || t.chatProgram) && (
                            <SelectionContext.Provider
                              value={(title, value, intent) => {
                                if (intent === "submit") {
                                  if (active.current)
                                    return "The agent is finishing a reply. Submit again when it finishes.";
                                  if (!selectedValue.safeParse({ field: title, value }).success)
                                    return "These answers are too long to send together. Shorten the written responses and submit again.";
                                }
                                selections.current[workspace] = rememberChoice(
                                  selections.current[workspace],
                                  { field: title, value },
                                );
                                setTurns((prev) =>
                                  prev.map((turn) =>
                                    turn.id === t.id
                                      ? {
                                          ...turn,
                                          selections: { ...turn.selections, [title]: value },
                                        }
                                      : turn,
                                  ),
                                );
                                if (intent === "submit")
                                  void ask(
                                    "Continue with my submitted answers to “" + title + "”.",
                                  );
                              }}
                            >
                              <ReadingHost
                                value={{
                                  loadPage: loadBookPage,
                                  onPosition: (position) =>
                                    update(t.id, { readingPosition: position }),
                                }}
                              >
                                <TimelineSelectionProvider
                                  value={(event) => update(t.id, { selectedMilestone: event })}
                                >
                                  <ChecklistHost.Provider
                                    value={(value) =>
                                      setTurns((prev) =>
                                        prev.map((turn) =>
                                          turn.id === t.id
                                            ? {
                                                ...turn,
                                                checklists: {
                                                  ...turn.checklists,
                                                  [value.title]: value,
                                                },
                                              }
                                            : turn,
                                        ),
                                      )
                                    }
                                  >
                                    <ConversationHost
                                      value={{
                                        onChoice:
                                          !busy && lastFlow?.id === t.id
                                            ? (a, q) => ask(q, a)
                                            : undefined,
                                        renderExamples: (names) => (
                                          <ComponentSamples slugs={names} />
                                        ),
                                      }}
                                    >
                                      {t.chatProgram && (
                                        <Renderer
                                          library={conversationLibrary}
                                          onAction={(event) => {
                                            const form = readForm(event);
                                            if (form) submitForm(form);
                                            else if (event.type === "ApplyChoice")
                                              applyDashboardChoice(event.params);
                                            else if (event.type === "DraftQuestion")
                                              draftAction(event.params.text);
                                            else if (
                                              event.type ===
                                                BuiltinActionType.ContinueConversation &&
                                              event.humanFriendlyMessage
                                            )
                                              draftAction(event.humanFriendlyMessage);
                                          }}
                                          response={t.chatProgram}
                                        />
                                      )}
                                      {(t.experience || t.components) && (
                                        <Renderer
                                          library={conversationLibrary}
                                          response={
                                            "root = Conversation([block])\nblock = " +
                                            (t.experience
                                              ? "Activity(" + JSON.stringify(t.experience) + ")"
                                              : "ComponentExamples(" +
                                                JSON.stringify(t.components) +
                                                ")")
                                          }
                                        />
                                      )}
                                    </ConversationHost>
                                  </ChecklistHost.Provider>
                                </TimelineSelectionProvider>
                              </ReadingHost>
                            </SelectionContext.Provider>
                          )}
                          {t.program && <Renderer library={library} response={t.program} />}
                          {t.status === "complete" && (t.insight || t.markdown) && (
                            <StreamingResponse
                              status="complete"
                              announce={false}
                              contentClassName="hidden"
                              copyText={[t.insight, t.markdown].filter(Boolean).join("\n\n")}
                              sources={
                                t.usedSignupTool
                                  ? [
                                      {
                                        id: "signup",
                                        title:
                                          "Sample signup events · " +
                                          t.filters.range.from +
                                          " to " +
                                          t.filters.range.to,
                                        domain: "Synthetic dataset",
                                      },
                                    ]
                                  : undefined
                              }
                            >
                              {null}
                            </StreamingResponse>
                          )}
                          {t.status === "complete" &&
                            (t.views.length > 0 || t.artifactResponse) && (
                              <Button
                                className="self-start"
                                variant="outline"
                                size="sm"
                                onClick={() => openTurn(t)}
                              >
                                {t.artifactResponse
                                  ? "View saved dashboard"
                                  : t.board
                                    ? "View updated dashboard"
                                    : "Open as dashboard"}
                                <ArrowUpRight size={14} />
                              </Button>
                            )}
                          {t.status === "complete" &&
                            t.views.length > 0 &&
                            t.id === turns.at(-1)?.id && (
                              <PromptOptions onAsk={ask} previous={t.views} disabled={busy} />
                            )}
                          {(t.status === "error" || t.status === "stopped") && (
                            <Button
                              className="self-start"
                              size="sm"
                              onClick={() =>
                                ask(t.question, t.choice, undefined, t.submittedTo, t.form)
                              }
                            >
                              Retry
                            </Button>
                          )}
                        </MessageContent>
                      </Message>
                    </div>
                  ))}
                </MessageScroller>
                <BackToTop
                  target={chatViewport}
                  threshold={500}
                  className="absolute bottom-4 right-4 z-10"
                />
              </div>
            )}
            <div ref={composer} className="px-4 pb-4 pt-2">
              {choiceNotice && (
                <p role="status" className="mb-2 text-sm text-muted-foreground">
                  <InlineMarkdownRenderer content={choiceNotice} links={false} />
                </p>
              )}
              <PromptInput
                value={draft}
                onValueChange={setDraft}
                onSubmit={(q) => ask(q)}
                loading={busy}
                onStop={() => active.current?.abort()}
                placeholder="Message Claude…"
                maxLength={12000}
              />
              {page === "Chat" && (
                <label className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={useSampleSignups}
                    disabled={busy}
                    onChange={(event) => setUseSampleSignups(event.target.checked)}
                  />
                  Use sample signup data
                </label>
              )}
              <p className="mt-2 text-center text-xs text-muted-foreground">
                {model === "claude-sonnet-5-5" ? "Claude Sonnet 5.5" : model || "Claude"} · local
                demo workspace
              </p>
            </div>
          </div>
        )}
      </main>
    </ChatApp>
  );
}
createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="system" storageKey="beui-analytics-theme">
    <App />
  </ThemeProvider>,
);

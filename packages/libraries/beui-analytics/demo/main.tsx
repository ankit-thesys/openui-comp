import { Renderer } from "@openuidev/react-lang";
import { ArrowUpRight, Bot, MessageSquare, PanelLeft } from "lucide-react";
import { ThemeProvider } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnalyticsFilterProvider, library, type AnalyticsFilters } from "../src";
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
import "../src/styles.css";
import { AnimatedSidebarTrigger } from "../src/vendor/components/motion/animated-sidebar";
import { Button } from "../src/vendor/components/motion/button";
import { ThemeToggle } from "../src/vendor/components/motion/theme-toggle";
import type { AgentEvent, Board } from "./agent-events";
import { loadBoard, saveBoard } from "./board";
import { channels, presets, program, type View } from "./data";
import { Gallery } from "./Gallery";
import { Nav, type Page } from "./Nav";
import { PromptOptions } from "./PromptOptions";
import "./screen.css";

type Turn = {
  id: number;
  question: string;
  views: View[];
  insight: string;
  filters: AnalyticsFilters;
  status: "running" | "complete" | "stopped" | "error";
  error?: string;
  activity: AgentActivityItem[];
  phase: string;
  program?: string;
  board?: Board;
};
function App() {
  const [page, setPage] = useState<Page>("Dashboard");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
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
    setDraft("");
    setPage("Chat");
  }
  async function ask(question: string) {
    if (active.current || !question.trim()) return;
    const controller = new AbortController();
    active.current = controller;
    const id = ++serial.current;
    const history = turns
      .filter((t) => t.status === "complete")
      .slice(-5)
      .map((t) => ({ question: t.question, answer: t.insight, filters: t.filters }));
    setDraft("");
    setPage("Chat");
    setTurns((prev) => [
      ...prev,
      {
        id,
        question,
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
          history,
          filters,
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
            case "run.started":
              activity.push({
                id: "start",
                type: "trace",
                kind: "message",
                label: "Request received",
                detail: "Claude is selecting a tool.",
              });
              update(id, { activity: [...activity], phase: "Choosing an analytics tool" });
              break;
            case "tool.started":
              activity.push({ id: packet.id, type: "tool", action: "run", target: packet.name });
              update(id, {
                activity: [...activity],
                phase:
                  packet.name === "update_dashboard"
                    ? "Preparing dashboard"
                    : "Querying signup events",
              });
              break;
            case "tool.result":
              pendingBoard = packet.board;
              activity.push({
                id: packet.id + "-result",
                type: "trace",
                kind: "read",
                label: "Signup query result",
                detail: packet.summary,
              });
              if (pendingBoard)
                activity.push({
                  id: "board",
                  type: "trace",
                  kind: "write",
                  label: "Prepared " + pendingBoard.title,
                  detail: pendingBoard.views.join(", "),
                });
              update(id, {
                activity: [...activity],
                views: packet.views,
                filters: packet.filters,
                program: packet.program,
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
  function openTurn(t: Turn) {
    const completed = turns.filter((x) => x.id <= t.id && x.status === "complete");
    setBoard(
      t.board ?? {
        title: "Acquisition overview",
        views: [...new Set(completed.flatMap((x) => x.views))],
        filters: t.filters,
      },
    );
    setPage("Dashboard");
  }
  return (
    <ChatApp sidebarWidth="15rem" className="demo-shell">
      <Nav page={page} onNew={newChat} onPage={setPage} />
      <main className="demo-main">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
          <AnimatedSidebarTrigger aria-label="Toggle sidebar">
            <PanelLeft size={16} />
          </AnimatedSidebarTrigger>
          <p className="text-sm font-medium">{page}</p>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle aria-label="Toggle theme" />
            {page !== "Chat" && (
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
              <Gallery />
            </div>
          </div>
        ) : page === "Dashboard" ? (
          <div className="demo-scroll">
            <div className="demo-page">
              <p className="mb-1 text-sm text-muted-foreground">
                Synthetic signup events · through Dec 8, 2026
              </p>
              <div className="mb-5 mt-3">
                <PromptOptions onAsk={ask} disabled={busy} />
              </div>
              <AnalyticsFilterProvider
                value={{
                  value: filters,
                  onChange: (filters) => setBoard((current) => ({ ...current, filters })),
                  categories: ["All channels", ...channels],
                  categoryLabel: "Acquisition channel",
                  presets,
                }}
              >
                <Renderer
                  library={library}
                  response={program(board.views, filters, true, board.title)}
                />
              </AnalyticsFilterProvider>
            </div>
          </div>
        ) : (
          <div className="chat-column">
            {turns.length === 0 ? (
              <div className="flex flex-1 flex-col items-start justify-center gap-4 overflow-auto p-6">
                <Bot className="size-7" />
                <div>
                  <h1 className="text-2xl font-semibold">Ask about acquisition</h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Explore visits, signups, and activation with Claude.
                  </p>
                </div>
                <PromptOptions onAsk={ask} />
              </div>
            ) : (
              <MessageScroller
                className="min-h-0 flex-1"
                contentClassName="space-y-7 px-4 py-6"
                busy={busy}
              >
                {turns.map((t) => (
                  <div key={t.id} className="space-y-4">
                    <Message from="user">
                      <MessageContent>
                        <MessageBubble>
                          <MessageBubbleContent>{t.question}</MessageBubbleContent>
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
                          activeLabel={t.phase}
                          summary={
                            t.status === "error"
                              ? "Run failed"
                              : t.status === "stopped"
                                ? "Run stopped"
                                : t.board
                                  ? "Dashboard updated · View activity"
                                  : "View agent activity"
                          }
                          defaultOpen
                          collapseOnComplete={false}
                        />
                        {(t.insight || t.error || t.status === "stopped") && (
                          <StreamingResponse
                            status={
                              t.status === "running"
                                ? "streaming"
                                : t.status === "error"
                                  ? "error"
                                  : "complete"
                            }
                            showActions={t.status === "complete"}
                            sources={
                              t.status === "complete" && t.views.length
                                ? [
                                    {
                                      id: "signup",
                                      title:
                                        "Signup events · " +
                                        t.filters.range.from +
                                        " to " +
                                        t.filters.range.to,
                                      domain: "Synthetic dataset",
                                    },
                                  ]
                                : undefined
                            }
                          >
                            {t.error ||
                              t.insight ||
                              (t.status === "running"
                                ? "Analyzing signup data…"
                                : "Response stopped.")}
                          </StreamingResponse>
                        )}
                        {t.program && <Renderer library={library} response={t.program} />}
                        {t.status === "complete" && t.views.length > 0 && (
                          <Button
                            className="self-start"
                            variant="outline"
                            size="sm"
                            onClick={() => openTurn(t)}
                          >
                            {t.board ? "View updated dashboard" : "Open as dashboard"}
                            <ArrowUpRight size={14} />
                          </Button>
                        )}
                        {t.status === "complete" && t.id === turns.at(-1)?.id && (
                          <PromptOptions onAsk={ask} previous={t.views} disabled={busy} />
                        )}
                        {(t.status === "error" || t.status === "stopped") && (
                          <Button className="self-start" size="sm" onClick={() => ask(t.question)}>
                            Retry
                          </Button>
                        )}
                      </MessageContent>
                    </Message>
                  </div>
                ))}
              </MessageScroller>
            )}
            <div className="px-4 pb-4 pt-2">
              <PromptInput
                value={draft}
                onValueChange={setDraft}
                onSubmit={ask}
                loading={busy}
                onStop={() => active.current?.abort()}
                placeholder="Ask about your signup data…"
                maxLength={1200}
              />
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Anthropic · synthetic signup data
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

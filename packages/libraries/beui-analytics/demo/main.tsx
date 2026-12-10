import { Renderer } from "@openuidev/react-lang";
import { ArrowUpRight, Bot, MessageSquare, PanelLeft } from "lucide-react";
import { ThemeProvider } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnalyticsFilterProvider, library, type AnalyticsFilters } from "../src";
import {
  ChatApp,
  Message,
  MessageBubble,
  MessageBubbleContent,
  MessageContent,
  MessageScroller,
  PromptInput,
  StreamingResponse,
} from "../src/chat";
import "../src/styles.css";
import { AnimatedSidebarTrigger } from "../src/vendor/components/motion/animated-sidebar";
import { Button } from "../src/vendor/components/motion/button";
import { ThemeToggle } from "../src/vendor/components/motion/theme-toggle";
import { channels, defaults, presets, program, views, type View } from "./data";
import { Gallery } from "./Gallery";
import { Nav, type Page } from "./Nav";
import "./screen.css";

type Turn = {
  id: number;
  question: string;
  views: View[];
  insight: string;
  filters: AnalyticsFilters;
  status: "running" | "complete" | "stopped" | "error";
  error?: string;
};
const suggestions = [
  "Where do we lose the most people before activation?",
  "Show the signup mix as a donut and traffic as a treemap.",
  "Which channel’s signup rate fell most versus the previous period?",
  "How did signup mix change by channel each day?",
];
function App() {
  const [page, setPage] = useState<Page>("Dashboard");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [shown, setShown] = useState<View[]>([...views]);
  const [filters, setFilters] = useState(defaults);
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
      .map((t) => ({ question: t.question, answer: t.insight }));
    setDraft("");
    setPage("Chat");
    setTurns((prev) => [
      ...prev,
      { id, question, views: [], insight: "", status: "running", filters },
    ]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ question, history, filters }),
      });
      if (!res.ok || !res.body)
        throw new Error((await res.json().catch(() => ({}))).error || "Could not start chat.");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "",
        complete = false;
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        buffer += part.value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const packet = JSON.parse(line);
          if (packet.error) throw new Error(packet.error);
          if (Array.isArray(packet.views) && typeof packet.insight === "string") {
            update(id, {
              views: packet.views.filter((v: View) => views.includes(v)),
              insight: packet.insight,
            });
            complete ||= packet.done === true;
          }
        }
      }
      if (!complete) throw new Error("The response ended early. Please retry.");
      update(id, { status: "complete" });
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
    setShown([
      ...new Set(
        turns.filter((x) => x.id <= t.id && x.status === "complete").flatMap((x) => x.views),
      ),
    ]);
    setFilters(t.filters);
    setPage("Dashboard");
  }
  return (
    <ChatApp sidebarWidth="15rem" className="demo-shell">
      <Nav
        page={page}
        onNew={newChat}
        onPage={(p) => {
          if (p === "Dashboard") setShown([...views]);
          setPage(p);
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
              <AnalyticsFilterProvider
                value={{
                  value: filters,
                  onChange: setFilters,
                  categories: ["All channels", ...channels],
                  categoryLabel: "Acquisition channel",
                  presets,
                }}
              >
                <Renderer library={library} response={program(shown, filters, true)} />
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
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((q) => (
                    <Button key={q} variant="outline" size="sm" onClick={() => ask(q)}>
                      {q}
                    </Button>
                  ))}
                </div>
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
                        {t.views.length > 0 && (
                          <Renderer library={library} response={program(t.views, t.filters)} />
                        )}
                        {t.status === "complete" && t.views.length > 0 && (
                          <Button
                            className="self-start"
                            variant="outline"
                            size="sm"
                            onClick={() => openTurn(t)}
                          >
                            Open as dashboard
                            <ArrowUpRight size={14} />
                          </Button>
                        )}
                        {t.status === "error" && (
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

import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Renderer } from "@openuidev/react-lang";
import {
  Activity,
  ArrowUpRight,
  ChartNoAxesColumn,
  ChevronLeft,
  CircleDot,
  Grid2X2,
  Layers3,
  MessagesSquare,
  TrendingUp,
} from "lucide-react";
import {
  AnalyticsFilterProvider,
  library,
  type AnalyticsFilters,
} from "../src";
import {
  ChatApp,
  Message,
  MessageContent,
  MessageBubble,
  MessageBubbleContent,
  MessageScroller,
  PromptInput,
  StreamingResponse,
} from "../src/chat";
import { Sparkline } from "../src/vendor/components/charts/sparkline";
import {
  defaults,
  channels,
  presets,
  program,
  report,
  type View,
} from "./data";
import "../src/styles.css";
import "./screen.css";

type Turn = {
  id: number;
  question: string;
  view?: View;
  insight: string;
  filters: AnalyticsFilters;
  status: "running" | "complete" | "stopped" | "error";
  error?: string;
};
const suggestions = [
  "Where did signup conversion drop this month?",
  "Compare signup rates by channel",
  "Show me the daily conversion trend",
];
const possibleViews = new Set<View>([
  "funnel",
  "channels",
  "trend",
  "details",
  "unsupported",
]);
const initial = report(defaults);
function Welcome({ ask }: { ask: (s: string) => void }) {
  return (
    <section className="welcome">
      <div className="welcome-symbol">
        <Layers3 size={29} />
      </div>
      <p className="eyebrow">Acquisition workspace</p>
      <h1>
        Explore your
        <br />
        <em>signup data.</em>
      </h1>
      <p className="welcome-description">
        Ask about conversion, acquisition channels, or daily trends.
      </p>
      <div className="starters">
        {suggestions.map((q, i) => {
          const Icon = [Activity, ChartNoAxesColumn, TrendingUp][i];
          return (
            <button key={q} onClick={() => ask(q)}>
              <Icon size={17} />
              <span>{q}</span>
              <ArrowUpRight size={15} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
function App() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [expanded, setExpanded] = useState<View[] | null>(null);
  const [filters, setFilters] = useState(defaults);
  const controller = useRef<AbortController | null>(null);
  const serial = useRef(0);
  const busy = turns.some((t) => t.status === "running");
  useEffect(() => () => controller.current?.abort(), []);
  const update = (id: number, patch: Partial<Turn>) =>
    setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  async function ask(question: string) {
    if (controller.current || !question.trim()) return;
    const abort = new AbortController();
    controller.current = abort;
    const id = ++serial.current;
    const history = turns
      .filter((t) => t.status === "complete")
      .slice(-5)
      .map((t) => ({ question: t.question, answer: t.insight }));
    setDraft("");
    setExpanded(null);
    setTurns((prev) => [
      ...prev,
      { id, question, insight: "", status: "running", filters },
    ]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abort.signal,
        body: JSON.stringify({ question, history, filters }),
      });
      if (!res.ok || !res.body)
        throw new Error("Could not start the local chat.");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "",
        answered = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const p = JSON.parse(line);
          if (p.error) throw new Error(p.error);
          if (possibleViews.has(p.view)) {
            answered = true;
            update(id, { view: p.view, insight: p.insight ?? "" });
          }
        }
      }
      if (!answered)
        throw new Error("The model did not return a view. Try again.");
      update(id, { status: "complete" });
    } catch (error) {
      update(
        id,
        abort.signal.aborted
          ? { status: "stopped" }
          : {
              status: "error",
              error: error instanceof Error ? error.message : "Chat failed.",
            },
      );
    } finally {
      if (controller.current === abort) controller.current = null;
    }
  }
  function openDashboard(through = Infinity) {
    const selected = turns.filter(
      (t) =>
        t.id <= through &&
        t.status === "complete" &&
        t.view &&
        t.view !== "unsupported",
    );
    const views = selected.map((t) => t.view!);
    if (through !== Infinity) setFilters(selected.at(-1)?.filters ?? defaults);
    setExpanded(
      views.length ? [...new Set(views)] : ["funnel", "trend", "channels"],
    );
  }
  return (
    <ChatApp className="app-shell" open={false}>
      <div className="workspace">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">
              <Layers3 size={20} />
            </span>{" "}
            Fieldwork
          </div>
          <span className="crumb">Acquisition analytics</span>
          <div className="mode-switch" aria-label="Workspace view">
            <button aria-pressed={!expanded} onClick={() => setExpanded(null)}>
              <MessagesSquare size={15} />
              Chat
            </button>
            <button aria-pressed={!!expanded} onClick={() => openDashboard()}>
              <Grid2X2 size={14} />
              Dashboard
            </button>
          </div>
        </header>
        {expanded ? (
          <main className="expanded">
            <div className="board-intro">
              <button onClick={() => setExpanded(null)}>
                <ChevronLeft size={15} />
                Back to chat
              </button>
              <span>Sample data · through Dec 8, 2026</span>
            </div>
            <AnalyticsFilterProvider
              value={{
                value: filters,
                onChange: setFilters,
                categories: ["All channels", ...channels],
                categoryLabel: "Acquisition channel",
                presets,
              }}
            >
              <Renderer
                library={library}
                response={program(expanded, filters, true)}
              />
            </AnalyticsFilterProvider>
          </main>
        ) : (
          <main className="chat-view">
            <div className="thread">
              {turns.length === 0 ? (
                <Welcome ask={ask} />
              ) : (
                <MessageScroller
                  className="transcript"
                  viewportClassName="transcript-scroll"
                  contentClassName="transcript-content"
                  busy={busy}
                  smooth={false}
                >
                  {turns.map((t) => (
                    <div key={t.id} className="turn">
                      <Message from="user">
                        <MessageContent>
                          <MessageBubble>
                            <MessageBubbleContent>
                              {t.question}
                            </MessageBubbleContent>
                          </MessageBubble>
                        </MessageContent>
                      </Message>
                      <Message from="assistant" className="answer">
                        <MessageContent className="answer-content">
                          <div className="sender">
                            <Layers3 size={15} />
                            Fieldwork
                          </div>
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
                              t.status === "complete" &&
                              t.view !== "unsupported"
                                ? [
                                    {
                                      id: "sample",
                                      title:
                                        "Signup event sample · " +
                                        t.filters.range.from +
                                        " to " +
                                        t.filters.range.to,
                                      domain: "Local synthetic dataset",
                                    },
                                  ]
                                : undefined
                            }
                          >
                            {t.error ||
                              t.insight ||
                              (t.status === "running"
                                ? "Reading the signup data…"
                                : t.status === "stopped"
                                  ? "Response stopped."
                                  : "")}
                          </StreamingResponse>
                          {t.view && t.view !== "unsupported" && (
                            <Renderer
                              library={library}
                              response={program([t.view], t.filters)}
                            />
                          )}
                          {t.status === "complete" &&
                            t.view &&
                            t.view !== "unsupported" && (
                              <button
                                className="open-board"
                                onClick={() => openDashboard(t.id)}
                              >
                                <Grid2X2 size={14} />
                                Open as dashboard
                                <ArrowUpRight size={14} />
                              </button>
                            )}
                          {t.status === "error" && (
                            <button
                              className="open-board"
                              onClick={() => ask(t.question)}
                            >
                              Retry
                            </button>
                          )}
                        </MessageContent>
                      </Message>
                    </div>
                  ))}
                </MessageScroller>
              )}
              <div className="composer">
                <PromptInput
                  value={draft}
                  onValueChange={setDraft}
                  onSubmit={ask}
                  loading={busy}
                  onStop={() => controller.current?.abort()}
                  placeholder="Ask about your signup data…"
                  minRows={1}
                  maxLength={1200}
                />
                <small>
                  <CircleDot size={11} /> On-device model <span>·</span>{" "}
                  Synthetic signup events
                </small>
              </div>
            </div>
            <aside className="snapshot">
              <p className="eyebrow">Dataset overview</p>
              <h2>Signup events</h2>
              <p className="as-of">December 1–8, 2026</p>
              <hr />
              <p className="stat-label">Visits</p>
              <strong>{initial.facts.visits.toLocaleString("en-US")}</strong>
              <Sparkline
                data={initial.trend}
                label="Daily signup rate"
                color="var(--ba-accent)"
                height={49}
              />
              <p className="as-of">Daily signup rate</p>
              <hr />
              <p className="stat-label">Acquisition channels</p>
              <div className="channel-list">
                {channels.map((c, i) => (
                  <div key={c}>
                    <i
                      style={{
                        background: [
                          "#ac623b",
                          "#d19461",
                          "#68918c",
                          "#a69582",
                        ][i],
                      }}
                    />
                    {c}
                  </div>
                ))}
              </div>
            </aside>
          </main>
        )}
      </div>
    </ChatApp>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

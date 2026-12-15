import {
  LiveArtifactRenderer,
  OpenUICloudProvider,
  useArtifactRenderer,
} from "@openuidev/react-ui/cloud";
import { useCallback, useEffect, useRef, useState } from "react";
import { library } from "../src";
import { MessageScroller, PromptInput } from "../src/chat";
import { InlineMarkdownRenderer } from "../src/components/InlineMarkdownRenderer";
import { markdownText } from "../src/components/InlineMarkdownRenderer/markdownText";
import { MarkDownRenderer } from "../src/components/MarkDownRenderer";
import type { SubmittedForm } from "../src/lib/Form/schema";
import { Button } from "../src/vendor/components/motion/button";
import { Card, CardContent } from "../src/vendor/components/motion/card";
import { Input } from "../src/vendor/components/motion/input";
import { Loader } from "../src/vendor/components/motion/loader";
import { RefreshButton } from "../src/vendor/components/motion/refresh-button";
import { readForm } from "./form-submission";
const starters = [
  {
    label: "Plan event costs",
    title: "Event costs",
    prompt:
      "Build a cost planner for 12 lunches at USD 8.50 each and two taxis at USD 20 each. Let me adjust quantities and use the estimate to revise this dashboard.",
  },
  {
    label: "Plan a trip timeline",
    title: "Japan itinerary",
    prompt:
      "Build a timeline for Tokyo on March 12, Kyoto on March 15 and Osaka on March 18, 2027. Include a packing checklist.",
  },
  {
    label: "Compare route rankings",
    title: "Route rankings",
    prompt:
      "Track North and South with a bump chart. In May North ranked first and South second. In June South ranked first and North second. Add a checklist to review the route change.",
  },
  {
    label: "Explore sample signup conversion",
    sample: true,
    title: "Signup conversion",
    prompt:
      "Show signup conversion and the funnel for December 1–8, 2026. Let me switch acquisition channels on the dashboard.",
  },
  {
    label: "Compare sample acquisition channels",
    sample: true,
    title: "Acquisition by channel",
    prompt:
      "Compare signups by acquisition channel for December 1–8, 2026. Show the counts and a table so I can inspect them.",
  },
];
const edits = [
  {
    label: "Add a checklist",
    prompt:
      "Add a short checklist of next steps based on this dashboard. Keep the existing content.",
  },
  {
    label: "Show details",
    prompt:
      "Add an expandable list of important details from this dashboard. Keep the existing layout and use only information already here.",
  },
];
type Source = { id: string } | { response: string };
type Entry = { question: string; result: string };
async function api(path: string, init?: RequestInit) {
  const res = await fetch("/api/artifacts/" + path, init);
  const data = await res.json();
  if (!res.ok) throw Error(data.error?.message || data.error || "Artifact request failed.");
  return data;
}
function Status({ onStatus }: { onStatus: (id: string | undefined, busy: boolean) => void }) {
  const { id, isPending, isStreaming, isFetching, error, retry } = useArtifactRenderer();
  useEffect(
    () => onStatus(id ?? undefined, isPending || isStreaming || isFetching),
    [id, isPending, isStreaming, isFetching, onStatus],
  );
  return (
    <div aria-live="polite" className="text-sm text-muted-foreground">
      {error ? (
        <>
          <span role="alert">{error.message}</span>{" "}
          {retry && (
            <Button size="sm" onClick={retry}>
              Retry loading
            </Button>
          )}
        </>
      ) : isPending || isStreaming || isFetching ? (
        <span className="inline-flex items-center gap-2">
          <Loader size={16} label="Dashboard activity" />
          {isStreaming
            ? "Generating dashboard…"
            : isFetching
              ? "Loading data…"
              : "Preparing dashboard…"}
        </span>
      ) : id ? (
        "Saved in Thesys Cloud"
      ) : (
        ""
      )}
    </div>
  );
}
export function ArtifactWorkspace({
  seed,
  sample = false,
  response,
  onContinue,
}: {
  seed?: string;
  sample?: boolean;
  response?: string;
  onContinue: (
    id: string,
    choice?: import("./artifact-turn").SelectedValue,
    form?: SubmittedForm,
  ) => void;
}) {
  const initial = new URLSearchParams(location.search).get("artifact");
  const [source, setSource] = useState<Source | undefined>(
    response ? { response } : initial ? { id: initial } : undefined,
  );
  const [id, setId] = useState<string | undefined>(initial ?? undefined);
  const [saved, setSaved] = useState<{ id: string; name?: string }[]>([]);
  const [useSampleSignups, setSample] = useState(sample);
  const [draft, setDraft] = useState(seed ?? "");
  const composer = useRef<HTMLDivElement>(null);
  function draftAction(text: string) {
    setDraft(text);
    requestAnimationFrame(() => {
      const input = composer.current?.querySelector("textarea");
      input?.focus();
      input?.setSelectionRange(text.length, text.length);
    });
  }
  const [title, setTitle] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false),
    [generating, setGenerating] = useState(false);
  const active = useRef<AbortController | null>(null);
  const lastSaved = useRef("");
  const [listError, setListError] = useState("");
  const requestNumber = useRef(0);
  const refresh = useCallback(async (manual = false) => {
    const request = ++requestNumber.current;
    try {
      const rows = await api("saved");
      if (request === requestNumber.current) {
        setSaved(rows);
        setListError("");
      }
    } catch (e) {
      if (request === requestNumber.current)
        setListError(e instanceof Error ? e.message : "Unable to load saved dashboards.");
      if (manual) throw e;
    }
  }, []);
  useEffect(() => {
    void refresh();
    return () => active.current?.abort();
  }, [refresh]);
  const onStatus = useCallback(
    (next: string | undefined, busy: boolean) => {
      setGenerating(busy);
      if (next) {
        setId(next);
        const url = new URL(location.href);
        url.searchParams.set("artifact", next);
        history.replaceState(null, "", url);
        if (busy) lastSaved.current = "";
        else if (lastSaved.current !== next) {
          lastSaved.current = next;
          void refresh();
        }
      }
    },
    [refresh],
  );
  function open(next?: string) {
    setError("");
    setEntries([]);
    setDraft("");
    setTitle("");
    setSample(false);
    setId(next);
    setSource(next ? { id: next } : undefined);
    const u = new URL(location.href);
    if (next) u.searchParams.set("artifact", next);
    else u.searchParams.delete("artifact");
    history.replaceState(null, "", u);
  }
  async function submit(value: string) {
    const prompt = value.trim();
    if (!prompt || active.current || generating) return;
    const controller = new AbortController();
    active.current = controller;
    setSending(true);
    setError("");
    setDraft("");
    setEntries((v) => [
      ...v,
      { question: prompt, result: id ? "Requesting an edit…" : "Creating a dashboard…" },
    ]);
    try {
      const { response } = await api("change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          id,
          prompt,
          useSampleSignups,
          title: !id && title.trim() ? title.trim() : undefined,
        }),
      });
      setGenerating(true);
      setSource({ response });
      setEntries((v) =>
        v.map((e, i) =>
          i === v.length - 1
            ? {
                ...e,
                result: id ? "Edit sent to the open dashboard." : "Dashboard generation started.",
              }
            : e,
        ),
      );
    } catch (e) {
      if (!controller.signal.aborted) {
        const message = e instanceof Error ? e.message : "Request failed.";
        setError(message);
        setDraft(prompt);
        setEntries((v) =>
          v.map((entry, i) =>
            i === v.length - 1 ? { ...entry, result: "Request failed." } : entry,
          ),
        );
      }
    } finally {
      active.current = null;
      setSending(false);
    }
  }
  const launched = useRef(false);
  useEffect(() => {
    if (seed && !launched.current) {
      launched.current = true;
      void submit(seed);
    }
  }, [seed]);
  return (
    <OpenUICloudProvider token="/api/artifacts/token" apiBaseUrl="">
      <div className="artifact-studio">
        <section className="flex min-h-0 flex-col gap-3 p-4" aria-label="Dashboard conversation">
          <h1 className="text-xl font-semibold">Dashboard studio</h1>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Saved dashboards"
              className="min-h-9 min-w-32 flex-1 rounded-md border border-border bg-background px-2 text-sm"
              value={id ?? ""}
              disabled={sending || generating}
              onChange={(e) => open(e.target.value || undefined)}
            >
              <option value="">New dashboard</option>
              {id && !saved.some((a) => a.id === id) && (
                <option value={id}>Current dashboard</option>
              )}
              {saved.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name ? markdownText(a.name) : a.id}
                </option>
              ))}
            </select>
            <RefreshButton
              aria-label="Refresh saved dashboards"
              title="Refresh saved dashboards"
              disabled={sending || generating}
              onRefresh={() => refresh(true)}
            />
            <Button
              size="sm"
              variant="outline"
              disabled={sending || generating}
              onClick={() => open()}
            >
              New
            </Button>
          </div>
          {listError && (
            <p role="alert" className="text-sm text-destructive">
              {listError}
            </p>
          )}
          {id && (
            <Button
              size="sm"
              variant="outline"
              disabled={sending || generating}
              onClick={() => onContinue(id)}
            >
              Continue in chat
            </Button>
          )}
          <MessageScroller
            className="min-h-0 flex-1"
            contentClassName="space-y-3"
            busy={sending || generating}
          >
            {entries.map((e, i) => (
              <div key={i}>
                <MarkDownRenderer className="font-medium" textMarkdown={e.question} />
                <MarkDownRenderer
                  className="text-sm text-muted-foreground"
                  textMarkdown={e.result}
                />
              </div>
            ))}
            {!entries.length && (
              <div className="flex flex-wrap gap-2">
                {(id ? edits : starters).map((option) => (
                  <Button
                    key={option.label}
                    size="sm"
                    variant="outline"
                    disabled={sending || generating}
                    onClick={() => {
                      draftAction(option.prompt);
                      if (!id) setSample("sample" in option && !!option.sample);
                      if ("title" in option) setTitle(String(option.title));
                    }}
                  >
                    <InlineMarkdownRenderer content={option.label} links={false} />
                  </Button>
                ))}
              </div>
            )}
          </MessageScroller>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {!source && (
            <Input
              aria-label="Dashboard name"
              placeholder="Dashboard name (optional)"
              value={title}
              maxLength={120}
              onChange={setTitle}
              disabled={sending}
            />
          )}
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={useSampleSignups}
              disabled={generating || sending}
              onChange={(e) => setSample(e.target.checked)}
            />
            Use sample signup data
          </label>
          <div ref={composer}>
            <PromptInput
              value={draft}
              onValueChange={setDraft}
              onSubmit={submit}
              disabled={generating || sending}
              placeholder={id ? "Ask for a change…" : "Describe a dashboard…"}
              maxLength={3500}
            />
          </div>
        </section>
        <section
          className="min-h-0 overflow-auto border-border p-4"
          aria-label="Dashboard artifact"
        >
          {source ? (
            <LiveArtifactRenderer
              {...source}
              library={library}
              onAction={(event) => {
                const form = readForm(event);
                if (form && id && !generating && !sending) onContinue(id, undefined, form);
                else if (event.type === "ApplyChoice" && id && !generating && !sending)
                  onContinue(id, event.params);
                else if (event.type === "DraftQuestion") draftAction(event.params.text);
                else if (event.humanFriendlyMessage) draftAction(event.humanFriendlyMessage);
              }}
              interpreter={{ url: "/api/artifacts/interpreter" }}
              preview={false}
            >
              <LiveArtifactRenderer.Chrome>
                <div className="mb-3 flex flex-wrap justify-between gap-2">
                  <LiveArtifactRenderer.ChromeTitle />
                  <Status onStatus={onStatus} />
                </div>
                <LiveArtifactRenderer.Content />
              </LiveArtifactRenderer.Chrome>
            </LiveArtifactRenderer>
          ) : (
            <Card>
              <CardContent className="p-6">
                <h2 className="font-semibold">Dashboard preview</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create a dashboard or open one you saved. Your next message edits it here.
                </p>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </OpenUICloudProvider>
  );
}

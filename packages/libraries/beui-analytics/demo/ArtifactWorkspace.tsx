import {
  LiveArtifactRenderer,
  OpenUICloudProvider,
  useArtifactRenderer,
} from "@openuidev/react-ui/cloud";
import { useCallback, useEffect, useRef, useState } from "react";
import { library } from "../src";
import { MessageScroller, PromptInput } from "../src/chat";
import { Button } from "../src/vendor/components/motion/button";
import { Card, CardContent } from "../src/vendor/components/motion/card";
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
      ) : isStreaming ? (
        "Generating dashboard…"
      ) : isFetching ? (
        "Loading data…"
      ) : id ? (
        "Saved in Thesys Cloud"
      ) : (
        ""
      )}
    </div>
  );
}
export function ArtifactWorkspace({ seed, response }: { seed?: string; response?: string }) {
  const initial = new URLSearchParams(location.search).get("artifact");
  const [source, setSource] = useState<Source | undefined>(
    response ? { response } : initial ? { id: initial } : undefined,
  );
  const [id, setId] = useState<string | undefined>(initial ?? undefined);
  const [saved, setSaved] = useState<{ id: string; name?: string }[]>([]);
  const [draft, setDraft] = useState(seed ?? "");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false),
    [generating, setGenerating] = useState(false);
  const active = useRef<AbortController | null>(null);
  const lastSaved = useRef("");
  const refresh = useCallback(
    () =>
      api("saved")
        .then(setSaved)
        .catch((e) => setError(e.message)),
    [],
  );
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
        body: JSON.stringify({ id, prompt }),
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
          <div className="flex gap-2">
            <select
              aria-label="Saved dashboards"
              className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 text-sm"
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
                  {a.name || a.id}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              variant="outline"
              disabled={sending || generating}
              onClick={() => open()}
            >
              New
            </Button>
          </div>
          <MessageScroller
            className="min-h-0 flex-1"
            contentClassName="space-y-3"
            busy={sending || generating}
          >
            {entries.map((e, i) => (
              <div key={i}>
                <p className="font-medium">{e.question}</p>
                <p className="text-sm text-muted-foreground">{e.result}</p>
              </div>
            ))}
            {!entries.length && (
              <Button
                variant="outline"
                className="h-auto whitespace-normal text-left"
                onClick={() =>
                  setDraft(
                    id
                      ? "Add a table of signups by channel alongside the chart."
                      : "Show signup conversion and the funnel for December 1–8, 2026 across all channels.",
                  )
                }
              >
                {id ? "Break it down by channel" : "Explore signup conversion"}
              </Button>
            )}
          </MessageScroller>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <PromptInput
            value={draft}
            onValueChange={setDraft}
            onSubmit={submit}
            disabled={generating || sending}
            placeholder={id ? "Ask for a change…" : "Describe a dashboard…"}
            maxLength={3500}
          />
        </section>
        <section
          className="min-h-0 overflow-auto border-border p-4"
          aria-label="Dashboard artifact"
        >
          {source ? (
            <LiveArtifactRenderer
              {...source}
              library={library}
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

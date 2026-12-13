import type { Message } from "../types";

export interface TranscriptCallbacks {
  createMessage: (message: Message) => void;
  updateMessage: (message: Message) => void;
  /** Prior history for activity deltas, continuations and snapshots. */
  messages?: Message[];
  /** Replace the entire transcript on MESSAGES_SNAPSHOT. */
  setMessages?: (messages: Message[]) => void;
}

/** Keep the latest value per id even when publication is deferred to the next frame. */
export function createTranscript({
  messages = [],
  createMessage,
  updateMessage,
  setMessages,
}: TranscriptCallbacks) {
  const byId = new Map(messages.map((message) => [message.id, message]));
  const pending = new Map<string, Message>();
  let frame: number | undefined;

  function flush() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    pending.forEach((message) => updateMessage(message));
    pending.clear();
  }

  function put(message: Message) {
    const existing = byId.get(message.id);
    if (existing && existing.role !== message.role)
      throw new Error("Conflicting AG-UI message roles");
    byId.set(message.id, message);
    if (!existing) {
      // Publish the call before its result, even in a background tab.
      flush();
      createMessage(message);
    } else if (typeof requestAnimationFrame === "function") {
      pending.set(message.id, message);
      frame ??= requestAnimationFrame(flush);
    } else {
      updateMessage(message);
    }
  }

  function snapshot(incoming: Message[]) {
    // A snapshot omitting an entire client-side role leaves that role intact.
    const roles = new Set(incoming.map((m) => m.role));
    const next = [...incoming];
    let position = 0;
    for (const message of byId.values()) {
      if (
        (message.role === "activity" || message.role === "reasoning") &&
        !roles.has(message.role)
      ) {
        next.splice(position, 0, message);
      }
      position++;
    }
    pending.clear();
    flush();
    if (setMessages) {
      byId.clear();
      next.forEach((message) => byId.set(message.id, message));
      setMessages(next);
    } else {
      // Standalone callers without a replacement callback can only upsert.
      next.forEach(put);
    }
  }
  return { byId, put, snapshot, flush };
}

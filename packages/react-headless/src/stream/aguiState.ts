import jsonPatch, { type Operation } from "fast-json-patch";
import type { AGUIEvent } from "../types";
import { EventType } from "../types";
import type { createTranscript } from "./transcript";

/** Interrupt outcomes postdate the version of @ag-ui/core used for message types. */
export interface AGUIInterrupt {
  id: string;
  reason: string;
  message?: string;
  toolCallId?: string;
  responseSchema?: Record<string, unknown>;
  expiresAt?: string;
  metadata?: Record<string, unknown>;
  subagentRunId?: string;
}

export type AGUIResume = {
  interruptId: string;
  metadata?: Record<string, unknown>;
} & ({ status: "resolved"; payload?: unknown } | { status: "cancelled"; payload?: never });

export interface AgentStateCallbacks {
  agentState?: unknown;
  setAgentState?: (state: unknown) => void;
  setInterrupts?: (interrupts: AGUIInterrupt[]) => void;
}

function patch<T>(value: T, operations: Operation[]): T {
  // Validate and apply to a copy. A failed operation must never partially update the store.
  return jsonPatch.applyPatch(value, operations, true, false, true).newDocument;
}

export function createAgentState(
  { agentState, setAgentState, setInterrupts }: AgentStateCallbacks,
  { byId, put }: ReturnType<typeof createTranscript>,
) {
  let reasoningId: string | undefined;
  function reasoning(id: string, delta: string, encryptedValue?: string) {
    const existing = byId.get(id);
    const previous = existing?.role === "reasoning" ? existing : undefined;
    put({
      ...previous,
      id,
      role: "reasoning",
      content: (previous?.content ?? "") + delta,
      ...(encryptedValue !== undefined && { encryptedValue }),
    });
  }

  return (event: AGUIEvent) => {
    switch (event.type) {
      case EventType.STATE_SNAPSHOT:
        agentState = event.snapshot;
        setAgentState?.(agentState);
        break;
      case EventType.STATE_DELTA:
        agentState = patch(agentState === undefined ? {} : agentState, event.delta);
        setAgentState?.(agentState);
        break;
      case EventType.ACTIVITY_SNAPSHOT: {
        const id = event.messageId;
        if (event.replace === false && byId.has(id)) break;
        put({ id, role: "activity", activityType: event.activityType, content: event.content });
        break;
      }
      case EventType.ACTIVITY_DELTA: {
        const previous = byId.get(event.messageId);
        if (previous?.role !== "activity" || previous.activityType !== event.activityType) {
          throw new Error("AG-UI activity delta has no matching snapshot");
        }
        put({ ...previous, content: patch(previous.content, event.patch) });
        break;
      }
      case EventType.REASONING_START:
      case EventType.REASONING_MESSAGE_START:
        reasoningId = event.messageId;
        break;
      case EventType.REASONING_MESSAGE_CONTENT:
      case EventType.REASONING_MESSAGE_CHUNK:
        reasoningId = event.messageId ?? reasoningId;
        if (reasoningId && event.delta) reasoning(reasoningId, event.delta);
        break;
      case EventType.REASONING_END:
      case EventType.REASONING_MESSAGE_END:
      case EventType.MESSAGES_SNAPSHOT:
        reasoningId = undefined;
        break;
      case EventType.REASONING_ENCRYPTED_VALUE:
        if (event.subtype === "message") {
          reasoning(event.entityId, "", event.encryptedValue);
        } else {
          for (const message of byId.values()) {
            if (
              message.role !== "assistant" ||
              !message.toolCalls?.some((tc) => tc.id === event.entityId)
            )
              continue;
            put({
              ...message,
              toolCalls: message.toolCalls.map((tc) =>
                tc.id === event.entityId ? { ...tc, encryptedValue: event.encryptedValue } : tc,
              ),
            });
            break;
          }
        }
        break;
      case EventType.RUN_FINISHED: {
        const { outcome } = event as {
          outcome?: { type: "interrupt"; interrupts: AGUIInterrupt[] } | { type: "success" };
        };
        if (outcome?.type === "interrupt") {
          const items = outcome.interrupts;
          if (
            !Array.isArray(items) ||
            !items.length ||
            items.some(
              (item) => !item || typeof item.id !== "string" || typeof item.reason !== "string",
            ) ||
            new Set(items.map((item) => item.id)).size !== items.length
          ) {
            throw new Error("Invalid AG-UI interrupts");
          }
          setInterrupts?.(items);
        } else {
          setInterrupts?.([]);
        }
        break;
      }
    }
  };
}

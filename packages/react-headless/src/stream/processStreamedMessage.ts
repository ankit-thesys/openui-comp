import {
  type AssistantMessage,
  EventType,
  type StreamProtocolAdapter,
  type ToolCall,
} from "../types";
import { agUIAdapter } from "./adapters";
import { type AgentStateCallbacks, createAgentState } from "./aguiState";
import { createTranscript, type TranscriptCallbacks } from "./transcript";

/** @inline */
interface Parameters extends TranscriptCallbacks, AgentStateCallbacks {
  response: Response;
  markToolExecuting?: (toolCallId: string) => void;
  clearToolExecuting?: (toolCallId: string) => void;
  adapter?: StreamProtocolAdapter;
}

/** @category Utilities */
export const processStreamedMessage = async (
  params: Parameters,
): Promise<AssistantMessage | void> => {
  const { response, adapter = agUIAdapter(), markToolExecuting, clearToolExecuting } = params;
  const transcript = createTranscript(params);
  const { byId, put } = transcript;
  const applyAgentEvent = createAgentState(params, transcript);

  let textId: string | undefined;
  let textRole: "assistant" | "user" | "developer" | "system" = "assistant";
  let assistantId: string | undefined;
  let chunkCallId: string | undefined;
  const calls = new Map<string, string>();
  const results = new Map<string, string>();
  const inFlight = new Set<string>();

  // Some adapters use step-local ids (for example "vercel-ai-message-1").
  // A new run must not append its answer to an earlier turn with the same id.
  const priorIds = new Set(byId.keys());
  const localIds = new Map<string, string>();
  function localId(id: string) {
    if (!priorIds.has(id)) return id;
    if (!localIds.has(id)) localIds.set(id, crypto.randomUUID());
    return localIds.get(id)!;
  }

  function indexHistory() {
    calls.clear();
    results.clear();
    for (const message of byId.values()) {
      if (message.role === "tool") results.set(message.toolCallId, message.id);
      if (message.role === "assistant")
        message.toolCalls?.forEach((tc) => calls.set(tc.id, message.id));
    }
  }
  function assistant(id = assistantId): AssistantMessage {
    const existing = id && byId.get(id);
    if (existing && existing.role === "assistant") return existing;
    return { id: id ?? crypto.randomUUID(), role: "assistant", content: "", toolCalls: [] };
  }

  function beginText(id: string | undefined, role: typeof textRole = "assistant") {
    if (id !== textId || role !== textRole) {
      textId = id;
      textRole = role;
      assistantId = role === "assistant" && id ? localId(id) : undefined;
    }
  }

  function appendText(delta: string) {
    if (!delta) return;
    if (textRole !== "assistant") {
      textId ??= crypto.randomUUID();
      const id = localId(textId);
      const previous = byId.get(id);
      const content = typeof previous?.content === "string" ? previous.content : "";
      put({ id, role: textRole, content: content + delta });
      return;
    }
    let message = assistant();
    // Some providers reuse one wire id for prose on both sides of a tool call.
    if (message.toolCalls?.length) message = assistant(crypto.randomUUID());
    assistantId = message.id;
    put({ ...message, content: (message.content ?? "") + delta });
  }

  function appendCall(id: string, name: string | undefined, delta: string, parent?: string) {
    const existing = calls.get(id);
    const message = assistant(existing ?? (parent ? localId(parent) : assistantId));
    const toolCalls = [...(message.toolCalls ?? [])];
    const index = toolCalls.findIndex((tc) => tc.id === id);
    const previous = toolCalls[index];
    const call: ToolCall = {
      ...previous,
      id,
      type: "function",
      function: {
        name: previous?.function.name || name || "",
        arguments: (previous?.function.arguments ?? "") + delta,
      },
    };
    if (index === -1) {
      calls.set(id, message.id);
      inFlight.add(id);
      assistantId = message.id;
      toolCalls.push(call);
    } else {
      toolCalls[index] = call;
    }
    put({ ...message, toolCalls });
  }

  function closeChunkCall() {
    if (chunkCallId && inFlight.has(chunkCallId)) markToolExecuting?.(chunkCallId);
    chunkCallId = undefined;
  }

  try {
    for await (const event of adapter.parse(response)) {
      switch (event.type) {
        case EventType.TEXT_MESSAGE_START:
          beginText(event.messageId, event.role);
          break;
        case EventType.TEXT_MESSAGE_CHUNK:
          if (event.messageId !== undefined || event.role !== undefined) {
            beginText(
              event.messageId ?? textId,
              event.role ?? (event.messageId === textId ? textRole : "assistant"),
            );
          }
          appendText(event.delta ?? "");
          break;
        case EventType.TEXT_MESSAGE_CONTENT:
          if (event.messageId && event.messageId !== textId) beginText(event.messageId);
          appendText(event.delta);
          break;
        case EventType.TEXT_MESSAGE_END:
          textRole = "assistant";
          break;
        case EventType.TOOL_CALL_START:
          closeChunkCall();
          appendCall(event.toolCallId, event.toolCallName, "", event.parentMessageId);
          break;
        case EventType.TOOL_CALL_ARGS:
          if (calls.has(event.toolCallId)) appendCall(event.toolCallId, undefined, event.delta);
          break;
        case EventType.TOOL_CALL_END:
          if (chunkCallId === event.toolCallId) chunkCallId = undefined;
          markToolExecuting?.(event.toolCallId);
          break;
        case EventType.TOOL_CALL_CHUNK: {
          const id = event.toolCallId ?? chunkCallId;
          if (!id) throw new Error("First AG-UI tool chunk requires a toolCallId");
          if (id !== chunkCallId) closeChunkCall();
          chunkCallId = id;
          appendCall(id, event.toolCallName, event.delta ?? "", event.parentMessageId);
          break;
        }
        case EventType.TOOL_CALL_RESULT: {
          const { toolCallId, content } = event;
          if (chunkCallId === toolCallId) closeChunkCall();
          clearToolExecuting?.(toolCallId);
          inFlight.delete(toolCallId);
          const failure = event as { isError?: boolean; error?: string };
          const error = failure.error || (failure.isError ? content : undefined);
          const id =
            results.get(toolCallId) ??
            (event.messageId ? localId(event.messageId) : crypto.randomUUID());
          results.set(toolCallId, id);
          put({ id, role: "tool", toolCallId, content, ...(error && { error }) });
          break;
        }
        case EventType.MESSAGES_SNAPSHOT:
          transcript.snapshot(event.messages);
          priorIds.clear();
          localIds.clear();
          indexHistory();
          inFlight.forEach((id) => clearToolExecuting?.(id));
          inFlight.clear();
          textRole = "assistant";
          assistantId = textId = chunkCallId = undefined;
          applyAgentEvent(event);
          break;
        case EventType.RUN_ERROR: {
          const raw = event.message || event["error"] || "Stream error";
          throw new Error(typeof raw === "string" ? raw : JSON.stringify(raw));
        }
        default:
          applyAgentEvent(event);
      }
    }
    closeChunkCall();
    const last = assistantId ? byId.get(assistantId) : undefined;
    return last?.role === "assistant" ? last : undefined;
  } catch (error) {
    inFlight.forEach((id) => clearToolExecuting?.(id));
    throw error;
  } finally {
    transcript.flush();
  }
};

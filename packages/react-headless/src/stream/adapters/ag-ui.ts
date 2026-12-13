import { type AGUIEvent, EventType, type StreamProtocolAdapter } from "../../types";
import { sseLineIterator } from "./_shared/sseLines";

export interface AGUIAdapterOptions {
  /** Observe each wire event, including custom, step and run lifecycle events. */
  onEvent?: (event: AGUIEvent) => void;
}

export const agUIAdapter = ({ onEvent }: AGUIAdapterOptions = {}): StreamProtocolAdapter => ({
  async *parse(response: Response): AsyncIterable<AGUIEvent> {
    let data: string[] = [];
    for await (const line of sseLineIterator(response, { keepEmpty: true })) {
      if (line === "") {
        if (data.length) throw new Error("Incomplete AG-UI event");
        continue;
      }
      if (!line.startsWith("data:")) continue;
      const field = line.slice(5).replace(/^ /, "");
      if (!data.length && !field.trim()) continue;
      if (!data.length && field.trim() === "[DONE]") return;
      data.push(field);

      // Older routes send one JSON object per line without a blank separator.
      // Try a complete object eagerly, otherwise collect the remaining fields.
      if (!field.trimEnd().endsWith("}")) continue;
      let event: AGUIEvent;
      try {
        event = JSON.parse(data.join("\n"));
      } catch {
        // A nested object may close before the enclosing event does.
        continue;
      }
      data = [];
      if (typeof event?.type !== "string") throw new Error("Invalid AG-UI event");
      onEvent?.(event);
      yield event;
      if (event.type === EventType.RUN_ERROR || event.type === EventType.RUN_FINISHED) return;
    }
    if (data.length) throw new Error("Incomplete AG-UI event");
  },
});

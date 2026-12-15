import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod/v4";

const mode = z.enum(["none", "save", "edit", "new"]);
export type DashboardIntent = z.infer<typeof mode>;

// Consult only when the chat agent proposes a Cloud mutation. Prior turns supply
// referents; they must not replay an instruction that has already been fulfilled.
export async function dashboardIntent(
  client: Anthropic,
  model: string,
  current: string,
  previous: string | undefined,
  attached: boolean,
  signal: AbortSignal,
): Promise<DashboardIntent> {
  const result = await client.messages.create(
    {
      model,
      max_tokens: 512,
      system:
        "Decide the effect the reader requests NOW. Return none for asking questions, inspecting data, showing a picker in chat, or planning a future edit. Return edit to change the existing saved dashboard, new only for an explicitly separate dashboard, and save to create or save the requested dashboard. A dashboard mentioned in history is context only. An unambiguous confirmation can refer to the previous assistant message.",
      messages: [
        {
          role: "user",
          content: JSON.stringify({
            attachedDashboard: attached,
            previousAssistant: previous?.slice(-1400),
            currentRequest: current,
          }),
        },
      ],
      // Sonnet 5.5 rejects forced tool calls. Classification has no side effects.
      output_config: {
        format: {
          type: "json_schema",
          schema: {
            type: "object",
            properties: { mode: { type: "string", enum: mode.options } },
            required: ["mode"],
            additionalProperties: false,
          },
        },
      },
    },
    { signal },
  );
  // Incomplete or unrecognized decisions never authorize a write.
  if (result.stop_reason !== "end_turn") return "none";
  const answer = result.content.find((b) => b.type === "text");
  try {
    return z.strictObject({ mode }).parse(JSON.parse(answer?.text ?? "")).mode;
  } catch {
    return "none";
  }
}

import { parseMessage } from "@openuidev/react-lang";
import { z } from "zod/v4";

export const artifactIdSchema = z
  .string()
  .regex(/^art_[A-Za-z0-9_-]+$/)
  .max(160);
export interface DashboardReference {
  id: string;
  title?: string;
  version?: string;
}
export function dashboardReference(response: string): DashboardReference {
  // Cloud includes the OpenUI content header after its acknowledgement.
  const header = parseMessage(response).attributes;
  const id = artifactIdSchema.parse(header.artifact_id);
  return { id, title: header.name, version: header.version };
}

export const selectedValue = z.object({
  field: z.string().min(1).max(260),
  value: z.string().max(6000),
});
export type SelectedValue = z.infer<typeof selectedValue>;
export function rememberChoice(previous: SelectedValue[], choice: SelectedValue) {
  return [...previous.filter((item) => item.field !== choice.field), choice].slice(-20);
}
export function choiceContext(choices: SelectedValue[]) {
  return choices.length
    ? "Current choices from the reader’s clicks (latest value per field): " +
        JSON.stringify(choices)
    : "";
}

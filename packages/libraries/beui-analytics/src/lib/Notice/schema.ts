import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const NoticeSchema = z.object({
  title: heading,
  message: z
    .string()
    .min(1)
    .describe("Concrete information and any action the reader needs to take."),
  tone: z
    .enum(["info", "success", "warning", "destructive"])
    .describe("Severity supported by the facts."),
});
export type NoticeProps = z.infer<typeof NoticeSchema>;

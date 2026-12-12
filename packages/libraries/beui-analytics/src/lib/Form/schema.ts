import { z } from "zod/v4";

const name = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/)
  .refine((v) => !Object.hasOwn(Object.prototype, v) && v !== "prototype")
  .describe("Unique stable field key, such as city or guestCount.");
const label = z
  .string()
  .trim()
  .min(1)
  .max(160)
  .describe(
    "Visible field label. Use short inline Markdown for emphasis and keep the field name plain.",
  );
const base = {
  name,
  label,
  required: z.boolean().optional().describe("Require an answer before submission."),
};
export const formField = z.discriminatedUnion("type", [
  z.object({ ...base, type: z.literal("date"), initial: z.iso.date().optional() }),
  z.object({ ...base, type: z.literal("text"), initial: z.string().max(2000).optional() }),
  z.object({ ...base, type: z.literal("number"), initial: z.number().optional() }),
  z.object({
    ...base,
    type: z.literal("select"),
    options: z.array(z.string().min(1).max(160)).min(1).max(60),
    initial: z.string().optional(),
  }),
  z.object({ ...base, type: z.literal("checkbox"), initial: z.boolean().optional() }),
]);
export const FormSchema = z.object({
  title: z.string().trim().min(1).max(160).describe("Visible name for this group of inputs."),
  fields: z
    .array(formField)
    .min(1)
    .max(24)
    .refine(
      (fields) => new Set(fields.map((f) => f.name)).size === fields.length,
      "Use distinct field names.",
    )
    .refine(
      (fields) =>
        fields.every(
          (f) => f.type !== "select" || f.initial === undefined || f.options.includes(f.initial),
        ),
      "Select defaults must be offered options.",
    )
    .describe(
      "Ordered fields with name, label and type (text, number, select, date, checkbox). Select needs options. Date inputs take ISO YYYY-MM-DD values. Omit unknown defaults.",
    ),
  submitLabel: z
    .string()
    .min(1)
    .max(160)
    .describe("Button text describing what submitting all fields will do."),
  intent: z
    .enum(["reply", "updateDashboard"])
    .describe(
      "reply sends all values to the agent. updateDashboard applies them to the attached artifact in one edit.",
    ),
});
export type FormProps = z.infer<typeof FormSchema>;
export const submittedForm = z.object({
  title: FormSchema.shape.title,
  intent: FormSchema.shape.intent,
  values: z
    .record(name, z.union([z.string().max(2000), z.number(), z.boolean(), z.null()]))
    .refine((v) => Object.keys(v).length > 0 && Object.keys(v).length <= 24),
});
export type SubmittedForm = z.infer<typeof submittedForm>;

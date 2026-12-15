import { z } from "zod/v4";
import { submittedForm } from "../src/lib/Form/schema";

// The renderer may include other scopes or bindings. Read only this form's entries.
export function readForm(event: { formName?: string; formState?: unknown; params?: unknown }) {
  if (!event.formName) return;
  const scoped = z.record(z.string(), z.unknown()).safeParse(event.formState);
  if (!scoped.success) return;
  const fields = z
    .record(z.string(), z.object({ value: z.unknown() }))
    .safeParse(scoped.data[event.formName]);
  if (!fields.success) return;
  const params = z
    .object({ title: z.string(), intent: z.string(), fields: z.array(z.string()).min(1) })
    .safeParse(event.params);
  if (!params.success || params.data.fields.some((name) => !Object.hasOwn(fields.data, name)))
    return;
  const result = submittedForm.safeParse({
    ...params.data,
    values: Object.fromEntries(params.data.fields.map((name) => [name, fields.data[name].value])),
  });
  return result.success ? result.data : undefined;
}

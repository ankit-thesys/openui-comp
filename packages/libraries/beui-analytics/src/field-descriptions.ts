import { z } from "zod/v4";

/** OpenUI's compact signatures omit field documentation. Keep it beside each signature for generation. */
export function withFieldDescriptions<T extends { props: z.ZodObject; description: string }>(
  component: T,
): T {
  const notes: string[] = [];
  function visit(field: z.ZodType, path: string) {
    if (field.description) notes.push(path + " — " + field.description);
    if (field instanceof z.ZodArray) visit(field.element as z.ZodType, path + "[]");
    if (field instanceof z.ZodObject) {
      for (const [name, child] of Object.entries(field.shape))
        visit(child as z.ZodType, path + "." + name);
    }
  }
  for (const [name, field] of Object.entries(component.props.shape))
    visit(field as z.ZodType, name);
  return notes.length
    ? { ...component, description: [component.description, ...notes].join("\n") }
    : component;
}

import {
  createLibrary,
  type createParser,
  defineComponent,
  evaluateRoot,
  type OpenUIError,
  type ParseResult,
} from "@openuidev/lang-core";
import { z } from "zod/v4";
import { chatSchemas } from "../src/lib/chat/schemas";
import { actions, functions } from "../src/lib/operations";
import { dataSchemas } from "../src/lib/schemas";

// The same contracts as the renderer, without loading React or browser components on the server.
const library = createLibrary({
  components: Object.entries({ ...dataSchemas, ...chatSchemas }).map(([name, props]) =>
    defineComponent({ name, props, description: "", component: null }),
  ),
  functions,
  actions,
});
const schema = library.toJSONSchema();
const runtimeFunctions = Object.fromEntries(
  functions.map((f) => [f.name, { ...schema.functions![f.name], fn: f.fn }]),
);
// Resolve only references chosen by the agent, scoped to this turn. Keep the
// published program self-contained so replay never needs a second lookup.
const photoResults = z.object({ results: chatSchemas.ImageGallery.shape.images });
export function bindReplyData(
  parser: ReturnType<typeof createParser>,
  program: string,
  {
    imageResults,
    activityState,
    previewSlugs,
  }: {
    imageResults?: unknown;
    activityState?: import("../src/experience-state").Experience;
    previewSlugs?: string[];
  },
) {
  const parsed = parser.parse(program);
  const photos = photoResults.safeParse(imageResults);
  const refs = { searchPhotos: photos.data?.results, activityState, previewSlugs };
  const bindings = Object.entries(refs)
    .filter(([key, value]) => value !== undefined && parsed.meta.unresolved.includes(key))
    .map(([key, value]) => key + " = " + JSON.stringify(value));
  if (!bindings.length) return { chatProgram: program, parsedReply: parsed };
  const chatProgram = [program, ...bindings].join("\n");
  return { chatProgram, parsedReply: parser.parse(chatProgram) };
}

export function evaluateReply(result: ParseResult) {
  const errors: OpenUIError[] = [];
  const root = evaluateRoot(result, {
    library,
    store: null,
    errors,
    ctx: {
      getState: () => undefined,
      resolveRef: () => undefined,
      functions: runtimeFunctions,
      actions: schema.actions,
    },
  });
  return { root, errors };
}

// Validate evaluated values, including references, before publishing a single reply.
export function displayProblems(blocks: unknown, dashboards: ReadonlyMap<string, string>) {
  if (!Array.isArray(blocks)) return [];
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const block of blocks) {
    if (!block?.props) continue;
    const { typeName, props } = block;
    if (typeName === "SavedDashboards") {
      const list = chatSchemas.SavedDashboards.safeParse(props);
      if (list.success && list.data.dashboards.some((d) => dashboards.get(d.id) !== d.name))
        problems.push("Use list_dashboards and copy the exact returned dashboard names and IDs.");
    }
    if (
      ![
        "Destination",
        "Forecast",
        "SourceList",
        "ImageGallery",
        "ReadingShelf",
        "BookReader",
        "SavedDashboards",
      ].includes(typeName)
    )
      continue;
    const identity =
      typeName === "Destination"
        ? [props.latitude, props.longitude]
        : typeName === "Forecast"
          ? [props.place, props.days?.[0]?.date]
          : (props.sources ?? props.images ?? props.books ?? props.book ?? props.dashboards);
    const key = typeName + JSON.stringify(identity);
    if (seen.has(key)) problems.push("Keep only one " + typeName + " for this result.");
    seen.add(key);
  }
  return problems;
}

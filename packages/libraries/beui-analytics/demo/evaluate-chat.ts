import {
  createLibrary,
  defineComponent,
  evaluateRoot,
  type OpenUIError,
  type ParseResult,
} from "@openuidev/lang-core";
import { chatSchemas } from "../src/lib/chat/schemas";
import { draftQuestion, functions } from "../src/lib/operations";
import { dataSchemas } from "../src/lib/schemas";

// The same contracts as the renderer, without loading React or browser components on the server.
const library = createLibrary({
  components: Object.entries({ ...dataSchemas, ...chatSchemas }).map(([name, props]) =>
    defineComponent({ name, props, description: "", component: null }),
  ),
  functions,
  actions: [draftQuestion],
});
const schema = library.toJSONSchema();
const runtimeFunctions = Object.fromEntries(
  functions.map((f) => [f.name, { ...schema.functions![f.name], fn: f.fn }]),
);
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

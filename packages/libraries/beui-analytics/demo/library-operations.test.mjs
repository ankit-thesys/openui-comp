import { createParser } from "@openuidev/react-lang";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";
import spec from "../src/generated/chat.spec.json" with { type: "json" };
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false },
});
after(() => server.close());
const { evaluateReply } = await server.ssrLoadModule("/demo/evaluate-chat.ts");
const { evaluatedFollowUpSchema } = await server.ssrLoadModule("/src/lib/FollowUp/schema.ts");
function props(line) {
  const parsed = createParser(spec.schema, spec.root).parse(
    "root = Conversation([b])\nb = " + line,
  );
  assert.deepEqual(parsed.meta.errors, []);
  const result = evaluateReply(parsed);
  assert.deepEqual(result.errors, []);
  return result.root.props.blocks[0].props;
}
test("server and renderer contracts accept a custom draft action plan", () => {
  const evaluated = props('FollowUp("Inspect", @DraftQuestion("Which shifts changed?"))');
  const plan = evaluatedFollowUpSchema.parse(evaluated);
  assert.equal(plan.action.steps[0].params.text, "Which shifts changed?");
  assert.equal(
    evaluatedFollowUpSchema.safeParse({ label: "Inspect", action: { steps: [] } }).success,
    false,
  );
});
test("library calculation preserves a measured zero and a missing denominator", () => {
  for (const [expression, value] of [
    ["@ShareOf(7,16)", 7 / 16],
    ["@ShareOf(0,16)", 0],
    ["@ShareOf(1,0)", null],
    ["@RemainingCount(16,7)", 9],
    ["@RemainingCount(7,16)", null],
  ])
    assert.equal(props('Metric("Measured", ' + expression + ', "number")').value, value);
});

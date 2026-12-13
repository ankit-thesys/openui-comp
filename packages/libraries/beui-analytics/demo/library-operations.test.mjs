import { createParser } from "@openuidev/react-lang";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";
import spec from "../src/generated/chat.spec.json" with { type: "json" };
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
});
after(() => server.close());
const { bindReplyData, evaluateReply } = await server.ssrLoadModule("/demo/evaluate-chat.ts");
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

test("an apply button carries a typed field and value", () => {
  const b = evaluatedFollowUpSchema.parse(
    props('FollowUp("Apply Birch", @ApplyChoice("Site", "Birch"))'),
  );
  assert.deepEqual(b.action.steps[0].params, { field: "Site", value: "Birch" });
});

test("choice lookup preserves zero and returns null on missing or ambiguous matches", () => {
  for (const [records, expected] of [
    ['[{label:"Port",value:0}]', 0],
    ['[{label:"Other",value:9}]', null],
    ['[{label:"Port",value:5},{label:"Port",value:1}]', null],
  ])
    assert.equal(
      props('Metric("Measured", @ValueForChoice("Port",' + records + '), "number")').value,
      expected,
    );
  assert.equal(
    props(
      'Metric("Rate", @ShareOf(@ValueForChoice("Port",[{label:"Port",value:21}]),28),"percent")',
    ).value,
    0.75,
  );
});

test("the latest selection replaces the previous value for the same field", async () => {
  const { rememberChoice } = await server.ssrLoadModule("/demo/artifact-turn.ts");
  assert.deepEqual(
    rememberChoice(
      [
        { field: "Site", value: "Alder" },
        { field: "Shift", value: "PM" },
      ],
      { field: "Site", value: "Birch" },
    ),
    [
      { field: "Shift", value: "PM" },
      { field: "Site", value: "Birch" },
    ],
  );
});

test("a form submission preserves only declared fields in its own OpenUI scope", async () => {
  const { readForm } = await server.ssrLoadModule("/demo/form-submission.ts");
  const event = {
    formName: "trip",
    params: {
      title: "Travel request",
      intent: "reply",
      fields: ["city", "guests", "quiet", "notes"],
    },
    formState: {
      trip: {
        city: { value: "Sendai" },
        guests: { value: 0 },
        quiet: { value: false },
        notes: { value: "" },
        retired: { value: "old" },
      },
      other: { city: { value: "Elsewhere" } },
    },
  };
  assert.deepEqual(readForm(event).values, { city: "Sendai", guests: 0, quiet: false, notes: "" });
  assert.equal(readForm({ ...event, formName: "missing" }), undefined);
});

test("final answers offer no tools and restricted turns advertise only callable tools", async () => {
  const { toolOptions } = await server.ssrLoadModule("/demo/chat-api.ts");
  assert.deepEqual(toolOptions([]), {});
  const only = { name: "compose_reply", input_schema: { type: "object" } };
  assert.deepEqual(toolOptions([only]), {
    tools: [only],
    tool_choice: { type: "auto", disable_parallel_tool_use: true },
  });
});

test("dashboard intent uses structured output and only complete, valid decisions permit writes", async () => {
  const { dashboardIntent } = await server.ssrLoadModule("/demo/dashboard-intent.ts");
  for (const [value, stop_reason, expected] of [
    ['{"mode":"new"}', "end_turn", "new"],
    ['{"mode":"edit"}', "end_turn", "edit"],
    ['{"mode":"save"}', "max_tokens", "none"],
    ['{"mode":"unknown"}', "end_turn", "none"],
    ["invalid", "end_turn", "none"],
  ]) {
    const client = {
      messages: {
        create: async (request) => {
          assert.equal(request.tool_choice, undefined);
          assert.equal(request.output_config.format.type, "json_schema");
          return { stop_reason, content: [{ type: "text", text: value }] };
        },
      },
    };
    assert.equal(
      await dashboardIntent(
        client,
        "claude-sonnet-5-5",
        "Save",
        undefined,
        false,
        new AbortController().signal,
      ),
      expected,
    );
  }
});

test("composed results enforce distinct cards and exact saved dashboard records", async () => {
  const { displayProblems } = await server.ssrLoadModule("/demo/evaluate-chat.ts");
  const listed = new Map([["art_abc", "Trips"]]);
  const validate = (ids) => {
    const parsed = createParser(spec.schema, spec.root).parse(
      "root = Conversation([" +
        ids +
        "])" +
        '\na = Destination("Kolkata","West Bengal",22.57,88.36)\nb = Destination("Porto","Portugal",41.1,-8.6)\nc = Forecast("Kolkata",[{date:"2026-12-13",low:20,high:28}])\nd = SavedDashboards([{id:"art_abc",name:"Trips"}])\ne = SavedDashboards([{id:"art_other",name:"Trips"}])',
    );
    assert.deepEqual(parsed.meta.errors, []);
    return displayProblems(evaluateReply(parsed).root.props.blocks, listed);
  };
  assert.deepEqual(validate("a,b,c,d"), []);
  assert.equal(validate("a,c,a,c").length, 2);
  assert.match(validate("e")[0], /list_dashboards/);
});

test("only a requested gallery gets the current search results, with exact credits on replay", () => {
  const parser = createParser(spec.schema, spec.root);
  const query =
    'root = Conversation([tour])\ntour = ImageGallery("Howrah",searchPhotos,"carousel")';
  const results = Array.from({ length: 10 }, (_, i) => ({
    src: "https://example.org/bridge.jpg?w=960&angle=" + i,
    page: "https://example.org/credit/" + i,
    alt: 'View "' + i + '" of the river',
  }));
  const { chatProgram, parsedReply } = bindReplyData(parser, query, { imageResults: { results } });
  assert.deepEqual(parsedReply.meta.errors, []);
  const gallery = evaluateReply(parser.parse(chatProgram)).root.props.blocks[0];
  assert.equal(gallery.props.layout, "carousel");
  assert.deepEqual(gallery.props.images, results);
  const text = 'root = Conversation([b])\nb = Markdown("searchPhotos")';
  assert.equal(bindReplyData(parser, text, { imageResults: { results } }).chatProgram, text);
  for (const evidence of [
    undefined,
    { results: [] },
    { results: [{ src: "file:///bad", alt: "test" }] },
  ]) {
    assert.deepEqual(
      bindReplyData(parser, query, { imageResults: evidence }).parsedReply.meta.unresolved,
      ["searchPhotos"],
    );
  }
});

test("cost planners validate money, quantities and caps in both kits", async () => {
  const { CostPlannerSchema } = await server.ssrLoadModule("/src/lib/CostPlanner/schema.ts");
  const base = { title: "Trip", currency: "INR" };
  const entry = { label: "Entry", unitPrice: 149.5, quantity: 2, limit: 2 };
  assert(
    CostPlannerSchema.safeParse({
      ...base,
      items: [entry, { ...entry, label: "Guide", quantity: 0 }],
    }).success,
  );
  for (const items of [
    [entry, entry],
    [{ ...entry, unitPrice: -1 }],
    [{ ...entry, quantity: 3 }],
    [{ ...entry, unitPrice: 2.321 }],
    [{ ...entry, quantity: 0.5 }],
  ]) {
    assert(!CostPlannerSchema.safeParse({ ...base, items }).success);
  }
  const dash = await server.ssrLoadModule("/src/generated/dashboard.spec.json");
  assert.equal(
    dash.default.components.CostPlanner.signature,
    spec.components.CostPlanner.signature,
  );
});
test("each preview's try example resolves to its registered block", async () => {
  const { examplePrompts } = await server.ssrLoadModule("/demo/examples.ts");
  const { dictionary } = await server.ssrLoadModule("/demo/component-guide.ts");
  const parser = createParser(spec.schema, spec.root);
  for (const [slug, question] of Object.entries(examplePrompts)) {
    const entry = dictionary.find((item) => item.slug === slug);
    assert(entry && question.trim(), slug);
    const { examples, chat } = entry.integration;
    const parsed = parser.parse("root = Conversation([demo])\ndemo = " + examples[0]);
    assert.deepEqual(parsed.meta.errors, [], slug);
    const block = parsed.root.props.blocks[0];
    assert.equal(block.typeName, chat[0]);
    const { dataSchemas } = await server.ssrLoadModule("/src/lib/schemas.ts");
    const { chatSchemas } = await server.ssrLoadModule("/src/lib/chat/schemas.ts");
    assert(
      (chatSchemas[block.typeName] ?? dataSchemas[block.typeName]).safeParse(block.props).success,
      slug,
    );
  }
});

test("activity and catalog evidence only populates references the agent selected", () => {
  const parser = createParser(spec.schema, spec.root);
  const activityState = { step: "game", score: 0, cards: [11], last: "" };
  const previewSlugs = ["star-rating"];
  const evidence = { activityState, previewSlugs };
  const prose = 'root = Conversation([answer])\nanswer = Markdown("Your choice")';
  assert.equal(bindReplyData(parser, prose, evidence).chatProgram, prose);
  const program =
    "root = Conversation([card,preview])\ncard = Activity(activityState)\npreview = ComponentExamples(previewSlugs)";
  const bound = bindReplyData(parser, program, evidence);
  assert.deepEqual(bound.parsedReply.meta.unresolved, []);
  const { root, errors } = evaluateReply(bound.parsedReply);
  assert.deepEqual(errors, []);
  assert.deepEqual(root.props.blocks[0].props.state, activityState);
  assert.deepEqual(root.props.blocks[1].props.names, previewSlugs);
  assert.deepEqual(bindReplyData(parser, program, {}).parsedReply.meta.unresolved.sort(), [
    "activityState",
    "previewSlugs",
  ]);
});

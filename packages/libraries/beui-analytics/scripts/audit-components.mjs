import { createParser } from "@openuidev/react-lang";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
const base = fileURLToPath(new URL("../", import.meta.url));
const read = (p) => readFileSync(base + p, "utf8");
const server = await createServer({
  root: base,
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
try {
  const { catalogCoverage, coverageOf } = await server.ssrLoadModule("/demo/component-coverage.ts");
  const catalog = read("demo/catalog.ts");
  const previews = new Map(
    [...catalog.matchAll(/slug: "([^"]+)",\s*Preview: lazy\(\(\) =>\s*import\("([^"]+)"\)/g)].map(
      ([, slug, path]) => [slug, path],
    ),
  );
  for (const [slug, path] of previews)
    if (!existsSync(base + "demo/" + path + ".tsx")) throw Error("Missing preview for " + slug);
  const chat = JSON.parse(read("src/generated/chat.spec.json")),
    dashboard = JSON.parse(read("src/generated/dashboard.spec.json"));
  const rows = [
    ...catalogCoverage,
    {
      slug: "approval-card-question",
      title: "Approval Card Question (local variant)",
      category: "agents",
      ...coverageOf("approval-card-question", "agents"),
    },
  ];
  if (rows.length !== previews.size || rows.some((r) => !previews.has(r.slug)))
    throw Error("Preview inventory differs from the component registry.");
  const registryFlag = process.argv.indexOf("--registry");
  if (registryFlag >= 0) {
    const registry = JSON.parse(readFileSync(process.argv[registryFlag + 1], "utf8"));
    const official = registry.components.map((r) => r.category + "/" + r.slug).sort();
    const installed = catalogCoverage.map((r) => r.category + "/" + r.slug).sort();
    if (JSON.stringify(official) !== JSON.stringify(installed))
      throw Error("Installed registry differs from upstream.");
  }
  const prompt = {
    chat: read("src/generated/chat.txt"),
    dashboard: read("src/generated/dashboard.txt"),
  };
  for (const [kind, spec] of Object.entries({ chat, dashboard }))
    for (const [name, component] of Object.entries(spec.components)) {
      for (const field of Object.keys(spec.schema.$defs[name].properties ?? {})) {
        if (
          !spec.schema.$defs[name].properties[field].description &&
          !component.description.includes(field + " —")
        )
          throw Error("Missing field description: " + kind + "/" + name + "." + field);
      }
      if (!component.description || !prompt[kind].includes(component.signature))
        throw Error("Missing prompt contract: " + kind + "/" + name);
    }
  const esc = (v) => v.replaceAll("|", "\\|");
  const counts = Object.fromEntries(
    ["Chat block", "Dashboard block", "App control", "Gallery preview"].map((s) => [
      s,
      rows.filter((r) => r.status === s).length,
    ]),
  );
  const text = [
    "# beUI component audit",
    "",
    "The installed web registry contains " +
      catalogCoverage.length +
      " entries and the app adds one Approval Card variant. Each row records the published registry slug, its preview, and the OpenUI blocks that use it. App controls receive state from the host. Gallery previews use example data. A dash means that kit has no model-facing block for the entry.",
    "",
    "Of the " +
      rows.length +
      " rows, " +
      counts["Chat block"] +
      " are used by schema-backed chat blocks, " +
      counts["Dashboard block"] +
      " have dashboard-only mappings, " +
      counts["App control"] +
      " are controls used by the app and " +
      counts["Gallery preview"] +
      " are available only with their preview data.",
    "",
    "| # | Component | Registry slug | Category | Chat schema | Dashboard schema | Integration |",
    "|---:|---|---|---|---|---|---|",
    ...rows.map(
      (r, i) =>
        "| " +
        (i + 1) +
        " | [" +
        esc(r.title) +
        "](../../demo/" +
        previews.get(r.slug) +
        ".tsx) | " +
        r.slug +
        " | " +
        r.category +
        " | " +
        (r.chat.join(", ") || "—") +
        " | " +
        (r.dashboard.join(", ") || "—") +
        " | " +
        (r.host ?? r.status) +
        " |",
    ),
    "",
    "## Schema structure and prompts",
    "",
    "| Component | Kit | Schema definition | Model-facing signature |",
    "|---|---|---|---|",
  ];
  const args = JSON.parse(read("src/lib/chat/prompt-options/block-examples.json"));
  const parser = createParser(chat.schema, chat.root);
  for (const name of Object.keys(chat.components).filter((n) => n !== chat.root)) {
    if (!Array.isArray(args[name])) throw Error("No executable example for " + name);
    const example = name + "(" + args[name].map((a) => JSON.stringify(a)).join(", ") + ")";
    const parsed = parser.parse("root = Conversation([item])\nitem = " + example);
    if (
      parsed.meta.errors.length ||
      parsed.meta.incomplete ||
      parsed.meta.unresolved.length ||
      parsed.root?.props.blocks?.[0]?.typeName !== name
    )
      throw Error("Invalid OpenUI example: " + name + " " + JSON.stringify(parsed.meta));
    const module = await server.ssrLoadModule("/src/lib/" + name + "/schema.ts");
    const result = module[name + "Schema"].safeParse(parsed.root.props.blocks[0].props);
    if (!result.success)
      throw Error(name + " example violates its schema: " + result.error.message);
  }
  for (const [kit, root] of [
    ["chat", chat],
    ["dashboard", dashboard],
  ]) {
    const { promptOptions } = await server.ssrLoadModule(
      "/src/lib/" + kit + "/prompt-options/index.ts",
    );
    const parse = createParser(root.schema, root.root);
    for (const program of promptOptions.examples) {
      const result = parse.parse(program);
      if (result.meta.errors.length || result.meta.incomplete || result.meta.unresolved.length)
        throw Error(kit + " prompt example: " + JSON.stringify(result.meta));
    }
  }
  const locations = {
    Dashboard: "lib/dashboard/library.tsx",
    Section: "lib/dashboard/library.tsx",
    FilterBar: "lib/dashboard/library.tsx",
    SegmentFilter: "segment-filter.tsx",
    Conversation: "lib/chat/library.tsx",
  };
  for (const n of [
    ...new Set([...Object.keys(chat.components), ...Object.keys(dashboard.components)]),
  ].sort()) {
    const file = "lib/" + n + "/schema.ts";
    const location = existsSync(base + "src/" + file) ? file : locations[n];
    if (!location || !existsSync(base + "src/" + location))
      throw Error("Missing schema location: " + n);
    const kits = [chat.components[n] ? "Chat" : "", dashboard.components[n] ? "Dashboard" : ""]
      .filter(Boolean)
      .join(", ");
    text.push(
      "| " +
        n +
        " | " +
        kits +
        " | [" +
        location +
        "](../../src/" +
        location +
        ") | `" +
        esc((chat.components[n] ?? dashboard.components[n]).signature) +
        "` |",
    );
  }
  text.push(
    "",
    "Run `pnpm audit:components` after changing the registry, then run `pnpm audit:components --check` to check for drift.",
    "",
  );
  const out = "docs/specs/component-audit.md";
  const contents = text.join("\n");
  if (process.argv.includes("--check")) {
    if (contents !== read(out)) throw Error("Component audit is out of date.");
  } else writeFileSync(base + out, contents);
  console.log(
    "Checked",
    rows.length,
    "preview entries;",
    Object.keys(chat.components).length,
    "chat schemas;",
    Object.keys(dashboard.components).length,
    "dashboard schemas.",
  );
} finally {
  await server.close();
}

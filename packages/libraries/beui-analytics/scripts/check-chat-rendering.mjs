import assert from "node:assert/strict";
import { chromium } from "playwright";
import registry from "../demo/dictionary.json" with { type: "json" };
import examples from "../src/lib/chat/prompt-options/block-examples.json" with { type: "json" };

const url = new URL("?page=Chat", process.env.BEUI_DEMO_URL || "http://127.0.0.1:4389/");
const browser = await chromium.launch({ channel: process.env.BEUI_BROWSER_CHANNEL || "chrome" });
const errors = [];
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  const slugs = [...registry.map((e) => e.slug), "approval-card-question"];
  let output;
  await page.route("**/api/chat", (route) =>
    route.fulfill({
      contentType: "application/x-ndjson",
      body:
        [
          { type: "run.started" },
          {
            type: "tool.result",
            id: "fixture",
            name: "compose_reply",
            summary: "Rendered component",
            views: [],
            filters: { category: "All channels", range: { from: "2026-12-01", to: "2026-12-08" } },
            program: "",
            ...output,
          },
          { type: "run.completed" },
        ]
          .map((e) => JSON.stringify(e))
          .join("\n") + "\n",
    }),
  );
  async function show(name, fixture) {
    output = fixture;
    await page.goto(url.toString(), { waitUntil: "domcontentloaded" });
    const input = page.getByPlaceholder("Message Claude…");
    await input.fill(name);
    await input.press("Enter");
    const root = page.getByRole("region", { name: "Conversation blocks" });
    await root.locator(":scope > *").first().waitFor();
    return root;
  }
  for (const [name, args] of Object.entries(examples)) {
    const program =
      "root = Conversation([item])\nitem = " +
      name +
      "(" +
      args.map((a) => JSON.stringify(a)).join(",") +
      ")";
    try {
      const root = await show(name, { chatProgram: program });
      assert((await root.innerHTML()).length > 100);
      assert.deepEqual(errors, []);
    } catch (error) {
      throw Error("Chat block " + name + " failed", { cause: error });
    }
  }
  console.log("Rendered", Object.keys(examples).length, "schema-backed chat examples.");
  for (const style of ["drawer", "sheet", "dialog", "center", "popover"]) {
    const root = await show(style, {
      chatProgram:
        'root = Conversation([item])\nitem = DetailsPanel("Trip details", "Bring your pass.", "' +
        style +
        '")',
    });
    await root.getByRole("button", { name: "Trip details" }).click();
    await page.getByText("Bring your pass.", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Close", exact: true }).last().click();
    await page.getByText("Bring your pass.", { exact: true }).waitFor({ state: "hidden" });
  }
  assert.deepEqual(errors, []);
  console.log("Opened and closed all five DetailsPanel styles.");
  const root = await show("Catalog", { name: "show_components", components: slugs });
  for (let i = 0; i < slugs.length; i += 4) {
    const group = slugs.slice(i, i + 4);
    try {
      await page.waitForFunction((expected) => {
        const sections = Array.from(
          document.querySelectorAll('[aria-label="Conversation blocks"] section'),
        ).filter((s) => s.querySelector(":scope > h3.font-medium"));
        return (
          sections.length === expected &&
          sections.every(
            (s) => s.children.length > 1 && !s.children[1].textContent?.startsWith("Loading "),
          )
        );
      }, group.length);
      assert.deepEqual(errors, []);
      if (i + 4 < slugs.length) await root.getByRole("button", { name: "Next previews" }).click();
    } catch (error) {
      throw Error("Catalog group " + group.join(", ") + " failed", { cause: error });
    }
  }
  console.log("Mounted", slugs.length, "real beUI previews through their chat host.");
} finally {
  await browser.close();
}

// Opt-in local browser test. Uses the configured model and read-only tools.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.BEUI_DEMO_URL || "http://127.0.0.1:4389/";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(15000);
async function turn(send) {
  const next = page.waitForResponse((r) => r.url().endsWith("/api/chat"), { timeout: 90000 });
  await send();
  const response = await next;
  assert(response.ok(), "Chat failed with HTTP " + response.status());
  const events = (await response.text()).trim().split("\n").map(JSON.parse);
  const results = events.filter((e) => e.type === "tool.result");
  console.log(
    "model",
    events.find((e) => e.model)?.model,
    results.map((e) => [e.name, e.summary]),
  );
  assert.equal(events.at(-1).type, "run.completed", events.at(-1).error);
  const programs = results.filter((e) => e.chatProgram);
  assert.deepEqual(
    programs.map((e) => e.name),
    ["compose_reply"],
  );
  for (const r of results) {
    if (r.name !== "compose_reply") assert(!r.program && !r.chatProgram && !r.references);
  }
  const program = programs[0].chatProgram;
  console.log(
    "blocks",
    Array.from(program.matchAll(/=\s*(\w+)\(/g), (m) => m[1]),
  );
  return { form: response.request().postDataJSON().form, program, results };
}
async function ask(prompt) {
  const input = page.getByPlaceholder("Message Claude…");
  await input.fill(prompt);
  return turn(() => input.press("Enter"));
}
const blocks = page.getByRole("region", { name: "Conversation blocks" }).last();
async function kolkata() {
  await page.goto(new URL("?page=Chat", base).href);
  await ask(
    "Ask me for the city, number of nights, budget and travel style in one form. Use my answers to suggest a short trip.",
  );
  const form = page.getByRole("form").last();
  await form.getByLabel(/city|destination/i).fill("Kolkata");
  await form.getByLabel(/night/i).fill("3");
  await form.getByLabel(/budget/i).fill("5000");
  const style = form.getByRole("button", { name: /style|pace/i });
  if (await style.count()) {
    await style.click();
    const relaxed = page.getByRole("option", { name: /relax/i }).first();
    await relaxed.waitFor({ timeout: 3500 });
    await relaxed.click();
  } else await form.getByLabel(/style|pace/i).fill("Relaxed");
  let result = await turn(() => form.locator("button[type=submit]").click());
  const values = Object.values(result.form.values).map(String);
  console.log("Submitted", values);
  assert(
    values.includes("Kolkata") &&
      values.includes("3") &&
      values.includes("5000") &&
      values.some((s) => /relax/i.test(s)),
  );
  for (const block of ["Destination", "Forecast"])
    assert(result.program.split(block + "(").length - 1 <= 1);
  if (!result.program.includes("Destination(") || !result.program.includes("Forecast(")) {
    console.log("Optional cards omitted. Requesting both explicitly.");
    result = await ask(
      "Show Kolkata on an interactive map with its next three days of weather in a forecast card alongside the relaxed plan.",
    );
  }
  for (const block of ["Destination", "Forecast"])
    assert.equal(result.program.split(block + "(").length - 1, 1, block);
  const maps = blocks.locator('iframe[title*="Kolkata"]');
  const forecasts = blocks.getByRole("link", { name: /Weather data by Open-Meteo/ });
  await maps.first().waitFor();
  await forecasts.first().waitFor();
  assert.equal(await maps.count(), 1);
  assert.equal(await forecasts.count(), 1);
  console.log("Verified one map and one forecast in the rendered answer.");
}
async function research() {
  await page.goto(new URL("?page=Chat", base).href);
  const { results, program } = await ask(
    "Use web search to find Victoria Memorial in Kolkata and image search to find two photos of it. Show a short fact, a source list and one gallery with credits.",
  );
  for (const name of ["search_web", "search_images"])
    assert(
      results.some((r) => r.name === name && !r.failed),
      name,
    );
  for (const type of ["SourceList", "ImageGallery"])
    assert.equal(program.split(type + "(").length - 1, 1, type);
  await blocks.locator("img").first().waitFor({ state: "attached" });
  assert((await blocks.locator('a[href^="http"]').count()) >= 2);
}
try {
  const chosen = process.argv.slice(2);
  for (const test of [kolkata, research])
    if (!chosen.length || chosen.includes(test.name)) await test();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

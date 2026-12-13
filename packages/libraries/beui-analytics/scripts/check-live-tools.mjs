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
  const figures = blocks.locator("figure");
  await figures.first().waitFor();
  assert.equal(await figures.count(), 2);
  assert.equal(await figures.getByRole("link").count(), 2);
  assert((await blocks.locator('a[href^="http"]').count()) >= 2);
}
async function variants() {
  const checks = [
    ["Chat", "Swipe through packing", "TaskChecklist", "swipe", "passport"],
    ["Chat", "Review travel alerts", "UpdateStack", "inbox", "09:15"],
    ["Chat", "View status ticker", "StatusSummary", "ticker", "email"],
    ["Travel", "Three-day guide", "TabbedNotes", "dock", "College Street"],
    ["Travel", "Field trip chapters", "TabbedNotes", "sidebar", "Gate 4"],
  ];
  for (const [workspace, label, type, style, word] of checks) {
    await page.goto(new URL("?page=" + workspace, base).href);
    await page.getByRole("button", { name: label, exact: true }).click();
    const { program } = await turn(() => page.getByPlaceholder("Message Claude…").press("Enter"));
    assert(program.includes(type + "("), label);
    assert(program.includes('"' + style + '"'), label + " needs " + style);
    assert(program.toLowerCase().includes(word.toLowerCase()), label + " missing " + word);
    await blocks.locator(":scope > *").first().waitFor();
    console.log("Verified", label, style);
  }
}
async function estimate() {
  await page.goto(new URL("?page=Chat", base).href);
  await page.getByRole("button", { name: "Plan a visit budget" }).click();
  const input = page.getByPlaceholder("Message Claude…");
  const { program } = await turn(() => input.press("Enter"));
  assert.match(program, /CostPlanner\(/);
  await blocks.getByRole("button", { name: "Add", exact: true }).click();
  await blocks.getByRole("button", { name: "Use estimate" }).click();
  assert.match(await input.inputValue(), /360\.00/);
  await input.fill(
    "Use the quantities I just picked and show my current total in a metric card. Keep the currency.",
  );
  const followUp = await turn(() => input.press("Enter"));
  assert.match(followUp.program, /Metric\(/);
  assert.match(followUp.program, /360/);
  await blocks.getByText(/360/).first().waitFor();
  console.log("Confirmed the clicked estimate reached the next model turn.");
}
async function natural() {
  await page.goto(new URL("?page=Chat", base).href);
  const tour = await ask(
    "I'd like to flip through pictures of the blue streets of Chefchaouen. Show me six with credits.",
  );
  assert(tour.results.some((r) => r.name === "search_images" && !r.failed));
  assert.equal(tour.program.split("ImageGallery(").length, 2);
  await blocks.locator('[aria-roledescription="carousel"] img').first().waitFor();
  await page.goto(new URL("?page=Chat", base).href);
  const custom = await ask(
    "Help me compare bike hires visually by branch. Oak Road rented 37, High Street rented 18, Quay rented 62.",
  );
  assert(!custom.results.some((r) => r.name === "query_signups"));
  for (const value of ["Oak Road", "High Street", "Quay", "37", "18", "62"])
    assert(custom.program.includes(value));
  await blocks.waitFor();
  await page.goto(new URL("?page=Chat", base).href);
  await page.getByLabel("Use sample signup data").check();
  const sample = await ask(
    "Using the sample signup data for November 11 to 14, 2026, help me see how daily conversion changed for Referral. Make the pattern visible.",
  );
  const query = sample.results.find((r) => r.name === "query_signups");
  assert.deepEqual(query?.filters, {
    range: { from: "2026-11-11", to: "2026-11-14" },
    category: "Referral",
  });
  assert(!query.views && !query.board);
  await blocks.waitFor();
}
async function howrah() {
  await page.goto(new URL("?page=Chat", base).href);
  const { results, program } = await ask(
    "Show me lots of pictures of Howrah Bridge in Kolkata, by day and at night.",
  );
  const search = results.find((r) => r.name === "search_images");
  assert(search && !search.failed);
  assert.match(search.summary, /night/i);
  assert.match(search.summary, /day/i);
  assert.equal(program.split("ImageGallery(").length - 1, 1);
  const stage = blocks.locator('[aria-roledescription="carousel"]').first();
  await stage.waitFor();
  const gallery = blocks
    .locator(".ba-panel")
    .filter({ has: page.locator('[aria-roledescription="carousel"]') });
  const loaded = await stage.locator("img").evaluateAll(async (imgs) => {
    // Slides outside the viewport are lazy. Force loading in the test only.
    for (const img of imgs) img.loading = "eager";
    await Promise.race([
      Promise.allSettled(imgs.map((i) => i.decode())),
      new Promise((resolve) => setTimeout(resolve, 12000)),
    ]);
    return imgs.filter((i) => i.naturalWidth > 0).length;
  });
  console.log("Loaded", loaded, "photos. Bound result set:", program.includes("searchPhotos = ["));
  assert(loaded >= 4);
  const credit = gallery.getByRole("link");
  const original = await credit.getAttribute("href");
  assert.match(original, /^https?:/);
  if (process.env.BEUI_SCREENSHOTS)
    await gallery.screenshot({ path: process.env.BEUI_SCREENSHOTS + "/howrah.png" });
  await gallery.getByRole("button", { name: "Next photo" }).click();
  await gallery.getByText(/^2 \//).waitFor();
  await stage.press("ArrowLeft");
  await gallery.getByText(/^1 \//).waitFor();
  assert.equal(await credit.getAttribute("href"), original);
  await stage.getByRole("button").click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await gallery.getByRole("button", { name: "Show photo grid" }).click();
  const grid = blocks.locator("figure");
  await grid.first().waitFor();
  assert.equal(await grid.count(), await grid.getByRole("link").count());
  await blocks.getByRole("button", { name: "Show carousel" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.locator("html.dark").waitFor();
  await stage.waitFor();
  assert(
    await gallery.evaluate(
      (el) => el.scrollWidth <= el.clientWidth + 1 && el.clientWidth <= window.innerWidth,
    ),
  );
  if (process.env.BEUI_SCREENSHOTS)
    await gallery.screenshot({ path: process.env.BEUI_SCREENSHOTS + "/mobile.png" });
  console.log("Verified carousel, source links, lightbox, grid and mobile layout.");
}
try {
  const chosen = process.argv.slice(2);
  if (chosen.includes("natural")) await natural();
  if (chosen.includes("variants")) await variants();
  for (const test of [kolkata, research, howrah, estimate])
    if (!chosen.length || chosen.includes(test.name)) await test();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

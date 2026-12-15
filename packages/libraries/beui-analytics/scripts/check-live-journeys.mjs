import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.BEUI_DEMO_URL || "http://127.0.0.1:4389/";
const browser = await chromium.launch(
  process.env.BEUI_BROWSER_PATH
    ? { executablePath: process.env.BEUI_BROWSER_PATH }
    : { channel: "chrome" },
);
const context = await browser.newContext({
  viewport: { width: 1200, height: 840 },
  ...(process.env.BEUI_RECORD_DIR
    ? { recordVideo: { dir: process.env.BEUI_RECORD_DIR, size: { width: 1200, height: 840 } } }
    : {}),
});
const page = await context.newPage();
page.setDefaultTimeout(25000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const button = (name) => page.getByRole("button", { name, exact: true }).last();
const input = page.getByPlaceholder("Message Claude…");
const pause = async () => {
  if (process.env.BEUI_RECORD_DIR) await new Promise((resolve) => setTimeout(resolve, 1300));
};
async function turn(start) {
  const pending = page.waitForResponse((r) => r.url().endsWith("/api/chat"), { timeout: 90000 });
  await start();
  const res = await pending;
  const body = await res.text();
  assert(res.ok(), body);
  const events = body.trim().split("\n").map(JSON.parse);
  const tools = events.filter((e) => e.type === "tool.result");
  const models = events.filter((e) => e.type === "run.model").map((e) => e.model);
  console.log(
    res.request().postDataJSON().workspace,
    models,
    tools.map((e) => e.name),
    tools.map((e) => e.experience || e.chatProgram?.slice(0, 380)),
  );
  assert.equal(events.at(-1).type, "run.completed", JSON.stringify(events.at(-1)));
  assert(models.includes("claude-sonnet-5-5"));
  await page.getByRole("button", { name: "Stop generating" }).waitFor({ state: "hidden" });
  await pause();
  return tools;
}
const ask = (q) =>
  turn(async () => {
    await input.fill(q);
    await pause();
    await input.press("Enter");
  });
const click = (name) => turn(() => button(name).click());
async function flight() {
  await page.goto(new URL("?page=Travel", base).href);
  const result = await ask(
    "I want to practice picking a window seat on the afternoon flight from Indore to Kochi on January 17, 2027. My two options are IX19 at 08:10 for INR 2400 and MX38 at 15:10 for INR 2950. All seats are free except 2B.",
  );
  const state = result.find((t) => t.experience)?.experience;
  assert.equal(state?.step, "cabin");
  assert.equal(state.flight, "MX38");
  assert.deepEqual(state.route, { from: "Indore", to: "Kochi" });
  assert(result.some((t) => t.name === "compose_reply" && t.chatProgram?.includes("Activity(")));
  assert.equal(state.date, "2027-01-17");
  assert.equal(state.preference, "window");
  await button("3A").click();
  await pause();
  const review = await click("Review seat 3A");
  assert.equal(review[0].experience.seat, "3A");
  await click("Change seat");
  await page
    .getByRole("button", { name: /seat 1A\b/i })
    .last()
    .click();
  await pause();
  await click("Review seat 1A");
  await page
    .getByText(/3,400 including seat selection/)
    .last()
    .waitFor();
  const pass = await click("Save demo pass");
  assert.equal(pass[0].experience.step, "pass");
  assert.equal(pass[0].experience.seat, "1A");
  await page.getByText("Your demo boarding pass", { exact: true }).last().waitFor();
  const again = await click("Change flight");
  assert.equal(again[0].experience.date, state.date);
  await click("Choose 08:10");
  await page
    .getByText(/IX19 · 2027-01-17/)
    .last()
    .waitFor();
}
async function timeline() {
  await page.goto(new URL("?page=Chat", base).href);
  const plan = await ask(
    "I need to see our milestones in date order and move them around. Site survey January 6, 2027, pilot January 18, and handover February 2.",
  );
  const original = plan.find((t) => t.chatProgram?.includes("Timeline("))?.chatProgram;
  assert(original);
  await page.getByRole("button", { name: /pilot/i }).last().click();
  await pause();
  await button("Change date").click();
  await pause();
  await page.getByRole("button", { name: /January 22, 2027/ }).click();
  const draft = await input.inputValue();
  assert.match(draft, /pilot/i);
  assert.match(draft, /2027-01-22/);
  await pause();
  const edited = await turn(() => input.press("Enter"));
  const program = edited.find((t) => t.chatProgram?.includes("Timeline("))?.chatProgram;
  for (const d of ["2027-01-06", "2027-01-22", "2027-02-02"]) assert(program?.includes(d), program);
  assert(!program.includes("2027-01-18"));
  await page.getByRole("button", { name: /pilot/i }).last().click();
  await page.getByText("2027-01-22", { exact: true }).last().waitFor();
}
try {
  if (process.argv[2] !== "timeline") await flight();
  if (process.argv[2] !== "flight") await timeline();
  await pause();
  assert.deepEqual(errors, []);
  console.log("Verified live journeys.");
} catch (error) {
  console.error((await page.locator("body").innerText()).slice(-1000));
  throw error;
} finally {
  await page.close();
  await context.close();
  await browser.close();
}

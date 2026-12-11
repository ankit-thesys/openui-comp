// One real development artifact, created and then edited through the running app.
import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.BEUI_DEMO_URL || "http://127.0.0.1:4389/";
const browser = await chromium.launch({ channel: "chrome" });
const recording = process.env.BEUI_RECORD_DIR;
const context = await browser.newContext({
  viewport: { width: 1280, height: 820 },
  ...(recording ? { recordVideo: { dir: recording, size: { width: 1280, height: 820 } } } : {}),
});
const page = await context.newPage();
const check = await browser.newPage();
const errors = [];
for (const p of [page, check]) {
  p.setDefaultTimeout(90000);
  p.on("pageerror", (e) => errors.push(e.message));
}
async function turn(start) {
  const request = page.waitForRequest((r) => r.url().endsWith("/api/chat"));
  const response = page.waitForResponse((r) => r.url().endsWith("/api/chat"));
  await start();
  const sent = (await request).postDataJSON();
  const res = await response;
  assert(res.ok(), await res.text());
  const events = (await res.text()).trim().split("\n").map(JSON.parse);
  assert.equal(events.at(-1).type, "run.completed", JSON.stringify(events.at(-1)));
  const writes = events.filter((e) => e.type === "tool.result" && e.artifact);
  console.log(
    "tools",
    events.filter((e) => e.type === "tool.result").map((e) => e.name),
    "writes",
    writes.map((e) => e.artifact),
  );
  return { sent, writes };
}
const input = () => page.getByPlaceholder("Message Claude…");
const ask = (q) =>
  turn(async () => {
    await input().fill(q);
    await input().press("Enter");
  });
const identifier = (r) => {
  assert.equal(r.writes.length, 1);
  return r.writes[0].artifact;
};
async function load(id, site, percent) {
  await check.goto(new URL("?page=Dashboard&artifact=" + encodeURIComponent(id), base).href);
  const board = check.locator(".ba-board");
  await board.getByText("Nia Vale", { exact: false }).first().waitFor();
  if (site)
    await board
      .locator(".ba-panel")
      .filter({ hasText: new RegExp("Active site", "i") })
      .filter({ hasText: site })
      .filter({ hasText: percent })
      .first()
      .waitFor();
  await check.getByText("Saved in Thesys Cloud", { exact: true }).waitFor();
  console.log("Reopened stored dashboard", id, site || "baseline", percent || "");
}
try {
  await page.goto(new URL("?page=Chat", base).href);
  const created = identifier(
    await ask(
      'Create and save a dashboard titled "Dispatch choice board". Use these exact observations: Alder completed 8 of 32, Birch completed 21 of 28. Show both in a small table. Include a separate handoff note naming the coordinator Nia Vale.',
    ),
  );
  await load(created.id);
  assert.equal(new URL(page.url()).searchParams.get("page"), "Chat");
  const picker = await ask(
    "Give me a radio choice in chat labelled Site with the options Alder and Birch. I will choose a site before asking for an edit.",
  );
  assert.equal(picker.writes.length, 0, "A chat-only picker must not write an artifact.");
  await page.getByRole("radio", { name: /Birch/i }).last().click();
  const requested = await ask(
    'Use the site I just selected. Update the same dashboard with one percent metric titled "Active site" followed by the selected site name, calculated from its completed and total. Keep the table and handoff note. Also add a dashboard button labelled "Apply Alder to dashboard" that will apply that site choice when clicked.',
  );
  assert.equal(requested.sent.artifactId, created.id);
  assert(requested.sent.selections.some((s) => s.value === "Birch"));
  const revised = identifier(requested);
  assert.equal(revised.id, created.id);
  assert.notEqual(revised.version, created.version);
  await load(created.id, "Birch", "75%");
  await page.getByRole("button", { name: "View saved dashboard" }).last().click();
  await page.locator(".ba-board").getByText("75%", { exact: true }).first().waitFor();
  await page.getByText("Saved in Thesys Cloud", { exact: true }).waitFor();
  const applied = await turn(() =>
    page
      .locator(".ba-board")
      .getByRole("button", { name: /Apply Alder to dashboard/i })
      .click(),
  );
  assert.equal(applied.sent.artifactId, created.id);
  assert(applied.sent.applySelection);
  assert(applied.sent.selections.some((s) => s.value === "Alder"));
  const last = identifier(applied);
  assert.equal(last.id, created.id);
  assert.notEqual(last.version, revised.version);
  await load(created.id, "Alder", "25%");
  const chatButton = await ask(
    'Give me a single button here in chat labelled "Apply Birch to dashboard". Clicking it should apply Birch as the Site to the active dashboard. Leave the dashboard as it is until I click.',
  );
  assert.equal(chatButton.writes.length, 0);
  const fromChat = await turn(() =>
    page
      .getByRole("button", { name: /^Apply Birch to dashboard$/i })
      .last()
      .click(),
  );
  assert.equal(fromChat.sent.artifactId, created.id);
  assert(fromChat.sent.applySelection);
  assert(fromChat.sent.selections.some((s) => s.value === "Birch"));
  const chatRevision = identifier(fromChat);
  assert.equal(chatRevision.id, created.id);
  assert.notEqual(chatRevision.version, last.version);
  await load(created.id, "Birch", "75%");
  await page.getByRole("button", { name: "View saved dashboard" }).last().click();
  await page.locator(".ba-board").getByText("75%", { exact: true }).first().waitFor();
  console.log(
    "Verified",
    created.id,
    "versions",
    created.version,
    revised.version,
    last.version,
    chatRevision.version,
  );
  assert.deepEqual(errors, []);
} finally {
  const video = page.video();
  await context.close();
  await browser.close();
  if (video) console.log("recording", await video.path());
}

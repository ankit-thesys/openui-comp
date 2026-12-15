import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.BEUI_DEMO_URL || "http://127.0.0.1:4389/";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage(),
  reader = await browser.newPage();
const errors = [];
for (const tab of [page, reader]) {
  tab.setDefaultTimeout(75000);
  tab.on("pageerror", (e) => errors.push(e.message));
}
async function turn(start) {
  const next = page.waitForResponse((r) => r.url().endsWith("/api/chat"));
  await start();
  const response = await next;
  const body = await response.text();
  assert(response.ok(), body);
  const events = body.trim().split("\n").map(JSON.parse);
  console.log(
    "events",
    events
      .filter((e) => e.type === "tool.result" || e.type === "run.error")
      .map((e) => [e.name, e.summary, e.artifact?.id, e.error]),
  );
  assert.equal(events.at(-1).type, "run.completed", JSON.stringify(events.at(-1)));
  return {
    sent: response.request().postDataJSON(),
    writes: events.flatMap((e) => (e.artifact ? [e.artifact] : [])),
  };
}
const ask = (q) =>
  turn(async () => {
    const input = page.getByPlaceholder("Message Claude…");
    await input.fill(q);
    await input.press("Enter");
  });
const fields =
  "a text field labelled Courier, a number field labelled Crates, a dropdown labelled Gate with East and West, and a checkbox labelled Inspected, initially unchecked";
async function submit(scope, courier, crates, gate, inspected) {
  const form = scope.getByRole("form").last();
  await form.getByRole("textbox", { name: "Courier" }).fill(courier);
  await form.getByRole("spinbutton", { name: "Crates" }).fill(String(crates));
  await form.getByRole("button", { name: /Gate/ }).click();
  await page.getByRole("option", { name: gate, exact: true }).click();
  const box = form.getByRole("checkbox", { name: "Inspected" });
  if ((await box.isChecked()) !== inspected) await box.click();
  const result = await turn(() => form.locator("button[type=submit]").click());
  assert.equal(result.sent.form.intent, "updateDashboard");
  assert.deepEqual(
    Object.values(result.sent.form.values).sort(),
    [courier, crates, gate, inspected].sort(),
  );
  console.log("form snapshot", result.sent.form.values);
  return result;
}
async function reopen(id, courier, crates, gate, inspected) {
  await reader.goto(new URL("?page=Dashboard&artifact=" + id, base).href);
  await reader.getByText("Saved in Thesys Cloud", { exact: true }).waitFor();
  await reader.waitForFunction(
    ({ courier, crates, gate, inspected }) => {
      const board = document.querySelector(".ba-board")?.cloneNode(true);
      if (!board) return false;
      board.querySelectorAll("form").forEach((n) => n.remove());
      const walker = document.createTreeWalker(board, NodeFilter.SHOW_TEXT);
      const words = [];
      while (walker.nextNode()) words.push(walker.currentNode.textContent);
      const text = words.join(" ");
      return (
        text.includes("Ember Pier") &&
        text.includes(courier) &&
        text.match(new RegExp("\\b" + crates + "\\b")) &&
        text.includes(gate) &&
        (inspected ? /\bchecked\b/i : /\bpending\b/i).test(text)
      );
    },
    { courier, crates, gate, inspected },
    { timeout: 40000 },
  );
  console.log("reopened", id, courier, crates, gate, inspected ? "checked" : "pending");
}
try {
  await page.goto(new URL("?page=Chat", base).href);
  const resume = process.env.BEUI_TEST_FORM_ID;
  if (resume) await page.goto(new URL("?page=Chat&artifact=" + resume, base).href);
  const baseline = await ask(
    (resume
      ? "Reset this existing test dashboard"
      : "Create and save a dashboard named Dispatch form test") +
      '. Include a permanent note "Ember Pier", a dispatch summary, and a reusable dispatch Form with ' +
      fields +
      ". Submitting must update this same dashboard. Keep the form and pier note on edits. Show submitted values together in the summary outside the form, using the literal word checked for inspected or pending for unchecked.",
  );
  assert.equal(baseline.writes.length, 1);
  const [first] = baseline.writes;
  if (resume) assert.equal(first.id, resume);
  console.log("baseline", first);
  const picker = await ask(
    "Here in chat show a separate dispatch form with " +
      fields +
      ". Its submit button should update the active dashboard with all four values as just described. Wait for submission before saving.",
  );
  assert.deepEqual(picker.writes, []);
  const one = await submit(page, "Sora Vale", 0, "West", false);
  assert.equal(one.sent.artifactId, first.id);
  assert.equal(one.writes.length, 1);
  assert.equal(one.writes[0].id, first.id);
  assert.notEqual(one.writes[0].version, first.version);
  await reopen(first.id, "Sora Vale", 0, "West", false);
  await page.getByRole("button", { name: "View saved dashboard" }).last().click();
  await page.getByText("Saved in Thesys Cloud", { exact: true }).waitFor();
  const two = await submit(page.locator(".ba-board"), "Taro Reed", 17, "East", true);
  assert.equal(two.sent.artifactId, first.id);
  assert.equal(two.writes.length, 1);
  assert.equal(two.writes[0].id, first.id);
  assert.notEqual(two.writes[0].version, one.writes[0].version);
  await reopen(first.id, "Taro Reed", 17, "East", true);
  assert.deepEqual(errors, []);
  console.log("verified versions", first.version, one.writes[0].version, two.writes[0].version);
} finally {
  await browser.close();
}

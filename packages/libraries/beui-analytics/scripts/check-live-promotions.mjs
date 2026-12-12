// Opt-in: each case sends a real request to the configured local chat backend.
import assert from "node:assert/strict";
import { chromium } from "playwright";
const cases = [
  [
    "AmountControl",
    "Give me plus and minus stepper buttons for guest count. Start at 3 guests, min 1, max 8, change by 1.",
    "guests",
    "stepper",
  ],
  [
    "TabbedNotes",
    "Show these two site notes on a horizontal preview rail I can navigate: Iris has 'Gate twelve'; Birch has 'Pier six'.",
    "Gate twelve",
    "rail",
  ],
  [
    "FeedbackActions",
    "Let me write a comment on the named issue Cedar boarding. Keep the written feedback in this conversation.",
    "Cedar boarding",
    "comment",
  ],
  [
    "GameRound",
    "Draw a picnic location using Plinko slots Amber park and Birch hill. Celebrate with confetti only when the ball lands.",
    "Amber park",
    "confetti",
  ],
  [
    "LinkCard",
    "Share this exact link as a QR code and a copyable link: https://example.org/iris-brief",
    "https://example.org/iris-brief",
  ],
  [
    "SoundPalette",
    "Let me audition the tap and success sounds for my gate scanner. Label them Scan gate and Admit guest, and include a way to mute them.",
    "Scan gate",
  ],
  [
    "TeamRoster",
    "Show my shift roster with avatars or initials and roles: Yara Kestrel handles dispatch and Lin Vale handles staging.",
    "Yara Kestrel",
  ],
  [
    "StatusSummary",
    "Give me a status board with colored badges for two services: Jade Relay is warning, queue delayed; Mint Gate is healthy, all clear.",
    "Jade Relay",
  ],
  [
    "RecordBrowser",
    "Make a searchable, paginated directory where I can jump between venues. Cedar Hall seats 31; Finch Annex seats 17; Grove Loft seats 29.",
    "Cedar Hall",
  ],
  [
    "FileBrowser",
    "Give me a file tree with downloadable text. Folder Notes has iris.txt containing exactly 'North stair at noon' and pier.txt containing 'Dock 8'.",
    "North stair at noon",
  ],
  [
    "TournamentBracket",
    "Show our single elimination tournament bracket. In the semifinals Kites beat Ibex 3–1 and Owls beat Lynx 4–2. In the final Owls beat Kites 2–0.",
    "Kites",
  ],
  [
    "PathLinks",
    "Show a breadcrumb trail with a clickable Docs parent at https://example.org/docs and a final current page called Cedar handbook.",
    "Cedar handbook",
  ],
  [
    "ContextUsage",
    "Visualize this measured context window: 16000 tokens allowed, user messages 2341 tokens, tool outputs 709 tokens. Let me inspect the breakdown.",
    "2341",
  ],
  [
    "MediaBoard",
    "Make a masonry contact sheet for my two images. Use my supplied URLs exactly. Caption Moss bridge, https://example.org/moss.jpg, 900 by 500. Caption Stone quay, https://example.org/quay.jpg, 450 by 700.",
    "Moss bridge",
  ],
  [
    "NextStepsMenu",
    "Create a compact dropdown menu with two follow-up questions I can choose and edit. Costs drafts 'Where did the 18 credits go?' and Timing drafts 'When does Larch open?'.",
    "Costs",
  ],
  [
    "FollowUp",
    "Give me one button labelled Inspect cranes that puts the question 'When do the cranes arrive?' in my composer for review.",
    "Inspect cranes",
  ],
  [
    "Metric",
    "Show the completion percentage as a metric calculated from 7 completed out of 16 using the library ratio function. Add a warning accent because our target is 80%.",
    "43.8%",
  ],
];
const requested = process.argv.slice(2);
const selected = cases.filter(([name]) => !requested.length || requested.includes(name));
assert(selected.length);
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
async function run([name, question, expected, mode]) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  try {
    if (name === "MediaBoard")
      await page.route(/^https:\/\/example\.org\/(moss|quay)\.jpg$/, (route) =>
        route.fulfill({
          contentType: "image/svg+xml",
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="90" height="50"><rect width="90" height="50" fill="green"/></svg>',
        }),
      );
    const host = process.env.BEUI_DEMO_URL || "http://127.0.0.1:4389/";
    await page.goto(new URL("?page=Chat", host).href);
    const input = page.getByPlaceholder("Message Claude…");
    await input.fill(question);
    const stream = page.waitForResponse((r) => r.url().endsWith("/api/chat"), { timeout: 120000 });
    await input.press("Enter");
    const response = await stream;
    const rows = (await response.text()).trim().split("\n").map(JSON.parse);
    const programs = rows.flatMap((e) => (e.chatProgram ? [e.chatProgram] : []));
    assert.equal(rows.at(-1).type, "run.completed", JSON.stringify(rows.at(-1)));
    assert(
      programs.some((program) => program.includes(name + "(")),
      "Expected " + name + ", got " + programs.map((p) => p.slice(0, 220)).join(" "),
    );
    if (mode)
      assert(
        programs.some((program) => program.includes('"' + mode + '"')),
        "Expected mode " + mode,
      );
    const blocks = page.getByRole("region", { name: "Conversation blocks" });
    if (name === "NextStepsMenu") {
      await blocks.getByRole("button", { name: /.+/ }).first().click();
      await page.getByRole("menuitem", { name: /Costs/i }).click();
      assert.match(await input.inputValue(), /18 credits/i);
    } else {
      await blocks.getByText(expected, { exact: false }).first().waitFor({ timeout: 12000 });
    }
    if (name === "MediaBoard")
      await page.waitForFunction(
        () =>
          [...document.querySelectorAll('[aria-label="Conversation blocks"] img')].length === 2 &&
          [...document.querySelectorAll('[aria-label="Conversation blocks"] img')].every(
            (img) => img.naturalWidth > 0,
          ),
      );
    if (name === "FollowUp") {
      await blocks.getByRole("button", { name: expected }).click();
      assert.match(await input.inputValue(), /When do the cranes arrive/i);
    }
    if (name === "Metric") {
      assert(programs.some((p) => p.includes("@ShareOf(")));
      await blocks.getByText("warning", { exact: true }).waitFor();
    }
    assert.deepEqual(pageErrors, []);
    console.log("PASS", name, expected);
  } catch (error) {
    errors.push(name);
    console.error(
      "FAIL",
      name,
      error.message,
      (await page.locator("body").innerText()).slice(-440),
    );
  } finally {
    await page.close();
  }
}
try {
  const queue = [...selected];
  await Promise.all(
    [1, 2].map(async () => {
      while (queue.length) await run(queue.shift());
    }),
  );
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);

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
          ...(output.beforeReply ?? []),
          ...(output.deltas ?? []).map((text) => ({ type: "text.delta", text })),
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
  async function show(name, fixture, target = url) {
    output = fixture;
    await page.goto(target.toString(), { waitUntil: "domcontentloaded" });
    const input = page.getByPlaceholder("Message Claude…");
    await input.fill(name);
    await input.press("Enter");
    const root = page.getByRole("region", { name: "Conversation blocks" });
    await root.locator(":scope > *").first().waitFor();
    return root;
  }
  let reads = 0;
  await page.route("**/api/artifacts/saved", (route) => {
    reads++;
    if (reads === 2) return route.fulfill({ status: 503, json: { error: "List unavailable" } });
    return route.fulfill({
      json: [{ id: "art_test", name: reads === 1 ? "Initial list" : "Refreshed list" }],
    });
  });
  await page.goto(new URL("?page=Dashboard", url).href);
  const saved = page.getByRole("combobox", { name: "Saved dashboards" });
  await saved.locator("option", { hasText: "Initial list" }).waitFor({ state: "attached" });
  const refresh = page.getByRole("button", { name: "Refresh saved dashboards" });
  await refresh.click();
  await page.getByText("List unavailable").waitFor();
  assert.match(await saved.textContent(), /Initial list/);
  await refresh.click();
  await saved.locator("option", { hasText: "Refreshed list" }).waitFor({ state: "attached" });
  assert.equal(await page.getByText("List unavailable").count(), 0);
  console.log("Verified saved dashboard list refresh, error recovery and retry.");
  for (const workspace of ["Chat", "Travel"]) {
    await page.goto(new URL("?page=" + workspace, url).href);
    await page.getByRole("button", { name: "Try photo carousel" }).click();
    assert.match(
      await page.getByPlaceholder("Message Claude…").inputValue(),
      /Howrah Bridge.*swipeable photo carousel/i,
    );
  }
  await page.goto(new URL("?page=Chat&example=carousel", url).href);
  assert.match(
    await page.getByPlaceholder("Message Claude…").inputValue(),
    /swipeable photo carousel/i,
  );
  const planner =
    "CostPlanner(" + examples.CostPlanner.map((v) => JSON.stringify(v)).join(",") + ")";
  const quote = await show("Estimate", {
    chatProgram: "root = Conversation([cost])\ncost = " + planner,
    program: 'root = Dashboard("Budget", [cost])\ncost = ' + planner,
  });
  const amount = quote.getByRole("button", { name: "Use estimate" });
  const draft = page.getByPlaceholder("Message Claude…");
  await quote.getByRole("button", { name: "Lock quantity for Adult entry" }).click();
  assert(await quote.getByRole("button", { name: "Add one Adult entry" }).isDisabled());
  await quote.getByRole("button", { name: "Add", exact: true }).click();
  await quote.getByRole("button", { name: "Add one Audio guide" }).click();
  await amount.click();
  assert.match(await draft.inputValue(), /Total INR 420.00/);
  await quote.getByRole("button", { name: "Clear unlocked quantities" }).click();
  await quote.getByRole("button", { name: "Confirm clear" }).click();
  await quote.getByRole("button", { name: "Add", exact: true }).waitFor();
  await amount.click();
  assert.match(await draft.inputValue(), /Adult entry × 2.*Audio guide × 0.*Total INR 300.00/);
  await page
    .getByRole("region", { name: "Budget", exact: true })
    .getByRole("button", { name: "Use estimate" })
    .waitFor();
  for (const style of ["sidebar", "dock"]) {
    const guide = await show(style, {
      chatProgram:
        'root = Conversation([g])\ng = TabbedNotes("Route",[{label:"River",body:"First"},{label:"Hill",body:"**Second**"}],"' +
        style +
        '")',
    });
    await guide.getByRole("button", { name: "Hill", exact: true }).click();
    await guide.locator("strong").getByText("Second").waitFor();
  }
  const rows = await show("Next", {
    chatProgram:
      'root = Conversation([n])\nn = NextStepsMenu("Stops",[{label:"Ferry",question:"See the ferry"},{label:"Palace",question:"See the palace"}],"rows")',
  });
  await rows.getByRole("button", { name: "Palace" }).click();
  assert.equal(await draft.inputValue(), "See the palace");
  const tasks = await show("Pack", {
    chatProgram:
      'root = Conversation([p])\np = TaskChecklist("Bags",[{id:"s",label:"Shoes",done:false}],"swipe")',
  });
  await tasks.getByRole("button", { name: "Actions for Shoes" }).press("Enter");
  await tasks.getByRole("button", { name: "Complete Shoes" }).click();
  await tasks.getByText("1 of 1 complete").waitFor();
  await tasks.getByRole("checkbox").click();
  await tasks.getByText("0 of 1 complete").waitFor();
  const alerts = await show("Updates", {
    chatProgram:
      'root = Conversation([u])\nu = UpdateStack("Inbox",[{title:"Platform",detail:"Gate 2"},{title:"Departure",detail:"12:30"}],"inbox")',
  });
  await alerts.getByRole("button", { name: "Mark 2 alerts as read" }).click();
  await alerts.getByText("All caught up").waitFor();
  await alerts.getByRole("button", { name: "Dismiss toast" }).first().click();
  await alerts.getByRole("button", { name: "Restore dismissed" }).click();
  const status = await show("Status", {
    chatProgram:
      'root = Conversation([s])\ns = StatusSummary("Service",[{label:"Ferry",status:"warning",detail:"Late"},{label:"Train",status:"success"}],"ticker")',
  });
  await status.getByRole("button", { name: "Show ticker" }).click();
  await status.getByRole("button", { name: "Show full list" }).click();
  await status.getByText("Late", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Verified carousel starters, estimates, guides, swipe tasks, inbox, ticker and drafts.",
  );
  // A stale lookup payload must never create a second conversation region.
  const location =
    'root = Conversation([map,weather])\nmap = Destination("Kolkata","West Bengal, India",22.57,88.36)\nweather = Forecast("Kolkata",[{date:"2026-12-13",low:20,high:28}])';
  await page.route("https://www.openstreetmap.org/**", (route) =>
    route.fulfill({ body: "", contentType: "text/html" }),
  );
  const tripReply = await show("Kolkata", {
    beforeReply: [
      {
        type: "tool.result",
        id: "lookup",
        name: "lookup_destination",
        summary: "Located Kolkata",
        chatProgram: location,
      },
    ],
    chatProgram: location,
  });
  assert.equal(await tripReply.count(), 1);
  assert.equal(await tripReply.locator('iframe[title="Map of Kolkata"]').count(), 1);
  assert.equal(
    await tripReply.getByRole("link", { name: /Weather data by Open-Meteo/ }).count(),
    1,
  );
  const prose = [
    "## Departure notes",
    "",
    "**Kyoto** to *Tokyo* via [rail](https://example.org/rail)",
    "",
    "- Find platform `3`",
    "- Keep your ticket",
    "",
    "> Arrive early.",
    "",
    "| Station | Time |",
    "| --- | ---: |",
    "| Kyoto | 08:00 |",
    "",
    "```ts",
    "  const train = 3;",
    "```",
    "",
    "[Invalid](javascript:alert) ![Photo](https://example.org/pixel) <script>bad()</script>",
  ].join("\n");
  const markdown = await show("Show travel notes", {
    deltas: ["Check **plat", "form** before boarding."],
    markdown: prose,
    chatProgram:
      "root = Conversation([note,summary])\nnote = Markdown(" +
      JSON.stringify(prose) +
      ')\nsummary = Brief("Plan",["**Bring** your `pass`"])',
    program:
      'root = Dashboard("Trip", [note, count])\nnote = Markdown("### Tickets\\n\\n**Ready**")\ncount = Metric("Seats",2,"number","*Confirmed*")',
  });
  await page.locator(".ba-md strong").getByText("platform", { exact: true }).waitFor();
  const copy = page.getByRole("button", { name: "Copy response" });
  await copy.waitFor();
  await page.evaluate(() => {
    // Keep the user's clipboard untouched while exercising beUI's copy action.
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.copiedText = text;
        },
      },
    });
  });
  await copy.click();
  assert.equal(
    await page.evaluate(() => window.copiedText),
    "Check **platform** before boarding.\n\n" + prose,
  );
  const note = markdown.locator(".ba-md-block").first();
  await note.getByRole("heading", { name: "Departure notes" }).waitFor();
  assert.equal(await note.locator("li").count(), 2);
  assert.equal(await note.locator("blockquote").innerText(), "Arrive early.");
  assert.equal(await note.getByRole("link").getAttribute("rel"), "noopener noreferrer");
  assert.equal(await note.locator("img, script").count(), 0);
  assert.equal(await note.locator("td").last().innerText(), "08:00");
  await note.getByRole("button", { name: "Copy code" }).waitFor();
  await markdown.locator(".ba-md-inline strong").getByText("Bring").waitFor();
  assert.equal(await markdown.locator(".ba-md-inline :is(div,p,ol,ul,table,pre)").count(), 0);
  const tripBoard = page.getByRole("region", { name: "Trip", exact: true });
  await tripBoard.locator(".ba-md-block strong").getByText("Ready").waitFor();
  await tripBoard.locator(".ba-md-inline em").getByText("Confirmed").waitFor();
  assert.match(
    await note.locator("h2").evaluate((el) => getComputedStyle(el).fontFamily),
    /Jakarta/,
  );
  assert.match(
    await note.locator("li code").evaluate((el) => getComputedStyle(el).fontFamily),
    /JetBrains/,
  );
  assert.match(
    await note
      .locator("p")
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily),
    /Inter/,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.locator("html.dark").waitFor();
  await note.scrollIntoViewIfNeeded();
  assert(
    await note.evaluate(
      (el) => el.scrollWidth <= el.clientWidth + 1 && el.clientWidth <= window.innerWidth,
    ),
  );
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ colorScheme: "light" });
  console.log(
    "Verified streamed Markdown, chat and dashboard blocks, inline formatting, fonts and mobile dark mode.",
  );
  assert.deepEqual(errors, []);
  // Check semantic markup inside the actual tab panel, including after switching.
  const tools = [
    {
      label: "**Research**",
      body: [
        "- **Web search** – find current facts, with cited sources",
        "- **Image search** – find source-attributed images in a gallery",
        "- **Books** – search and read free Project Gutenberg books",
      ].join("\n"),
    },
    {
      label: "[Plan & travel](https://example.org)",
      body: "1. **Choose** a date\n2. Pick a seat on `BI207`",
    },
  ];
  for (const style of ["tabs", "rail", "reorder", "compact"]) {
    const tabs = await show("My tools", {
      chatProgram:
        'root = Conversation([guide])\nguide = TabbedNotes("My tools", ' +
        JSON.stringify(tools) +
        ', "' +
        style +
        '")',
    });
    const role = style === "rail" ? "button" : "tab";
    const pick = (name) => tabs.getByRole(role, { name, exact: true }).click();
    if (style === "compact") await pick("Research");
    const list = tabs.locator("ul:visible").filter({ hasText: "Web search" });
    await list.waitFor();
    await tabs.locator("strong:visible").getByText("Research", { exact: true }).first().waitFor();
    assert.equal(await tabs.locator("a").count(), 0);
    assert.deepEqual(
      await list.locator("li strong").allTextContents(),
      ["Web search", "Image search", "Books"],
      style,
    );
    assert.doesNotMatch(await list.innerText(), /\*\*/);
    await pick("Plan & travel");
    await tabs.locator("ol:visible li code").getByText("BI207").waitFor();
    await pick("Research");
    await list.waitFor();
    assert.equal(await list.locator("li").count(), 3);
    console.log("Verified My tools Markdown in", style);
  }
  assert.deepEqual(errors, []);
  await page.route("https://example.org/*.jpg", (route) =>
    route.request().url().endsWith("/broken.jpg")
      ? route.abort()
      : route.fulfill({
          contentType: "image/svg+xml",
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="75"><rect width="100" height="75" fill="navy"/></svg>',
        }),
  );
  const [title, photos] = examples.ImageGallery;
  const pair = await show("Pair", {
    chatProgram:
      'root = Conversation([pair])\npair = ImageGallery("Day and night",' +
      JSON.stringify(photos.slice(0, 2)) +
      ',"carousel")',
  });
  await pair.getByRole("button", { name: "Next photo" }).click();
  await pair.getByText("2 / 2").waitFor();
  await pair.getByRole("button", { name: "Open Garden study" }).click({ button: "right" });
  await page.getByRole("menuitem", { name: "View all photos" }).click();
  await pair.locator("figure").first().waitFor();
  await pair.getByRole("button", { name: "Open Garden study" }).press("Shift+F10");
  await page.getByRole("menuitem", { name: "Start carousel here" }).click();
  await pair.getByText("2 / 2").waitFor();
  const tour = await show("Browse images", {
    chatProgram:
      "root = Conversation([tour])\ntour = ImageGallery(" +
      JSON.stringify(title) +
      ", " +
      JSON.stringify([
        { ...photos[0], src: "https://example.org/broken.jpg", thumbnail: photos[0].src },
        ...photos.slice(1),
      ]) +
      ")",
  });
  const stage = tour.getByRole("application", { name: title });
  await stage.locator('img[src="' + photos[0].src + '"]').waitFor();
  const source = tour.getByRole("link");
  assert.equal(await source.getAttribute("href"), photos[0].page);
  await stage.press("ArrowLeft");
  await tour.getByText("4 / 4").waitFor();
  assert.equal(await source.getAttribute("href"), photos[3].page);
  await tour.getByRole("button", { name: "Next photo" }).click();
  await tour.getByText("1 / 4").waitFor();
  await stage.getByRole("button").click();
  await page.getByRole("dialog").waitFor();
  await page.getByRole("button", { name: "Next image" }).click();
  assert.equal(
    await page.getByRole("dialog").getByRole("link").getAttribute("href"),
    photos[1].page,
  );
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await tour.getByRole("button", { name: "Show photo grid" }).click();
  assert.deepEqual(
    await tour.locator("figure a").evaluateAll((links) => links.map((a) => a.href)),
    photos.map((p) => p.page),
  );
  await tour.getByRole("button", { name: "Show carousel" }).click();
  await stage.scrollIntoViewIfNeeded();
  const bounds = await stage.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 6, bounds.y + bounds.height / 2, { steps: 8 });
  await page.mouse.up();
  assert.equal(await page.getByRole("dialog").count(), 0);
  console.log("Verified fallback thumbnail, carousel wrap, grid credits, lightbox and drag.");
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
  const shared = [
    "TeamRoster",
    "StatusSummary",
    "RecordBrowser",
    "FileBrowser",
    "TournamentBracket",
    "PathLinks",
    "ContextUsage",
    "MediaBoard",
  ];
  const statements = shared.map(
    (name, index) =>
      "p" +
      index +
      " = " +
      name +
      "(" +
      examples[name].map((v) => JSON.stringify(v)).join(",") +
      ")",
  );
  const program =
    'root = Dashboard("Shift board", [' +
    shared.map((_, index) => "p" + index).join(",") +
    "])\n" +
    statements.join("\n");
  await show("Shared dashboard blocks", {
    program,
    chatProgram: 'root = Conversation([b])\nb = Brief("Summary", ["Shift board"])',
  });
  const board = page.getByRole("region", { name: "Shift board" });
  for (const name of shared)
    await board.getByRole("heading", { name: examples[name][0], exact: true }).waitFor();
  const downloadPromise = page.waitForEvent("download");
  await board.getByRole("button", { name: "Download arrival.txt" }).click();
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), "arrival.txt");
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  assert.equal(Buffer.concat(chunks).toString(), "Use the East entrance.");
  const rich = await show("Check **dispatch**", {
    chatProgram:
      'root = Conversation([tasks,poll])\ntasks = TaskChecklist("**Today**",[{id:"task_1",label:"Check **platform** [sign](https://example.org)",done:false}])\npoll = QuickPoll("Pick a route",[{label:"**Express**",votes:0},{label:"*Local*",votes:0}])',
    program:
      'root = Dashboard("**Dispatch**", [table])\ntable = DataTable("**Connections**",["**Station**","Time"],[["*Kyoto*","08:00"]])',
  });
  await page.locator(".ba-md-block strong").getByText("dispatch", { exact: true }).waitFor();
  await rich.locator("strong").getByText("platform", { exact: true }).waitFor();
  await rich.locator("strong").getByText("Express", { exact: true }).waitFor();
  assert.equal(await rich.locator("a").count(), 0);
  const check = rich.getByRole("checkbox", { name: "Check platform sign" });
  await check.click();
  assert.equal(await check.isChecked(), true);
  const dispatch = page.getByRole("region", { name: "Dispatch", exact: true });
  await dispatch.locator("strong").getByText("Station").waitFor();
  await dispatch.locator("em").getByText("Kyoto").waitFor();
  assert.doesNotMatch(await dispatch.innerText(), /\*\*/);
  const next = await show("Draft and calculate", {
    chatProgram:
      'root = Conversation([b,m])\nb = FollowUp("**Inspect**", @DraftQuestion("Which pier?"))\nm = Metric("Remaining", @RemainingCount(23,7), "number")',
  });
  await next.getByText("16", { exact: true }).waitFor();
  await next.getByRole("button", { name: "Inspect" }).click();
  assert.equal(await page.getByPlaceholder("Message Claude…").inputValue(), "Which pier?");
  for (const workspace of ["Travel", "Chat"]) {
    const questions = await show(
      "Plan my trip",
      {
        chatProgram:
          'root = Conversation([q])\nq = ReviewQuestions("Trip preferences", [{question:"Which **city**?",options:["Kyoto","**Sendai**"],multiple:false,allowCustom:false}])',
      },
      new URL("?page=" + workspace, url),
    );
    await questions
      .getByRole("heading", { name: "Which city?" })
      .getByRole("strong")
      .filter({ hasText: "city" })
      .first()
      .waitFor();
    await questions.getByRole("radio", { name: "Sendai" }).click();
    output = {
      chatProgram:
        'root = Conversation([item])\nitem = Brief("Sendai itinerary",["Visit the city museum"])',
    };
    const submitted = page.waitForRequest((r) => r.url().endsWith("/api/chat"));
    await questions.getByRole("button", { name: "Submit response" }).click();
    const payload = (await submitted).postDataJSON();
    assert.equal(payload.workspace, workspace);
    assert.equal(payload.applySelection, false);
    assert.deepEqual(JSON.parse(payload.selections[0].value)[0].selected, ["**Sendai**"]);
    await page.getByText("Sendai itinerary", { exact: true }).waitFor();
  }
  const formRegion = await show("Collect independent trip and quote details", {
    chatProgram:
      'root = Conversation([trip,quote])\ntrip = Form("**Trip** details", [{name:"city",label:"**City**",type:"text",required:true},{name:"amount",label:"Extra nights",type:"number"},{name:"notify",label:"*Notify* me",type:"checkbox"},{name:"route",type:"select",label:"**Route**",options:["**Fast**","Local"],initial:"**Fast**"}], "Send **trip**", "reply")\nquote = Form("Quote", [{name:"city",label:"City",type:"text",initial:"Other city"}], "Send quote", "reply")',
  });
  const trip = formRegion.getByRole("form", { name: "Trip details" });
  await trip.locator("label strong").getByText("City").waitFor();
  await trip
    .getByRole("button", { name: /Route.*Fast/ })
    .locator("strong")
    .filter({ hasText: "Fast" })
    .waitFor();
  await trip.locator("em").getByText("Notify").waitFor();
  assert.doesNotMatch(await trip.innerText(), /\*\*/);
  const sentForms = [];
  const collect = (r) => {
    if (r.url().endsWith("/api/chat")) sentForms.push(r.postDataJSON());
  };
  page.on("request", collect);
  await trip.getByRole("button", { name: "Send trip" }).click();
  assert.equal(
    await trip.getByLabel("City").evaluate((input) => input.validity.valueMissing),
    true,
  );
  await trip.getByLabel("City").fill("Obihiro");
  assert.equal(sentForms.length, 0);
  output = { chatProgram: 'root = Conversation([b])\nb = Brief("Received trip",["Obihiro"])' };
  await trip.getByRole("button", { name: "Send trip" }).click();
  await page.getByText("Received trip", { exact: true }).waitFor();
  assert.equal(sentForms.length, 1);
  assert.deepEqual(sentForms[0].form, {
    title: "**Trip** details",
    intent: "reply",
    values: { city: "Obihiro", amount: null, notify: false, route: "**Fast**" },
  });
  page.off("request", collect);
  const feedback = await show("Comment", {
    chatProgram: 'root = Conversation([b])\nb = FeedbackActions("Iris route", ["comment"])',
  });
  await feedback.getByRole("button", { name: "Feedback on Iris route" }).click();
  await feedback.getByRole("textbox").fill("Open the west gate.");
  await feedback.getByRole("button", { name: "Submit", exact: true }).click();
  await feedback.getByText("Your comment is available in this conversation.").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Verified eight shared blocks in Dashboard, file contents, written feedback, draft actions and calculated metrics.",
  );
  const root = await show("Catalog", {
    chatProgram:
      "root = Conversation([items])\nitems = ComponentExamples(" + JSON.stringify(slugs) + ")",
  });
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

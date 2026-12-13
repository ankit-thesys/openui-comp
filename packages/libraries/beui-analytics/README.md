# beUI Analytics

A React component library for OpenUI and a working demo with an analytics dashboard, Claude chat, and 206 interactive previews from the 205-entry beUI registry. The demo uses beUI Current in light and dark mode, with the upstream fonts, tokens, motion, and components.

## Markdown and inline text

Both kits accept `Markdown(text)` for prose alongside interactive blocks. Headings, descriptions, table cells, form labels and choices support inline emphasis and code. Use links in prose. Interactive labels keep the link text without nesting clickable links inside controls. Chart ticks, search text and accessible names use plain text. Identifiers, submitted values, copied content, file contents and code retain their original strings. Use `DataTable` for sorting and `TaskChecklist` for interactive tasks.

Import `MarkDownRenderer` (prop `textMarkdown`) or `InlineMarkdownRenderer` (prop `content`) from either kit and load `@openuidev/beui-analytics/styles.css`. These local ports of React Components use beUI typography and code blocks. Markdown images display their alt text. Use a media block for images.

## Interactive examples

[Try the carousel](http://127.0.0.1:4389/?page=Chat&example=carousel) with the demo running. Press Send to search, use the arrows or swipe, and switch to grid view to compare. Right-click a grid image to start the carousel at that photo.

[The preview review](docs/specs/preview-review.md) covers 40 gallery entries, with prompts, actions and integration decisions. Choose **Plan a visit budget** in Chat or **Plan event costs** in Dashboard to adjust quantities and draft a follow-up with the calculated estimate.

## Shared charts and interactive blocks

Chat and dashboard artifacts accept all 17 beUI charts, plus Metric, DataTable, DetailList and TaskChecklist. For example, paste a service status log in Chat, ask for a status bar and expandable incident notes, then tick an item in the follow-up checklist. Ask Chat to save the result as a dashboard to open it in the artifact workspace. The market charts take supplied observations. Chat uses the figures you enter. Enabling **Use sample signup data** adds the synthetic acquisition dataset for that conversation. Starter buttons place an editable example in the composer.

Each shared component lives under `src/lib/<Component>/`. Its `schema.ts` exports a described Zod schema and inferred props type. Its `index.tsx` binds that schema to the beUI renderer. `src/lib/defineComponents.ts` registers the same blocks in both roots. The chat and dashboard folders each own their library and prompt options. Run `pnpm generate` after changing the model-facing contract.

## Data-driven blocks, actions and functions

Both kits accept team rosters, status summaries, searchable records, file trees, tournament brackets, token budgets, breadcrumb paths and image boards. The [group-by-group review](docs/specs/preview-integration-review.md) records each of the 70 original preview-only entries.

Use `@ShareOf(part, total)` for percent metrics and `@RemainingCount(total, completed)` for outstanding counts. Metrics accept a semantic accent when the status or threshold is known. Media boards can opt into pointer tilt, and a Plinko draw can celebrate its result. In chat, `FollowUp("Review delays", @DraftQuestion("Which routes were delayed?"))` dispatches an action on click. Embedders should put `event.params.text` in the composer on `DraftQuestion`; a plain follow-up or a next-step menu uses `ContinueConversation` with the draft in `event.humanFriendlyMessage`.

With the local backend running, `pnpm test:live-promotions` checks model selection and rendered data through Chrome using real Anthropic requests. Pass a block name to run one case. `pnpm test:chat-browser` runs the offline model-output fixtures.

## Interactive journeys

Chat and Travel default to Claude Sonnet 5.5. A live reply reports the provider model in the composer. Run `pnpm test:live-journeys` with the local backend running to verify a flight and a timeline with real prompts.

- Try “Help me pick a window seat on tomorrow’s afternoon demo flight from Bengaluru to Goa.” Choose an available seat, review the fare and save the demo pass. You can change the seat or departure afterwards. All routes use simulated inventory.
- Try “Put the design review on January 6, 2027, pilot on January 18 and launch on February 2 on a timeline.” Select the pilot and use **Change date**, then pick a day on the calendar. Review the drafted change before sending. The same timeline component works in saved dashboards.
- Try “Ask for my travel dates in a form, then plan a route.” The date fields start empty until you choose dates.

## Grouped forms

Both kits expose `Form(title, fields, submitLabel, intent)`. Give each text, number, select, date or checkbox field its own stable name and visible label. Selects take an options list. Fields can be required and can have an initial value. Submitting dispatches the OpenUI continue-conversation action with the named form’s state. Text stays text, numbers stay numeric and checkboxes stay boolean. An empty optional number is null.

Use `reply` to continue in chat and `updateDashboard` to apply all values in one edit to the attached dashboard. Run `pnpm test:live-form` with the local server running to exercise both submissions and read back the saved revisions from Thesys development. To test choices on that same development artifact, copy its reported ID into `BEUI_TEST_FORM_ID=<artifact-id> pnpm test:live-artifact-choice`. The choice test checks the dispatch form and summary after each saved revision.

## Choices and saved dashboards

A radio selection in Chat supplies its field and value on the next turn. Ask “Use the site I just selected” to refer to it. Once a save succeeds, the conversation keeps the artifact ID returned by Thesys. The agent can edit that dashboard before you open it. **Continue in chat** attaches a dashboard opened from the saved list.

Both libraries support `FollowUp("Apply Birch to dashboard", @ApplyChoice("Site", "Birch"))` for an immediate agent turn. Use `@DraftQuestion` when the reader should review a question in the composer first. Use `@ValueForChoice` to look up a supplied measurement by label and `@ShareOf` to calculate a fraction for a percent metric.

With the local backend running, `pnpm test:live-artifact-choice` creates a Thesys development artifact and exercises a radio choice, a dashboard action and a chat action in Chrome. It verifies the saved measurements by reopening the same artifact after each edit. Set `BEUI_RECORD_DIR` to capture the browser run.

## Catalog coverage and research tools

[The component audit](docs/specs/component-audit.md) lists every installed web registry entry, its actual chat and dashboard contracts, and the location of each schema. The Components dictionary groups registered blocks and catalog entries by task. Expand a group to see which blocks work in Chat or Dashboard, their signatures, and their examples. Both generated prompts and the agent’s `find_components` tool use the same group names. The integration filter also lets you browse host controls and gallery previews. Use **Use with my data** to edit a chat prompt for a supported block, or **Preview in chat** to open the upstream example.

The local backend calls Thesys development web and image search with the existing server-side development key. Lookups return evidence to the agent. Chat shows progress while the agent chooses the final layout in one reply. Choose **Try photo carousel** for a credited Howrah Bridge photo tour, or **Kolkata city guide** in Travel for map, weather, time and photos. A photo tour can combine two searches, such as day and night, into up to ten distinct image URLs. The agent can use the current turn’s `searchPhotos` reference directly in `ImageGallery("River walk", searchPhotos, "carousel")` or select a subset. Each picture carries its original page. A grid switch, arrow keys and a full-screen viewer let readers compare and inspect details. Web search can restrict results by domain and country. The local trip budget calculator uses supplied amounts and leaves unspecified currencies open. Ask to see saved dashboards to open an artifact from the same development workspace.

After a schema change run `pnpm generate`, `pnpm audit:components` and `pnpm test`. The audit verifies preview files, real OpenUI parsing, Zod validation and the prompt examples for both kits. With the local demo running, use `pnpm test:chat-browser` to mount every registered chat example and gallery preview in Chrome. It supplies deterministic tool results to the real chat renderer and makes no model requests. For live read-only checks, run `pnpm test:live-tools` against the local demo. This submits the Kolkata form, checks the Howrah Bridge carousel and runs a combined Thesys web and image search using the configured model and development search API. To compare the local inventory against a downloaded beUI registry index, pass `--registry /path/to/index.json` to the audit.

## Run

Use Node 24 and pnpm at the fork root.

```sh
pnpm install
pnpm --filter @openuidev/beui-analytics dev
```

The local demo uses `ANTHROPIC_API_KEY` for chat and `THESYS_API_KEY_DEV` for cloud dashboards. The workspace key helper supplies both to the Vite process. From the Thesys workspace root, set `BEUI_WORKTREE` to the fork checkout and run:

```sh
scripts/keys.sh run openui-comp -- pnpm --dir "$BEUI_WORKTREE" --filter @openuidev/beui-analytics dev --port 4389
```

**Dashboard** creates a saved Thesys development artifact. Ask a follow-up in the left pane to edit the selected artifact. The right pane streams its OpenUI program and resolves its queries with the SDK interpreter. Reopen it from the saved list or its URL. Each browser in this local demo shares the user `beui-artifact-studio`.

**Travel** resolves destinations and three-day forecasts through Open-Meteo and displays the location on OpenStreetMap. Try “Map Porto and check its forecast,” then ask for a weekend itinerary. Practice bookings use your supplied departures or illustrative options generated for that trip. They cannot reserve real seats. **Chat** can build a reading shelf from the Project Gutenberg catalog, open its plain-text editions, or turn supplied text and original writing into readable books. **Components** shows the installed beUI dictionary and interactive examples.

Chat and Dashboard expose synthetic signup observations only when **Use sample signup data** is enabled. Suggested prompts fill the composer for review. Tools return data and Claude selects the blocks for each reply. Run `pnpm test:live-tools natural` with the local server running to check photo browsing, supplied counts and filtered sample data without naming components in the requests.

## Use the library

Import `library` and `AnalyticsFilterProvider` from `@openuidev/beui-analytics` and `@openuidev/beui-analytics/styles.css` through Tailwind CSS v4. The `/chat` export provides the chat components. Consumers need support for TypeScript and JSX source packages.

Use `/dashboard-kit` for the dashboard library and `/chat-kit` for the conversation library. Each exports its own library and prompt options. Supply the reusable ComponentSamples from /catalog to ConversationHost.renderExamples when embedding the installed previews. The /dictionary export provides their use cases. The `/dashboard` entry provides the serialized library configuration for `OpenUIClient.defineDashboard`.

Run `pnpm --filter @openuidev/beui-analytics generate` after editing a component schema or example. OpenUI CLI writes each kit’s prompt and serialized spec under `src/generated/`. Dashboard generation consumes the dashboard spec. The chat model receives the generated chat instructions through its visual reply tool.

The [spec](docs/specs/beui-analytics.md) describes the analytics views. Theme styles and gallery examples use the public [beUI source at 76c1804](https://github.com/starc007/ui-components/tree/76c18048d1cd390dfa06cf3d4ad8417c3b1ec734). The upstream [MIT notice](src/vendor/LICENSE) accompanies the source.

[Browse the component dictionary and use cases](docs/component-dictionary.md).

## Conversational blocks

Import `conversationLibrary` and `ConversationHost` from `@openuidev/beui-analytics/conversation` to render activity and preview nodes with OpenUI. The host receives typed choices and supplies the next validated state. Native React hosts can import `ExperienceBlock` from `/experiences` or the underlying controls from `/blocks`. See the [flow spec](docs/specs/conversation-blocks.md).

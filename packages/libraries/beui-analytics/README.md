# beUI Analytics

A React component library for OpenUI and a working demo with an analytics dashboard, Claude chat, and 206 interactive previews from the 205-entry beUI registry. The demo uses beUI Current in light and dark mode, with the upstream fonts, tokens, motion, and components.

## Run

Use Node 24 and pnpm at the fork root.

```sh
pnpm install
pnpm --filter @openuidev/beui-analytics dev
```

Supply `ANTHROPIC_API_KEY` to the server process to enable chat. In the Thesys workspace, use `scripts/keys.sh run openui-comp -- pnpm --dir <worktree> --filter @openuidev/beui-analytics dev`. The dashboard and gallery work without a provider. The server defaults to `claude-haiku-5-5`. Set `ANTHROPIC_MODEL` to use another Claude model available to your account. A conversation sends the question, up to five prior exchanges, and aggregate synthetic data for the selected filters to Anthropic.

The workspace opens in chat. Pick a flight and seat, browse an issue and rate it, or play a five-round card game. The Components tab opens a searchable dictionary with live previews and upstream documentation. Choose **Build a conversion dashboard** to watch Claude invoke the dashboard tool and stream an answer. **Compare channels** runs a read-only query. **Add activation flow** edits the current board; the board survives a refresh in the same tab. Choose **Ask Claude** and try “Show the signup mix as a donut and traffic as a treemap.” Open the answer as a dashboard to change its date or channel. Choose **Components** to explore chart, agent, control and block previews. The theme toggle switches the entire workspace.

## Use the library

Import `library` and `AnalyticsFilterProvider` from `@openuidev/beui-analytics` and `@openuidev/beui-analytics/styles.css` through Tailwind CSS v4. The `/chat` export provides the chat components. Consumers need support for TypeScript and JSX source packages.

For an OpenUI Dashboards server, import `dashboardConfig` from `@openuidev/beui-analytics/dashboard` and pass it to `openui.defineDashboard({ ...dashboardConfig, model, tools })`. The export contains the CLI-generated beUI spec and its generation rules and examples. The client uses the same registered React `library`. The demo registers its signup data tool with the SDK and runs it through the dashboard interpreter locally. It stores the demo board in the browser tab. After changing component signatures, regenerate the server spec with `openui generate src/index.tsx --spec --out src/generated/dashboard.json` from this package.

Run `pnpm --filter @openuidev/beui-analytics typecheck` and `pnpm --filter @openuidev/beui-analytics build` to verify locally. Vite dev and preview both serve the server-side chat endpoint. For a static deployment, provide a separate backend.

The [spec](docs/specs/beui-analytics.md) describes the analytics views. Theme styles and gallery examples use the public [beUI source at 76c1804](https://github.com/starc007/ui-components/tree/76c18048d1cd390dfa06cf3d4ad8417c3b1ec734). The upstream [MIT notice](src/vendor/LICENSE) accompanies the source.

[Browse the component dictionary and use cases](docs/component-dictionary.md).

## Conversational blocks

Import `conversationLibrary` and `ConversationHost` from `@openuidev/beui-analytics/conversation` to render activity and preview nodes with OpenUI. The host receives typed choices and supplies the next validated state. Native React hosts can import `ExperienceBlock` from `/experiences` or the underlying controls from `/blocks`. See the [flow spec](docs/specs/conversation-blocks.md).

# beUI Analytics

A React component library for OpenUI and a working demo with an analytics dashboard, Claude chat, and 30 interactive beUI previews. The demo uses beUI Current in light and dark mode, with the upstream fonts, tokens, motion, and components.

## Run

Use Node 24 and pnpm at the fork root.

```sh
pnpm install
pnpm --filter @openuidev/beui-analytics dev
```

Supply `ANTHROPIC_API_KEY` to the server process to enable chat. In the Thesys workspace, use `scripts/keys.sh run openui-comp -- pnpm --dir <worktree> --filter @openuidev/beui-analytics dev`. The dashboard and gallery work without a provider. The server defaults to `claude-haiku-5-5`. Set `ANTHROPIC_MODEL` to use another Claude model available to your account. A conversation sends the question, up to five prior exchanges, and aggregate synthetic data for the selected filters to Anthropic.

The workspace opens on the dashboard. Choose **Ask Claude** and try “Show the signup mix as a donut and traffic as a treemap.” Open the answer as a dashboard to change its date or channel. Choose **Components** to explore chart, agent, control and block previews. The theme toggle switches the entire workspace.

## Use the library

Import `library` and `AnalyticsFilterProvider` from `@openuidev/beui-analytics` and `@openuidev/beui-analytics/styles.css` through Tailwind CSS v4. The `/chat` export provides the chat components. Consumers need support for TypeScript and JSX source packages.

Run `pnpm --filter @openuidev/beui-analytics typecheck` and `pnpm --filter @openuidev/beui-analytics build` to verify locally. Vite dev and preview both serve the server-side chat endpoint. For a static deployment, provide a separate backend.

The [spec](docs/specs/beui-analytics.md) describes the analytics views. Theme styles and gallery examples use the public [beUI source at 52b06c8](https://github.com/starc007/ui-components/tree/52b06c8f23fa4fd05abda286cfc0ddc9ff36836b). The upstream [MIT notice](src/vendor/LICENSE) accompanies the source.

# beUI analytics

A source-distributed React component library and local chat demo for OpenUI. Import `library` and `AnalyticsFilterProvider` from `@openuidev/beui-analytics`. The `/chat` entry exports the beUI chat components. Import `@openuidev/beui-analytics/styles.css` through Tailwind CSS v4. Consumers must support TypeScript and JSX source packages.

## Run the demo

Use Node 24 and pnpm from the repository root. The chat backend requires macOS with Apple Intelligence enabled and the Foundation Models SDK. The dashboard can be explored independently in the browser.

```sh
pnpm install
pnpm --filter @openuidev/beui-analytics model
pnpm --filter @openuidev/beui-analytics dev
```

Open the loopback URL printed by Vite. Ask “Where did signup conversion drop this month?” and then “Which acquisition channel drove that decline?” Choose **Open as dashboard** and change the filters. The demo data is synthetic. Explicit chart or dimension requests select the corresponding view. The model resolves ambiguous requests and writes the narrative. The host supplies its values and renders it through OpenUI.

## Verify locally

```sh
pnpm --filter @openuidev/beui-analytics typecheck
pnpm --filter @openuidev/beui-analytics build
```

The production build bundles the browser app into `dist/`. The Vite dev and preview servers both include the local chat endpoint. A static server can display the dashboard but needs a separate chat endpoint for conversation.

The [spec](docs/specs/beui-analytics.md) covers the seven OpenUI nodes and their data contracts. The vendored components and their transitive helpers come from the public [beUI registry](https://beui.dev). Internal imports are relative so consumers can use their own path aliases. The upstream [MIT notice](src/vendor/LICENSE) accompanies the source.

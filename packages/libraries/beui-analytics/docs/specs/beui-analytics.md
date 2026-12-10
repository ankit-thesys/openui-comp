# beUI analytics for OpenUI

## Current workspace contract

The local demo exposes two independent OpenUI libraries under `/chat-kit` and `/dashboard-kit`. Each has a root, Zod schemas, examples, a serialized spec, and a generated system prompt. The same chat library renders a general conversation and the Travel workspace. The dashboard library owns its layout, charts and data table.

The dashboard studio creates a Thesys development artifact with the server SDK. A follow-up edits its current ID. A scoped frontend token lets the live renderer stream its program, then the interpreter runs its data queries. The URL and saved list reopen the artifact after refresh. Conversation transcripts are local to the open page. The example data covers the 69 days ending December 8, 2026.

Travel resolves a place and optional forecast, shows its OpenStreetMap, and supports itinerary and stay comparisons. Availability and booking prices are outside the demo's data sources. The flight flow uses a labeled sample inventory.

### Acceptance walkthrough

1. Open Dashboard, request a signup funnel, and wait for counts from the interpreter.
2. Ask for a channel table. Verify that the URL retains the same artifact ID and the table appears after refresh.
3. Open Travel, locate Porto and check the forecast. Follow up with a stay comparison or try the seat picker.
4. Open Components to try an installed block and view its upstream reference.

## Original analytics prototype


## Experience

An analyst asks where signup conversion fell. The answer includes a headline rate, a comparison with the previous equal-length period, and a funnel from visit to activation. A follow-up about acquisition channels adds a bar chart and a sortable table. Opening the answer as a dashboard brings the views from those turns together. The reader can change the period or channel and see the numbers update together.

The reference app runs locally. It uses a deterministic synthetic dataset covering October 1 through December 8, 2026. The initial view covers December 1–8. Paid search has a lower signup rate in December so that both the drop and the comparison are inspectable. Data values come from the same aggregation for the chart, table, and model evidence.

## Public component contract

OpenUI Lang positional arguments follow the order below.

| Node | Arguments, in order | Behavior |
| --- | --- | --- |
| Dashboard | title, children | Root. Children can be any registered child below. A container query places panels side by side when space permits. |
| Metric | title, value, format, comparison?, trend? | Accepts a number or null. Formats are number and percent. Percent values are fractions. A null value shows the empty state. The sparkline takes ordered samples. |
| LineChart | title, categories, series, unit | Renders ordered periods. Each series has a name and values aligned with the categories. A null sample leaves a gap. |
| BarChart | title, categories, series, unit | Compares categories using the same series contract. The unit appears with the chart. |
| FunnelChart | title, stages, unit | Stages contain a unique label and a nonnegative count in journey order. Shows stage counts and overall conversion. |
| DonutChart | title, items | Shows signup share by channel. Items supply a label and value. |
| Treemap | title, items | Compares traffic totals using interactive tiles. |
| CompositionChart | title, periods, series, unit | Compares daily shares; values are nonnegative counts aligned with periods. Missing or zero-total periods appear as gaps. |
| SankeyChart | title, links | Shows channel-to-outcome flows. Each link has a source, target and count. |
| DataTable | title, columns, rows | Each row supplies text or numeric cells in column order. Column headers sort the underlying values. |
| FilterBar | no arguments | Renders the host's controlled date range and category selector. Completed range selections and category changes notify the host. |

The package exports the registered library and filter provider. The chat entry point exports the beUI workspace, composer, message rows, message scroller, bubbles, and streaming response. Hosts can use the component library with their own model provider.

## Data and interactions

The host owns the query, filters, and numeric results. The reference app aggregates local daily records by inclusive dates and category. The comparison uses the preceding period of equal duration. Opening a past answer restores its filter snapshot. A dashboard filter updates all visible views and supplies context for the next chat turn. Historical answers retain their original values.

The server includes the dashboard scope and up to five completed exchanges in the tool-selection request. Claude chooses a tool before receiving any observations. The query_signups tool reads the selected data and returns an OpenUI program for inline charts. The update_dashboard tool also prepares a named board with a replacement or additional set of views. Both return measured evidence to Claude in a tool_result. Claude then streams its answer as text deltas. The activity panel shows the actual tool name, filters, date range, and totals. A successful run applies the prepared dashboard. Canceled and failed runs keep the previous board. The board survives sidebar navigation and a refresh in the same tab. The host supplies the measured values to OpenUI. Stop aborts the upstream request. A provider failure exposes a retry action.

## Component gallery and theme

The sidebar opens the dashboard, chat, and a gallery with 206 working previews covering the upstream registry. The gallery uses upstream example data independently of the analytics filters. Dashboard and chat share the same filtered signup dataset. The theme follows the system by default and supports explicit light and dark selection. Source typography, colors, radii, component styles, and motion come from beUI Current.


## Visual and accessibility behavior

Public beUI source supplies the controls, chart interactions, table, and motion. Custom layout and empty states use the same semantic color tokens. Panels respond to available width, including narrow chat containers. The message scroller follows incoming content while the reader is at the live edge. Chart and control motion follows beUI's reduced-motion behavior.

## Demo acceptance

1. Choose Build a conversion dashboard from the dashboard prompt options. Inspect the tool call and its result, then view the updated board. Submit a signup conversion question with the beUI composer. Verify the Claude reply, metric, and three funnel stages.
2. Ask which channel drove the decline. Inspect the comparison bars and the underlying channel counts.
3. Open the dashboard. Confirm the rate is the same as in the answer.
4. Select Paid search and switch periods. The metric, funnel, bars, and table must agree.
5. Open the standalone dashboard at phone width. Inspect the daily trend and sort the detail table. The page must fit the viewport.

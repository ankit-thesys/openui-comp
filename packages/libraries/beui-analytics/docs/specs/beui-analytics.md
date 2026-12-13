# beUI analytics for OpenUI

## Current workspace contract

The local demo exposes two independent OpenUI libraries under `/chat-kit` and `/dashboard-kit`. Each has a root, Zod schemas, examples, a serialized spec, and a generated system prompt. The same chat library renders a general conversation and the Travel workspace. The dashboard library owns its layout, charts and data table.

The dashboard studio creates a Thesys development artifact with the server SDK. A follow-up edits its current ID. A scoped frontend token lets the live renderer stream its program, then the interpreter runs its data queries. The URL and saved list reopen the artifact after refresh. Conversation transcripts are local to the open page. The example data covers the 69 days ending December 8, 2026.

Travel resolves a place and optional forecast, shows its OpenStreetMap, and supports itinerary and stay comparisons. Availability and booking prices are outside the demo's data sources. The flight flow uses a labeled sample inventory.

### Acceptance walkthrough

1. Open Dashboard, enable **Use sample signup data**, request a signup funnel, and wait for counts from the interpreter.
2. Ask for a channel table. Verify that the URL retains the same artifact ID and the table appears after refresh.
3. Open Travel, locate Porto and check the forecast. Follow up with a stay comparison or try the seat picker.
4. Open Components to try an installed block and view its upstream reference.

## Optional analytics example

Enable **Use sample signup data** in Chat or Dashboard to explore synthetic daily counts from October 1 through December 8, 2026. Ask how conversion changed and which channels contributed. The question and measured values guide the answer. No channel or period has a scripted drop. With the sample disabled, supply your own numbers.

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

The server passes up to five completed exchanges and the latest selections to Claude. Read tools return evidence. Claude chooses whether to answer in prose or call `compose_reply` with an OpenUI program. The server evaluates and validates the program before sending it. The optional `query_signups` tool accepts dates and a channel. It returns observations, including a comparison with the preceding period of equal duration. Follow-ups inherit the last successful sample scope.

A request to save uses `save_data_dashboard`. The dashboard agent receives conversation history, evidence gathered during this turn and submitted values. A follow-up edit targets the attached artifact and preserves unrelated content. Stop aborts the upstream request. A provider failure exposes a retry action.

## Component gallery and theme

The sidebar opens the dashboard, chat, and a gallery with 206 working previews covering the upstream registry. The gallery uses upstream example data independently of the analytics filters. The sample dataset is opt-in on both surfaces. The theme follows the system by default and supports explicit light and dark selection. Source typography, colors, radii, component styles, and motion come from beUI Current.


## Visual and accessibility behavior

Public beUI source supplies the controls, chart interactions, table, and motion. Custom layout and empty states use the same semantic color tokens. Panels respond to available width, including narrow chat containers. The message scroller follows incoming content while the reader is at the live edge. Chart and control motion follows beUI's reduced-motion behavior.

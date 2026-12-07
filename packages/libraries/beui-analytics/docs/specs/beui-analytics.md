# beUI analytics for OpenUI

## Experience

An analyst asks where signup conversion fell. The answer includes a headline rate, a comparison with the previous equal-length period, and a funnel from visit to activation. A follow-up about acquisition channels adds a bar chart and a sortable table. Opening the answer as a dashboard brings the views from those turns together. The reader can change the period or channel and see the numbers update together.

The reference app runs locally. It uses a deterministic synthetic dataset covering October 1 through December 8, 2026. The initial view covers December 1–8. Paid search has a lower signup rate in December so that both the drop and the comparison are inspectable. Data values come from the same aggregation for the chart, table, and model evidence.

## Public component contract

OpenUI Lang positional arguments follow the order below.

| Node | Arguments, in order | Behavior |
| --- | --- | --- |
| Dashboard | title, children | Root. Children can be any of the six nodes below. A container query places panels side by side when space permits. |
| Metric | title, value, format, comparison?, trend? | Accepts a number or null. Formats are number and percent. Percent values are fractions. A null value shows the empty state. The sparkline takes ordered samples. |
| LineChart | title, categories, series, unit | Renders ordered periods. Each series has a name and values aligned with the categories. A null sample leaves a gap. |
| BarChart | title, categories, series, unit | Compares categories using the same series contract. The unit appears with the chart. |
| FunnelChart | title, stages, unit | Stages contain a unique label and a nonnegative count in journey order. Shows stage counts and overall conversion. |
| DataTable | title, columns, rows | Each row supplies text or numeric cells in column order. Column headers sort the underlying values. |
| FilterBar | no arguments | Renders the host's controlled date range and category selector. Completed range selections and category changes notify the host. |

The package exports the registered library and filter provider. The chat entry point exports the beUI workspace, composer, message rows, message scroller, bubbles, and streaming response. Hosts can use the component library with their own model provider.

## Data and interactions

The host owns the query, filters, and numeric results. The reference app aggregates local daily records by inclusive dates and category. The comparison uses the preceding period of equal duration. Opening a past answer restores its filter snapshot. A dashboard filter updates all visible views and supplies context for the next chat turn. Historical answers retain their original values.

Explicit requests for a chart or dimension select the matching view. For ambiguous requests, the demo sends recent conversation context to the on-device model to select a supported analytical view. A local inference then streams prose using computed evidence for that view. The host constructs the corresponding OpenUI Lang calls using the actual aggregate values. Unrelated requests receive a scope explanation. Stop cancels the network request and terminates the model process. Model failures expose a retry action.

## Visual and accessibility behavior

Public beUI source supplies the controls, chart interactions, table, and motion. Custom layout and empty states use the same semantic color tokens. Panels respond to available width, including narrow chat containers. The message scroller follows incoming content while the reader is at the live edge. Chart and control motion follows beUI's reduced-motion behavior.

## Demo acceptance

1. Submit a signup conversion question with the beUI composer. Verify the locally generated reply, metric, and three funnel stages.
2. Ask which channel drove the decline. Inspect the comparison bars and the underlying channel counts.
3. Open the dashboard. Confirm the rate is the same as in the answer.
4. Select Paid search and switch periods. The metric, funnel, bars, and table must agree.
5. Open the standalone dashboard at phone width. Inspect the daily trend and sort the detail table. The page must fit the viewport.

import { z } from "zod/v4";
import type { ToolName } from "./agent-events";
import { bookSearch, searchBooks } from "./reading-api";
import { imageSearchInput, searchThesys, webSearchInput } from "./thesys-search";
import { budgetInput, clockInput, localTime, lookupTrip, tripBudget, tripLookup } from "./travel";

const lookupNames = [
  "search_web",
  "search_images",
  "search_books",
  "lookup_destination",
  "local_time",
  "trip_budget",
] as const satisfies readonly ToolName[];
type LookupName = (typeof lookupNames)[number];
export function isLookup(name: ToolName): name is LookupName {
  return lookupNames.some((tool) => tool === name);
}

export const readNames = new Set<ToolName>([
  ...lookupNames,
  "list_dashboards",
  "find_components",
  "query_signups",
]);

// Only the summary crosses the UI event stream. The model gets the evidence.
export async function readTool(
  name: LookupName,
  input: unknown,
  signal: AbortSignal,
): Promise<{ summary: string; data: unknown; failed?: true }> {
  try {
    switch (name) {
      case "search_web":
      case "search_images": {
        const web = name === "search_web";
        const args = (web ? webSearchInput : imageSearchInput).parse(input);
        const query =
          "alternateQuery" in args && args.alternateQuery
            ? args.query + " / " + args.alternateQuery
            : args.query;
        const results = await searchThesys(web ? "web" : "images", args, signal);
        return {
          summary:
            results.length +
            (web ? " web results" : " images") +
            " for “" +
            query.slice(0, 120) +
            "”",
          data: {
            query,
            results,
            ...(!web && results.length
              ? { openuiReference: "searchPhotos", resultCount: results.length }
              : {}),
          },
        };
      }
      case "search_books": {
        const args = bookSearch.parse(input);
        const books = await searchBooks(args);
        return {
          summary: books.length + " works found in Project Gutenberg",
          data: { query: args.query, books },
        };
      }
      case "lookup_destination": {
        const args = tripLookup.parse(input);
        const data = await lookupTrip(args, signal);
        const city = data.places[0];
        const weather = args.weather
          ? data.days.length
            ? " · " + data.days.length + " forecast days"
            : " · forecast unavailable"
          : "";
        return { summary: city ? "Located " + city.name + weather : "No location matched", data };
      }
      case "local_time": {
        const data = localTime(clockInput.parse(input).timeZone);
        return { summary: data.timeZone + " · " + data.time, data };
      }
      case "trip_budget": {
        const data = tripBudget(budgetInput.parse(input));
        return { summary: "Calculated limits for " + data.nights + " nights", data };
      }
    }
  } catch (error) {
    if (signal.aborted) throw error;
    const message =
      error instanceof z.ZodError
        ? "Invalid tool arguments or unexpected response."
        : error instanceof Error && error.message.startsWith("Thesys ")
          ? error.message
          : name === "local_time"
            ? "Unknown time zone."
            : name === "search_books"
              ? "Catalog unavailable."
              : name === "lookup_destination"
                ? "Location service unavailable."
                : "Search unavailable.";
    return { summary: message, failed: true, data: { error: message } };
  }
}

import { z } from "zod/v4";
export const tripLookup = z.object({
  place: z.string().trim().min(2).max(100).describe("City or town. Add a country code when known."),
  countryCode: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional()
    .describe("Two-letter country code to disambiguate, for example IN."),
  weather: z
    .boolean()
    .describe("Include the next three local daily highs and lows when weather affects the plan."),
});
async function read(url: URL, signal: AbortSignal) {
  const res = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]) });
  if (!res.ok) throw Error("Location service returned HTTP " + res.status);
  return res.json();
}
export async function lookupTrip(args: z.infer<typeof tripLookup>, signal: AbortSignal) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({
    name: args.place,
    count: "3",
    language: "en",
    ...(args.countryCode ? { countryCode: args.countryCode } : {}),
  }).toString();
  const data = z
    .object({
      results: z
        .array(
          z.object({
            name: z.string(),
            admin1: z.string().optional(),
            country: z.string().optional(),
            latitude: z.number(),
            longitude: z.number(),
          }),
        )
        .optional(),
    })
    .parse(await read(url, signal));
  const places = (data.results ?? []).map((r) => ({
    ...r,
    region: [r.admin1, r.country].filter(Boolean).join(", "),
  }));
  const place = places[0];
  if (!place || !args.weather) return { places, days: [] };
  const forecast = new URL("https://api.open-meteo.com/v1/forecast");
  forecast.search = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    daily: "temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "3",
  }).toString();
  try {
    const { daily } = z
      .object({
        daily: z.object({
          time: z.array(z.string()),
          temperature_2m_min: z.array(z.number().nullable()),
          temperature_2m_max: z.array(z.number().nullable()),
        }),
      })
      .parse(await read(forecast, signal));
    return {
      places,
      days: daily.time.map((date, i) => ({
        date,
        low: daily.temperature_2m_min[i],
        high: daily.temperature_2m_max[i],
      })),
    };
  } catch (error) {
    if (signal.aborted) throw error;
    return { places, days: [], weatherError: "Forecast unavailable" };
  }
}

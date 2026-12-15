import { z } from "zod/v4";
export const tripLookup = z.object({
  place: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .describe("City or town name only. Use countryCode separately when known."),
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
            timezone: z.string().optional(),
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

export const clockInput = z.object({
  timeZone: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .describe("IANA zone from a place lookup or the user, such as Asia/Kolkata."),
});
export function localTime(timeZone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "longOffset",
  }).formatToParts(now);
  const fields = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return {
    timeZone,
    date: [fields.year, fields.month, fields.day].join("-"),
    time: fields.hour + ":" + fields.minute,
    offset: fields.timeZoneName,
  };
}

export const budgetInput = z.object({
  total: z.number().nonnegative().max(1e10).describe("Total trip budget for the group."),
  nights: z.number().int().positive().max(3650),
  travelers: z.number().int().positive().max(1000).default(1),
  fixedCosts: z
    .number()
    .nonnegative()
    .max(1e10)
    .default(0)
    .describe("Known costs for the whole group. Include only amounts the person supplied."),
  currency: z
    .string()
    .trim()
    .min(1)
    .max(20)
    .optional()
    .describe("Only when explicitly provided. Never infer currency from location."),
});
export function tripBudget({
  total,
  nights,
  travelers,
  fixedCosts,
  currency,
}: z.output<typeof budgetInput>) {
  const remaining = Math.round(total * 100) - Math.round(fixedCosts * 100);
  const available = Math.max(remaining, 0);
  return {
    total,
    nights,
    travelers,
    fixedCosts,
    currency: currency ?? null,
    remaining: remaining / 100,
    perNight: Math.floor(available / nights) / 100,
    perPersonPerNight: Math.floor(available / (nights * travelers)) / 100,
  };
}

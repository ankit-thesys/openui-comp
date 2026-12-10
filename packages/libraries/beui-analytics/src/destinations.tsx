import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { Card, CardContent, CardHeader, CardTitle } from "./vendor/components/motion/card";

export const destination = z.object({
  name: z.string().describe("Place name returned by the location lookup."),
  region: z
    .string()
    .describe("State or region and country, to distinguish places with the same name."),
  latitude: z
    .number()
    .min(-90)
    .max(90)
    .describe("Latitude in decimal degrees from the selected geocoding result."),
  longitude: z
    .number()
    .min(-180)
    .max(180)
    .describe("Longitude in decimal degrees from that same result."),
});
export const Destination = defineComponent({
  name: "Destination",
  description:
    "A located place with an interactive OpenStreetMap and a larger map link. Use after resolving an actual place.",
  props: destination,
  component: ({ props: p }) => {
    if (!Number.isFinite(p.latitude) || !Number.isFinite(p.longitude)) return null;
    const lat = p.latitude,
      lon = p.longitude;
    const search = new URLSearchParams({
      bbox: [
        Math.max(-180, lon - 0.05),
        Math.max(-90, lat - 0.03),
        Math.min(180, lon + 0.05),
        Math.min(90, lat + 0.03),
      ].join(","),
      layer: "mapnik",
      marker: [lat, lon].join(","),
    });
    return (
      <Card>
        <CardHeader>
          <CardTitle>{p.name}</CardTitle>
          <p>{p.region}</p>
        </CardHeader>
        <CardContent>
          <iframe
            className="w-full rounded-lg border border-border"
            height="210"
            loading="lazy"
            title={"Map of " + p.name}
            src={"https://www.openstreetmap.org/export/embed.html?" + search}
          />
          <a
            href={
              "https://www.openstreetmap.org/?mlat=" +
              lat +
              "&mlon=" +
              lon +
              "#map=14/" +
              lat +
              "/" +
              lon
            }
            target="_blank"
            rel="noreferrer"
            className="text-xs underline"
          >
            View larger map · © OpenStreetMap contributors
          </a>
        </CardContent>
      </Card>
    );
  },
});
export const Forecast = defineComponent({
  name: "Forecast",
  description:
    "Daily temperature range for a destination. Show only forecast dates and measurements supplied by the weather tool.",
  props: z.object({
    place: z.string().describe("Resolved city name."),
    days: z
      .array(
        z.object({
          date: z.string().describe("ISO local forecast date."),
          low: z.number().nullable().describe("Daily minimum in Celsius, null if missing."),
          high: z.number().nullable().describe("Daily maximum in Celsius, null if missing."),
        }),
      )
      .describe("Days in chronological order."),
  }),
  component: ({ props: p }) => (
    <Card>
      <CardHeader>
        <CardTitle>{p.place} forecast</CardTitle>
      </CardHeader>
      <CardContent>
        {p.days?.map((d) => (
          <div key={d.date} className="flex justify-between border-b border-border py-2">
            <span>{d.date}</span>
            <span>
              {d.low ?? "—"}° / {d.high ?? "—"}°C
            </span>
          </div>
        ))}
        <a
          className="text-xs underline"
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
        >
          Weather data by Open-Meteo
        </a>
      </CardContent>
    </Card>
  ),
});

export const StayComparison = defineComponent({
  name: "StayComparison",
  description:
    "Compare neighborhoods or accommodation styles against the traveler's priorities. Use for deciding where to stay before booking.",
  props: z.object({
    city: z.string().describe("Destination city for all options."),
    options: z
      .array(
        z.object({
          name: z.string().describe("Neighborhood or accommodation style."),
          bestFor: z.string().describe("Traveler preference that fits this option."),
          tradeoff: z.string().describe("Practical compromise such as distance, noise or access."),
        }),
      )
      .describe(
        "Two or three distinct choices. Include live prices only if verified by a separate host tool.",
      ),
  }),
  component: ({ props: p }) => (
    <Card>
      <CardHeader>
        <CardTitle>Where to stay in {p.city}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {p.options?.map((option, i) => (
          <div key={i} className="border-t border-border pt-3">
            <h4 className="font-semibold">{option.name}</h4>
            <p>{option.bestFor}</p>
            <p className="text-sm text-muted-foreground">{option.tradeoff}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  ),
});

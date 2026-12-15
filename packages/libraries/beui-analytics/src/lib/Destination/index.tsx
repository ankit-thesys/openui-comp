"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Card, CardContent, CardHeader, CardTitle } from "../../vendor/components/motion/card";
import { DestinationSchema } from "./schema";
export const Destination = defineComponent({
  name: "Destination",
  description:
    "A located place with an interactive OpenStreetMap and a larger map link. Use after resolving an actual place.",
  props: DestinationSchema,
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
          <CardTitle>
            <InlineMarkdownRenderer content={p.name} />
          </CardTitle>
          <p>
            <InlineMarkdownRenderer content={p.region} />
          </p>
        </CardHeader>
        <CardContent>
          <iframe
            className="w-full rounded-lg border border-border"
            height="210"
            loading="lazy"
            title={"Map of " + markdownText(p.name)}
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
export * from "./schema";

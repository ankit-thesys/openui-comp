"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Card, CardContent, CardHeader, CardTitle } from "../../vendor/components/motion/card";
import { ForecastSchema } from "./schema";
export const Forecast = defineComponent({
  name: "Forecast",
  description:
    "Daily temperature range for a destination. Show only forecast dates and measurements supplied by the weather tool.",
  props: ForecastSchema,
  component: ({ props: p }) => (
    <Card>
      <CardHeader>
        <CardTitle>
          <InlineMarkdownRenderer content={p.place} /> forecast
        </CardTitle>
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
export * from "./schema";

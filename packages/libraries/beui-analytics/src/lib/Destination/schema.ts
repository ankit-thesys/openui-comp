import { z } from "zod/v4";

export const DestinationSchema = z.object({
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
export type DestinationProps = z.infer<typeof DestinationSchema>;

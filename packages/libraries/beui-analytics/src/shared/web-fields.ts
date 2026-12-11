import { z } from "zod/v4";
export const webUrl = z
  .url({ protocol: /^https?$/ })
  .max(4096)
  .describe("HTTP or HTTPS URL from the user or a returned source.");
export const heading = z
  .string()
  .trim()
  .min(1)
  .max(240)
  .describe("Short visible heading for this block.");

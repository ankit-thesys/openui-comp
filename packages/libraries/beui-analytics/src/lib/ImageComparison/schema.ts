import { z } from "zod/v4";
import { heading, webUrl } from "../../shared/web-fields";

export const ImageComparisonSchema = z.object({
  title: heading,
  before: webUrl.describe("Original image URL."),
  after: webUrl.describe("Revised image URL."),
  beforeLabel: z.string().min(1).describe("Description of the original image."),
  afterLabel: z.string().min(1).describe("Description of the revised image."),
});
export type ImageComparisonProps = z.infer<typeof ImageComparisonSchema>;

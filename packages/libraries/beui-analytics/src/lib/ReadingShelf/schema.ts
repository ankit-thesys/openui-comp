import { z } from "zod/v4";
import { shelfSchema } from "../../reading-schema";
export const ReadingShelfSchema = shelfSchema;
export type ReadingShelfProps = z.infer<typeof ReadingShelfSchema>;

import { z } from "zod/v4";
import { heading, webUrl } from "../../shared/web-fields";

export const LinkCardSchema = z.object({ title: heading, url: webUrl });
export type LinkCardProps = z.infer<typeof LinkCardSchema>;

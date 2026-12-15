import { createContext } from "react";
import type { InlineMarkdownTypography } from "./InlineMarkdownRenderer";

/** Optional card-level emphasis override. */
export const InlineTypographyContext = createContext<InlineMarkdownTypography | undefined>(
  undefined,
);

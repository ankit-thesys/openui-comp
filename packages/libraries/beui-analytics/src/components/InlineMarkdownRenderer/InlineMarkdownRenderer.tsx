"use client";

// Adapted from react-components/InlineMarkdownRenderer. Restrict the output
// to phrasing elements even when a model supplies a heading, list or table.
import { memo, useContext } from "react";
import type { Options } from "react-markdown";
import { MarkDownRenderer } from "../MarkDownRenderer";
import { InlineTypographyContext } from "./InlineTypography";
import { hasMarkdown } from "./markdownText";

const options: Options = {
  allowedElements: ["a", "img", "strong", "em", "del", "code", "br"],
  unwrapDisallowed: true,
};
const noLinks: Options = {
  ...options,
  allowedElements: options.allowedElements?.filter((tag) => tag !== "a"),
};

export type InlineMarkdownTypography = "inherit";

export interface InlineMarkdownRendererProps {
  content: string;
  /**
   * `"inherit"` gives bold and italic text the surrounding text's typography, at medium weight, and
   * sets inline code at the small code size. Use it in compact fields or
   * omit it for the markdown renderer's own emphasis.
   */
  typography?: InlineMarkdownTypography;
  className?: string;
  /** Disable anchors inside buttons and other interactive parents. */
  links?: boolean;
}

/**
 * Lightweight markdown renderer for inline text (bold, italic, links, code).
 * Block-level elements (paragraphs, headings, lists) are flattened so the
 * output stays inline.
 */
export const InlineMarkdownRenderer = memo(
  ({
    content,
    typography: ownTypography,
    className,
    links = true,
  }: InlineMarkdownRendererProps) => {
    // A card supplies the typography the caller leaves out.
    const cardTypography = useContext(InlineTypographyContext);
    const typography = ownTypography ?? cardTypography;
    if (typeof content !== "string" || !content) return null;
    // Plain labels, IDs and numbers should not start a Markdown list or heading.
    if (!hasMarkdown(content)) return <span className={className}>{content}</span>;
    return (
      <MarkDownRenderer
        inline
        className={className}
        typography={typography}
        textMarkdown={content}
        options={links ? options : noLinks}
      />
    );
  },
);
InlineMarkdownRenderer.displayName = "InlineMarkdownRenderer";

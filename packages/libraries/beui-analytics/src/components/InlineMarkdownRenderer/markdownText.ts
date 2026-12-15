import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

const parser = unified().use(remarkParse).use(remarkGfm, { singleTilde: false });

export function hasMarkdown(text: string) {
  return /[*_~`\[<>\n]|https?:\/\//.test(text);
}

/** Plain projection for string-only surfaces such as aria labels, ticks and search.
 * Keep the original string for IDs, form values, actions and data lookups. */
export function markdownText(text: string): string {
  if (typeof text !== "string") return "";
  if (!hasMarkdown(text)) return text;
  return parser
    .parse(text)
    .children.map((node) => toString(node))
    .join(" ");
}

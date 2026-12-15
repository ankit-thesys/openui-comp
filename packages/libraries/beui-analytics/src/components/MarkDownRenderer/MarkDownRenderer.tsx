"use client";

import clsx from "clsx";
import {
  createContext,
  memo,
  useContext,
  useMemo,
  type ComponentProps,
  type ElementType,
} from "react";
import ReactMarkdown, { Components, type Options } from "react-markdown";
// Ported from react-components. Keep the renderer API and use beUI's own
// code block, typography and surface tokens instead of requiring another theme.
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { CodeSnippetSchema } from "../../lib/CodeSnippet/schema";
import { CodeBlock } from "../../vendor/components/agents/code-block";

const plugins: Options["remarkPlugins"] = [remarkBreaks, [remarkGfm, { singleTilde: false }]];

// Links and inline code inside a blockquote carry `data-quoted`, so they inherit the quote's look.
const QuoteContext = createContext(false);

/** A blockquote renderer, the default or a caller's override, that marks what it holds quoted. */
const quoting = (Blockquote: ElementType): Components["blockquote"] =>
  function QuotedBlockquote(props) {
    return (
      <QuoteContext.Provider value={true}>
        <Blockquote {...props} />
      </QuoteContext.Provider>
    );
  };

const MarkdownBlockquote = quoting(
  ({
    node: _node,
    ...props
  }: ComponentProps<"blockquote"> & {
    node?: unknown;
  }) => <blockquote {...props} />,
);

const QuotableLink: Components["a"] = ({ node: _node, href, children, ...props }) => {
  const quoted = useContext(QuoteContext);
  // React Markdown filters unsafe URLs to the empty string.
  if (!href) return <>{children}</>;
  return (
    <a
      {...props}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-quoted={quoted || undefined}
    >
      {children}
    </a>
  );
};

const QuotableCode: Components["code"] = ({ node: _node, ...props }) => (
  <code {...props} data-quoted={useContext(QuoteContext) || undefined} />
);

const components: Components = {
  a: QuotableLink,
  code: QuotableCode,
  // Use the pre node to distinguish fences from inline code, including
  // unlabelled one-line fences. Preserve significant leading whitespace.
  pre({ node, children }) {
    const code = node?.children[0];
    if (code?.type !== "element" || code.tagName !== "code") return <pre>{children}</pre>;
    const raw = code.children
      .map((c) => (c.type === "text" ? c.value : ""))
      .join("")
      .replace(/\n$/, "");
    const label = /language-([^\s]+)/.exec(String(code.properties.className ?? ""))?.[1];
    const language = CodeSnippetSchema.shape.language.safeParse(
      label === "ts" ? "typescript" : label,
    );
    return (
      <CodeBlock
        code={raw}
        language={language.success ? language.data : "text"}
        filename={label}
        showLineNumbers={false}
      />
    );
  },
  table: ({ node: _node, ...props }) => (
    <div className="ba-md-table" tabIndex={0}>
      <table {...props} />
    </div>
  ),
  // Rich images have dedicated blocks. Markdown prose never fetches arbitrary remote pixels.
  img: ({ alt }) => <>{alt}</>,
};

export interface MarkDownRendererProps {
  variant?: "clear" | "card" | "sunk";
  /**
   * `"inherit"` gives bold and italic text the surrounding text's typography, at medium weight, and
   * sets inline code at the small code size, for markdown inside other text. InlineMarkdownRenderer
   * passes it on; omit it for the renderer's own typography.
   */
  typography?: "inherit";
  /** `"spaced"` puts 8px between a paragraph and the list that follows it. Omit it for none. */
  listLeadIn?: "spaced";
  textMarkdown: string;
  /** Render phrasing content only inside an existing sentence or label. */
  inline?: boolean;
  options?: Options;
  className?: string;
}

export const MarkDownRenderer = memo((props: MarkDownRendererProps) => {
  const { variant = "clear", typography, listLeadIn } = props;
  const Root = props.inline ? "span" : "div";
  // A caller's own blockquote still marks the links and code inside it quoted.
  const customBlockquote = props.options?.components?.blockquote;
  const blockquote = useMemo(
    () => (customBlockquote ? quoting(customBlockquote) : MarkdownBlockquote),
    [customBlockquote],
  );
  const markdownProps = {
    remarkPlugins: plugins,
    ...props.options,
    components: { ...components, ...props.options?.components, blockquote },
  };

  if (typeof props.textMarkdown !== "string" || !props.textMarkdown) return null;
  return (
    <Root
      className={clsx("ba-md", props.inline ? "ba-md-inline" : "ba-md-block", props.className)}
      data-variant={variant}
      data-typography={typography}
      data-list-lead-in={listLeadIn}
    >
      <ReactMarkdown {...markdownProps}>{props.textMarkdown}</ReactMarkdown>
    </Root>
  );
});
MarkDownRenderer.displayName = "MarkDownRenderer";

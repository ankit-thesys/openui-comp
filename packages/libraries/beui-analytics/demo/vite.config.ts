import { defineConfig, type Plugin } from "vite";
import tailwind from "@tailwindcss/vite";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod/v4";
import { channels, report } from "./data";

const root = fileURLToPath(new URL(".", import.meta.url));
const date = z.iso.date();
const input = z.object({
  history: z
    .array(
      z.object({
        question: z.string().max(1200),
        answer: z.string().max(2500),
      }),
    )
    .max(5),
  question: z.string().trim().min(1).max(1200),
  filters: z.object({
    range: z.object({ from: date, to: date }).refine((r) => r.from <= r.to),
    category: z.enum(["All channels", ...channels]),
  }),
});
async function handle(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "POST") {
    res.writeHead(405).end();
    return;
  }
  // The demo accepts same-origin browser requests and runs the model locally.
  if (
    req.headers.origin &&
    req.headers.origin !== "http://" + req.headers.host
  ) {
    res.writeHead(403).end();
    return;
  }
  try {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 24000) {
        res.writeHead(413).end();
        return;
      }
    }
    const parsed = input.safeParse(JSON.parse(body));
    if (!parsed.success) {
      res.writeHead(400).end("Invalid chat request");
      return;
    }
    const { filters, history, question } = parsed.data;
    const child = spawn(root + ".model", [], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    res.writeHead(200, {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store",
    });
    const error = (message: string) => {
      if (!res.destroyed && !res.writableEnded)
        res.end(JSON.stringify({ error: message }) + "\n");
    };
    child.on("error", () =>
      error("Build the on-device model helper with pnpm model, then retry."),
    );
    child.stdin.on("error", () => {});
    let diagnostic = "";
    child.stderr.on("data", (b) => {
      diagnostic = (diagnostic + b).slice(-500);
    });
    createInterface({ input: child.stdout }).on("line", (line) => {
      if (!res.destroyed) res.write(line + "\n");
    });
    const limit = setTimeout(() => child.kill(), 90000);
    res.on("close", () => child.kill());
    child.on("close", (code) => {
      clearTimeout(limit);
      if (code === 0) res.end();
      else error(diagnostic.trim() || "The local model stopped. Please retry.");
    });
    child.stdin.end(
      JSON.stringify({ evidence: report(filters).evidence, history, question }),
    );
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
}
function chatApi(): Plugin {
  return {
    name: "local-analytics-chat",
    configureServer(server) {
      server.middlewares.use("/api/chat", handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use("/api/chat", handle);
    },
  };
}
export default defineConfig({
  root,
  plugins: [tailwind(), chatApi()],
  server: { host: "127.0.0.1" },
  preview: { host: "127.0.0.1" },
  build: { outDir: "../dist", emptyOutDir: true },
  esbuild: { jsx: "automatic" },
});

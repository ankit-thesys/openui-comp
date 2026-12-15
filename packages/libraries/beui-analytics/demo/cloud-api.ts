import { OpenUIApiError, ToolExecutionError } from "@openuidev/server";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod/v4";
import { cloud, dashboards, owner, suppliedDashboards } from "./dashboard";
const change = z.object({
  useSampleSignups: z.boolean().default(false),
  prompt: z.string().trim().min(1).max(3500),
  id: z.string().min(1).max(160).optional(),
  title: z.string().min(1).max(120).optional(),
});
const query = z.object({
  name: z.string().min(1),
  arguments: z.record(z.string(), z.unknown()).optional(),
  id: z.string().optional(),
  version: z.string().optional(),
});
export async function artifactApi(req: IncomingMessage, res: ServerResponse) {
  const reply = (status: number, value: unknown) => {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify(value));
  };
  if (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)
    return reply(403, { error: "Same-origin requests only." });
  if (!process.env.THESYS_API_KEY_DEV)
    return reply(503, { error: "The local backend needs the Thesys development key." });
  const controller = new AbortController();
  res.on("close", () => controller.abort());
  const options = { signal: controller.signal };
  try {
    const path = req.url?.split("?")[0];
    if (path === "/saved" && req.method === "GET") {
      const list = await cloud.artifacts.list({
        ...owner,
        kind: "dashboard",
        limit: 100,
        ...options,
      });
      return reply(
        200,
        list.data.map(({ id, name }) => ({ id, name })),
      );
    }
    if (req.method !== "POST") return reply(405, { error: "POST required." });
    if (path === "/token") return reply(200, await cloud.createFrontendToken(owner, options));
    if (req.headers["content-type"]?.split(";")[0] !== "application/json")
      return reply(415, { error: "JSON required." });
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 64000) return reply(413, { error: "Request too large." });
    }
    const data = JSON.parse(body);
    if (path === "/interpreter")
      return reply(200, {
        result: await dashboards.interpreter.execute(query.parse(data), owner, options),
      });
    if (path !== "/change") return reply(404, { error: "Unknown route." });
    const { id, title, prompt, useSampleSignups } = change.parse(data);
    const studio = useSampleSignups ? dashboards : suppliedDashboards;
    const response = id
      ? await studio.edit({ id, prompt }, owner, options)
      : await studio.create({ title: title ?? prompt.slice(0, 64), prompt }, owner, options);
    return reply(200, { response });
  } catch (error) {
    if (res.destroyed) return;
    if (error instanceof OpenUIApiError || error instanceof ToolExecutionError)
      return reply(error.status ?? 502, { error: { message: error.message, code: error.code } });
    if (error instanceof z.ZodError || error instanceof SyntaxError)
      return reply(400, { error: "Invalid request." });
    return reply(502, { error: "Could not reach Thesys Cloud development." });
  }
}

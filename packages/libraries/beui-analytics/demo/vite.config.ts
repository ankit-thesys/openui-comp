import tailwind from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { chatApi } from "./chat-api";
import { artifactApi } from "./cloud-api";
import { readingApi } from "./reading-api";
const root = fileURLToPath(new URL(".", import.meta.url));
const api: Plugin = {
  name: "anthropic-chat",
  configureServer(s) {
    s.middlewares.use("/api/chat", chatApi);
    s.middlewares.use("/api/books", readingApi);
    s.middlewares.use("/api/artifacts", artifactApi);
  },
  configurePreviewServer(s) {
    s.middlewares.use("/api/chat", chatApi);
    s.middlewares.use("/api/books", readingApi);
    s.middlewares.use("/api/artifacts", artifactApi);
  },
};
export default defineConfig({
  root,
  plugins: [tailwind(), api],
  server: {
    host: "127.0.0.1",
    proxy: { "/v1/artifacts/": { target: "https://api.dev.thesys.dev", changeOrigin: true } },
  },
  preview: { host: "127.0.0.1" },
  build: { outDir: "../dist", emptyOutDir: true },
  esbuild: { jsx: "automatic" },
});

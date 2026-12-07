import tailwind from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { chatApi } from "./chat-api";
const root = fileURLToPath(new URL(".", import.meta.url));
const api: Plugin = {
  name: "anthropic-chat",
  configureServer(s) {
    s.middlewares.use("/api/chat", chatApi);
  },
  configurePreviewServer(s) {
    s.middlewares.use("/api/chat", chatApi);
  },
};
export default defineConfig({
  root,
  plugins: [tailwind(), api],
  server: { host: "127.0.0.1" },
  preview: { host: "127.0.0.1" },
  build: { outDir: "../dist", emptyOutDir: true },
  esbuild: { jsx: "automatic" },
});

import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const appBase = "/landingpage/";
const appBaseWithoutSlash = appBase.slice(0, -1);

const normalizeDevBaseUrl: Plugin = {
  name: "normalize-dev-base-url",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (!request.url) return next();
      const requestUrl = new URL(request.url, "http://localhost");
      if (requestUrl.pathname !== appBaseWithoutSlash) return next();

      response.writeHead(308, { Location: `${appBase}${requestUrl.search}` });
      response.end();
    });
  },
};

// https://vite.dev/config/
export default defineConfig({
  base: appBase,
  plugins: [
    normalizeDevBaseUrl,
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});

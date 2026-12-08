import {defineConfig} from "astro/config";
export default defineConfig({
  site: "https://lelivrerouge.example",
  trailingSlash: "ignore",
  build: {format: "directory", inlineStylesheets: "auto"},
  prefetch: {prefetchAll: true, defaultStrategy: "hover"},
});

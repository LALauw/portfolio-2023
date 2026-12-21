import { defineConfig } from "astro/config";
import codeTheme from "./src/lib/code-theme.mjs";

export default defineConfig({
  site: "https://www.lalauw.com",
  output: "static",
  markdown: {
    shikiConfig: { theme: codeTheme }
  },
  build: {
    format: "directory"
  }
});

import { defineConfig } from "tsup";

// Bundle the API (including the workspace `@catalogue/shared` source) into one ESM file.
export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "node22",
  platform: "node",
  clean: true,
  noExternal: ["@catalogue/shared"],
});

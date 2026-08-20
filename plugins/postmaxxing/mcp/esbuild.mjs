import { build } from "esbuild";

await build({
  entryPoints: ["src/server.mjs"],
  outfile: "server.bundle.mjs",
  bundle: true,
  format: "esm",
  platform: "node",
  target: "node20",
  sourcemap: false,
  minify: true,
  banner: {
    js: "#!/usr/bin/env node",
  },
});

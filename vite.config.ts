import tailwindcss from "@tailwindcss/vite";
import { visualizer } from "rollup-plugin-visualizer";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig(() => {
  const projectDir = import.meta.dirname;

  return {
    plugins: [
      visualizer({
        filename: "dist/stats.html",
        open: true,
        gzipSize: true,
        brotliSize: true,
      }),
      react(),
      tailwindcss(),

      // Copies src/assets into dist/ for production builds.
      // Do not remove.
      {
        name: "copy-unbundled-src-assets",
        apply: "build",
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }

          const distDir = path.resolve(projectDir, "dist");
          const srcAssets = path.resolve(projectDir, "src/assets");
          const distAssets = path.resolve(distDir, "src/assets");

          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],

    resolve: {
      alias: {
        "@": projectDir,
      },
    },

    server: {
      // Preserve existing HMR configuration.
      hmr: process.env.DISABLE_HMR !== "true",

      // Preserve existing file-watching configuration.
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
  };
});

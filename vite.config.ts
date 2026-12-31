import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  if (mode === "lib") {
    return {
      // The classic JSX transform only needs `react`, so one build works with React 18 and 19.
      // The automatic one would bundle or require a jsx-runtime tied to a single version.
      esbuild: { jsx: "transform", jsxInject: 'import React from "react"' },
      publicDir: false,
      build: {
        lib: {
          entry: resolve(__dirname, "src/lib.ts"),
          name: "RoseSelect",
          fileName: (format) =>
            format === "cjs" ? "index.cjs" : `index.${format}.js`,
          formats: ["es", "cjs", "umd"],
        },
        rollupOptions: {
          external: ["react", "react-dom"],
          output: {
            banner: '"use client";',
            globals: {
              react: "React",
              "react-dom": "ReactDOM",
            },
            // Ensure CSS is included
            assetFileNames: (assetInfo) => {
              if (assetInfo.name === "style.css") {
                return "roseselect.css";
              }
              return assetInfo.name!;
            },
          },
        },
        sourcemap: true,
        emptyOutDir: true,
        cssCodeSplit: false, // Bundle all CSS into a single file
      },
    };
  }

  return {
    plugins: [react(), tailwindcss()],
  };
});

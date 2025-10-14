import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  if (mode === "lib") {
    return {
      plugins: [react()], // Remove tailwindcss plugin for lib build
      build: {
        lib: {
          entry: resolve(__dirname, "src/index.ts"),
          name: "RoseSelect",
          fileName: (format) => `index.${format}.js`,
          formats: ["es", "umd"],
        },
        rollupOptions: {
          external: ["react", "react-dom"],
          output: {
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

import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

const appRoot = fileURLToPath(new URL("./zelda_tp", import.meta.url));

export default defineConfig({
  root: appRoot,
  base: "./",
  plugins: [tailwindcss()],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        index: "index.html",
        jeu: "jeu.html",
        contact: "contact.html",
      },
    },
  },
});

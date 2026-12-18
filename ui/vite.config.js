import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

// One JavaScript file and one stylesheet, placed inside the Koha plugin
// folder so they ship in the .kpz; page.tt inlines them.
// Koha inlines both files into the page with Template Toolkit's INSERT, which
// copies bytes without decoding them, so the output must be pure ASCII.
const asciiOnly = {
  name: "ascii-only",
  generateBundle(_, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type === "chunk") {
        file.code = file.code.replace(/[^\x00-\x7f]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
      }
    }
  },
  // The CSS minifier turns escapes back into characters, so fix the file
  // after it is written.
  writeBundle(options, bundle) {
    for (const name of Object.keys(bundle).filter((n) => n.endsWith(".css"))) {
      const file = path.join(options.dir, name);
      const css = readFileSync(file, "utf8").replace(/[^\x00-\x7f]/gu, (c) => "\\" + c.codePointAt(0).toString(16) + " ");
      writeFileSync(file, css);
    }
  },
};

export default defineConfig({
  plugins: [svelte(), asciiOnly],
  build: {
    outDir: "../Koha/Plugin/Com/LightwaveLibrary/Sentinel/ui",
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: { entry: "src/main.js", formats: ["es"], fileName: () => "sentinel.js" },
    rollupOptions: { output: { assetFileNames: "sentinel.[ext]" } },
  },
});

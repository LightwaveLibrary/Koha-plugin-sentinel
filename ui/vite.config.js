import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

// One JavaScript file and one stylesheet, placed inside the Koha plugin
// folder so they ship in the .kpz and are served by Koha itself.
export default defineConfig({
  plugins: [svelte()],
  build: {
    outDir: "../Koha/Plugin/Com/LightwaveLibrary/Sentinel/ui",
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: { entry: "src/main.js", formats: ["es"], fileName: () => "sentinel.js" },
    rollupOptions: { output: { assetFileNames: "sentinel.[ext]" } },
  },
});

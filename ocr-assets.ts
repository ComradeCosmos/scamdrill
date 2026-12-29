import { createReadStream } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const modules = fileURLToPath(new URL("./node_modules/", import.meta.url));
const files: Record<string, string> = {
  "worker.min.js": "tesseract.js/dist/worker.min.js",
  ...Object.fromEntries(
    ["lstm", "simd-lstm", "relaxedsimd-lstm"].map((core) => [
      `tesseract-core-${core}.wasm.js`,
      `tesseract.js-core/tesseract-core-${core}.wasm.js`,
    ]),
  ),
  ...Object.fromEntries(
    ["eng", "hin", "ben", "mar", "tel", "tam", "guj"].map((lang) => [
      `${lang}.traineddata.gz`,
      `@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`,
    ]),
  ),
};

/**
 * Hosts the screenshot reader with the app under /ocr/. By default the library
 * downloads these files from a public CDN.
 */
export function ocrAssets(): Plugin {
  return {
    name: "ocr-assets",
    configureServer(server) {
      server.middlewares.use("/ocr", (request, response, next) => {
        const name = request.url?.split("?")[0]?.slice(1) ?? "";
        const source = Object.hasOwn(files, name) ? files[name] : undefined;
        if (!source) return next();
        response.setHeader(
          "Content-Type",
          name.endsWith(".js") ? "text/javascript" : "application/octet-stream",
        );
        createReadStream(modules + source)
          .on("error", next)
          .pipe(response);
      });
    },
    async generateBundle() {
      for (const [name, source] of Object.entries(files))
        this.emitFile({
          type: "asset",
          fileName: `ocr/${name}`,
          source: await readFile(modules + source),
        });
    },
  };
}

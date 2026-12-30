import type { Plugin } from "vite";

/** Only the app's own files may load or run, and nothing can be sent to another site. */
const policy = [
  "default-src 'none'",
  // The screenshot reader and the reply AI are WebAssembly, which needs its own permission.
  "script-src 'self' 'wasm-unsafe-eval'",
  "worker-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
];

/** Browsers accept frame-ancestors, which stops other sites embedding the app, only as a header. */
export const securityHeaders = {
  "Content-Security-Policy": [...policy, "frame-ancestors 'none'"].join("; "),
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=31536000",
};

/**
 * Adds the policy to the built page, so it applies on any host, and writes the headers to the
 * _headers file that Cloudflare Pages reads. The dev server is left alone: it needs inline scripts.
 */
export function security(): Plugin {
  return {
    name: "security",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: policy.join("; ") },
        injectTo: "head-prepend",
      },
      {
        tag: "meta",
        attrs: { name: "referrer", content: "no-referrer" },
        injectTo: "head-prepend",
      },
    ],
    generateBundle() {
      const lines = Object.entries(securityHeaders).map(([name, value]) => `  ${name}: ${value}`);
      this.emitFile({
        type: "asset",
        fileName: "_headers",
        source: ["/*", ...lines, ""].join("\n"),
      });
    },
  };
}

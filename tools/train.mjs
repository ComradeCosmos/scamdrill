import { resolve } from "node:path";
import { runnerImport } from "vite";
const { module } = await runnerImport("./tools/train-replies.ts", {
  resolve: { alias: { "@": resolve("src") } },
});
await module.run();
process.exit(0);

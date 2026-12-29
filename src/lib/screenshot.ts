/** Reads the text in a screenshot. Runs in the browser, so the image is never uploaded. */
export const maxImageBytes = 15 * 1024 * 1024;

/** Joins lines that only wrapped on screen, so sentences and links read as written. */
export function joinLines(text: string): string {
  return (
    text
      .normalize("NFC")
      // The reader often sees the Hindi or Bengali full stop as a vertical bar.
      .replaceAll(/(?<=[\p{Script=Devanagari}\p{Script=Bengali}]\s?)[|](?=\s|$)/gu, "।")
      .split(/\n\s*\n/)
      .map((block) =>
        block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .reduce((joined, line) => {
            if (!joined) return line;
            const lastWord = joined.split(" ").at(-1) ?? "";
            const linkContinues =
              /^(?:https?:\/\/|www\.)/i.test(lastWord) &&
              /[-/=&?_]$/.test(lastWord) &&
              /^[a-z\d]/.test(line);
            return joined + (linkContinues ? "" : " ") + line;
          }, ""),
      )
      .filter(Boolean)
      .join("\n")
  );
}

/** Enlarges small text and turns dark-mode screenshots into dark text on white. */
async function prepare(file: Blob): Promise<HTMLCanvasElement> {
  const image = await createImageBitmap(file);
  const scale = Math.min(
    image.width < 1400 ? 2 : 1,
    3000 / image.width,
    Math.sqrt(16_000_000 / (image.width * image.height)),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas is not available");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const grey = 0.299 * (data[i] ?? 0) + 0.587 * (data[i + 1] ?? 0) + 0.114 * (data[i + 2] ?? 0);
    data[i] = data[i + 1] = data[i + 2] = grey;
    total += grey;
  }
  if (total / (data.length / 4) < 128)
    for (let i = 0; i < data.length; i += 4)
      data[i] = data[i + 1] = data[i + 2] = 255 - (data[i] ?? 0);
  context.putImageData(pixels, 0, 0);
  return canvas;
}

export async function readScreenshot(
  file: Blob,
  onProgress: (percent: number) => void,
  signal: AbortSignal,
): Promise<string> {
  const canvas = await prepare(file);
  const { createWorker } = await import("tesseract.js");
  signal.throwIfAborted();
  const path = new URL(`${import.meta.env.BASE_URL}ocr`, window.location.origin).href;
  const worker = await createWorker(["eng", "hin", "ben", "mar", "tel", "tam", "guj"], 1, {
    workerPath: `${path}/worker.min.js`,
    corePath: path,
    langPath: path,
    workerBlobURL: false,
    logger: ({ status, progress }) => {
      if (status === "recognizing text") onProgress(Math.round(progress * 100));
    },
  });
  try {
    signal.throwIfAborted();
    // Terminating the worker leaves its promise pending, so an abort has to settle the race.
    const aborted = new Promise<never>((_, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
    const { data } = await Promise.race([worker.recognize(canvas), aborted]);
    return joinLines(data.text);
  } finally {
    await worker.terminate();
  }
}

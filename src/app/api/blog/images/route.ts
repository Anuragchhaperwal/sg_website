import { readdir } from "node:fs/promises";
import { join } from "node:path";

const IMAGE_FILE_PATTERN = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;
const EXCLUDED_COVER_IMAGES = new Set([
  "samdani-group-logo.png",
  "samdani-group-mark.png",
]);

export async function GET() {
  const imageDirectory = join(process.cwd(), "public", "images");
  const entries = await readdir(imageDirectory, { withFileTypes: true });
  const images = entries
    .filter(
      (entry) =>
        entry.isFile() &&
        IMAGE_FILE_PATTERN.test(entry.name) &&
        !EXCLUDED_COVER_IMAGES.has(entry.name.toLowerCase()),
    )
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((entry) => ({
      filename: entry.name,
      url: `/images/${encodeURIComponent(entry.name)}`,
    }));

  return Response.json(
    { images },
    { headers: { "Cache-Control": "no-store" } },
  );
}

import { readFile } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";
import { PDFiumLibrary } from "@hyzyla/pdfium";
import sharp from "sharp";
import { sizes } from "#src/images.ts";

const usage = `Usage:
  image extract <pdf> [--index N]   Extract a hero image from a flyer PDF
  image normalize <image>           Crop to the carousel aspect ratio and write a webp`;

const slug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const extract = async (pdfPath: string, wanted?: number) => {
  const lib = await PDFiumLibrary.init();
  const doc = await lib.loadDocument(await readFile(pdfPath));
  const page = await doc.getPage(0);
  const images: { width: number; height: number; data: Uint8Array }[] = [];
  for (const object of page.objects()) {
    if (object.type !== "image") {
      continue;
    }
    try {
      images.push(await object.render({ render: "bitmap" }));
    } catch {
      // Masked images are logos and carry no bitmap of their own.
    }
  }
  if (!images.length) {
    throw new Error(`${pdfPath}: no image on page 1`);
  }

  for (const [i, image] of images.entries()) {
    console.log(
      `${i}: ${image.width}x${image.height} (${(image.width / image.height).toFixed(3)})`,
    );
  }
  let index = wanted ?? 0;
  if (wanted === undefined) {
    let largest = 0;
    for (const [i, image] of images.entries()) {
      const area = image.width * image.height;
      if (area > largest) {
        largest = area;
        index = i;
      }
    }
  }
  const picked = images[index];
  if (!picked) {
    throw new Error(`${pdfPath}: no image at index ${index}`);
  }

  const out = join(dirname(pdfPath), `${slug(basename(pdfPath, extname(pdfPath)))}.png`);
  await sharp(Buffer.from(picked.data), {
    raw: { width: picked.width, height: picked.height, channels: 4 },
  })
    .png()
    .toFile(out);
  console.log(`picked ${index} → ${out}`);

  doc.destroy();
  lib.destroy();
};

const normalize = async (imagePath: string) => {
  const { width } = await sharp(imagePath).metadata();
  if ((width ?? 0) < sizes.large.width) {
    console.warn(`warning: ${width}px wide source is upscaled to ${sizes.large.width}px`);
  }
  const out = `content/images/${slug(basename(imagePath, extname(imagePath)))}.webp`;
  await sharp(imagePath).resize(sizes.large).webp({ quality: 85 }).toFile(out);
  console.log(`${out} (${sizes.large.width}x${sizes.large.height})`);
};

const [command, target, ...rest] = process.argv.slice(2);
if (command === "extract" && target) {
  const flag = rest.indexOf("--index");
  await extract(target, flag === -1 ? undefined : Number(rest[flag + 1]));
} else if (command === "normalize" && target) {
  await normalize(target);
} else {
  console.log(usage);
  process.exit(1);
}

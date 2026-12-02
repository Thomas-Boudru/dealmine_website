import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const TEXTURES_DIR = path.join(
  process.cwd(),
  "public",
  "illustrations",
  "data-sources",
  "textures",
);

const TEXTURES = [
  {
    input: "2k_sun.jpg",
    output: "sun.webp",
    width: 1024,
    quality: 85,
  },
  {
    input: "2k_mercury.jpg",
    output: "mercury.webp",
    width: 512,
    quality: 80,
  },
  {
    input: "2k_venus_surface.jpg",
    output: "venus.webp",
    width: 512,
    quality: 80,
  },
  {
    input: "2k_earth_daymap.jpg",
    output: "earth.webp",
    width: 512,
    quality: 85,
  },
  {
    input: "2k_mars.jpg",
    output: "mars.webp",
    width: 512,
    quality: 80,
  },
  {
    input: "2k_jupiter.jpg",
    output: "jupiter.webp",
    width: 1024,
    quality: 80,
  },
  {
    input: "2k_saturn.jpg",
    output: "saturn.webp",
    width: 512,
    quality: 80,
  },
  {
    input: "2k_saturn_ring_alpha.png",
    output: "saturn-rings.webp",
    width: 1024,
    quality: 85,
  },
  {
    input: "2k_uranus.jpg",
    output: "uranus.webp",
    width: 512,
    quality: 80,
  },
  {
    input: "2k_neptune.jpg",
    output: "neptune.webp",
    width: 512,
    quality: 80,
  },
];

function formatSize(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function prepareTextures() {
  let totalOriginal = 0;
  let totalOptimized = 0;
  let successCount = 0;
  let failedCount = 0;

  console.log("\nPreparing solar system textures...\n");

  for (const texture of TEXTURES) {
    const inputPath = path.join(TEXTURES_DIR, texture.input);
    const outputPath = path.join(TEXTURES_DIR, texture.output);

    try {
      const original = await fs.stat(inputPath);

      await sharp(inputPath)
        .resize({
          width: texture.width,
          withoutEnlargement: true,
        })
        .webp({
          quality: texture.quality,
          alphaQuality: 100,
          effort: 6,
        })
        .toFile(outputPath);

      const optimized = await fs.stat(outputPath);

      const reduction = ((1 - optimized.size / original.size) * 100).toFixed(1);

      totalOriginal += original.size;
      totalOptimized += optimized.size;
      successCount++;

      console.log(
        `✓ ${texture.output.padEnd(22)} ` +
          `${formatSize(original.size)} → ` +
          `${formatSize(optimized.size)} ` +
          `(-${reduction}%)`,
      );
    } catch (error) {
      failedCount++;

      console.error(`✗ ${texture.input}: ${error.message}`);
    }
  }

  console.log("\n----------------------------------------");
  console.log(`Textures processed: ${successCount}/${TEXTURES.length}`);
  console.log(`Failed: ${failedCount}`);
  console.log(`Original size: ${formatSize(totalOriginal)}`);
  console.log(`Optimized size: ${formatSize(totalOptimized)}`);

  if (totalOriginal > 0) {
    console.log(
      `Total reduction: ${((1 - totalOptimized / totalOriginal) * 100).toFixed(
        1,
      )}%`,
    );
  }

  console.log("----------------------------------------\n");

  if (failedCount > 0) {
    process.exitCode = 1;
  }
}

prepareTextures().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
